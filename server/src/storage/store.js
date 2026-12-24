import mongoose from 'mongoose';
import { config } from '../config.js';
import { GameStateModel, SeasonArchiveModel, PaymentOrderModel } from './models.js';

export class Store {
  constructor() {
    this.mode = 'memory'; // 'memory' | 'mongodb'
    this.memoryOrders = new Map();
    this.saveTimer = null;
    this.pendingState = null;
  }

  async init() {
    if (!config.mongodbUri) {
      console.log('[Store] No MONGODB_URI set — running in fast in-memory mode.');
      this.mode = 'memory';
      return this.mode;
    }

    try {
      await mongoose.connect(config.mongodbUri, {
        serverSelectionTimeoutMS: 5000,
      });
      this.mode = 'mongodb';
      console.log('[Store] Connected to MongoDB Atlas persistence.');
    } catch (err) {
      console.warn('[Store] MongoDB connection failed, falling back to in-memory mode:', err.message);
      this.mode = 'memory';
    }
    return this.mode;
  }

  async loadState() {
    if (this.mode !== 'mongodb') return null;
    try {
      const doc = await GameStateModel.findOne({ key: 'current' }).lean();
      return doc?.data || null;
    } catch (err) {
      console.warn('[Store] Failed to load state from MongoDB:', err.message);
      return null;
    }
  }

  scheduleSaveState(stateSnapshot) {
    if (this.mode !== 'mongodb') return;
    this.pendingState = stateSnapshot;
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(async () => {
      const snapshot = this.pendingState;
      this.pendingState = null;
      this.saveTimer = null;
      if (snapshot) {
        await this.saveStateImmediate(snapshot);
      }
    }, 1500);
  }

  async saveStateImmediate(stateSnapshot) {
    if (this.mode !== 'mongodb') return;
    try {
      await GameStateModel.findOneAndUpdate(
        { key: 'current' },
        { key: 'current', data: stateSnapshot },
        { upsert: true, new: true }
      );
    } catch (err) {
      console.warn('[Store] Failed to persist state to MongoDB:', err.message);
    }
  }

  async saveSeasonArchive(archive) {
    if (this.mode !== 'mongodb') return;
    try {
      await SeasonArchiveModel.findOneAndUpdate(
        { season: archive.season },
        { season: archive.season, data: archive },
        { upsert: true }
      );
    } catch (err) {
      console.warn('[Store] Failed to save season archive:', err.message);
    }
  }

  async getSeasonHistory(limit = 20) {
    if (this.mode !== 'mongodb') return [];
    try {
      const docs = await SeasonArchiveModel.find({})
        .sort({ season: -1 })
        .limit(limit)
        .lean();
      return docs.map((d) => d.data);
    } catch (err) {
      console.warn('[Store] Failed to load season history:', err.message);
      return [];
    }
  }

  async savePendingOrder(order) {
    this.memoryOrders.set(order.orderId, order);
    if (this.mode !== 'mongodb') return order;
    try {
      await PaymentOrderModel.findOneAndUpdate(
        { orderId: order.orderId },
        order,
        { upsert: true, new: true }
      );
    } catch (err) {
      console.warn('[Store] Failed to persist pending order:', err.message);
    }
    return order;
  }

  async getOrder(orderId) {
    if (this.mode === 'mongodb') {
      try {
        const doc = await PaymentOrderModel.findOne({ orderId }).lean();
        if (doc) {
          this.memoryOrders.set(orderId, doc);
          return doc;
        }
      } catch (err) {
        console.warn('[Store] Failed to read order from MongoDB:', err.message);
      }
    }
    return this.memoryOrders.get(orderId) || null;
  }

  async markOrderProcessed(orderId, processedMeta = {}) {
    const existing = (await this.getOrder(orderId)) || { orderId };
    const updated = {
      ...existing,
      status: 'processed',
      processedMeta,
      processedAtMs: Date.now(),
    };
    this.memoryOrders.set(orderId, updated);
    if (this.mode === 'mongodb') {
      try {
        await PaymentOrderModel.findOneAndUpdate(
          { orderId },
          {
            status: 'processed',
            processedMeta,
            processedAtMs: updated.processedAtMs,
          }
        );
      } catch (err) {
        console.warn('[Store] Failed to mark order processed in MongoDB:', err.message);
      }
    }
    return updated;
  }
}
