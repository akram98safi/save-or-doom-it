import http from 'http';
import cors from 'cors';
import express from 'express';
import { Server } from 'socket.io';
import { config } from './config.js';
import { GameEngine } from './game/gameEngine.js';
import { createApiRouter } from './routes/api.js';
import { createDevRouter } from './routes/dev.js';
import { createWebhookRouter } from './routes/webhooks.js';
import { Store } from './storage/store.js';

function isOriginAllowed(origin) {
  if (!origin) return true; // allow curl/server-to-server webhooks
  if (config.corsOrigins.includes('*')) return true;
  if (config.corsOrigins.includes(origin)) return true;
  // Allow localhost Vite ports in dev mode
  if (config.enableDevMode && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    return true;
  }
  return false;
}

async function bootstrap() {
  const store = new Store();
  await store.init();

  const gameEngine = new GameEngine(store);
  await gameEngine.init();

  const app = express();
  app.set('trust proxy', 1);

  const corsOptions = {
    origin(origin, callback) {
      if (isOriginAllowed(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  };

  app.use(cors(corsOptions));
  app.use(
    express.json({
      limit: '256kb',
      verify: (req, _res, buf) => {
        req.rawBody = buf.toString('utf8');
      },
    })
  );

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin(origin, callback) {
        if (isOriginAllowed(origin)) return callback(null, true);
        return callback(new Error('CORS blocked for Socket.io'));
      },
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  const getOnlineCount = () => Math.max(0, io.engine.clientsCount || 0);

  io.on('connection', (socket) => {
    const onlineCount = getOnlineCount();
    socket.emit('state:sync', gameEngine.getClientState(onlineCount));
    io.emit('presence:update', { onlineCount });

    socket.on('disconnect', () => {
      // Slight delay so clientsCount reflects the closed socket
      setTimeout(() => {
        io.emit('presence:update', { onlineCount: getOnlineCount() });
      }, 50);
    });
  });

  app.get('/', (_req, res) => {
    res.json({
      name: 'Save or Doom It API',
      status: 'running',
      season: gameEngine.state.season,
      creature: gameEngine.state.creature.name,
      health: '/api/health',
    });
  });

  app.use('/api', createApiRouter({ gameEngine, store, io, getOnlineCount }));
  app.use('/api/webhooks', createWebhookRouter({ gameEngine, store, io, getOnlineCount }));
  app.use('/api/dev', createDevRouter({ gameEngine, store, io, getOnlineCount }));

  // Authoritative 1-second global game clock
  const tickInterval = setInterval(() => {
    const result = gameEngine.tick();
    const onlineCount = getOnlineCount();
    const state = gameEngine.getClientState(onlineCount);

    if (result.type === 'died') {
      io.emit('creature:died', result.diedEvent);
      io.emit('state:update', state);
      return;
    }

    if (result.type === 'hatched') {
      io.emit('season:hatched', result.hatchedEvent);
      io.emit('state:update', state);
      return;
    }

    io.emit('timer:tick', {
      status: state.status,
      remainingSeconds: state.remainingSeconds,
      totalLifespanSeconds: state.totalLifespanSeconds,
      nextSeasonRemainingSeconds: state.nextSeasonRemainingSeconds,
      shield: state.shield,
      poisoned: state.poisoned,
      poisonRemainingSeconds: state.poisonRemainingSeconds,
      onlineCount,
      serverTime: state.serverTime,
    });
  }, 1000);

  server.listen(config.port, () => {
    console.log('');
    console.log('===============================================');
    console.log(`  Save or Doom It Server listening on :${config.port}`);
    console.log(`  Storage:   ${store.mode.toUpperCase()}`);
    console.log(`  Dev Mode:  ${config.enableDevMode ? 'ENABLED' : 'DISABLED'}`);
    console.log(`  Season:    #${gameEngine.state.season} (${gameEngine.state.creature.name})`);
    console.log('===============================================');
    console.log('');
  });

  const shutdown = async () => {
    clearInterval(tickInterval);
    await gameEngine.persistNow();
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[Fatal] Server failed to start:', err);
  process.exit(1);
});
