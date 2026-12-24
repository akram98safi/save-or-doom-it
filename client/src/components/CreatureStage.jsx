import React from 'react';
import { HAT_MAP } from '../lib/constants';

function EquippedHat({ type }) {
  switch (type) {
    case 'crown':
      return (
        <g transform="translate(100, 44)">
          <path
            d="M -32 22 L -36 -8 L -14 6 L 0 -18 L 14 6 L 36 -8 L 32 22 Z"
            fill="#FACC15"
            stroke="#854D0E"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="-32" y="16" width="64" height="10" rx="4" fill="#EAB308" stroke="#854D0E" strokeWidth="3.5" />
          <circle cx="-18" cy="21" r="3" fill="#EF4444" />
          <circle cx="0" cy="21" r="3.5" fill="#38BDF8" />
          <circle cx="18" cy="21" r="3" fill="#A855F7" />
        </g>
      );
    case 'wizard':
      return (
        <g transform="translate(100, 46)">
          <ellipse cx="0" cy="20" rx="46" ry="10" fill="#4338CA" stroke="#1E1B4B" strokeWidth="4" />
          <path
            d="M -28 19 L 4 -34 L 28 19 Z"
            fill="#4F46E5"
            stroke="#1E1B4B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="-4" cy="2" r="3" fill="#FDE047" />
          <circle cx="10" cy="-8" r="2.5" fill="#FDE047" />
          <path d="M -22 14 Q 0 18 22 14" stroke="#FACC15" strokeWidth="4" fill="none" />
        </g>
      );
    case 'halo':
      return (
        <g transform="translate(100, 32)">
          <ellipse
            cx="0"
            cy="0"
            rx="34"
            ry="10"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="7"
            style={{ filter: 'drop-shadow(0 0 10px rgba(254, 240, 138, 0.9))' }}
          />
          <ellipse cx="0" cy="0" rx="34" ry="10" fill="none" stroke="#FACC15" strokeWidth="2.5" />
        </g>
      );
    case 'viking':
      return (
        <g transform="translate(100, 50)">
          <path
            d="M -30 22 C -48 16, -54 -6, -42 -16 C -38 -4, -30 2, -22 6"
            fill="#F8FAFC"
            stroke="#475569"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M 30 22 C 48 16, 54 -6, 42 -16 C 38 -4, 30 2, 22 6"
            fill="#F8FAFC"
            stroke="#475569"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M -32 18 C -30 -12, 30 -12, 32 18 Z"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth="4"
          />
          <rect x="-4" y="-6" width="8" height="24" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="-34" y="13" width="68" height="9" rx="4" fill="#64748B" stroke="#1E293B" strokeWidth="3.5" />
        </g>
      );
    case 'party':
      return (
        <g transform="translate(100, 44) rotate(-8)">
          <path
            d="M -22 24 L 0 -30 L 22 24 Z"
            fill="#EC4899"
            stroke="#831843"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M -13 6 L 13 6" stroke="#38BDF8" strokeWidth="4" />
          <path d="M -17 15 L 17 15" stroke="#FACC15" strokeWidth="4" />
          <circle cx="0" cy="-32" r="7" fill="#FACC15" stroke="#831843" strokeWidth="3" />
        </g>
      );
    case 'frog':
      return (
        <g transform="translate(100, 50)">
          <circle cx="-18" cy="2" r="12" fill="#4ADE80" stroke="#14532D" strokeWidth="3.5" />
          <circle cx="18" cy="2" r="12" fill="#4ADE80" stroke="#14532D" strokeWidth="3.5" />
          <path
            d="M -34 20 C -34 -2, 34 -2, 34 20 Z"
            fill="#4ADE80"
            stroke="#14532D"
            strokeWidth="4"
          />
          <circle cx="-18" cy="2" r="6" fill="#FFFFFF" />
          <circle cx="18" cy="2" r="6" fill="#FFFFFF" />
          <circle cx="-17" cy="2" r="3" fill="#0F172A" />
          <circle cx="17" cy="2" r="3" fill="#0F172A" />
        </g>
      );
    default:
      return null;
  }
}

export default function CreatureStage({
  creature,
  remainingSeconds,
  hat,
  shield,
  poisoned,
  activeEffects = {},
  isDying = false,
}) {
  const mood =
    remainingSeconds > 1800
      ? 'healthy'
      : remainingSeconds > 600
      ? 'anxious'
      : 'critical';

  const basePalette = creature?.palette || {
    body: '#FFD5C2',
    bodyLight: '#FFF0E8',
    bodyShade: '#F5B097',
    cheek: '#FF8FA3',
    earInner: '#FFB5A7',
    outline: '#5B3A33',
    accent: '#FF758F',
    aura: 'rgba(255, 190, 152, 0.32)',
  };

  // Turn creature sickly green while poisoned
  const palette = poisoned
    ? {
        ...basePalette,
        body: '#84CC16',
        bodyLight: '#D9F99D',
        bodyShade: '#4D7C0F',
        cheek: '#A3E635',
        earInner: '#BEF264',
        outline: '#1A2E05',
        aura: 'rgba(132, 204, 22, 0.42)',
      }
    : basePalette;

  const auraColor =
    mood === 'critical'
      ? 'rgba(244, 63, 94, 0.32)'
      : mood === 'anxious'
      ? 'rgba(251, 191, 36, 0.25)'
      : palette.aura;

  const creatureAnimClass =
    mood === 'healthy'
      ? 'anim-creature-healthy'
      : mood === 'anxious'
      ? 'anim-creature-anxious'
      : 'anim-creature-critical';

  const hatInfo = hat ? HAT_MAP[hat.type] || { label: 'Crown', emoji: '👑' } : null;

  return (
    <div className="relative mx-auto flex h-[310px] w-full max-w-md flex-col items-center justify-end overflow-visible sm:h-[340px]">
      {/* Radial Mood Aura */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700"
        style={{ background: auraColor }}
      />

      {/* Golden Elixir Healing Beam */}
      {activeEffects.elixir && (
        <div
          key={`elixir-${activeEffects.elixir}`}
          className="anim-heal-beam pointer-events-none absolute inset-x-10 -top-24 bottom-4 z-10 rounded-full bg-gradient-to-b from-amber-200/70 via-yellow-300/35 to-transparent blur-md"
        />
      )}

      {/* Feed floating apple + hearts */}
      {activeEffects.feed && (
        <div key={`feed-${activeEffects.feed}`} className="pointer-events-none absolute inset-0 z-20">
          <span className="anim-float-up absolute left-[38%] top-[42%] text-3xl">🍎</span>
          <span
            className="anim-float-up absolute left-[56%] top-[36%] text-2xl"
            style={{ animationDelay: '0.15s' }}
          >
            💖
          </span>
          <span
            className="anim-float-up absolute left-[48%] top-[28%] text-xl"
            style={{ animationDelay: '0.3s' }}
          >
            ✨
          </span>
        </div>
      )}

      {/* Elixir rising sparkles */}
      {activeEffects.elixir && (
        <div key={`elixir-sp-${activeEffects.elixir}`} className="pointer-events-none absolute inset-0 z-20">
          {['28%', '42%', '55%', '68%', '48%'].map((left, idx) => (
            <span
              key={left}
              className="anim-float-up absolute top-[62%] text-2xl"
              style={{ left, animationDelay: `${idx * 0.14}s` }}
            >
              {idx % 2 === 0 ? '✨' : '💛'}
            </span>
          ))}
        </div>
      )}

      {/* Toxic Poison bubbles */}
      {poisoned && (
        <div className="pointer-events-none absolute inset-0 z-20">
          {[
            { left: '26%', top: '65%', size: 16, delay: '0s' },
            { left: '70%', top: '60%', size: 12, delay: '0.3s' },
            { left: '34%', top: '52%', size: 10, delay: '0.6s' },
            { left: '62%', top: '48%', size: 18, delay: '0.9s' },
            { left: '46%', top: '68%', size: 14, delay: '1.2s' },
          ].map((b, i) => (
            <span
              key={i}
              className="absolute rounded-full border border-lime-200 bg-lime-400/70"
              style={{
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                animation: `toxic-bubble 1.8s ease-in infinite`,
                animationDelay: b.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Equipped Hat Owner Nameplate */}
      {hat && hatInfo && !isDying && (
        <div className="z-20 mb-1 flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-[#121220]/90 px-3 py-1 text-xs font-bold text-amber-200 shadow-lg shadow-amber-500/15 backdrop-blur-md">
          <span>{hatInfo.emoji}</span>
          <span>{hat.owner}</span>
        </div>
      )}

      {/* Death ghost ascension overlay */}
      {isDying && (
        <div className="anim-ghost-ascend pointer-events-none absolute left-1/2 top-[35%] z-30 -ml-10 text-6xl">
          👻
        </div>
      )}

      {/* Main SVG Creature + Shield */}
      <div className={`relative flex items-center justify-center transition-opacity duration-700 ${isDying ? 'opacity-25 grayscale' : 'opacity-100'}`}>
        {/* Shield Block Ripple Flash */}
        {activeEffects.shieldBlock && (
          <div
            key={`block-${activeEffects.shieldBlock}`}
            className="anim-shield-block pointer-events-none absolute h-64 w-64 rounded-full border-4 border-cyan-300 bg-cyan-400/20"
          />
        )}

        {/* Glowing Protective Shield Dome */}
        {shield?.active && (
          <div className="anim-shield-pulse pointer-events-none absolute z-20 flex h-[250px] w-[250px] items-center justify-center rounded-full border-2 border-cyan-300/75 bg-cyan-400/10 shadow-[0_0_45px_rgba(34,211,238,0.4),inset_0_0_30px_rgba(34,211,238,0.22)] sm:h-[268px] sm:w-[268px]">
            <svg viewBox="0 0 260 260" className="anim-shield-spin h-full w-full opacity-55">
              <circle
                cx="130"
                cy="130"
                r="122"
                fill="none"
                stroke="#67E8F9"
                strokeWidth="2.5"
                strokeDasharray="24 18 8 18"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        <svg
          viewBox="0 0 200 220"
          className="relative z-10 h-[228px] w-[208px] overflow-visible sm:h-[248px] sm:w-[228px]"
          role="img"
          aria-label={`${creature?.name || 'Digital Pet'} currently feeling ${mood}`}
        >
          {/* Ground Shadow */}
          <ellipse
            cx="100"
            cy="202"
            rx="58"
            ry="12"
            fill="#020617"
            className={mood === 'healthy' ? 'anim-shadow-healthy' : 'opacity-40'}
          />

          <g className={isDying ? '' : creatureAnimClass}>
            {/* Ears / Nubby Tufts */}
            <path
              d="M 52 84 C 34 46, 62 34, 76 68"
              fill={palette.body}
              stroke={palette.outline}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M 56 76 C 46 54, 62 49, 70 70" fill={palette.earInner} opacity="0.85" />
            <path
              d="M 148 84 C 166 46, 138 34, 124 68"
              fill={palette.body}
              stroke={palette.outline}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M 144 76 C 154 54, 138 49, 130 70" fill={palette.earInner} opacity="0.85" />

            {/* Stubby Feet */}
            <ellipse
              cx="74"
              cy="191"
              rx="18"
              ry="11"
              fill={palette.bodyShade}
              stroke={palette.outline}
              strokeWidth="5"
            />
            <ellipse
              cx="126"
              cy="191"
              rx="18"
              ry="11"
              fill={palette.bodyShade}
              stroke={palette.outline}
              strokeWidth="5"
            />

            {/* Main Chubby Body */}
            <path
              d="M 100 58 C 148 58, 168 96, 168 136 C 168 176, 142 192, 100 192 C 58 192, 32 176, 32 136 C 32 96, 52 58, 100 58 Z"
              fill={palette.body}
              stroke={palette.outline}
              strokeWidth="5.5"
            />

            {/* Soft Top Highlight */}
            <ellipse cx="82" cy="88" rx="22" ry="11" fill={palette.bodyLight} opacity="0.7" transform="rotate(-18 82 88)" />

            {/* Belly Patch */}
            <ellipse cx="100" cy="158" rx="38" ry="24" fill={palette.bodyLight} opacity="0.65" />

            {/* Little Side Arms */}
            <path
              d="M 36 136 C 20 132, 18 152, 36 156"
              fill={palette.body}
              stroke={palette.outline}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M 164 136 C 180 132, 182 152, 164 156"
              fill={palette.body}
              stroke={palette.outline}
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Blushing Cheeks */}
            <ellipse cx="58" cy="134" rx="11" ry="6.5" fill={palette.cheek} opacity={poisoned ? 0.5 : 0.65} />
            <ellipse cx="142" cy="134" rx="11" ry="6.5" fill={palette.cheek} opacity={poisoned ? 0.5 : 0.65} />

            {/* Facial Expressions by Mood / Poison */}
            {poisoned ? (
              <g>
                {/* Dizzy X eyes */}
                <g stroke={palette.outline} strokeWidth="4.5" strokeLinecap="round">
                  <path d="M 65 110 L 79 124 M 79 110 L 65 124" />
                  <path d="M 121 110 L 135 124 M 135 110 L 121 124" />
                </g>
                {/* Wavy sick mouth */}
                <path
                  d="M 80 142 Q 90 134 100 142 T 120 142"
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
            ) : mood === 'healthy' ? (
              <g>
                {/* Blinking happy eyes */}
                <g className="anim-blink">
                  <ellipse cx="72" cy="116" rx="9" ry="11" fill={palette.outline} />
                  <circle cx="75" cy="112" r="3.5" fill="#FFFFFF" />
                  <circle cx="69" cy="120" r="1.6" fill="#FFFFFF" />
                </g>
                <g className="anim-blink">
                  <ellipse cx="128" cy="116" rx="9" ry="11" fill={palette.outline} />
                  <circle cx="131" cy="112" r="3.5" fill="#FFFFFF" />
                  <circle cx="125" cy="120" r="1.6" fill="#FFFFFF" />
                </g>
                {/* Happy smile */}
                <path
                  d="M 86 135 Q 100 149 114 135"
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </g>
            ) : mood === 'anxious' ? (
              <g>
                {/* Worried brows */}
                <path d="M 60 100 L 80 105" stroke={palette.outline} strokeWidth="4" strokeLinecap="round" />
                <path d="M 140 100 L 120 105" stroke={palette.outline} strokeWidth="4" strokeLinecap="round" />
                {/* Nervous looking eyes */}
                <circle cx="72" cy="118" r="10" fill="#FFFFFF" stroke={palette.outline} strokeWidth="3.5" />
                <circle cx="128" cy="118" r="10" fill="#FFFFFF" stroke={palette.outline} strokeWidth="3.5" />
                <g className="anim-pupil-look">
                  <circle cx="72" cy="118" r="5" fill={palette.outline} />
                  <circle cx="128" cy="118" r="5" fill={palette.outline} />
                </g>
                {/* Nervous wavy mouth */}
                <path
                  d="M 86 141 Q 93 136 100 141 T 114 141"
                  fill="none"
                  stroke={palette.outline}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Sweat Drop */}
                <path
                  d="M 152 90 C 152 90 160 102 152 106 C 144 102 152 90 152 90 Z"
                  fill="#38BDF8"
                  stroke="#0284C7"
                  strokeWidth="2"
                  className="anim-sweat"
                />
              </g>
            ) : (
              <g>
                {/* Panic crying brows */}
                <path d="M 59 102 L 80 96" stroke={palette.outline} strokeWidth="4.5" strokeLinecap="round" />
                <path d="M 141 102 L 120 96" stroke={palette.outline} strokeWidth="4.5" strokeLinecap="round" />
                {/* Wide teary eyes */}
                <circle cx="72" cy="116" r="11" fill="#FFFFFF" stroke={palette.outline} strokeWidth="3.5" />
                <circle cx="128" cy="116" r="11" fill="#FFFFFF" stroke={palette.outline} strokeWidth="3.5" />
                <circle cx="72" cy="118" r="4.5" fill={palette.outline} />
                <circle cx="128" cy="118" r="4.5" fill={palette.outline} />
                {/* Falling Tears */}
                <path
                  d="M 66 126 C 66 126 71 135 66 138 C 61 135 66 126 66 126 Z"
                  fill="#38BDF8"
                  className="anim-tear"
                />
                <path
                  d="M 134 126 C 134 126 139 135 134 138 C 129 135 134 126 134 126 Z"
                  fill="#38BDF8"
                  className="anim-tear"
                  style={{ animationDelay: '0.45s' }}
                />
                {/* Screaming open mouth */}
                <ellipse cx="100" cy="144" rx="14" ry="11" fill="#991B1B" stroke={palette.outline} strokeWidth="4" />
                <path d="M 92 150 Q 100 144 108 150" fill="#FB7185" />
              </g>
            )}

            {/* Equipped Hat / Crown */}
            {hat && <EquippedHat type={hat.type} />}
          </g>
        </svg>
      </div>
    </div>
  );
}
