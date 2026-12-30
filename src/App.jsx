import React, { useState, useEffect, useMemo, useRef } from 'react';

// =========================================================================
// 0. ERROR BOUNDARY (PREVENTS BLANK WHITE/DARK SCREEN ON MOBILE ERRORS)
// =========================================================================
class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected runtime error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#121722] text-slate-100">
          <div className="max-w-md w-full rounded-2xl border-2 border-rose-500/60 bg-[#0b0e14] p-5 space-y-3">
            <div className="font-mono text-xs font-extrabold uppercase text-rose-400">FunctionC Recovery</div>
            <p className="text-sm text-slate-200">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.removeItem('functionc_v1_state');
                } catch (e) {}
                this.setState({ hasError: false, message: '' });
              }}
              className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-mono text-xs font-extrabold"
            >
              Reset &amp; Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// =========================================================================
// 1. CUSTOM NEO-BRUTALIST / ARCHIVAL SVG ICON LIBRARY
// =========================================================================
const ICONS = {
  crownEyeLogo: (c = 'w-7 h-8', sclera = '#ffffff', pupil = '#285747', eyeStroke = 'none') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 36 42" fill="none" aria-hidden="true">
      <path
        d="M5 3 C11 3.5 15.5 9.5 18 16.5 C20.5 9.5 25 3.5 31 3 L32.5 35.5 C26 39.5 10 39.5 3.5 35.5 Z"
        fill="currentColor"
        stroke="#04060a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 24.5 C13.5 18.8 22.5 18.8 27.5 24.5 C22.5 30.2 13.5 30.2 8.5 24.5 Z"
        fill={sclera}
        stroke={eyeStroke}
        strokeWidth={eyeStroke === 'none' ? '0' : '1.8'}
        strokeLinejoin="round"
      />
      <path
        className="eye-pupil-anim"
        d="M20.2 21.8 C17.6 20.6 15.2 22.2 15.2 24.5 C15.2 26.8 17.6 28.4 20.2 27.2"
        stroke={pupil}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  ),
  folderNum: (num = '01', c = 'w-5 h-5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M4 7H12L14.5 10H25V23H4V7Z" fill="#04060a" transform="translate(1.5 1.5)" />
      <path d="M3 6H11L13.5 9H24V22H3V6Z" fill="#ffffff" stroke="#04060a" strokeWidth="2" strokeLinejoin="miter" />
      <text
        x="13.5"
        y="18.2"
        textAnchor="middle"
        fill="#04060a"
        fontSize="8.5"
        fontWeight="900"
        fontFamily="JetBrains Mono, monospace"
      >
        {num}
      </text>
    </svg>
  ),
  folderBolt: (c = 'w-6 h-6') => (
    <svg className={`inline-block shrink-0 folder-bolt-icon ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M4 7H12L14.5 10H25V23H4V7Z" fill="#04060a" transform="translate(2 2)" />
      <path d="M3 6H11L13.5 9H24V22H3V6Z" fill="currentColor" stroke="#04060a" strokeWidth="2" strokeLinejoin="miter" />
      <path d="M14.5 11.5L10.5 16.5H14L13 20.5L17.5 15H14L14.5 11.5Z" fill="#04060a" />
    </svg>
  ),
  fileCode: (c = 'w-5 h-5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <polygon points="6,4 18,4 24,10 24,25 6,25" fill="#04060a" transform="translate(2 2)" />
      <polygon points="5,3 17,3 23,9 23,24 5,24" fill="currentColor" stroke="#04060a" strokeWidth="2" strokeLinejoin="miter" />
      <path d="M10.5 13L8 15.5L10.5 18M17.5 13L20 15.5L17.5 18M15 12L13 19" stroke="#04060a" strokeWidth="2" strokeLinecap="square" />
    </svg>
  ),
  medalBolt: (c = 'w-5 h-5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <polygon points="14,3 22,7 22,16 14,20 6,16 6,7" fill="#04060a" transform="translate(2 2)" />
      <path d="M10 18L8 26L14 23L20 26L18 18" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <polygon points="14,2 22,6 22,15 14,19 6,15 6,6" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <path d="M14.5 6L11 11.5H14L13 15.5L17 10H14L14.5 6Z" fill="#04060a" />
    </svg>
  ),
  crownBadge: (c = 'w-5 h-5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <polygon points="4,21 6,8 11,13 14,5 17,13 22,8 24,21" fill="#04060a" transform="translate(1.8 1.8)" />
      <polygon points="3,20 5,7 10,12 13.5,4 17,12 22,7 24,20" fill="currentColor" stroke="#04060a" strokeWidth="2" strokeLinejoin="miter" />
    </svg>
  ),
  eyeSun: (c = 'w-5 h-5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <polygon points="14,4 25,14 14,24 3,14" fill="#04060a" transform="translate(1.6 1.6)" />
      <polygon points="14,3 25,14 14,25 3,14" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <circle cx="14" cy="14" r="4" fill="#04060a" />
    </svg>
  ),
  playSun: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="6,4 21,12 6,20" fill="#04060a" transform="translate(1.5 1.5)" />
      <polygon points="5,3 20,11.5 5,20" fill="currentColor" stroke="#04060a" strokeWidth="2" strokeLinejoin="miter" />
    </svg>
  ),
  targetArrow: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <polygon points="14,3 25,14 14,25 3,14" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <polygon points="14,9 19,14 14,19 9,14" fill="#04060a" />
    </svg>
  ),
  gear: (c = 'w-5 h-5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M12 3H16L17 7L20.5 8.5L24 6.5L26 9.5L23 12.5V15.5L26 18.5L24 21.5L20.5 19.5L17 21L16 25H12L11 21L7.5 19.5L4 21.5L2 18.5L5 15.5V12.5L2 9.5L4 6.5L7.5 8.5L11 7L12 3Z"
        fill="currentColor"
        stroke="#04060a"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      <circle cx="14" cy="14" r="3.5" fill="#04060a" />
    </svg>
  ),
  speechLines: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <polygon points="4,5 25,5 25,19 13,19 8,24 8,19 4,19" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <path d="M9 10H20M9 14H16" stroke="#04060a" strokeWidth="2.2" strokeLinecap="square" />
    </svg>
  ),
  pencilPad: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <polygon points="4,22 7,15 19,3 25,9 13,21" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <path d="M16 6L22 12" stroke="#04060a" strokeWidth="2" />
    </svg>
  ),
  cassette: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="3" y="6" width="22" height="16" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <circle cx="10" cy="14" r="2.5" fill="#04060a" />
      <circle cx="18" cy="14" r="2.5" fill="#04060a" />
      <path d="M10 14H18" stroke="#04060a" strokeWidth="2" />
    </svg>
  ),
  coinsBolt: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="13,2 4,13 11,13 10,22 20,10 13,10" fill="#04060a" transform="translate(1.5 1.5)" />
      <polygon points="13,2 4,13 11,13 10,22 20,10 13,10" fill="currentColor" stroke="#04060a" strokeWidth="1.8" strokeLinejoin="miter" />
    </svg>
  ),
  sunBurst: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="12,1 15,7 22,6 18,12 22,18 15,17 12,23 9,17 2,18 6,12 2,6 9,7" fill="currentColor" stroke="#04060a" strokeWidth="1.6" />
    </svg>
  ),
  chevron: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 8.5L12 16L19 8.5" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  ),
  checkBolt: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M13.5 2.5L5.5 13H11.5L10 21.5L18.5 10.5H12.5L13.5 2.5Z" fill="currentColor" stroke="#04060a" strokeWidth="1.6" strokeLinejoin="miter" />
    </svg>
  ),
  copyIcon: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" stroke="currentColor" strokeWidth="2.2" />
      <path d="M16 8V4H4V16H8" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  ),
  searchIcon: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="2.4" />
      <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2.8" strokeLinecap="square" />
    </svg>
  ),
  expandIcon: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9L12 3L20 9M4 15L12 21L20 15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  ),
  collapseIcon: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 5L12 11L20 5M4 19L12 13L20 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  ),
  terminalBolt: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="4" y="5" width="21" height="19" fill="#04060a" transform="translate(1.8 1.8)" />
      <rect x="3" y="4" width="21" height="19" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <path d="M7.5 10L11.5 13.5L7.5 17" stroke="#04060a" strokeWidth="2.4" strokeLinecap="square" />
      <path d="M13.5 17H19.5" stroke="#04060a" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  ),
  playTriangle: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <polygon points="6,4 20,12 6,20" fill="currentColor" stroke="#04060a" strokeWidth="2" strokeLinejoin="miter" />
    </svg>
  ),
  stopSquare: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" fill="currentColor" stroke="#04060a" strokeWidth="2" />
    </svg>
  ),
  menuBars: (c = 'w-5 h-5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 6H21M3 12H16M3 18H21" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
    </svg>
  ),
  closeX: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
    </svg>
  ),
  lockPad: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="10" width="14" height="11" fill="currentColor" stroke="#04060a" strokeWidth="2" />
      <path d="M8 10V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V10" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  ),
  downloadTray: (c = 'w-4 h-4') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3V14M12 14L7.5 9.5M12 14L16.5 9.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
      <path d="M4 16.5V20H20V16.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  ),
  fullscreenExpand: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  ),
  fullscreenExit: (c = 'w-3.5 h-3.5') => (
    <svg className={`inline-block shrink-0 ${c}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  )
};

// =========================================================================
// 2. UI COLOR PRESETS
// =========================================================================
const UI_PRESETS = {
  curatedBotanical: {
    id: 'curatedBotanical',
    category: 'curated',
    minimal: true,
    isLight: true,
    name: 'Botanical Forest & Cream',
    desc: 'Forest Evergreen (#285747), Eucalyptus Sage (#56836A) & Meadow Moss (#A4BD78) on Cream',
    bgMain: '#f5f0d8',
    bgCard: '#fdfbf2',
    bgElev: '#ebe4c3',
    bgHover: '#dfd6ae',
    border: '#d4caa0',
    treeLine: '#c3b88c',
    accent: '#285747',
    accentSoft: '#56836a',
    tertiary: '#8ca65e',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  persona5: {
    id: 'persona5',
    category: 'persona',
    minimal: true,
    isLight: false,
    name: 'Persona 5 — Phantom Red',
    desc: 'Phantom Thief Crimson (#E60012), Rebel Silver (#E2E8F0) & Velvet Gold (#FACC15) on Charcoal',
    bgMain: '#121215',
    bgCard: '#1c1c21',
    bgElev: '#26262d',
    bgHover: '#32323b',
    border: '#3a3a45',
    treeLine: '#4a4a57',
    accent: '#e60012',
    accentSoft: '#e2e8f0',
    tertiary: '#facc15',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  persona4: {
    id: 'persona4',
    category: 'persona',
    minimal: true,
    isLight: false,
    name: 'Persona 4 — Midnight Channel',
    desc: 'Inaba TV Yellow (#FACC15), Midnight Blue (#3B82F6) & Fog Teal (#2DD4BF) on Dark Slate',
    bgMain: '#14151a',
    bgCard: '#1e2028',
    bgElev: '#292c37',
    bgHover: '#353947',
    border: '#3f4454',
    treeLine: '#50566b',
    accent: '#facc15',
    accentSoft: '#3b82f6',
    tertiary: '#2dd4bf',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  persona3: {
    id: 'persona3',
    category: 'persona',
    minimal: true,
    isLight: false,
    name: 'Persona 3 — Dark Hour',
    desc: 'Tartarus Cyan (#00B4D8), S.E.E.S. Cobalt (#3B82F6) & Moonlit Silver on Deep Navy',
    bgMain: '#0b1220',
    bgCard: '#121d33',
    bgElev: '#1a2947',
    bgHover: '#23365c',
    border: '#2b416e',
    treeLine: '#37528a',
    accent: '#00b4d8',
    accentSoft: '#60a5fa',
    tertiary: '#cbd5e1',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  curatedTwinkle: {
    id: 'curatedTwinkle',
    category: 'curated',
    minimal: true,
    isLight: false,
    name: 'Twinkle Midnight & Sand',
    desc: 'Warm Sand (#C59F79), Slate Mist (#7F93A3) & Sage Mist (#8FA399) on Midnight Navy',
    bgMain: '#1e2330',
    bgCard: '#282f40',
    bgElev: '#343d52',
    bgHover: '#414c66',
    border: '#4a556e',
    treeLine: '#596682',
    accent: '#c59f79',
    accentSoft: '#8fa399',
    tertiary: '#94a7b5',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  curatedIndigoCrimson: {
    id: 'curatedIndigoCrimson',
    category: 'curated',
    minimal: true,
    isLight: true,
    name: 'Deep Indigo & Soft Crimson',
    desc: 'Deep Indigo (#1F1D36), Soft Crimson (#E94560) & Soft Teal (#4FD3C4) on Pale Teal',
    bgMain: '#e8f9fd',
    bgCard: '#ffffff',
    bgElev: '#d8f2f8',
    bgHover: '#c4e9f2',
    border: '#bce2eb',
    treeLine: '#a4d3de',
    accent: '#1f1d36',
    accentSoft: '#e94560',
    tertiary: '#2ab7a9',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  whitePurple: {
    id: 'whitePurple',
    category: 'lightMinimal',
    minimal: true,
    isLight: true,
    name: 'White & Purple',
    desc: 'Crisp studio white, royal violet & teal accent',
    bgMain: '#fafafa',
    bgCard: '#ffffff',
    bgElev: '#f3e8ff',
    bgHover: '#e9d5ff',
    border: '#e4e4e7',
    treeLine: '#d8b4fe',
    accent: '#7c3aed',
    accentSoft: '#0284c7',
    tertiary: '#0d9488',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  minimalLight: {
    id: 'minimalLight',
    category: 'lightMinimal',
    minimal: true,
    isLight: true,
    name: 'Studio White & Slate',
    desc: 'Pure daylight paper, cool slate & cobalt accent',
    bgMain: '#f8fafc',
    bgCard: '#ffffff',
    bgElev: '#f1f5f9',
    bgHover: '#e2e8f0',
    border: '#cbd5e1',
    treeLine: '#94a3b8',
    accent: '#334155',
    accentSoft: '#0284c7',
    tertiary: '#2563eb',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  retro1Bit: {
    id: 'retro1Bit',
    category: 'lightMinimal',
    minimal: true,
    isLight: true,
    name: 'Retro 1-Bit Desktop',
    desc: 'Classic crisp monochrome OS — pure white paper, ink-black borders & 1-bit pixel contrast',
    bgMain: '#f6f6f6',
    bgCard: '#ffffff',
    bgElev: '#e8e8e8',
    bgHover: '#d9d9d9',
    border: '#111111',
    treeLine: '#111111',
    accent: '#0a0a0a',
    accentSoft: '#2b2b2b',
    tertiary: '#525252',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  seasonSpring: {
    id: 'seasonSpring',
    category: 'seasonal',
    minimal: true,
    isLight: true,
    name: 'Spring Blossom',
    desc: 'Cherry petal blush, sakura rose & fresh sage',
    bgMain: '#fff9fb',
    bgCard: '#ffffff',
    bgElev: '#fce7f3',
    bgHover: '#fbcfe8',
    border: '#f5d0fe',
    treeLine: '#f0abfc',
    accent: '#db2777',
    accentSoft: '#9333ea',
    tertiary: '#16a34a',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  seasonAutumn: {
    id: 'seasonAutumn',
    category: 'seasonal',
    minimal: true,
    isLight: true,
    name: 'Autumn Maple',
    desc: 'Warm parchment, burnt terracotta & golden ochre',
    bgMain: '#fffbeb',
    bgCard: '#ffffff',
    bgElev: '#fef3c7',
    bgHover: '#fde68a',
    border: '#fde68a',
    treeLine: '#fcd34d',
    accent: '#c2410c',
    accentSoft: '#15803d',
    tertiary: '#b45309',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  minimalDark: {
    id: 'minimalDark',
    category: 'darkMinimal',
    minimal: true,
    isLight: false,
    name: 'Minimalist Slate',
    desc: 'Clean matte charcoal with soft frost accents',
    bgMain: '#121316',
    bgCard: '#191b20',
    bgElev: '#22252c',
    bgHover: '#2b2f38',
    border: '#2e323d',
    treeLine: '#3d4250',
    accent: '#e2e8f0',
    accentSoft: '#38bdf8',
    tertiary: '#a78bfa',
    accentGlow: 'transparent',
    accentGlowDim: 'transparent',
    gridDot: 'transparent'
  },
  cyberCyan: {
    id: 'cyberCyan',
    category: 'cyber',
    minimal: false,
    isLight: false,
    name: 'Cyber Cyan (Neon)',
    desc: 'Electric cyan circuit glow on deep IDE navy',
    bgMain: '#0b0e14',
    bgCard: '#121722',
    bgElev: '#182030',
    bgHover: '#1f293d',
    border: '#263147',
    treeLine: '#2a354b',
    accent: '#00e5ff',
    accentSoft: '#38bdf8',
    tertiary: '#f472b6',
    accentGlow: 'rgba(0, 229, 255, 0.85)',
    accentGlowDim: 'rgba(0, 229, 255, 0.42)',
    gridDot: 'rgba(0, 229, 255, 0.045)'
  }
};

// =========================================================================
// 2B. OPENING LAPTOP & EYE ANIMATION SPLASH (SLIDES UPWARD TO REVEAL APP)
// =========================================================================
function OpeningSplash({ onFinish, theme }) {
  const [stage, setStage] = useState('laptopOpen');

  useEffect(() => {
    const t1 = setTimeout(() => setStage('zoomScreen'), 750);
    const t2 = setTimeout(() => setStage('expandEye'), 1750);
    const t3 = setTimeout(() => setStage('slideOut'), 3100);
    const t4 = setTimeout(() => onFinish(), 3600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onFinish]);

  const isZoomed = stage === 'zoomScreen' || stage === 'expandEye' || stage === 'slideOut';
  const isExpanded = stage === 'expandEye' || stage === 'slideOut';
  const isSliding = stage === 'slideOut';

  return (
    <div
      style={{
        backgroundColor: theme.bgMain,
        transform: isSliding ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        transition: 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)'
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden select-none"
    >
      <style>{`
        @keyframes eyeScanMobileSafe {
          0%, 100% { transform: translateX(0px); }
          25% { transform: translateX(-3px); }
          65% { transform: translateX(3px); }
        }
        .splash-eye-active .eye-pupil-anim {
          animation: eyeScanMobileSafe 1.2s ease-in-out infinite;
        }
      `}</style>

      <div
        style={{
          transform: isZoomed ? 'scale(1.65) translateY(-10px)' : 'scale(1) translateY(0px)',
          opacity: isExpanded ? 0 : 1,
          transition: 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease'
        }}
        className="relative flex flex-col items-center justify-center pointer-events-none"
      >
        <div
          style={{
            backgroundColor: theme.bgCard,
            borderColor: theme.accent
          }}
          className="w-[270px] sm:w-[340px] h-[176px] sm:h-[216px] rounded-t-2xl border-4 shadow-2xl p-3 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between border-b pb-1.5" style={{ borderColor: theme.border }}>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <span className="font-mono text-[9px] font-extrabold opacity-75">~/function-c/desktop</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 my-auto px-2">
            <div className="flex flex-col items-center gap-1 opacity-80">
              <div style={{ color: theme.accentSoft }}>{ICONS.folderNum('01', 'w-7 h-7')}</div>
              <span className="font-mono text-[8px] font-bold">unit_01</span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div
                style={{
                  backgroundColor: '#ffffff',
                  color: '#285747'
                }}
                className="w-11 h-11 rounded-xl border-2 border-black flex items-center justify-center shadow-md"
              >
                {ICONS.crownEyeLogo('w-7 h-8', '#ffffff', '#285747', 'none')}
              </div>
              <span className="font-mono text-[9px] font-extrabold">FunctionC</span>
            </div>

            <div className="flex flex-col items-center gap-1 opacity-80">
              <div style={{ color: theme.tertiary }}>{ICONS.folderNum('03', 'w-7 h-7')}</div>
              <span className="font-mono text-[8px] font-bold">arrays</span>
            </div>
          </div>

          <div className="h-2 rounded-full opacity-25" style={{ backgroundColor: theme.border }} />
        </div>

        <div
          style={{ backgroundColor: theme.border }}
          className="w-[310px] sm:w-[390px] h-3.5 rounded-b-xl border-t-2 border-black/30 shadow-xl flex items-center justify-center"
        >
          <div className="w-12 h-1 rounded-full bg-black/30" />
        </div>
      </div>

      <div
        style={{
          opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? 'scale(1)' : 'scale(0.45)',
          transition: 'opacity 0.35s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
        }}
        className={`fixed inset-0 flex flex-col items-center justify-center pointer-events-none ${
          isExpanded ? 'splash-eye-active' : ''
        }`}
      >
        <div
          style={{
            backgroundColor: '#ffffff',
            color: '#285747'
          }}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-black flex items-center justify-center shadow-2xl"
        >
          {ICONS.crownEyeLogo('w-16 h-18', '#ffffff', '#285747', 'none')}
        </div>
        <div className="mt-4 font-extrabold text-2xl sm:text-3xl tracking-tight">
          Function<span className="italic">C</span>
        </div>
        <div className="mt-1 font-mono text-xs opacity-75">C Tracing, Arrays &amp; Systems Mastery</div>
      </div>

      <button
        type="button"
        onClick={onFinish}
        style={{
          backgroundColor: theme.bgCard,
          borderColor: theme.border
        }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[110] px-4 py-2 rounded-xl border text-xs font-mono font-bold shadow-lg"
      >
        Skip Intro
      </button>
    </div>
  );
}

// =========================================================================
// 2C. GUIDED INTERACTIVE SPOTLIGHT TOUR OVERLAY (MOBILE-SMOOTH)
// =========================================================================
const TOUR_STEPS = [
  {
    targetId: 'tour-nav',
    mobileTargetId: 'tour-mobile-nav',
    badge: 'STEP 01 / 05',
    title: 'Workspace Navigation',
    body: 'Switch seamlessly between Learn (structured folders & tracing drills), Compiler (live GCC & in-browser execution with .c / .exe downloads), Practice (randomized drills), and Notes (cheat sheets & Unit PDF exports).'
  },
  {
    targetId: 'tour-search',
    badge: 'STEP 02 / 05',
    title: 'Instant Search & Quick Continue',
    body: 'Filter any C topic, array memory rule, pointer trap, or keyword across all 4 units, or jump straight back into your next unfiled lesson sheet.'
  },
  {
    targetId: 'tour-units',
    badge: 'STEP 03 / 05',
    title: '4 Units Including Visual Arrays Lab',
    body: 'Explore Core Foundations (Unit 01), Data & Systems (Unit 02), our new interactive Arrays & Memory Lab (Unit 03), and Applied C Projects (Unit 04).'
  },
  {
    targetId: 'tour-sidebar-btn',
    badge: 'STEP 04 / 05',
    title: 'Directory & Progress Drawer',
    body: 'Open the slide-out drawer anytime to view your unit mastery percentages and jump directly to any module file.'
  },
  {
    targetId: 'tour-settings-btn',
    badge: 'STEP 05 / 05',
    title: 'Themes & Visual Presets',
    body: 'Customize your study environment with Botanical Cream, Persona Series, Minimalist, Seasonal, or Neon Cyber themes.'
  }
];

function GuidedTourOverlay({ isOpen, stepIdx, onNext, onPrev, onSkip, theme }) {
  const [rect, setRect] = useState(null);
  const current = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];

  useEffect(() => {
    if (!isOpen) return;
    let rafId = null;

    const findVisibleTarget = () => {
      const candidates = [current.mobileTargetId, current.targetId].filter(Boolean);
      for (const id of candidates) {
        const el = document.getElementById(id);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) return el;
        }
      }
      return document.getElementById(current.targetId);
    };

    const measureTarget = () => {
      const el = findVisibleTarget();
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        setRect(null);
        return;
      }
      setRect({
        top: Math.max(6, Math.round(r.top - 5)),
        left: Math.max(6, Math.round(r.left - 5)),
        width: Math.min(window.innerWidth - 12, Math.round(r.width + 10)),
        height: Math.min(window.innerHeight - 12, Math.round(r.height + 10))
      });
    };

    const initialEl = findVisibleTarget();
    if (initialEl) {
      const r = initialEl.getBoundingClientRect();
      if (r.top < 56 || r.bottom > window.innerHeight - 180) {
        initialEl.scrollIntoView({ behavior: 'auto', block: 'nearest' });
      }
    }
    measureTarget();

    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measureTarget();
      });
    };

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('scroll', scheduleMeasure, { passive: true, capture: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure, { capture: true });
    };
  }, [isOpen, stepIdx, current.targetId, current.mobileTargetId]);

  if (!isOpen) return null;

  const isLast = stepIdx >= TOUR_STEPS.length - 1;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const placeBelow = !rect || rect.top < vh * 0.45;
  const cardTop = rect
    ? placeBelow
      ? Math.min(vh - 245, rect.top + rect.height + 12)
      : Math.max(12, rect.top - 230)
    : Math.max(72, vh / 2 - 115);

  return (
    <div className="fixed inset-0 z-[90] pointer-events-auto touch-none">
      {rect ? (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            transform: `translate3d(${rect.left}px, ${rect.top}px, 0)`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
            borderRadius: '14px',
            boxShadow: '0 0 0 9999px rgba(4, 6, 10, 0.74)',
            border: `2px solid ${theme.accent}`,
            willChange: 'transform, width, height',
            transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), width 0.24s cubic-bezier(0.22, 1, 0.36, 1), height 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: 'none'
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/75 pointer-events-none" />
      )}

      <div
        style={{
          position: 'fixed',
          top: 0,
          left: '50%',
          transform: `translate3d(-50%, ${Math.round(cardTop)}px, 0)`,
          backgroundColor: theme.bgCard,
          borderColor: theme.accent,
          willChange: 'transform',
          transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)'
        }}
        className="w-[92vw] max-w-md rounded-2xl border-2 p-4 sm:p-5 shadow-2xl space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            style={{ backgroundColor: theme.accent, color: theme.isLight ? '#ffffff' : '#0f172a' }}
            className="px-2.5 py-0.5 rounded-md font-mono text-[10px] font-extrabold tracking-wider"
          >
            {current.badge}
          </span>
          <button
            type="button"
            onClick={onSkip}
            className="px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold text-slate-400 hover:text-white transition"
          >
            Skip Tour
          </button>
        </div>

        <div>
          <h3 className="font-extrabold text-base sm:text-lg text-white">{current.title}</h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-1">{current.body}</p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1">
            {TOUR_STEPS.map((_, i) => (
              <span
                key={i}
                style={{
                  width: i === stepIdx ? '18px' : '6px',
                  backgroundColor: i === stepIdx ? theme.accent : theme.border
                }}
                className="h-1.5 rounded-full transition-all duration-200"
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={onPrev}
                className="px-3 py-1.5 rounded-xl bg-[#0b0e14] border border-[#263147] text-xs font-mono font-bold text-slate-300 hover:text-white"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className="px-4 py-1.5 rounded-xl font-extrabold text-xs bg-cyan-400 text-slate-950 border border-black"
            >
              {isLast ? 'Finish Tour' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 2D. INTERACTIVE ARRAY VISUALIZER & TRACE TABLE LAB (UNIT 03)
// =========================================================================
function ArrayVisualLab({ visual }) {
  const [selectedCell, setSelectedCell] = useState(0);
  const [strideType, setStrideType] = useState(visual?.defaultType || 'int');
  const [selected2D, setSelected2D] = useState({ r: 0, c: 0 });
  const [digitInput, setDigitInput] = useState(visual?.defaultNumber || '1002');

  if (!visual) return null;

  if (visual.kind === 'memory1d') {
    const items = visual.items || [1, 2, 3, 4];
    const baseAddr = 0xfe10;
    const stride = strideType === 'int' ? 4 : strideType === 'double' ? 8 : 1;
    const currentAddr = '0x' + (baseAddr + selectedCell * stride).toString(16).toUpperCase();

    return (
      <div className="rounded-2xl bg-[#0b0e14] border-2 border-[#263147] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-xs font-extrabold uppercase text-cyan-300">
            {visual.title || 'Interactive 1D Array Contiguous Memory Map'}
          </div>
          {visual.allowTypeToggle !== false && (
            <div className="inline-flex rounded-lg border border-[#263147] bg-[#121722] p-0.5 font-mono text-[11px]">
              {[
                { id: 'int', label: 'int (4B)' },
                { id: 'char', label: 'char (1B)' },
                { id: 'double', label: 'double (8B)' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStrideType(t.id)}
                  className={`px-2 py-1 rounded-md font-bold transition ${
                    strideType === t.id ? 'bg-cyan-400 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs text-slate-400">
          Tap any cell below to inspect its subscript <code className="text-cyan-300">a[i]</code>, pointer equivalent{' '}
          <code className="text-cyan-300">*(a + i)</code>, and contiguous RAM address:
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {items.map((val, i) => {
            const addr = '0x' + (baseAddr + i * stride).toString(16).toUpperCase();
            const active = selectedCell === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedCell(i)}
                className={`rounded-xl border-2 p-2 text-center font-mono transition ${
                  active
                    ? 'bg-cyan-400/20 border-cyan-400 text-white shadow-md'
                    : 'bg-[#121722] border-[#263147] text-slate-300 hover:bg-[#182030]'
                }`}
              >
                <div className="text-[10px] text-slate-400">a[{i}]</div>
                <div className="text-sm sm:text-base font-extrabold my-0.5 text-cyan-300">{val}</div>
                <div className="text-[10px] text-rose-400 font-bold">{addr}</div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#121722] border border-[#263147] p-3 font-mono text-xs grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <span className="text-slate-400">Subscript / Pointer: </span>
            <span className="text-cyan-300 font-bold">
              a[{selectedCell}] &equiv; *(a + {selectedCell})
            </span>
          </div>
          <div>
            <span className="text-slate-400">Address (&amp;a[{selectedCell}]): </span>
            <span className="text-rose-400 font-bold">{currentAddr}</span>
          </div>
          <div>
            <span className="text-slate-400">Byte Offset: </span>
            <span className="text-emerald-300 font-bold">
              +{selectedCell * stride} bytes ({selectedCell} &times; {stride}B)
            </span>
          </div>
        </div>

        {visual.traceRows && (
          <div className="overflow-x-auto rounded-xl border border-[#263147]">
            <table className="w-full text-left font-mono text-[11px]">
              <thead className="bg-[#182030] text-slate-300 border-b border-[#263147]">
                <tr>
                  {visual.traceHeaders.map((h) => (
                    <th key={h} className="px-2.5 py-1.5 font-extrabold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263147]/60 bg-[#121722]/70">
                {visual.traceRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-2.5 py-1.5 ${
                          cell === 'True'
                            ? 'text-emerald-400 font-bold'
                            : cell === 'False'
                            ? 'text-rose-400 font-bold'
                            : 'text-slate-200'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (visual.kind === 'matrix2d') {
    const grid = visual.grid || [
      [0, 2, 0, 1, 0],
      [0, 3, 2, 1, 2],
      [3, 4, 4, 4, 2],
      [1, 3, 4, 5, 1]
    ];
    const rows = grid.length;
    const cols = grid[0].length;
    const linearOffset = selected2D.r * cols + selected2D.c;
    const hexAddr = '0x' + (0xfe10 + linearOffset * 4).toString(16).toUpperCase();

    return (
      <div className="rounded-2xl bg-[#0b0e14] border-2 border-[#263147] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-xs font-extrabold uppercase text-cyan-300">
            {visual.title || `2D Matrix (${rows}x${cols}) vs. Row-Major Linear RAM`}
          </div>
          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#182030] border border-[#263147] text-emerald-300">
            Selected: array[{selected2D.r}][{selected2D.c}] = {grid[selected2D.r][selected2D.c]} ({hexAddr})
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#121722] border border-[#263147] p-3">
            <div className="font-mono text-[10px] uppercase text-slate-400 mb-2">
              Logical 2D Grid View (Click a cell)
            </div>
            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex items-center gap-1.5 pl-12 text-[10px] text-slate-400">
                {Array.from({ length: cols }).map((_, c) => (
                  <div key={c} className="flex-1 text-center">
                    col {c}
                  </div>
                ))}
              </div>
              {grid.map((rowArr, r) => (
                <div key={r} className="flex items-center gap-1.5">
                  <span className="w-11 text-[10px] text-slate-400 shrink-0">row {r}</span>
                  {rowArr.map((val, c) => {
                    const isSel = selected2D.r === r && selected2D.c === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelected2D({ r, c })}
                        className={`flex-1 py-1.5 rounded-lg border font-bold text-center transition ${
                          isSel
                            ? 'bg-cyan-400 text-slate-950 border-black font-extrabold'
                            : 'bg-[#0b0e14] border-[#263147] text-slate-200 hover:bg-[#182030]'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#121722] border border-[#263147] p-3 flex flex-col justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-400 mb-2">
                Actual Row-Major Layout in RAM (Row 0 &rarr; Row {rows - 1})
              </div>
              <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                {grid.flatMap((rowArr, r) =>
                  rowArr.map((val, c) => {
                    const isSel = selected2D.r === r && selected2D.c === c;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onClick={() => setSelected2D({ r, c })}
                        className={`px-1.5 py-1 rounded border transition ${
                          isSel
                            ? 'bg-cyan-400 text-slate-950 border-black font-extrabold'
                            : 'bg-[#0b0e14] border-[#263147] text-slate-300'
                        }`}
                      >
                        [{r}][{c}]:{val}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-[#263147] font-mono text-[11px] text-slate-300">
              Linear Index = <span className="text-cyan-300">row &times; COLS + col</span> = {selected2D.r} &times; {cols} +{' '}
              {selected2D.c} = <span className="text-emerald-300 font-bold">#{linearOffset}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visual.kind === 'repeatedDigits') {
    const cleanDigits = (digitInput.replace(/[^0-9]/g, '') || '1002').slice(0, 8);
    const seen = new Array(10).fill(0);
    const trace = [];
    let numVal = parseInt(cleanDigits, 10);
    let isRepeating = 1;
    let iter = 1;
    while (numVal > 0 && iter <= 8) {
      const d = numVal % 10;
      seen[d] += 1;
      const cond = seen[d] > 1;
      if (cond) isRepeating = 0;
      trace.push({
        iter,
        inputBefore: numVal,
        digit: d,
        bucketAfter: seen[d],
        condStr: cond ? 'True' : 'False',
        flag: isRepeating
      });
      numVal = Math.floor(numVal / 10);
      iter++;
    }

    return (
      <div className="rounded-2xl bg-[#0b0e14] border-2 border-[#263147] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-xs font-extrabold uppercase text-cyan-300">
            Interactive Frequency Array &amp; Trace Table: seen_digit[10]
          </div>
          <div className="flex items-center gap-2 font-mono text-xs">
            <label htmlFor="digit-sim-input" className="text-slate-400">
              Test input:
            </label>
            <input
              id="digit-sim-input"
              type="text"
              value={digitInput}
              onChange={(e) => setDigitInput(e.target.value)}
              className="w-24 rounded-lg bg-[#121722] border border-[#263147] px-2 py-1 text-white font-bold focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 font-mono text-center">
          {seen.map((count, d) => (
            <div
              key={d}
              className={`rounded-xl border p-2 ${
                count > 1
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                  : count === 1
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : 'bg-[#121722] border-[#263147] text-slate-400'
              }`}
            >
              <div className="text-[10px]">[{d}]</div>
              <div className="text-sm font-extrabold">{count}</div>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#263147]">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-[#182030] text-slate-300 border-b border-[#263147]">
              <tr>
                <th className="px-2.5 py-1.5">Iter</th>
                <th className="px-2.5 py-1.5">input &gt; 0</th>
                <th className="px-2.5 py-1.5">number = input % 10</th>
                <th className="px-2.5 py-1.5">seen_digit[number]</th>
                <th className="px-2.5 py-1.5">seen_digit[number] &gt; 1</th>
                <th className="px-2.5 py-1.5">isRepeating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263147]/60 bg-[#121722]/70">
              {trace.map((r) => (
                <tr key={r.iter}>
                  <td className="px-2.5 py-1.5 text-slate-300">#{r.iter}</td>
                  <td className="px-2.5 py-1.5 text-emerald-400 font-bold">True ({r.inputBefore})</td>
                  <td className="px-2.5 py-1.5 text-cyan-300 font-bold">{r.digit}</td>
                  <td className="px-2.5 py-1.5 text-white font-bold">{r.bucketAfter}</td>
                  <td
                    className={`px-2.5 py-1.5 font-bold ${
                      r.condStr === 'True' ? 'text-rose-400' : 'text-slate-400'
                    }`}
                  >
                    {r.condStr}
                  </td>
                  <td className="px-2.5 py-1.5 text-amber-300 font-bold">{r.flag}</td>
                </tr>
              ))}
              <tr>
                <td className="px-2.5 py-1.5 text-slate-400">End</td>
                <td className="px-2.5 py-1.5 text-rose-400 font-bold">False (0 &gt; 0)</td>
                <td colSpan={4} className="px-2.5 py-1.5 text-cyan-300 font-bold">
                  Output: {isRepeating ? '"This number does not repeat digits."' : '"This number repeats digits."'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
}

// =========================================================================
// 3. LESSON & CCPROG1 / CCPROG2 TRACING BUILDERS
// =========================================================================
function buildTenLessonSteps(
  concept,
  code,
  output,
  blankPrompt,
  blankTemplate,
  tokens,
  answer,
  quizQ,
  quizCode,
  quizOpts,
  quizAns,
  quizExp,
  extraDrills = [],
  conceptVisual = null
) {
  const baseSteps = [
    { type: 'concept', concept, code, output, arrayVisual: conceptVisual },
    { type: 'build', prompt: blankPrompt, template: blankTemplate, tokens, answer },
    { type: 'quiz', question: quizQ, code: quizCode, options: quizOpts, answerIndex: quizAns, explanation: quizExp }
  ];

  const defaultTracingBank = [
    {
      type: 'quiz',
      question: 'Trace the loop header & trailing semicolon trap. What prints?',
      code: 'int i;\nfor (i = 0; i < 4; i++);\nprintf("%d\\n", i);',
      options: ['0 1 2 3', '4', '3', '0'],
      answerIndex: 1,
      explanation:
        'Step 1: i=0 (0<4 True) -> i++ | Step 2: i=1 (1<4 True) -> i++ | Step 3: i=2 (2<4 True) -> i++ | Step 4: i=3 (3<4 True) -> i++ | Step 5: i=4 (4<4 False -> Exit). Quick Exam Shortcut: A trailing semicolon on for(...); runs an empty body until the exit condition is False, so printf runs once with i = 4.'
    },
    {
      type: 'quiz',
      question: 'Trace C truthiness inside the loop. Which values of i print?',
      code: 'for (int i = 1; i <= 5; i++) {\n  if (i % 3) printf("%d ", i);\n}',
      options: ['3', '1 2 4 5', '1 3 5', '2 4'],
      answerIndex: 1,
      explanation:
        'i=1: 1%3=1 (True) -> prints 1 | i=2: 2%3=2 (True) -> prints 2 | i=3: 3%3=0 (False -> skips) | i=4: 4%3=1 (True) -> prints 4 | i=5: 5%3=2 (True) -> prints 5. Quick Exam Shortcut: In C, any non-zero value is True and 0 is False.'
    },
    {
      type: 'quiz',
      question: 'Trace the integer reversal accumulator step-by-step. What is r at the end?',
      code: 'int n = 1230, r = 0;\nwhile (n > 0) {\n  r = r * 10 + n % 10;\n  n /= 10;\n}\nprintf("%d\\n", r);',
      options: ['0321', '321', '123', '1230'],
      answerIndex: 1,
      explanation:
        'Iter 1 (n=1230>0 True): r=0*10+0=0, n=123 | Iter 2 (n=123>0 True): r=0*10+3=3, n=12 | Iter 3 (n=12>0 True): r=3*10+2=32, n=1 | Iter 4 (n=1>0 True): r=32*10+1=321, n=0 | Iter 5 (n=0>0 False -> Exit). Quick Exam Shortcut: Trailing zeros vanish in integer reversal!'
    },
    {
      type: 'quiz',
      question: 'Trace this 2x2 nested loop using the Clock Analogy (outer = hours, inner = minutes):',
      code: 'int count = 0;\nfor (int i = 1; i <= 2; i++) {\n  for (int j = 1; j <= 3; j++) {\n    if (i == j) count++;\n  }\n}\nprintf("%d\\n", count);',
      options: ['1', '2', '3', '6'],
      answerIndex: 1,
      explanation:
        'i=1: j=1 (1==1 True -> count=1), j=2 (False), j=3 (False) | i=2: j=1 (False), j=2 (2==2 True -> count=2), j=3 (False). Quick Exam Shortcut: i == j matches main-diagonal cells (1,1) and (2,2).'
    },
    {
      type: 'quiz',
      question: 'Evaluate the pointer expressions after reassignment:',
      code: 'int a = 4, b = 9;\nint *p = &a, *q = &b;\np = q;\n*p += 3;\nprintf("%d %d\\n", a, b);',
      options: ['7 9', '4 12', '7 12', '4 9'],
      answerIndex: 1,
      explanation:
        'Initially p->a, q->b. Executing p = q redirects p to point to b (without changing a!). Then *p += 3 adds 3 to b (9 + 3 = 12). Quick Exam Shortcut: p = q changes WHERE p points; *p = *q changes the VALUE at p.'
    },
    {
      type: 'quiz',
      question: 'Trace partial array initialization in C. What does arr[3] hold?',
      code: 'int arr[5] = {10, 20};\nprintf("%d %d\\n", arr[1], arr[3]);',
      options: ['20 0', '20 20', '10 0', 'Garbage value'],
      answerIndex: 0,
      explanation:
        'arr[0]=10, arr[1]=20, and all remaining elements arr[2..4] are automatically zero-initialized to 0 by the C standard.'
    },
    {
      type: 'quiz',
      question: 'In a 1-indexed N x N grid (N = 4), which condition selects the anti-diagonal (top-right to bottom-left)?',
      code: 'for (int i = 1; i <= 4; i++)\n  for (int j = 1; j <= 4; j++)\n    if (/* condition */) printf("*");',
      options: ['i == j', 'i + j == 5', 'i - j == 4', 'i * j == 4'],
      answerIndex: 1,
      explanation:
        'For N = 4, anti-diagonal cells are (1,4), (2,3), (3,2), (4,1) — every pair sums to N + 1 = 5. Quick Exam Shortcut: Anti-diagonal formula is i + j == N + 1.'
    },
    {
      type: 'quiz',
      question: 'Trace short-circuit evaluation with post-increment:',
      code: 'int x = 0, y = 5;\nif (x != 0 && ++y > 5) {\n  x = 1;\n}\nprintf("%d %d\\n", x, y);',
      options: ['0 5', '0 6', '1 6', '1 5'],
      answerIndex: 0,
      explanation:
        'Left side (x != 0) is False (0 != 0 is False), so && short-circuits immediately and NEVER evaluates ++y. Both x=0 and y=5 remain unchanged.'
    }
  ];

  const merged = [...baseSteps, ...extraDrills];
  let bankIdx = 0;
  while (merged.length < 11) {
    merged.push(defaultTracingBank[bankIdx % defaultTracingBank.length]);
    bankIdx++;
  }
  return merged;
}

function L(
  id,
  title,
  sym,
  xp,
  concept,
  code,
  output,
  blankPrompt,
  blankTemplate,
  tokens,
  answer,
  quizQ,
  quizCode,
  quizOpts,
  quizAns,
  quizExp,
  extraDrills = [],
  conceptVisual = null
) {
  return {
    id,
    title,
    sym,
    xp,
    steps: buildTenLessonSteps(
      concept,
      code,
      output,
      blankPrompt,
      blankTemplate,
      tokens,
      answer,
      quizQ,
      quizCode,
      quizOpts,
      quizAns,
      quizExp,
      extraDrills,
      conceptVisual
    )
  };
}

function P(id, title, sym, xp, tag, concept, sampleCode, sampleOutput, instructions, starterCode, defaultStdin, verifyStdin, verifyFn, verifyHint) {
  return {
    id,
    title,
    sym,
    xp,
    steps: [
      { type: 'concept', concept: `[${tag}] ${concept}`, code: sampleCode, output: sampleOutput },
      { type: 'compiler', instructions, starterCode, solutionCode: sampleCode, defaultStdin, verifyStdin, verifyFn, verifyHint }
    ]
  };
}

const UNIT_MACHINE_PROBLEMS = {
  unit_1: [
    {
      type: 'compiler',
      originLessonTitle: 'Unit 01 Machine Problem 1 — Order Pair & Range Sum',
      instructions:
        'Write a C program that reads two integers a and b using scanf(), swaps them via a pointer helper void orderPair(int *x, int *y) if *x > *y, and prints the inclusive sum of all integers from a to b (e.g. for 7 and 3 -> "3 to 7 sum = 25").',
      starterCode:
        '#include <stdio.h>\n\nvoid orderPair(int *x, int *y) {\n  if (*x > *y) {\n    int tmp = *x;\n    *x = *y;\n    *y = tmp;\n  }\n}\n\nint main(void) {\n  int a = 0, b = 0;\n  scanf("%d %d", &a, &b);\n  orderPair(&a, &b);\n  int sum = 0;\n  for (int i = a; i <= b; i++) {\n    sum += i;\n  }\n  printf("%d to %d sum = %d\\n", a, b, sum);\n  return 0;\n}',
      solutionCode:
        '#include <stdio.h>\n\nvoid orderPair(int *x, int *y) {\n  if (*x > *y) {\n    int tmp = *x;\n    *x = *y;\n    *y = tmp;\n  }\n}\n\nint main(void) {\n  int a = 0, b = 0;\n  scanf("%d %d", &a, &b);\n  orderPair(&a, &b);\n  int sum = 0;\n  for (int i = a; i <= b; i++) {\n    sum += i;\n  }\n  printf("%d to %d sum = %d\\n", a, b, sum);\n  return 0;\n}',
      defaultStdin: '7 3',
      verifyStdin: '7 3',
      verifyFn: (out) => out.includes('3') && out.includes('7') && out.includes('25'),
      verifyHint: 'For input "7 3", orderPair should swap them to 3 and 7 and output the sum 25.'
    },
    {
      type: 'compiler',
      originLessonTitle: 'Unit 01 Machine Problem 2 — Multiples Counter',
      instructions:
        'Write a C program that reads N and K, then counts how many numbers from 1 to N (inclusive) are divisible by K using a loop and modulo (%). Print "Count: <ans>". For N = 20, K = 3, output "Count: 6".',
      starterCode:
        '#include <stdio.h>\n\nint main(void) {\n  int n = 0, k = 1, count = 0;\n  scanf("%d %d", &n, &k);\n  for (int i = 1; i <= n; i++) {\n    if (k != 0 && i % k == 0) count++;\n  }\n  printf("Count: %d\\n", count);\n  return 0;\n}',
      solutionCode:
        '#include <stdio.h>\n\nint main(void) {\n  int n = 0, k = 1, count = 0;\n  scanf("%d %d", &n, &k);\n  for (int i = 1; i <= n; i++) {\n    if (k != 0 && i % k == 0) count++;\n  }\n  printf("Count: %d\\n", count);\n  return 0;\n}',
      defaultStdin: '20 3',
      verifyStdin: '20 3',
      verifyFn: (out) => out.includes('6'),
      verifyHint: 'For N = 20 and K = 3, there are 6 multiples (3, 6, 9, 12, 15, 18).'
    }
  ],
  unit_2: [
    {
      type: 'compiler',
      originLessonTitle: 'Unit 02 Machine Problem 1 — Dynamic Heap Array & Safe Max',
      instructions:
        'Using <stdlib.h>, read integer N, dynamically allocate an int array of size N with malloc(), read N integers into it, find the maximum value, print "Max: <val>", and free() the memory.',
      starterCode:
        '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n  int n = 0;\n  if (scanf("%d", &n) != 1 || n <= 0) return 0;\n  int *arr = malloc(n * sizeof(int));\n  if (arr == NULL) return 1;\n  for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n  int best = arr[0];\n  for (int i = 1; i < n; i++) {\n    if (arr[i] > best) best = arr[i];\n  }\n  printf("Max: %d\\n", best);\n  free(arr);\n  arr = NULL;\n  return 0;\n}',
      solutionCode:
        '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n  int n = 0;\n  if (scanf("%d", &n) != 1 || n <= 0) return 0;\n  int *arr = malloc(n * sizeof(int));\n  if (arr == NULL) return 1;\n  for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\n  int best = arr[0];\n  for (int i = 1; i < n; i++) {\n    if (arr[i] > best) best = arr[i];\n  }\n  printf("Max: %d\\n", best);\n  free(arr);\n  arr = NULL;\n  return 0;\n}',
      defaultStdin: '4\n-12 -4 -19 -7',
      verifyStdin: '4\n-12 -4 -19 -7',
      verifyFn: (out) => out.includes('-4'),
      verifyHint: 'For 4 negative numbers (-12, -4, -19, -7), Max should be -4.'
    },
    {
      type: 'compiler',
      originLessonTitle: 'Unit 02 Machine Problem 2 — Case-Insensitive Palindrome',
      instructions:
        'Read a single word into a char buffer, check whether it reads the same forwards and backwards (ignoring case with tolower() from <ctype.h>), and print "PALINDROME" or "NOT PALINDROME".',
      starterCode:
        '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\n\nint main(void) {\n  char word[64] = "";\n  scanf("%s", word);\n  int l = 0, r = (int)strlen(word) - 1;\n  int isPal = 1;\n  while (l < r) {\n    if (tolower(word[l]) != tolower(word[r])) { isPal = 0; break; }\n    l++; r--;\n  }\n  printf("%s\\n", isPal ? "PALINDROME" : "NOT PALINDROME");\n  return 0;\n}',
      solutionCode:
        '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>\n\nint main(void) {\n  char word[64] = "";\n  scanf("%s", word);\n  int l = 0, r = (int)strlen(word) - 1;\n  int isPal = 1;\n  while (l < r) {\n    if (tolower(word[l]) != tolower(word[r])) { isPal = 0; break; }\n    l++; r--;\n  }\n  printf("%s\\n", isPal ? "PALINDROME" : "NOT PALINDROME");\n  return 0;\n}',
      defaultStdin: 'RaceCar',
      verifyStdin: 'RaceCar',
      verifyFn: (out) => out.includes('PALINDROME') && !out.includes('NOT PALINDROME'),
      verifyHint: 'For input "RaceCar", print "PALINDROME".'
    }
  ],
  unit_3: [
    {
      type: 'compiler',
      originLessonTitle: 'Unit 03 Machine Problem 1 — CCPROG2 Repeated Digits Detector',
      instructions:
        'Using a 10-element frequency array int seen_digit[10] = {0};, read an integer from stdin and check if any digit repeats. Print "REPEATED" if any digit appears more than once, or "UNIQUE" otherwise (e.g., 1002 -> REPEATED).',
      starterCode:
        '#include <stdio.h>\n\nint main(void) {\n  int seen_digit[10] = {0};\n  int input = 0, repeated = 0;\n  scanf("%d", &input);\n  while (input > 0) {\n    int d = input % 10;\n    seen_digit[d]++;\n    if (seen_digit[d] > 1) repeated = 1;\n    input /= 10;\n  }\n  printf("%s\\n", repeated ? "REPEATED" : "UNIQUE");\n  return 0;\n}',
      solutionCode:
        '#include <stdio.h>\n\nint main(void) {\n  int seen_digit[10] = {0};\n  int input = 0, repeated = 0;\n  scanf("%d", &input);\n  while (input > 0) {\n    int d = input % 10;\n    seen_digit[d]++;\n    if (seen_digit[d] > 1) repeated = 1;\n    input /= 10;\n  }\n  printf("%s\\n", repeated ? "REPEATED" : "UNIQUE");\n  return 0;\n}',
      defaultStdin: '1002',
      verifyStdin: '1002',
      verifyFn: (out) => out.includes('REPEATED'),
      verifyHint: 'For 1002, digit 0 appears twice so output REPEATED.'
    },
    {
      type: 'compiler',
      originLessonTitle: 'Unit 03 Machine Problem 2 — 2D Matrix Row Sums',
      instructions:
        'Read a 2x3 integer matrix into int m[2][3]; and print the sum of each row on separate lines: "Row 1: <sum>" and "Row 2: <sum>". For {{1, 2, 3}, {4, 5, 6}}, print Row 1: 6 and Row 2: 15.',
      starterCode:
        '#include <stdio.h>\n\nint main(void) {\n  int m[2][3];\n  for (int i = 0; i < 2; i++) {\n    for (int j = 0; j < 3; j++) {\n      scanf("%d", &m[i][j]);\n    }\n  }\n  for (int i = 0; i < 2; i++) {\n    int sum = 0;\n    for (int j = 0; j < 3; j++) sum += m[i][j];\n    printf("Row %d: %d\\n", i + 1, sum);\n  }\n  return 0;\n}',
      solutionCode:
        '#include <stdio.h>\n\nint main(void) {\n  int m[2][3];\n  for (int i = 0; i < 2; i++) {\n    for (int j = 0; j < 3; j++) {\n      scanf("%d", &m[i][j]);\n    }\n  }\n  for (int i = 0; i < 2; i++) {\n    int sum = 0;\n    for (int j = 0; j < 3; j++) sum += m[i][j];\n    printf("Row %d: %d\\n", i + 1, sum);\n  }\n  return 0;\n}',
      defaultStdin: '1 2 3\n4 5 6',
      verifyStdin: '1 2 3\n4 5 6',
      verifyFn: (out) => out.includes('Row 1: 6') && out.includes('Row 2: 15'),
      verifyHint: 'Row 1 sum should be 6 and Row 2 sum should be 15.'
    }
  ]
};

// =========================================================================
// 4. COMPLETE C CURRICULUM (4 UNITS: UNIT 03 = VISUAL ARRAYS LAB, UNIT 04 = PROJECTS)
// =========================================================================
const MOCK_DATA = {
  curriculum: {
    id: 'c',
    name: 'C Programming',
    rootFolder: 'function-c/',
    tagline: 'Master C syntax, pointers, visual array memory labs, tracing traps & 10 applied projects.',
    units: [
      {
        id: 'unit_1',
        badge: 'UNIT 01',
        title: 'Core Foundations',
        subtitle: 'Syntax, data types, loops, call-by-functions, pointers & control flow',
        moduleIds: ['c_m1', 'c_m2', 'c_m3', 'c_m4', 'c_m5', 'c_m6']
      },
      {
        id: 'unit_2',
        badge: 'UNIT 02',
        title: 'Data, Memory & Systems',
        subtitle: 'Strings, functions, file I/O, structs, heap memory & problem solving',
        moduleIds: ['c_m7', 'c_m8', 'c_m9', 'c_m10', 'c_m11', 'c_m12', 'c_m13']
      },
      {
        id: 'unit_3',
        badge: 'UNIT 03',
        title: 'Arrays & Memory Lab',
        subtitle: 'Visual 1D/2D memory layouts, row-major traces, pointer arithmetic & CCPROG2 drills',
        moduleIds: ['c_m14_arr1d', 'c_m15_arr2d', 'c_m16_arrptr']
      },
      {
        id: 'unit_4',
        badge: 'UNIT 04',
        title: 'Applied C Projects',
        subtitle: '10 hands-on interactive programs built from structured scaffolding',
        moduleIds: ['c_m17_projects']
      }
    ],
    modules: [
      {
        id: 'c_m1',
        file: '01_getting_started.c',
        title: 'Getting Started',
        icon: 'fileCode',
        lessons: [
          L('c1', 'C Intro', 'main()', 20,
            'C is a fast, low-level systems language created by Dennis Ritchie. Every C program starts execution in the main() function.',
            '#include <stdio.h>\n\nint main(void) {\n  printf("Welcome to FunctionC!\\n");\n  return 0;\n}',
            'Welcome to FunctionC!',
            'Complete the entry point function signature for a C program.',
            '___ main(void) {\n  return 0;\n}', ['int', 'void', 'main', 'char'], ['int'],
            'Which function is the mandatory entry point of a standard C program?',
            'int main(void) {\n  return 0;\n}',
            ['start()', 'main()', 'init()', 'run()'], 1,
            'Every hosted C program begins execution at main().'),
          L('c2', 'C Get Started', 'gcc main.c', 20,
            'C is a compiled language. You write source code (.c) and compile it with GCC or Clang into an executable binary.',
            '#include <stdio.h>\nint main(void) {\n  printf("Compiled!\\n");\n  return 0;\n}',
            'Compiled!',
            'Include the standard input/output header file.',
            '___ <stdio.h>', ['#include', '#define', 'import', 'using'], ['#include'],
            'What does the C compiler translate your .c source file into?',
            'gcc app.c -o app',
            ['HTML markup', 'Machine code executable', 'JSON data', 'CSS stylesheet'], 1,
            'GCC compiles C source code into native machine code.'),
          L('c3', 'C Syntax', '; { }', 20,
            'Every statement in C ends with a semicolon (;). Curly braces { } group statements into code blocks.',
            '#include <stdio.h>\nint main(void) {\n  int x = 10;\n  printf("%d\\n", x);\n  return 0;\n}',
            '10',
            'Terminate the return statement properly.',
            'int main(void) {\n  return 0___\n}', [';', ':', '.', ','], [';'],
            'Spot the bug in this C snippet:',
            'int main(void) {\n  printf("Hi")\n  return 0;\n}',
            ['Missing semicolon after printf("Hi")', 'main cannot return 0', 'Quotes are invalid', 'Braces are wrong'], 0,
            'Every statement in C must end with a semicolon (;).'),
          L('c4', 'C Output', 'printf()', 20,
            'Use printf() from <stdio.h> to print text. Use \\n to insert a newline.',
            '#include <stdio.h>\nint main(void) {\n  printf("Line 1\\n");\n  printf("Line 2\\n");\n  return 0;\n}',
            'Line 1\nLine 2',
            'Print "Hello" followed by a newline.',
            '___("Hello\\n");', ['printf', 'print', 'echo', 'puts'], ['printf'],
            'What does \\n do inside a printf() string?',
            'printf("A\\nB");',
            ['Prints literal n', 'Inserts a new line', 'Inserts a tab', 'Ends the program'], 1,
            '\\n is the newline escape sequence.'),
          L('c5', 'C Comments', '// /* */', 20,
            'Single-line comments start with //. Multi-line comments are wrapped between /* and */. The compiler ignores them.',
            '#include <stdio.h>\nint main(void) {\n  // Single-line comment\n  /* Multi-line comment */\n  printf("Clean code!\\n");\n  return 0;\n}',
            'Clean code!',
            'Start a single-line comment.',
            '___ This is ignored by gcc', ['//', '#', '--', '<!--'], ['//'],
            'Which syntax creates a multi-line comment in C?',
            '/* note */',
            ['// ... //', '/* ... */', '# ... #', '<!-- ... -->'], 1,
            'C multi-line comments begin with /* and end with */.')
        ]
      },
      {
        id: 'c_m2',
        file: '02_variables_types.c',
        title: 'Variables & Types',
        icon: 'fileCode',
        lessons: [
          L('c6', 'C Variables', 'int x = 5;', 25,
            'Variables store data in memory. Declare them with a type, a name, and an optional initial value.',
            '#include <stdio.h>\nint main(void) {\n  int score = 95;\n  printf("Score: %d\\n", score);\n  return 0;\n}',
            'Score: 95',
            'Declare an integer variable named age set to 21.',
            '___ age = 21;', ['int', 'var', 'let', 'num'], ['int'],
            'Which format specifier prints an int in printf()?',
            'printf("%d", score);',
            ['%s', '%d', '%c', '%f'], 1,
            '%d (or %i) formats signed decimal integers.'),
          L('c7', 'C Data Types', 'int/float/char', 25,
            'Core C types include int (whole numbers), float/double (decimals), and char (single ASCII characters).',
            '#include <stdio.h>\nint main(void) {\n  int n = 7;\n  double pi = 3.14;\n  char grade = \'A\';\n  printf("%d %.2f %c\\n", n, pi, grade);\n  return 0;\n}',
            '7 3.14 A',
            'Declare a char variable storing the letter Z.',
            '___ letter = \'Z\';', ['char', 'string', 'int', 'byte'], ['char'],
            'Which quotes are used for a single char literal in C?',
            'char c = \'A\';',
            ['Double quotes "A"', 'Single quotes \'A\'', 'Backticks `A`', 'No quotes'], 1,
            'Single characters use single quotes; double quotes create a string.'),
          L('c8', 'C Type Conversion', '(float)a / b', 25,
            'Dividing two ints performs integer division. Cast one operand with (float) or (double) for decimal precision.',
            '#include <stdio.h>\nint main(void) {\n  int a = 5, b = 2;\n  double res = (double)a / b;\n  printf("%.1f\\n", res);\n  return 0;\n}',
            '2.5',
            'Explicitly cast a to float before dividing.',
            'float r = ___ a / b;', ['(float)', 'float()', 'as float', '<float>'], ['(float)'],
            'What is the output of: printf("%d", 5 / 2); ?',
            'printf("%d", 5 / 2);',
            ['2.5', '2', '3', 'Compiler error'], 1,
            'Integer division truncates the fractional part, yielding 2.'),
          L('c9', 'C Constants', 'const int MAX', 25,
            'Use the const keyword to make a variable read-only so it cannot be accidentally modified.',
            '#include <stdio.h>\nint main(void) {\n  const int MAX_HP = 100;\n  printf("Max HP: %d\\n", MAX_HP);\n  return 0;\n}',
            'Max HP: 100',
            'Make PI an unchangeable constant.',
            '___ float PI = 3.14f;', ['const', 'final', 'static', 'fixed'], ['const'],
            'What happens if you reassign a const variable?',
            'const int x = 5;\nx = 10;',
            ['It updates to 10', 'Compiler error', 'It becomes 0', 'Undefined warning only'], 1,
            'Modifying a const-qualified variable triggers a compile-time error.'),
          L('c10', 'C Operators', '+ - * / %', 25,
            'C provides arithmetic (+, -, *, /, %), comparison (==, !=, <, >), and logical (&&, ||, !) operators.',
            '#include <stdio.h>\nint main(void) {\n  int rem = 17 % 5;\n  printf("Remainder: %d\\n", rem);\n  return 0;\n}',
            'Remainder: 2',
            'Use the modulo operator to get the remainder of 10 divided by 3.',
            'int r = 10 ___ 3;', ['%', '/', '//', 'mod'], ['%'],
            'What is the value of 14 % 4?',
            'int x = 14 % 4;',
            ['3', '2', '4', '0'], 1,
            '4 goes into 14 three times (12) with a remainder of 2.'),
          L('c11', 'C Booleans', '<stdbool.h>', 25,
            'Include <stdbool.h> to use bool, true, and false. Under the hood, true is 1 and false is 0.',
            '#include <stdio.h>\n#include <stdbool.h>\nint main(void) {\n  bool ready = true;\n  printf("%d\\n", ready);\n  return 0;\n}',
            '1',
            'Include the standard boolean header.',
            '#include ___', ['<stdbool.h>', '<bool.h>', '<logic.h>', '<true.h>'], ['<stdbool.h>'],
            'What integer value does true print as with %d?',
            'bool ok = true;\nprintf("%d", ok);',
            ['true', '1', '0', '-1'], 1,
            'In C, true evaluates to 1 and false evaluates to 0.')
        ]
      },
      {
        id: 'c_m3',
        file: '03_loops.c',
        title: 'Loops & Trace Traps',
        icon: 'fileCode',
        lessons: [
          L('c12', 'C While Loop & Digit Reversal', 'while (cond)', 25,
            'A while loop checks its condition before every iteration. In CCPROG1 digit-reversal problems (r = r * 10 + n % 10; n /= 10;), leading/trailing zeros vanish and n terminates at 0.',
            '#include <stdio.h>\nint main(void) {\n  int i = 1;\n  while (i <= 3) {\n    printf("%d ", i);\n    i++;\n  }\n  return 0;\n}',
            '1 2 3 ',
            'Repeat while count is greater than 0.',
            '___ (count > 0) {\n  count--;\n}', ['while', 'for', 'do', 'until'], ['while'],
            'How many times does this while loop run?',
            'int i = 0;\nwhile (i < 3) { i++; }',
            ['2', '3', '4', '0'], 1,
            'It executes for i = 0 (True), i = 1 (True), i = 2 (True), then exits when i = 3 (3 < 3 False).'),
          L('c13', 'C Do-While Loop', 'do { } while ();', 25,
            'A do...while loop executes its body at least once before checking the condition at the bottom.',
            '#include <stdio.h>\nint main(void) {\n  int n = 5;\n  do {\n    printf("Ran once: %d\\n", n);\n  } while (n < 3);\n  return 0;\n}',
            'Ran once: 5',
            'End the do...while loop with the condition check.',
            'do {\n  tries++;\n} ___ (tries < 3);', ['while', 'until', 'for', 'if'], ['while'],
            'How many times does a do...while loop run if its condition is initially false?',
            'int x = 10;\ndo { printf("%d", x); } while (x < 5);',
            ['0 times', '1 time', 'Infinite times', 'Compiler error'], 1,
            'Because the condition is checked after the body, do...while always runs at least once.'),
          L('c14', 'C For Loop & Semicolon Trap', 'for (i=0; i<n; i++)', 25,
            'A trailing semicolon on for (...); creates an empty body ({}). The counter advances until the condition becomes False, and the statement below runs once with the exit value.',
            '#include <stdio.h>\nint main(void) {\n  for (int i = 0; i < 4; i++) {\n    printf("%d ", i);\n  }\n  return 0;\n}',
            '0 1 2 3 ',
            'Increment i by 1 on each iteration.',
            'for (int i = 0; i < 5; ___) { }', ['i++', 'i--', 'i==', 'i+'], ['i++'],
            'Watch the != step trap: what happens in for (int i = 10; i != 0; i -= 3)?',
            'for (int i = 10; i != 0; i -= 3) {\n  printf("%d ", i);\n}',
            ['Stops at 1', 'Stops at 0', 'Infinite loop (steps 10 -> 7 -> 4 -> 1 -> -2...)', 'Compiler error'], 2,
            '10 -> 7 -> 4 -> 1 -> -2 steps right past 0, so i != 0 stays True forever!'),
          L('c15', 'C Break, Continue & Nested Grids', 'break / continue', 25,
            'In nested loops (Clock Analogy), the outer loop pauses while the inner loop completes a full cycle. break exits the innermost loop; continue skips to the next iteration.',
            '#include <stdio.h>\nint main(void) {\n  for (int i = 1; i <= 4; i++) {\n    if (i == 2) continue;\n    printf("%d ", i);\n  }\n  return 0;\n}',
            '1 3 4 ',
            'Skip the current iteration when i equals 3.',
            'if (i == 3) ___;', ['continue', 'break', 'skip', 'pass'], ['continue'],
            'What does this loop print?',
            'for (int i = 0; i < 5; i++) {\n  if (i == 2) break;\n  printf("%d", i);\n}',
            ['01', '012', '0134', '01234'], 0,
            'When i reaches 2, break exits the loop immediately before printing 2.')
        ]
      },
      {
        id: 'c_m4',
        file: '04_call_by_functions.c',
        title: 'Call By Functions',
        icon: 'fileCode',
        lessons: [
          L('c16', 'Call By Value', 'void add(int x)', 30,
            'In Call By Value, C copies the argument value into the function parameter. Modifying the parameter inside the function does NOT change the caller variable.',
            '#include <stdio.h>\nvoid tryDouble(int x) {\n  x = x * 2;\n}\nint main(void) {\n  int n = 10;\n  tryDouble(n);\n  printf("n is still: %d\\n", n);\n  return 0;\n}',
            'n is still: 10',
            'Call tryDouble passing variable n by value.',
            'int n = 10;\ntryDouble(___);', ['n', '&n', '*n', 'int n'], ['n'],
            'In Call By Value, what happens to the original variable in main() when the parameter is modified?',
            'void f(int a) { a = 99; }\nint main(void) { int x = 5; f(x); printf("%d", x); }',
            ['x becomes 99', 'x remains 5 because a is a local copy', 'Compiler error', 'x becomes 0'], 1,
            'Call By Value passes a copy, leaving the caller variable untouched.'),
          L('c17', 'Call By Reference', 'void swap(int *a, int *b)', 35,
            'C simulates Call By Reference by passing variable addresses (&x) into pointer parameters (int *a), allowing the function to mutate the caller variables directly.',
            '#include <stdio.h>\nvoid swap(int *a, int *b) {\n  int tmp = *a;\n  *a = *b;\n  *b = tmp;\n}\nint main(void) {\n  int x = 3, y = 9;\n  swap(&x, &y);\n  printf("%d %d\\n", x, y);\n  return 0;\n}',
            '9 3',
            'Pass the addresses of x and y into swap().',
            'swap(___x, &y);', ['&', '*', '->', '%'], ['&'],
            'What does swap(&x, &y) print when x = 3 and y = 9?',
            'void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }',
            ['3 9', '9 3', '3 3', '9 9'], 1,
            'Dereferencing *a and *b swaps the actual values stored in x and y.'),
          L('c18', 'Const Pointer Parameters', 'const int *arr', 30,
            'Use const pointer parameters (const int *p) when passing data by address for efficiency while guaranteeing the function cannot accidentally modify it.',
            '#include <stdio.h>\nint readFirst(const int *arr) {\n  return arr[0];\n}\nint main(void) {\n  int nums[2] = {42, 99};\n  printf("%d\\n", readFirst(nums));\n  return 0;\n}',
            '42',
            'Protect the pointer parameter from modification.',
            'void inspect(___ int *data) {\n  printf("%d", *data);\n}', ['const', 'static', 'void', 'final'], ['const'],
            'Why use const int *p in a function parameter?',
            'int sum(const int *arr, int n);',
            ['To prevent accidental writes to caller data', 'To allocate heap memory', 'To allow division by zero', 'It has no effect'], 0,
            'const int *p enforces read-only access through pointer p.')
        ]
      },
      {
        id: 'c_m5',
        file: '05_pointers.c',
        title: 'Pointers & Indirection',
        icon: 'fileCode',
        lessons: [
          L('c19', 'Memory Addresses', '&var / %p', 30,
            'Every variable lives at a byte address in RAM. Use the address-of operator (&) to inspect a variable\'s address.',
            '#include <stdio.h>\nint main(void) {\n  int score = 100;\n  printf("Addr: %p\\n", (void*)&score);\n  return 0;\n}',
            'Addr: 0x7ffee4b2c8ac',
            'Obtain the memory address of score.',
            'printf("%p", (void*)___score);', ['&', '*', '%', '#'], ['&'],
            'Which operator retrieves the memory address of a variable?',
            'int *p = &x;',
            ['*', '&', '->', '::'], 1,
            'The unary & operator yields the memory address of its operand.'),
          L('c20', 'Pointer Declaration & Dereference', 'int *p = &x', 30,
            'A pointer variable stores a memory address. Use *p (dereference) to read or write the value at that address.',
            '#include <stdio.h>\nint main(void) {\n  int x = 12;\n  int *p = &x;\n  *p = 50;\n  printf("%d\\n", x);\n  return 0;\n}',
            '50',
            'Dereference pointer p to assign 75 to x.',
            '___p = 75;', ['*', '&', '->', '@'], ['*'],
            'What does *p += *q do when p = &a (a=5) and q = &b (b=8)?',
            'int a = 5, b = 8;\nint *p = &a, *q = &b;\n*p += *q;\nprintf("%d %d", a, b);',
            ['5 8', '13 8', '5 13', '13 13'], 1,
            '*p += *q adds the value pointed to by q (8) into the variable pointed to by p (a), making a = 13 while b stays 8.'),
          L('c21', 'Pointer Arithmetic', '*(arr + i)', 35,
            'Adding 1 to an int* advances the address by sizeof(int) bytes—pointing directly to the next array element.',
            '#include <stdio.h>\nint main(void) {\n  int a[3] = {10, 20, 30};\n  int *p = a;\n  printf("%d\\n", *(p + 2));\n  return 0;\n}',
            '30',
            'Read the second element using pointer arithmetic.',
            'int second = *(p + ___);', ['1', '2', '0', '4'], ['1'],
            'What is *(p + 2) when p points to {10, 20, 30}?',
            'int a[3] = {10, 20, 30};\nint *p = a;\nprintf("%d", *(p + 2));',
            ['10', '20', '30', '12'], 2,
            '*(p + 2) is identical to a[2], which is 30.'),
          L('c22', 'Pointer to Pointer', 'int **pp', 35,
            'A double pointer (int **pp) stores the address of another pointer, useful for modifying pointer targets in functions.',
            '#include <stdio.h>\nint main(void) {\n  int v = 8;\n  int *p = &v;\n  int **pp = &p;\n  printf("%d\\n", **pp);\n  return 0;\n}',
            '8',
            'Declare a pointer to an int pointer.',
            'int ___pp = &p;', ['**', '*', '&&', '->'], ['**'],
            'What does **pp evaluate to in the example?',
            'int v = 8; int *p = &v; int **pp = &p;',
            ['Address of p', 'Address of v', '8', '0'], 2,
            'Single dereference *pp yields p; double dereference **pp yields v (8).')
        ]
      },
      {
        id: 'c_m6',
        file: '06_control_flow.c',
        title: 'Control Flow',
        icon: 'fileCode',
        lessons: [
          L('c23', 'C If...Else & Truthiness', 'if / else if / else', 25,
            'Use if, else if, and else to branch program execution. Remember: in C, any non-zero integer is True and 0 is False.',
            '#include <stdio.h>\nint main(void) {\n  int hp = 0;\n  if (hp > 0) printf("Alive\\n");\n  else printf("KO\\n");\n  return 0;\n}',
            'KO',
            'Write the fallback branch when the if condition is false.',
            'if (x > 5) {\n  printf("Big");\n} ___ {\n  printf("Small");\n}', ['else', 'otherwise', 'elif', 'default'], ['else'],
            'What is printed when x = 10?',
            'if (x > 10) printf("A");\nelse if (x == 10) printf("B");\nelse printf("C");',
            ['A', 'B', 'C', 'Nothing'], 1,
            'x > 10 is False, so else if (x == 10) is True and prints B.'),
          L('c24', 'C Switch Statement', 'switch / case', 25,
            'switch selects a branch matching an integer or char value. Always end cases with break to prevent fall-through.',
            '#include <stdio.h>\nint main(void) {\n  int day = 2;\n  switch (day) {\n    case 1: printf("Mon\\n"); break;\n    case 2: printf("Tue\\n"); break;\n    default: printf("Other\\n");\n  }\n  return 0;\n}',
            'Tue',
            'Prevent fall-through at the end of case 1.',
            'case 1:\n  printf("One");\n  ___;', ['break', 'stop', 'exit', 'end'], ['break'],
            'What happens if break is omitted in a switch case?',
            'case 1: printf("A");\ncase 2: printf("B"); break;',
            ['Syntax error', 'Execution falls through into case 2', 'Loop restarts', 'Nothing prints'], 1,
            'Without break, C continues executing subsequent cases.'),
          L('c25', 'Ternary Operator', 'cond ? a : b', 25,
            'The ternary operator (cond ? expr1 : expr2) is a concise inline conditional expression.',
            '#include <stdio.h>\nint main(void) {\n  int n = 7;\n  printf("%s\\n", (n % 2 == 0) ? "Even" : "Odd");\n  return 0;\n}',
            'Odd',
            'Complete the ternary expression.',
            'int max = (a > b) ___ a : b;', ['?', ':', '&&', '=='], ['?'],
            'What does (5 > 3) ? 10 : 20 evaluate to?',
            'int r = (5 > 3) ? 10 : 20;',
            ['10', '20', '1', '0'], 0,
            'Since 5 > 3 is True, the ternary returns the first branch (10).')
        ]
      },
      {
        id: 'c_m7',
        file: '07_strings_io.c',
        title: 'Strings & User Input',
        icon: 'fileCode',
        lessons: [
          L('c27', 'C Strings & Null Terminator', 'char s[]', 30,
            'In C, strings do not exist as a primitive type—they are char arrays terminated by a null byte (\\0). Functions like strlen(), strcpy(), strcat(), and strcmp() scan until \\0.',
            '#include <stdio.h>\nint main(void) {\n  char name[] = "FunctionC";\n  printf("Hi %s!\\n", name);\n  return 0;\n}',
            'Hi FunctionC!',
            'Print a string using the correct format specifier.',
            'printf("___\\n", name);', ['%s', '%d', '%c', '%f'], ['%s'],
            'What does printf("%s", s) print if s = {\'H\', \'i\', \'\\0\', \'!\', \'\\0\'}?',
            'char s[] = {\'H\', \'i\', \'\\0\', \'!\', \'\\0\'};\nprintf("%s", s);',
            ['Hi!', 'Hi', 'Hi\\0!', 'Compiler error'], 1,
            'printf("%s") stops scanning as soon as it encounters the first \\0 terminator.'),
          L('c28', 'C User Input', 'scanf() & fgets()', 30,
            'Use scanf() to read formatted numbers and fgets() to safely read full lines of text with spaces.',
            '#include <stdio.h>\nint main(void) {\n  int age = 20;\n  printf("Age: %d\\n", age);\n  return 0;\n}',
            'Age: 20',
            'Pass the memory address of num to scanf.',
            'scanf("%d", ___num);', ['&', '*', '$', '@'], ['&'],
            'Why does scanf("%d", &x) need the & operator?',
            'scanf("%d", &x);',
            ['To multiply x', 'To pass x\'s memory address so scanf can write to it', 'To cast x', 'It is optional'], 1,
            'scanf needs the pointer (&x) to store the input directly in x.')
        ]
      },
      {
        id: 'c_m8',
        file: '08_functions.c',
        title: 'C Functions & Recursion',
        icon: 'fileCode',
        lessons: [
          L('c29', 'Function Prototypes', 'int add(int a, int b);', 30,
            'A function declaration (prototype) informs the compiler of a function\'s return type and parameters before it is defined below main().',
            '#include <stdio.h>\nint add(int a, int b);\nint main(void) {\n  printf("%d\\n", add(4, 6));\n  return 0;\n}\nint add(int a, int b) { return a + b; }',
            '10',
            'End a function prototype declaration properly.',
            'int multiply(int a, int b)___', [';', '{', ':', '.'], [';'],
            'What does add(3, 5) return?',
            'int add(int a, int b) { return a + b; }',
            ['35', '8', '15', '0'], 1,
            '3 + 5 evaluates to 8.'),
          L('c30', 'Scope & Math Library', '<math.h> sqrt()', 30,
            'Variables declared inside a function are local to it. Include <math.h> for sqrt(), pow(), ceil(), and floor().',
            '#include <stdio.h>\n#include <math.h>\nint main(void) {\n  printf("%.0f\\n", sqrt(64));\n  return 0;\n}',
            '8',
            'Include the standard C math library.',
            '#include ___', ['<math.h>', '<calc.h>', '<cmath>', '<num.h>'], ['<math.h>'],
            'What does sqrt(16) return?',
            'double r = sqrt(16);',
            ['4.0', '8.0', '256.0', '2.0'], 0,
            'sqrt() computes the square root as a double (4.0).'),
          L('c31', 'C Recursion', 'fact(n - 1)', 35,
            'A recursive function calls itself until it reaches a base case that stops the recursion.',
            '#include <stdio.h>\nint fact(int n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}\nint main(void) {\n  printf("%d\\n", fact(4));\n  return 0;\n}',
            '24',
            'Provide the recursive call for factorial.',
            'return n * ___(n - 1);', ['fact', 'main', 'return', 'loop'], ['fact'],
            'Trace fact(4) step-by-step: 4 * fact(3) -> 4 * 3 * fact(2) -> 4 * 3 * 2 * fact(1). What is returned?',
            'int fact(int n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}',
            ['10', '24', '12', '6'], 1,
            'Base case fact(1)=1 -> fact(2)=2 -> fact(3)=6 -> fact(4)=24.')
        ]
      },
      {
        id: 'c_m9',
        file: '09_files.c',
        title: 'C Files',
        icon: 'fileCode',
        lessons: [
          L('c32', 'C Create & Open Files', 'fopen("w")', 30,
            'Use FILE *fptr = fopen("name.txt", "w"); to create or open a file. Always call fclose(fptr) when finished.',
            '#include <stdio.h>\nint main(void) {\n  printf("File handle workflow ready!\\n");\n  return 0;\n}',
            'File handle workflow ready!',
            'Open a file in write mode.',
            'FILE *f = fopen("data.txt", ___);', ['"w"', '"r"', '"x"', '"c"'], ['"w"'],
            'Which function releases a FILE handle back to the OS?',
            'fclose(f);',
            ['fend()', 'fclose()', 'free()', 'fstop()'], 1,
            'Always close opened files with fclose() to flush buffers and avoid leaks.'),
          L('c33', 'C Write & Append Files', 'fprintf()', 30,
            'Use fprintf(fptr, ...) to write formatted text to a file. Use mode "a" to append without overwriting.',
            '#include <stdio.h>\nint main(void) {\n  printf("Wrote: Score: 100\\n");\n  return 0;\n}',
            'Wrote: Score: 100',
            'Write formatted text to file pointer f.',
            '___(f, "Hello File\\n");', ['fprintf', 'printf', 'fwritef', 'fput'], ['fprintf'],
            'Which fopen mode appends to the end of an existing file?',
            'fopen("log.txt", "a");',
            ['"w"', '"r"', '"a"', '"p"'], 2,
            '"a" opens a file in append mode without erasing existing contents.'),
          L('c34', 'C Read Files', 'fgets()', 30,
            'Open a file with mode "r" and read lines safely using fgets(buffer, sizeof(buffer), fptr).',
            '#include <stdio.h>\nint main(void) {\n  char line[64] = "Loaded from file!";\n  printf("%s\\n", line);\n  return 0;\n}',
            'Loaded from file!',
            'Open a file in read mode.',
            'FILE *f = fopen("notes.txt", ___);', ['"r"', '"w"', '"a"', '"o"'], ['"r"'],
            'What does fopen("missing.txt", "r") return if the file does not exist?',
            'FILE *f = fopen("missing.txt", "r");',
            ['0', 'NULL', '-1', 'Creates the file'], 1,
            'fopen() returns NULL when opening fails, so always check if (f == NULL).')
        ]
      },
      {
        id: 'c_m10',
        file: '10_structures.c',
        title: 'C Structures',
        icon: 'fileCode',
        lessons: [
          L('c35', 'C Structures', 'struct Hero', 30,
            'A struct groups related variables of different types under a single name. Access members with the dot (.) operator.',
            '#include <stdio.h>\nstruct Hero { int hp; char rank; };\nint main(void) {\n  struct Hero h = {100, \'S\'};\n  printf("HP:%d Rank:%c\\n", h.hp, h.rank);\n  return 0;\n}',
            'HP:100 Rank:S',
            'Access the hp member of struct variable h.',
            'printf("%d", h___hp);', ['.', '->', '::', ':'], ['.'],
            'Which operator accesses a member of a struct value?',
            'h.hp = 120;',
            ['->', '.', '::', '*'], 1,
            'Use the dot operator (.) on struct values and (->) on struct pointers.'),
          L('c36', 'C Structs & Pointers', 'ptr->hp', 35,
            'When you have a pointer to a struct, use the arrow operator (->) to access its members cleanly.',
            '#include <stdio.h>\nstruct Hero { int hp; };\nint main(void) {\n  struct Hero h = {80};\n  struct Hero *p = &h;\n  p->hp = 100;\n  printf("%d\\n", h.hp);\n  return 0;\n}',
            '100',
            'Use the arrow operator to read hp through pointer p.',
            'int v = p___hp;', ['->', '.', '*', '&'], ['->'],
            'p->hp is shorthand for which expression?',
            'p->hp',
            ['*p.hp', '(*p).hp', '&p.hp', 'p.*hp'], 1,
            'p->hp dereferences p and accesses hp: (*p).hp.'),
          L('c37', 'C typedef & Unions', 'typedef struct', 30,
            'typedef creates a clean alias for a type so you can write Vec2 instead of struct Vec2 everywhere.',
            '#include <stdio.h>\ntypedef struct { int x, y; } Vec2;\nint main(void) {\n  Vec2 v = {3, 7};\n  printf("%d %d\\n", v.x, v.y);\n  return 0;\n}',
            '3 7',
            'Create a type alias named u32 for unsigned int.',
            '___ unsigned int u32;', ['typedef', 'alias', 'using', 'define'], ['typedef'],
            'What does typedef do?',
            'typedef unsigned int uint;',
            ['Creates a new type alias', 'Allocates memory', 'Defines a constant', 'Imports a header'], 0,
            'typedef gives an existing type a shorter, cleaner name.')
        ]
      },
      {
        id: 'c_m11',
        file: '11_memory.c',
        title: 'C Memory',
        icon: 'fileCode',
        lessons: [
          L('c38', 'Stack vs Heap & malloc', 'malloc / calloc', 35,
            'Local variables live on the Stack. Dynamic memory lives on the Heap via <stdlib.h> using malloc() and calloc().',
            '#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n  int *arr = calloc(3, sizeof(int));\n  printf("%d\\n", arr[0]);\n  free(arr);\n  return 0;\n}',
            '0',
            'Allocate space for 5 ints using malloc.',
            'int *p = ___(5 * sizeof(int));', ['malloc', 'alloc', 'new', 'heap'], ['malloc'],
            'What is the key difference between calloc() and malloc()?',
            'int *a = calloc(4, sizeof(int));',
            ['calloc initializes all bytes to 0', 'calloc is only for chars', 'malloc frees automatically', 'No difference'], 0,
            'calloc() zeroes out the allocated memory, whereas malloc() leaves garbage values.'),
          L('c39', 'C Reallocate Memory', 'realloc()', 35,
            'Use realloc(ptr, newSize) to resize an existing heap allocation while preserving its contents.',
            '#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n  int *a = malloc(2 * sizeof(int));\n  a[0] = 7;\n  a = realloc(a, 4 * sizeof(int));\n  printf("%d\\n", a[0]);\n  free(a);\n  return 0;\n}',
            '7',
            'Resize heap buffer a to hold 10 ints.',
            'int *tmp = ___(a, 10 * sizeof(int));', ['realloc', 'resize', 'malloc', 'grow'], ['realloc'],
            'Why should you assign realloc() to a temporary pointer first?',
            'int *tmp = realloc(a, sz);',
            ['If realloc fails and returns NULL, you do not lose the original pointer', 'realloc is slower otherwise', 'C forbids reassigning a', 'It doubles the size'], 0,
            'Overwriting a directly with NULL would leak the original memory block.'),
          L('c40', 'C Deallocate Memory', 'free(ptr)', 35,
            'Always call free(ptr) when done with heap memory, then set ptr = NULL to prevent dangling pointers.',
            '#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n  int *p = malloc(sizeof(int));\n  *p = 5;\n  free(p);\n  p = NULL;\n  printf("Freed safely!\\n");\n  return 0;\n}',
            'Freed safely!',
            'Release the heap memory pointed to by p.',
            '___(p);\np = NULL;', ['free', 'delete', 'drop', 'clear'], ['free'],
            'What happens if you forget to call free() on heap allocations?',
            'int *p = malloc(1024);',
            ['Memory leak', 'Compiler error', 'Faster runtime', 'Automatic GC'], 0,
            'Unfreed heap memory causes a memory leak.')
        ]
      },
      {
        id: 'c_m12',
        file: '12_errors.c',
        title: 'C Errors & Debugging',
        icon: 'fileCode',
        lessons: [
          L('c41', 'Compile vs Runtime Errors', 'Safe Bounds', 30,
            'Compile-time errors stop GCC from building. Runtime errors (division by zero, out-of-bounds access) crash while running.',
            '#include <stdio.h>\nint main(void) {\n  int denom = 2;\n  if (denom != 0) printf("%d\\n", 10 / denom);\n  return 0;\n}',
            '5',
            'Guard against division by zero.',
            'if (denom ___ 0) { res = 10 / denom; }', ['!=', '==', '=', '<>'], ['!='],
            'Dividing an integer by 0 is what kind of error?',
            'int x = 10 / 0;',
            ['Runtime error (crash / UB)', 'Logic success', 'Warning only', 'Linker error'], 0,
            'Integer division by zero triggers a runtime crash.'),
          L('c42', 'C NULL & Debugging Labs', 'if (p == NULL)', 35,
            'Spot common CCPROG1 debugging traps: uninitialized accumulators, integer division in tiered fee formulas (e.g. mins / 60 instead of mins / 60.0), and missing newline prints between pyramid rows.',
            '#include <stdio.h>\nint main(void) {\n  int *p = NULL;\n  if (p == NULL) printf("Pointer is NULL\\n");\n  return 0;\n}',
            'Pointer is NULL',
            'Check if pointer p is NULL.',
            'if (p == ___) return 1;', ['NULL', '0x1', 'empty', 'none'], ['NULL'],
            'In a Parking Fee debugging problem, why does double hours = 90 / 60; cause a bug?',
            'int mins = 90;\ndouble hours = mins / 60;',
            ['90 / 60 performs integer division yielding 1.0 instead of 1.5', 'double cannot store 90', '60 is out of range', 'Syntax error'], 0,
            'Both mins and 60 are ints, so 90 / 60 truncates to 1 before assigning to double. Use mins / 60.0.')
        ]
      },
      {
        id: 'c_m13',
        file: '13_problem_solving.c',
        title: 'C Problem Solving',
        icon: 'fileCode',
        lessons: [
          L('c43', 'Plan -> Logic -> Edge Cases', 'n == 0 / NULL', 35,
            'Break problems into clear steps, handle edge cases (empty arrays, negative values, NULL pointers), and verify with trace tables.',
            '#include <stdio.h>\nint sumArr(const int *a, int n) {\n  if (!a || n <= 0) return 0;\n  int s = 0;\n  for (int i = 0; i < n; i++) s += a[i];\n  return s;\n}\nint main(void) {\n  printf("%d\\n", sumArr(NULL, 0));\n  return 0;\n}',
            '0',
            'Guard against a NULL pointer or non-positive length.',
            'if (a == NULL ___ n <= 0) return 0;', ['||', '&&', '!', '=='], ['||'],
            'Why initialize best = a[0] instead of 0 when finding the max of an array?',
            'int a[] = {-10, -3, -7};',
            ['Faster', 'Works even when all elements are negative', '0 is invalid in C', 'Saves RAM'], 1,
            'If all values are negative, initializing to 0 would wrongly return 0.')
        ]
      },

      // ===================================================================
      // UNIT 03: ARRAYS & MEMORY LAB (VISUALIZERS + TRACE TABLES + DRILLS)
      // ===================================================================
      {
        id: 'c_m14_arr1d',
        file: '14_arrays_1d_memory.c',
        title: '1D Arrays & Contiguous RAM',
        icon: 'fileCode',
        lessons: [
          L(
            'arr1',
            '1D Declaration, Zero-Fill & Bounds',
            'int a[8] = {2, 2};',
            35,
            'Unlike scalar variables (int, float, char), an array is an aggregate, homogeneous collection stored in contiguous RAM. An array of size N is indexed from 0 to N - 1. If an initializer provides fewer than N values, C fills the rest with 0—and you cannot assign arr1 = arr2 directly.',
            '#include <stdio.h>\n#define N 8\nint main(void) {\n  int a[N] = {2, 2};\n  for (int i = 0; i < N; i++) {\n    printf("%d ", a[i]);\n  }\n  return 0;\n}',
            '2 2 0 0 0 0 0 0 ',
            'Compute the element count of array a using sizeof().',
            'int len = (int)(sizeof(a) / sizeof(___));',
            ['a[0]', 'a', 'int', 'N'],
            ['a[0]'],
            'What is the bug in this CCPROG2 Midterms analysis snippet?',
            'int a[10], i;\nfor (i = 1; i <= 10; i++)\n  a[i] = 0;',
            [
              'Off-by-one out-of-bounds write at a[10] (valid indices are 0..9) and a[0] is skipped',
              'a[10] cannot be declared with i',
              '0 cannot be assigned inside a for loop',
              'Missing #include <stdlib.h>'
            ],
            0,
            'Iter 1 (i=1 <= 10 True): writes a[1]=0 (skips a[0]!) ... Iter 10 (i=10 <= 10 True): writes a[10]=0 (OUT OF BOUNDS!). Quick Exam Shortcut: An array of size N always runs from 0 to N - 1.',
            [
              {
                type: 'quiz',
                question: 'Given int a[8] = {2, 2}; what are the values of a[1], a[2], and a[7]?',
                arrayVisual: {
                  kind: 'memory1d',
                  title: 'Partial Initializer Memory Map: int a[8] = {2, 2};',
                  items: [2, 2, 0, 0, 0, 0, 0, 0],
                  defaultType: 'int',
                  allowTypeToggle: false
                },
                code: 'int a[8] = {2, 2};\nprintf("%d %d %d\\n", a[1], a[2], a[7]);',
                options: ['2 0 0', '2 2 2', '2 garbage garbage', 'Compiler error'],
                answerIndex: 0,
                explanation:
                  'a[0]=2, a[1]=2, and C automatically zero-fills all remaining elements a[2..7] with 0. Quick Exam Shortcut: Partial brace initialization zeroes out omitted trailing elements.'
              },
              {
                type: 'quiz',
                question: 'Which statement about copying two C arrays (int arr1[5], arr2[5];) is TRUE?',
                code: 'int arr1[5] = {1, 2, 3, 4, 5};\nint arr2[5];\n// How do we copy arr1 into arr2?',
                options: [
                  'arr2 = arr1; copies all 5 integers',
                  'Array assignment arr2 = arr1 is illegal in C; copy element-by-element in a loop',
                  'arr2[] = arr1[]; works after declaration',
                  'Only char arrays can use ='
                ],
                answerIndex: 1,
                explanation:
                  'Array names are non-modifiable lvalues in C—arr2 = arr1 fails to compile. Always copy elements with a loop for (i = 0; i < N; i++) arr2[i] = arr1[i];.'
              }
            ],
            {
              kind: 'memory1d',
              title: 'Partial Initializer & Stride Explorer: int a[8] = {2, 2};',
              items: [2, 2, 0, 0, 0, 0, 0, 0],
              defaultType: 'int',
              traceHeaders: ['Index i', 'i < 8', 'a[i] Value', 'Address (&a[i])'],
              traceRows: [
                ['0', 'True', '2', '0xFE10'],
                ['1', 'True', '2', '0xFE14 (+4B)'],
                ['2..7', 'True', '0 (auto-filled)', '0xFE18 .. 0xFE2C'],
                ['8', 'False (Exit)', 'Out of bounds!', 'Invalid']
              ]
            }
          ),
          L(
            'arr2',
            'Contiguous Addresses & Subscript Math',
            'a[i] == *(a + i)',
            35,
            'C stores array elements side-by-side in RAM. Each step from a[i] to a[i+1] advances the memory address by sizeof(element_type) bytes (e.g., +4 bytes for int, +1 byte for char). In C, a[i] is syntactic sugar for *(a + i).',
            '#include <stdio.h>\nint main(void) {\n  int a[4] = {10, 20, 30, 40};\n  printf("%d == %d\\n", a[2], *(a + 2));\n  return 0;\n}',
            '30 == 30',
            'Rewrite array subscription a[3] using pointer arithmetic and dereferencing.',
            'int val = ___a + 3);',
            ['*(', '&(', '*(a', '*'],
            ['*('],
            'If &a[0] of an int array (4 bytes each) is 0xFE10, what is &a[3] in hexadecimal?',
            'int a[4] = {1, 2, 3, 4};\n// &a[0] == 0xFE10',
            ['0xFE13', '0xFE1C', '0xFE14', '0xFE20'],
            1,
            'Step 0: &a[0]=0xFE10 | Step 1: &a[1]=0xFE14 (+4) | Step 2: &a[2]=0xFE18 (+8) | Step 3: &a[3]=0xFE1C (+12 = 0x0C). Quick Exam Shortcut: &a[i] = base + i * sizeof(type).',
            [
              {
                type: 'quiz',
                question: 'If i is an integer (i = 2) and beta is an int array {10, 20, 30}, what does i[beta] evaluate to in C?',
                arrayVisual: {
                  kind: 'memory1d',
                  title: 'Commutative Subscript Identity: beta[i] == *(beta + i) == *(i + beta) == i[beta]',
                  items: [10, 20, 30, 40],
                  defaultType: 'int'
                },
                code: 'int beta[4] = {10, 20, 30, 40};\nint i = 2;\nprintf("%d\\n", i[beta]);',
                options: ['Compiler syntax error', '30', '2', 'Address of beta[2]'],
                answerIndex: 1,
                explanation:
                  'Because C defines x[y] strictly as *(x + y), 2[beta] expands to *(2 + beta) == *(beta + 2) == beta[2] == 30!'
              },
              {
                type: 'quiz',
                question: 'What is the output of this while loop using a post-increment subscript side effect?',
                code: 'int a[4] = {5, 6, 7, 8};\nint i = 0;\nwhile (i < 3) {\n  a[i++] = 0;\n}\nprintf("%d %d\\n", a[2], a[3]);',
                options: ['0 0', '0 8', '7 8', '0 7'],
                answerIndex: 1,
                explanation:
                  'Iter 1 (i=0<3 True): sets a[0]=0, i->1 | Iter 2 (i=1<3 True): sets a[1]=0, i->2 | Iter 3 (i=2<3 True): sets a[2]=0, i->3 | Iter 4 (i=3<3 False -> Exit). a[3] remains 8!'
              }
            ],
            {
              kind: 'memory1d',
              title: 'Toggle int (4B) vs char (1B) to Compare Hex Address Strides',
              items: [1, 2, 3, 4],
              defaultType: 'int',
              traceHeaders: ['Element', 'Formula', 'int Address', 'char Address'],
              traceRows: [
                ['a[0]', '*(a + 0)', '0xFE10', '0xFE10'],
                ['a[1]', '*(a + 1)', '0xFE14 (+4)', '0xFE11 (+1)'],
                ['a[2]', '*(a + 2)', '0xFE18 (+8)', '0xFE12 (+2)'],
                ['a[3]', '*(a + 3)', '0xFE1C (+12)', '0xFE13 (+3)']
              ]
            }
          ),
          L(
            'arr3',
            'Frequency Bucket Arrays (Repeated Digits)',
            'seen_digit[10]',
            40,
            'A classic CCPROG2 pattern uses an array of counters—like int seen_digit[10] = {0};—where the value itself (digit 0..9) acts as the index into the array to count occurrences in O(1) time.',
            '#include <stdio.h>\nint main(void) {\n  int seen[10] = {0}, n = 1002, rep = 0;\n  while (n > 0) {\n    int d = n % 10;\n    seen[d]++;\n    if (seen[d] > 1) rep = 1;\n    n /= 10;\n  }\n  printf("Repeated: %d\\n", rep);\n  return 0;\n}',
            'Repeated: 1',
            'Increment the counter bucket corresponding to the extracted digit.',
            'int d = input % 10;\nseen_digit[___]++;',
            ['d', 'input', '10', '0'],
            ['d'],
            'Trace seen_digit[10] on input = 4982. What is isRepeating at the end?',
            'int seen_digit[10] = {0}, input = 4982, isRepeating = 1;\nwhile (input > 0) {\n  int number = input % 10;\n  seen_digit[number]++;\n  if (seen_digit[number] > 1) isRepeating = 0;\n  input /= 10;\n}',
            ['0 (repeats)', '1 (does not repeat)', '4', '9'],
            1,
            'Iter 1 (4982>0 True): d=2, seen[2]=1 (>1 False) | Iter 2 (498>0 True): d=8, seen[8]=1 (False) | Iter 3 (49>0 True): d=9, seen[9]=1 (False) | Iter 4 (4>0 True): d=4, seen[4]=1 (False) | Exit: isRepeating stays 1.',
            [],
            {
              kind: 'repeatedDigits',
              defaultNumber: '1002'
            }
          )
        ]
      },
      {
        id: 'c_m15_arr2d',
        file: '15_arrays_2d_row_major.c',
        title: '2D Matrices & Row-Major RAM',
        icon: 'fileCode',
        lessons: [
          L(
            'arr4',
            '2D Matrix Indexing & Row-Major Memory',
            'int array[4][5]',
            40,
            'A 2D array int array[ROWS][COLS] is visualized as a grid of ROWS rows and COLS columns, accessed via array[i][j]. In physical RAM, C stores 2D arrays in Row-Major order: all of Row 0 first, immediately followed by Row 1, and so on.',
            '#include <stdio.h>\nint main(void) {\n  int m[2][3] = {{10, 20, 30}, {40, 50, 60}};\n  printf("%d\\n", m[1][2]);\n  return 0;\n}',
            '60',
            'Access row 2, column 3 (0-indexed) of matrix m.',
            'int val = m[2][___];',
            ['3', '2', '4', '1'],
            ['3'],
            'Consider char arr1[2][3] where Row 0 (\'A\', \'B\', \'C\') is at decimal addresses 002, 003, 004. What are the addresses of Row 1 (\'D\', \'E\', \'F\')?',
            'char arr1[2][3] = {{\'A\', \'B\', \'C\'}, {\'D\', \'E\', \'F\'}};\n// Row 0: 002, 003, 004',
            ['005, 006, 007', '006, 007, 008', '012, 013, 014', '002, 003, 004'],
            0,
            'Because C uses contiguous Row-Major storage and char is 1 byte, Row 1 immediately follows address 004 at 005, 006, and 007! Quick Exam Shortcut: Row 1 starts right after the last element of Row 0.',
            [
              {
                type: 'quiz',
                question: 'Given int arr1[2][3]; how many rows and columns does it have?',
                arrayVisual: {
                  kind: 'matrix2d',
                  title: 'Inspect 2D Grid Coordinates vs. Row-Major Offset',
                  grid: [
                    [1, 2, 3],
                    [4, 5, 6]
                  ]
                },
                code: 'int arr1[2][3];',
                options: ['2 rows and 3 columns', '3 rows and 2 columns', '2 rows and 2 columns', '6 rows'],
                answerIndex: 0,
                explanation:
                  'The first subscript [2] is the number of rows (indices 0..1), and the second subscript [3] is the number of columns (indices 0..2).'
              },
              {
                type: 'quiz',
                question: 'In a 3D array phi[2][3][4] compared to a rectangular prism, how many total int elements are allocated?',
                code: 'int phi[2][3][4];',
                options: ['9', '24', '14', '12'],
                answerIndex: 1,
                explanation:
                  '2 layers x 3 rows x 4 columns = 24 contiguous integers (96 bytes total).'
              }
            ],
            {
              kind: 'matrix2d',
              title: 'Interactive 2D Array [4][5] — Click Any Cell to Trace Row-Major RAM',
              grid: [
                [0, 2, 0, 1, 0],
                [0, 3, 2, 1, 2],
                [3, 4, 4, 4, 2],
                [1, 3, 4, 5, 1]
              ]
            }
          ),
          L(
            'arr5',
            'Nested Loops & Row Sum Accumulator',
            'sum = 0 per row',
            40,
            'When processing a 2D matrix with nested loops, the outer loop iterates over rows (i) and the inner loop iterates over columns (j). Always reset row accumulators (sum = 0) at the start or end of each outer row iteration!',
            '#include <stdio.h>\nint main(void) {\n  int m[2][3] = {{1, 2, 3}, {4, 5, 6}};\n  for (int i = 0; i < 2; i++) {\n    int sum = 0;\n    for (int j = 0; j < 3; j++) sum += m[i][j];\n    printf("Row %d: %d\\n", i + 1, sum);\n  }\n  return 0;\n}',
            'Row 1: 6\nRow 2: 15',
            'Reset sum to 0 after printing each row sum.',
            'printf("%d\\n", sum);\nsum = ___;',
            ['0', 'i', 'j', '1'],
            ['0'],
            'What happens if you forget to reset sum = 0 between rows in a 2x3 matrix {{1,2,3}, {4,5,6}}?',
            'int sum = 0;\nfor (int i = 0; i < 2; i++) {\n  for (int j = 0; j < 3; j++) sum += m[i][j];\n  printf("%d ", sum);\n}',
            ['6 15', '6 21', '15 15', '6 6'],
            1,
            'Row 1 (i=0): sum becomes 1+2+3 = 6 (prints 6) | Row 2 (i=1): sum is NOT reset, so it adds 4+5+6 onto 6 -> prints 21!'
          )
        ]
      },
      {
        id: 'c_m16_arrptr',
        file: '16_arrays_pointers_algos.c',
        title: 'Arrays, Pointers & Algorithms',
        icon: 'fileCode',
        lessons: [
          L(
            'arr6',
            'Array Decay & Two-Pointer Reversal',
            'while (p < q)',
            45,
            'When an array name is passed to a function, it decays into a pointer to its first element (&a[0]). That is why functions can mutate array elements directly, and why pointer pairs p = &a[0] and q = &a[N-1] can reverse an array in-place.',
            '#include <stdio.h>\nint main(void) {\n  int a[4] = {1, 2, 3, 4};\n  int *p = &a[0], *q = &a[3], tmp;\n  while (p < q) {\n    tmp = *p; *p++ = *q; *q-- = tmp;\n  }\n  for (int i = 0; i < 4; i++) printf("%d ", a[i]);\n  return 0;\n}',
            '4 3 2 1 ',
            'Advance p forward and move q backward while swapping.',
            'temp = *p;\n*p++ = *q;\n*___-- = temp;',
            ['q', 'p', 'a', 'temp'],
            ['q'],
            'Given int a[] = {5, 15, 34, 54, 14, 2, 52, 72}; and int *p = &a[1], *q = &a[5]; what are *(p + 3), *(q - 3), and q - p?',
            'int a[] = {5, 15, 34, 54, 14, 2, 52, 72};\nint *p = &a[1], *q = &a[5];',
            ['14, 34, and 4', '54, 14, and 5', '14, 15, and 16', '2, 5, and 4'],
            0,
            'p points to a[1] (15) -> *(p+3) = a[4] = 14. q points to a[5] (2) -> *(q-3) = a[2] = 34. Pointer subtraction q - p = 5 - 1 = 4 elements apart! Quick Exam Shortcut: &a[j] - &a[i] = j - i.',
            [
              {
                type: 'quiz',
                question: 'Suppose a is a 1D int array and x is an int* pointing to a (&a[0]). Which expression is ILLEGAL in C?',
                code: 'int a[5] = {1, 2, 3, 4, 5};\nint *x = a;',
                options: ['x == a[0]', 'x == &a[0]', '*x == a[0]', 'x[0] == a[0]'],
                answerIndex: 0,
                explanation:
                  'x has type int* (a pointer address), whereas a[0] has type int (an integer value). Comparing a pointer directly to a non-zero integer (x == a[0]) is a type mismatch!'
              },
              {
                type: 'quiz',
                question: 'Trace the CCPROG2 in-place two-pointer loop on a = {1, 2, 3, 4, 5, 6}:',
                code: 'int a[6] = {1, 2, 3, 4, 5, 6};\nint *p = &a[0], *q = &a[5], temp;\nwhile (p < q) {\n  temp = *p;\n  *p++ = *q;\n  *q-- = temp;\n}',
                options: [
                  '{6, 5, 4, 3, 2, 1} (reverses the entire array)',
                  '{1, 2, 3, 4, 5, 6} (no change)',
                  '{6, 2, 3, 4, 5, 1} (swaps ends only)',
                  'Infinite loop'
                ],
                answerIndex: 0,
                explanation:
                  'Iter 1 (p=&a[0] < q=&a[5] True): swaps 1 & 6 -> p=&a[1], q=&a[4] | Iter 2 (True): swaps 2 & 5 -> p=&a[2], q=&a[3] | Iter 3 (True): swaps 3 & 4 -> p=&a[3], q=&a[2] | Iter 4 (p < q False -> Exit).'
              }
            ]
          )
        ]
      },

      // ===================================================================
      // UNIT 04: APPLIED C PROJECTS (10 SCAFFOLDED CODING LABS)
      // ===================================================================
      {
        id: 'c_m17_projects',
        file: '17_projects.c',
        title: '10 Applied C Projects',
        icon: 'terminalBolt',
        lessons: [
          P('p1', 'Project 01: Shopping Cart Receipt', 'fgets / %.2f', 50, 'Project 01 / 10',
            'Build a Shopping Cart Receipt generator: read an item name (with spaces) from stdin, read its unit price and integer quantity, compute total = price * quantity, and output "You bought <quantity> <item>/s" followed by "Total: $<total>" formatted to 2 decimal places.',
            '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n  char item[50] = "";\n  float price = 0.0f;\n  int quantity = 0;\n  fgets(item, sizeof(item), stdin);\n  item[strcspn(item, "\\r\\n")] = \'\\0\';\n  scanf("%f", &price);\n  scanf("%d", &quantity);\n  printf("You bought %d %s/s\\nTotal: $%.2f\\n", quantity, item, price * quantity);\n  return 0;\n}',
            'You bought 3 Pizza/s\nTotal: $38.97',
            'Complete the scaffolding below so it reads item, price, and quantity, then prints the receipt.',
            '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n  char item[50] = "";\n  float price = 0.0f;\n  int quantity = 0;\n\n  // 1. Read item name with fgets() and strip trailing newline\n\n  // 2. Read price (%f) and quantity (%d) with scanf()\n\n  // 3. Print: You bought <quantity> <item>/s and Total: $<total>\n\n  return 0;\n}',
            'Pizza\n12.99\n3',
            'Pizza\n12.99\n3',
            (out) => out.includes('Pizza') && out.includes('38.97'),
            'Ensure your output includes "Pizza" and "38.97".'),
          P('p2', 'Project 02: Temperature Converter', 'C <-> F', 50, 'Project 02 / 10',
            'Build a Temperature Converter: read a unit character (\'C\' or \'F\') and a float temperature. Convert Celsius to Fahrenheit via (temp * 9.0f / 5.0f) + 32.0f or Fahrenheit to Celsius via (temp - 32.0f) * 5.0f / 9.0f, printing the result to 1 decimal place.',
            '#include <stdio.h>\n#include <ctype.h>\n\nint main(void) {\n  char unit = \'C\';\n  float temp = 0.0f;\n  scanf(" %c %f", &unit, &temp);\n  unit = toupper(unit);\n  if (unit == \'C\') printf("%.1f F\\n", (temp * 9.0f / 5.0f) + 32.0f);\n  else printf("%.1f C\\n", (temp - 32.0f) * 5.0f / 9.0f);\n  return 0;\n}',
            '212.0 F',
            'Fill in the conversion logic so 100 C outputs 212.0 F.',
            '#include <stdio.h>\n#include <ctype.h>\n\nint main(void) {\n  char unit = \'C\';\n  float temp = 0.0f;\n  scanf(" %c %f", &unit, &temp);\n\n  // Convert unit to uppercase and compute F or C (print %.1f)\n\n  return 0;\n}',
            'C\n100',
            'C\n100',
            (out) => out.includes('212.0'),
            '100 Celsius should convert to 212.0 F.'),
          P('p3', 'Project 03: Switch Calculator', 'switch / div-0', 55, 'Project 03 / 10',
            'Build a 4-function calculator (+, -, *, /) using a switch statement. Read double a, char op, and double b. Guard against division by zero and print "Result: <value>" formatted to 2 decimal places.',
            '#include <stdio.h>\n\nint main(void) {\n  double a = 0, b = 0, res = 0;\n  char op = \'+\';\n  scanf("%lf %c %lf", &a, &op, &b);\n  switch (op) {\n    case \'+\': res = a + b; break;\n    case \'-\': res = a - b; break;\n    case \'*\': res = a * b; break;\n    case \'/\':\n      if (b == 0) { printf("Cannot divide by zero!\\n"); return 0; }\n      res = a / b; break;\n    default: printf("Invalid\\n"); return 0;\n  }\n  printf("Result: %.2lf\\n", res);\n  return 0;\n}',
            'Result: 60.00',
            'Implement the switch cases and zero-divisor check so 15 * 4 outputs Result: 60.00.',
            '#include <stdio.h>\n\nint main(void) {\n  double a = 0, b = 0, res = 0;\n  char op = \'+\';\n  scanf("%lf %c %lf", &a, &op, &b);\n\n  // Switch on op (+, -, *, /) with b == 0 guard, then print Result: %.2lf\n\n  return 0;\n}',
            '15 * 4',
            '15 * 4',
            (out) => out.includes('60.00'),
            'For 15 * 4, output should contain 60.00.'),
          P('p4', 'Project 04: Compound Interest Engine', 'pow(1+r, t)', 55, 'Project 04 / 10',
            'Read principal p (double), annual rate r (double), compounds per year n (int), and years t (int). Compute total = p * pow(1.0 + r / n, n * t) using <math.h> and print "Total: $<total>" to 2 decimal places.',
            '#include <stdio.h>\n#include <math.h>\n\nint main(void) {\n  double p = 1000.0, r = 0.05;\n  int n = 1, t = 2;\n  scanf("%lf %lf %d %d", &p, &r, &n, &t);\n  double total = p * pow(1.0 + r / n, n * t);\n  printf("Total: $%.2lf\\n", total);\n  return 0;\n}',
            'Total: $1102.50',
            'Read p, r, n, t and calculate compound interest using pow().',
            '#include <stdio.h>\n#include <math.h>\n\nint main(void) {\n  double p = 0.0, r = 0.0;\n  int n = 1, t = 1;\n\n  // Read p, r, n, t and print Total: $%.2lf\n\n  return 0;\n}',
            '1000 0.05 1 2',
            '1000 0.05 1 2',
            (out) => out.includes('1102.50'),
            'Expected Total: $1102.50.'),
          P('p5', 'Project 05: Modular Banking System', 'functions / loop', 60, 'Project 05 / 10',
            'Build a menu-driven Banking System driven by a do...while loop: 1 prints "Balance: $<bal>" (2 decimals), 2 reads a positive deposit and adds it, 3 reads a valid withdrawal (<= balance) and subtracts it, and 4 exits.',
            '#include <stdio.h>\n\nvoid checkBalance(float b) { printf("Balance: $%.2f\\n", b); }\nfloat deposit(void) { float a = 0; scanf("%f", &a); return a > 0 ? a : 0; }\nfloat withdraw(float b) { float a = 0; scanf("%f", &a); return (a > 0 && a <= b) ? a : 0; }\n\nint main(void) {\n  int ch = 0; float bal = 0;\n  do {\n    scanf("%d", &ch);\n    switch (ch) {\n      case 1: checkBalance(bal); break;\n      case 2: bal += deposit(); break;\n      case 3: bal -= withdraw(bal); break;\n      case 4: printf("Goodbye!\\n"); break;\n    }\n  } while (ch != 4);\n  return 0;\n}',
            'Balance: $110.00\nGoodbye!',
            'Complete the helper functions and menu loop to process deposit, withdrawal, and balance checks.',
            '#include <stdio.h>\n\nvoid checkBalance(float b) {\n  // Print Balance: $%.2f\n}\n\nint main(void) {\n  int ch = 0;\n  float bal = 0.0f;\n  // Loop until ch == 4 handling choices 1 (balance), 2 (deposit), 3 (withdraw)\n  return 0;\n}',
            '2\n150\n3\n40\n1\n4',
            '2\n150\n3\n40\n1\n4',
            (out) => out.includes('110.00'),
            'Depositing 150 and withdrawing 40 should leave $110.00.'),
          P('p6', 'Project 06: Bubble Sort Array Engine', 'nested for / swap', 60, 'Project 06 / 10',
            'Implement a pointer swap helper void swap(int *a, int *b) and sort the 5-element array {42, 11, 89, 5, 27} in ascending order using nested loops, then print the sorted elements separated by spaces.',
            '#include <stdio.h>\n\nvoid swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }\n\nint main(void) {\n  int arr[5] = {42, 11, 89, 5, 27};\n  for (int i = 0; i < 4; i++) {\n    for (int j = 0; j < 4 - i; j++) {\n      if (arr[j] > arr[j + 1]) swap(&arr[j], &arr[j + 1]);\n    }\n  }\n  for (int i = 0; i < 5; i++) printf("%d ", arr[i]);\n  printf("\\n");\n  return 0;\n}',
            '5 11 27 42 89 ',
            'Complete swap() and the nested bubble sort loops, then print the sorted array.',
            '#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n  // Swap *a and *b\n}\n\nint main(void) {\n  int arr[5] = {42, 11, 89, 5, 27};\n  // Sort arr in ascending order and print each element\n  return 0;\n}',
            '',
            '',
            (out) => out.includes('5 11 27 42 89'),
            'Output should be sorted: 5 11 27 42 89.'),
          P('p7', 'Project 07: Interactive Quiz Grader', 'arrays / %', 60, 'Project 07 / 10',
            'Grade a 3-question multiple-choice quiz against the answer key {\'B\', \'A\', \'C\'}. Read 3 character guesses from stdin (case-insensitive via toupper()), count matches, and print "Score: <score>/3 (<pct>%)".',
            '#include <stdio.h>\n#include <ctype.h>\n\nint main(void) {\n  char ans[3] = {\'B\', \'A\', \'C\'};\n  int score = 0;\n  for (int i = 0; i < 3; i++) {\n    char g = \' \';\n    scanf(" %c", &g);\n    if (toupper(g) == ans[i]) score++;\n  }\n  printf("Score: %d/3 (%.0f%%)\\n", score, (score / 3.0) * 100.0);\n  return 0;\n}',
            'Score: 3/3 (100%)',
            'Read 3 guesses, compare against ans[], and print Score: <score>/3 (<pct>%).',
            '#include <stdio.h>\n#include <ctype.h>\n\nint main(void) {\n  char ans[3] = {\'B\', \'A\', \'C\'};\n  int score = 0;\n  // Read 3 chars, compare toupper(guess) == ans[i], and print score + %\n  return 0;\n}',
            'B\nA\nC',
            'B\nA\nC',
            (out) => out.includes('3/3') && out.includes('100%'),
            'Passing B, A, C should output Score: 3/3 (100%).'),
          P('p8', 'Project 08: N x N X-Diagonal Grid', 'i==j / i+j==N+1', 65, 'Project 08 / 10',
            'Using CCPROG1 1-indexed nested loops (i from 1..N, j from 1..N), read N and print an N x N X-pattern where \'*\' appears on the main diagonal (i == j) or anti-diagonal (i + j == N + 1) and \'.\' elsewhere.',
            '#include <stdio.h>\n\nint main(void) {\n  int n = 3;\n  scanf("%d", &n);\n  for (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= n; j++) {\n      if (i == j || i + j == n + 1) printf("*");\n      else printf(".");\n    }\n    printf("\\n");\n  }\n  return 0;\n}',
            '*.*\n.*.\n*.*',
            'Read N (default 3) and print the 1-indexed N x N X-diagonal pattern using * and .',
            '#include <stdio.h>\n\nint main(void) {\n  int n = 3;\n  scanf("%d", &n);\n  // Use 1-indexed i, j loops with (i == j || i + j == n + 1)\n  return 0;\n}',
            '3',
            '3',
            (out) => out.includes('*.*') && out.includes('.*.'),
            'For N = 3, output should be *.* / .*. / *.*.'),
          P('p9', 'Project 09: Dynamic Heap Roster', 'malloc / free', 70, 'Project 09 / 10',
            'Read integer N, allocate an array of N ints on the heap with malloc(), read N student scores, compute the floating-point class average, print "Average: <avg>" to 2 decimals, and free() the memory.',
            '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n  int n = 0;\n  scanf("%d", &n);\n  int *scores = malloc(n * sizeof(int));\n  if (!scores) return 1;\n  int sum = 0;\n  for (int i = 0; i < n; i++) {\n    scanf("%d", &scores[i]);\n    sum += scores[i];\n  }\n  printf("Average: %.2f\\n", (double)sum / n);\n  free(scores);\n  return 0;\n}',
            'Average: 90.00',
            'Allocate scores with malloc(), read N values, print Average: %.2f, and free().',
            '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n  int n = 0;\n  scanf("%d", &n);\n  // Allocate int *scores with malloc, sum N scores, print Average: %.2f, free()\n  return 0;\n}',
            '3\n80 90 100',
            '3\n80 90 100',
            (out) => out.includes('90.00'),
            'Average of 80, 90, and 100 should be 90.00.'),
          P('p10', 'Project 10: Live Digital Clock', 'time.h / \\r', 75, 'Project 10 / 10',
            'Use <time.h>, time(), and localtime() inside a loop to print the current time formatted as HH:MM:SS (%02d:%02d:%02d).',
            '#include <stdio.h>\n#include <time.h>\n#include <unistd.h>\n\nint main(void) {\n  time_t raw = 0;\n  struct tm *t = NULL;\n  printf("DIGITAL CLOCK\\n");\n  for (int i = 0; i < 2; i++) {\n    time(&raw);\n    t = localtime(&raw);\n    printf("\\r%02d:%02d:%02d", t->tm_hour, t->tm_min, t->tm_sec);\n    sleep(1);\n  }\n  printf("\\nDone.\\n");\n  return 0;\n}',
            'DIGITAL CLOCK\n10:30:45\nDone.',
            'Fetch localtime(&raw) and print HH:MM:SS formatted with %02d.',
            '#include <stdio.h>\n#include <time.h>\n#include <unistd.h>\n\nint main(void) {\n  time_t raw = 0;\n  struct tm *t = NULL;\n  // Call time(&raw), localtime(&raw), and print %02d:%02d:%02d\n  return 0;\n}',
            '',
            '',
            (out) => /\d{2}:\d{2}:\d{2}/.test(out),
            'Clock output must include HH:MM:SS.')
        ]
      }
    ]
  },
  compilerTemplates: {
    hello: {
      name: 'Hello World',
      stdin: '',
      code: '#include <stdio.h>\n\nint main(void) {\n  printf("Hello from FunctionC Compiler!\\n");\n  for (int i = 1; i <= 5; i++) {\n    printf("Step %d -> %d^2 = %d\\n", i, i, i * i);\n  }\n  return 0;\n}'
    },
    repeatedDigits: {
      name: 'CCPROG2 Repeated Digits Array',
      stdin: '1002',
      code: '#include <stdio.h>\n\nint main(void) {\n  int seen_digit[10] = {0};\n  int input = 0, isRepeating = 1;\n  scanf("%d", &input);\n  while (input > 0) {\n    int d = input % 10;\n    seen_digit[d]++;\n    if (seen_digit[d] > 1) isRepeating = 0;\n    input /= 10;\n  }\n  if (isRepeating) printf("This number does not repeat digits.\\n");\n  else printf("This number repeats digits.\\n");\n  return 0;\n}'
    },
    reverse: {
      name: 'CCPROG1 Digit Reversal Trace',
      stdin: '1230',
      code: '#include <stdio.h>\n\nint main(void) {\n  int n = 0, r = 0;\n  scanf("%d", &n);\n  while (n > 0) {\n    r = r * 10 + n % 10;\n    n /= 10;\n  }\n  printf("Reversed: %d (n=%d)\\n", r, n);\n  return 0;\n}'
    },
    xgrid: {
      name: 'CCPROG1 N x N X-Diagonal Grid',
      stdin: '5',
      code: '#include <stdio.h>\n\nint main(void) {\n  int n = 5;\n  scanf("%d", &n);\n  for (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= n; j++) {\n      if (i == j || i + j == n + 1) printf("*");\n      else printf(".");\n    }\n    printf("\\n");\n  }\n  return 0;\n}'
    }
  },
  references: [
    {
      title: 'Basic Structure & printf()',
      tags: 'main stdio output format',
      code: '#include <stdio.h>\nint main(void) {\n  int x = 42;\n  printf("Value: %d\\n", x);\n  return 0;\n}'
    },
    {
      title: '1D & 2D Array Memory & sizeof()',
      tags: 'array matrix row-major sizeof stride',
      code: 'int a[8] = {2, 2}; // 2, 2, 0, 0, 0, 0, 0, 0\nint len = (int)(sizeof(a) / sizeof(a[0]));\nint m[2][3] = {{1, 2, 3}, {4, 5, 6}};'
    },
    {
      title: 'Pointers & Call By Reference',
      tags: 'pointer address dereference swap',
      code: 'void swap(int *a, int *b) {\n  int t = *a; *a = *b; *b = t;\n}\nint x = 3, y = 9;\nswap(&x, &y);'
    },
    {
      title: 'Dynamic Heap Memory',
      tags: 'malloc calloc realloc free stdlib',
      code: 'int *a = calloc(4, sizeof(int));\nif (a != NULL) {\n  a = realloc(a, 8 * sizeof(int));\n  free(a);\n  a = NULL;\n}'
    }
  ],
  terminologyNotes: [
    {
      title: 'CCPROG2 Array Rules & Memory Stride',
      tags: 'array row-major contiguous decay subscript pointer',
      explanation:
        '1. Contiguous Storage: Elements sit adjacent in RAM. &a[i] = base + i * sizeof(type) (+4B for int, +1B for char).\n2. Subscript Equivalence: a[i] is defined as *(a + i) (and is even commutative: i[a] == a[i]).\n3. Row-Major 2D Arrays: int m[R][C] stores Row 0 first, then Row 1. Linear offset = row * C + col.\n4. Array Decay: Passing an array into a function passes &a[0], allowing direct mutation.',
      code: 'int a[4] = {10, 20, 30, 40};\n// a[2] == *(a + 2) == 30'
    },
    {
      title: 'CCPROG1 Exam Traps & Quick Shortcuts',
      tags: 'trap semicolon reversal diagonal truthiness infinite loop',
      explanation:
        '1. Trailing Semicolon (for(...);): Empty body runs until exit condition is False; statement below runs once with final exit value.\n2. Truthiness: Non-zero = True; 0 = False (if (i % 3) is True when i is NOT divisible by 3).\n3. Integer Reversal: r = r * 10 + n % 10; n /= 10; drops trailing zeros and terminates with n = 0.\n4. 1-Indexed N x N Diagonals: Main diagonal is i == j; Anti-diagonal is i + j == N + 1.',
      code: 'int i;\nfor (i = 0; i < 4; i++);\nprintf("%d\\n", i); // Prints 4 once!'
    },
    {
      title: 'What Is an Identifier & Naming Rules',
      tags: 'identifier name variable function syntax',
      explanation:
        'An identifier is the user-defined name given to a variable, function, array, struct, or typedef. Identifiers must start with a letter (A–Z, a–z) or underscore (_), followed by letters, digits (0–9), or underscores. They are case-sensitive and cannot match C keywords.',
      code: 'int playerScore = 100; // Valid\nint _bufferSize = 64;  // Valid\n// int 2ndPlace = 2;   // INVALID: starts with digit'
    },
    {
      title: 'Scope, Shadowing & Storage Duration',
      tags: 'scope block file global local static lifetime',
      explanation:
        'Identifiers declared inside { } have block scope and automatic lifetime (destroyed when the block exits). Adding static inside a function preserves the variable value across calls.',
      code: 'int counter(void) {\n  static int calls = 0;\n  return ++calls;\n}'
    }
  ]
};

// =========================================================================
// 5. STATE, ESCAPING, HIGHLIGHTING & UNIT PDF GENERATOR
// =========================================================================
const STORAGE_KEY = 'functionc_v1_state';

function getDefaultState() {
  return {
    activeTab: 'learn',
    uiPreset: 'retro1Bit',
    streak: 1,
    xp: 0,
    treeQuery: '',
    refQuery: '',
    practiceFilter: 'all',
    expandedUnits: ['unit_1', 'unit_3'],
    expandedModules: ['c_m1', 'c_m14_arr1d'],
    completedLessons: [],
    completedModuleTests: [],
    completedUnitMasteries: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return getDefaultState();
    return {
      activeTab: ['learn', 'compiler', 'practice', 'reference'].includes(p.activeTab) ? p.activeTab : 'learn',
      uiPreset: UI_PRESETS[p.uiPreset] ? p.uiPreset : 'retro1Bit',
      streak: typeof p.streak === 'number' && p.streak > 0 ? p.streak : 1,
      xp: typeof p.xp === 'number' ? p.xp : 0,
      treeQuery: typeof p.treeQuery === 'string' ? p.treeQuery : '',
      refQuery: typeof p.refQuery === 'string' ? p.refQuery : '',
      practiceFilter: typeof p.practiceFilter === 'string' ? p.practiceFilter : 'all',
      expandedUnits: Array.isArray(p.expandedUnits) ? p.expandedUnits : ['unit_1', 'unit_3'],
      expandedModules: Array.isArray(p.expandedModules) ? p.expandedModules : ['c_m1', 'c_m14_arr1d'],
      completedLessons: Array.isArray(p.completedLessons) ? p.completedLessons : [],
      completedModuleTests: Array.isArray(p.completedModuleTests) ? p.completedModuleTests : [],
      completedUnitMasteries: Array.isArray(p.completedUnitMasteries) ? p.completedUnitMasteries : []
    };
  } catch (e) {
    return getDefaultState();
  }
}

function getAllLessons() {
  return MOCK_DATA.curriculum.modules.flatMap((m) =>
    m.lessons.map((l) => ({ ...l, modId: m.id, modFile: m.file }))
  );
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightCode(code) {
  const esc = escapeHtml(code);
  return esc
    .replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, '<span class="syn-cm">$1</span>')
    .replace(/(#include|#define)/g, '<span class="syn-pp">$1</span>')
    .replace(/(&quot;[^&]*?&quot;)/g, '<span class="syn-st">$1</span>')
    .replace(
      /\b(int|void|char|float|double|bool|const|static|inline|struct|union|typedef|return|if|else|switch|case|default|break|continue|for|while|do|FILE|NULL|true|false|time_t|size_t)\b/g,
      '<span class="syn-kw">$1</span>'
    )
    .replace(/\b(\d+)\b/g, '<span class="syn-nu">$1</span>');
}

function applyTerminalText(current, chunk) {
  let out = current;
  for (const ch of chunk) {
    if (ch === '\r') {
      const lastNl = out.lastIndexOf('\n');
      out = lastNl >= 0 ? out.slice(0, lastNl + 1) : '';
    } else {
      out += ch;
    }
  }
  return out;
}

function buildUnitPdfBlob(unit) {
  const sanitizePdfText = (s) =>
    String(s || '')
      .replace(/[^\x20-\x7E\n]/g, ' ')
      .replace(/\r/g, '');

  const wrapLine = (text, maxChars = 84) => {
    const clean = sanitizePdfText(text);
    const out = [];
    for (const rawLine of clean.split('\n')) {
      if (rawLine.length <= maxChars) {
        out.push(rawLine);
        continue;
      }
      let rem = rawLine;
      while (rem.length > maxChars) {
        let cut = rem.lastIndexOf(' ', maxChars);
        if (cut < Math.floor(maxChars * 0.4)) cut = maxChars;
        out.push(rem.slice(0, cut));
        rem = rem.slice(cut).trimStart();
      }
      if (rem) out.push(rem);
    }
    return out;
  };

  const lines = [];
  lines.push({ font: 'F2', size: 15, text: `FunctionC Study Dossier — ${unit.badge}: ${unit.title}` });
  for (const sub of wrapLine(unit.subtitle, 86)) lines.push({ font: 'F1', size: 10, text: sub });
  lines.push({ font: 'F1', size: 10, text: ' ' });

  const unitModules = unit.moduleIds
    .map((id) => MOCK_DATA.curriculum.modules.find((m) => m.id === id))
    .filter(Boolean);

  for (const mod of unitModules) {
    lines.push({ font: 'F2', size: 12, text: `=== MODULE: ${mod.file} (${mod.title}) ===` });
    for (const lesson of mod.lessons) {
      lines.push({ font: 'F2', size: 10.5, text: `• ${lesson.title} [${lesson.sym}]` });
      const conceptStep = lesson.steps.find((s) => s.type === 'concept');
      if (conceptStep) {
        for (const cLine of wrapLine(conceptStep.concept, 86)) {
          lines.push({ font: 'F1', size: 9.5, text: `  ${cLine}` });
        }
        if (conceptStep.code) {
          lines.push({ font: 'F3', size: 8.5, text: '  --- Code ---' });
          for (const codeLine of wrapLine(conceptStep.code, 88)) {
            lines.push({ font: 'F3', size: 8.5, text: `  ${codeLine}` });
          }
        }
        if (conceptStep.output) {
          for (const outLine of wrapLine(`Output: ${conceptStep.output.replace(/\n/g, ' | ')}`, 86)) {
            lines.push({ font: 'F3', size: 8.5, text: `  ${outLine}` });
          }
        }
      }
      lines.push({ font: 'F1', size: 9, text: ' ' });
    }
  }

  const linesPerPage = 48;
  const pages = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push([{ font: 'F1', size: 10, text: 'Empty unit' }]);

  const escapePdfStr = (str) => str.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  addObj('<< /Type /Catalog /Pages 2 0 R >>');
  addObj('');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');

  const pageIds = [];
  for (let pIdx = 0; pIdx < pages.length; pIdx++) {
    const pageLines = pages[pIdx];
    let stream = 'BT\n';
    let y = 750;
    for (const item of pageLines) {
      stream += `/${item.font} ${item.size} Tf\n1 0 0 1 44 ${y} Tm\n(${escapePdfStr(item.text)}) Tj\n`;
      y -= item.size + 4.2;
    }
    stream += `/F1 8 Tf\n1 0 0 1 44 26 Tm\n(FunctionC — ${escapePdfStr(unit.badge)} | Page ${pIdx + 1} of ${pages.length}) Tj\nET`;

    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

// =========================================================================
// 6. IN-BROWSER C COMPILER & RUNTIME ENGINE
// =========================================================================
const CCompilerEngine = (() => {
  const KNOWN_HEADERS = new Set([
    'stdio.h',
    'stdbool.h',
    'string.h',
    'math.h',
    'stdlib.h',
    'time.h',
    'unistd.h',
    'ctype.h',
    'errno.h',
    'assert.h',
    'windows.h'
  ]);
  const TYPE_KEYWORDS = new Set([
    'int',
    'float',
    'double',
    'char',
    'bool',
    'long',
    'short',
    'unsigned',
    'signed',
    'void',
    'time_t',
    'size_t'
  ]);

  function tokenize(source) {
    const tokens = [];
    let i = 0,
      line = 1,
      col = 1;
    const len = source.length;

    while (i < len) {
      const ch = source[i];
      if (ch === '\n') {
        line++;
        col = 1;
        i++;
        continue;
      }
      if (/\s/.test(ch)) {
        col++;
        i++;
        continue;
      }
      if (ch === '/' && source[i + 1] === '/') {
        while (i < len && source[i] !== '\n') i++;
        continue;
      }
      if (ch === '/' && source[i + 1] === '*') {
        i += 2;
        col += 2;
        while (i < len && !(source[i] === '*' && source[i + 1] === '/')) {
          if (source[i] === '\n') {
            line++;
            col = 1;
          } else col++;
          i++;
        }
        if (i >= len) throw { line, col, msg: 'unterminated /* comment' };
        i += 2;
        col += 2;
        continue;
      }
      if (ch === '#') {
        const startCol = col;
        let text = '';
        while (i < len && source[i] !== '\n') {
          text += source[i++];
          col++;
        }
        tokens.push({ type: 'PREPROC', value: text.trim(), line, col: startCol });
        continue;
      }
      if (ch === '"') {
        const startLine = line,
          startCol = col;
        i++;
        col++;
        let str = '';
        while (i < len && source[i] !== '"') {
          if (source[i] === '\n') throw { line: startLine, col: startCol, msg: 'missing terminating " character' };
          if (source[i] === '\\' && i + 1 < len) {
            const nxt = source[i + 1];
            if (nxt === 'n') str += '\n';
            else if (nxt === 't') str += '\t';
            else if (nxt === 'r') str += '\r';
            else if (nxt === '0') str += '\0';
            else if (nxt === '\\') str += '\\';
            else if (nxt === '"') str += '"';
            else str += nxt;
            i += 2;
            col += 2;
          } else {
            str += source[i++];
            col++;
          }
        }
        if (i >= len) throw { line: startLine, col: startCol, msg: 'missing terminating " character' };
        i++;
        col++;
        tokens.push({ type: 'STRING', value: str, line: startLine, col: startCol });
        continue;
      }
      if (ch === "'") {
        const startLine = line,
          startCol = col;
        i++;
        col++;
        let val = '';
        if (source[i] === '\\' && i + 1 < len) {
          const nxt = source[i + 1];
          if (nxt === 'n') val = '\n';
          else if (nxt === 't') val = '\t';
          else if (nxt === '0') val = '\0';
          else if (nxt === 'r') val = '\r';
          else val = nxt;
          i += 2;
          col += 2;
        } else {
          val = source[i++] || '';
          col++;
        }
        if (source[i] !== "'") throw { line: startLine, col: startCol, msg: "missing terminating ' character" };
        i++;
        col++;
        tokens.push({ type: 'CHAR', value: val, line: startLine, col: startCol });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        const startCol = col;
        let num = '',
          isFloat = false;
        while (i < len && /[0-9.]/.test(source[i])) {
          if (source[i] === '.') isFloat = true;
          num += source[i++];
          col++;
        }
        if (i < len && (source[i] === 'f' || source[i] === 'F' || source[i] === 'L')) {
          if (source[i] === 'f' || source[i] === 'F') isFloat = true;
          i++;
          col++;
        }
        tokens.push({
          type: 'NUMBER',
          value: isFloat ? parseFloat(num) : parseInt(num, 10),
          isFloat,
          line,
          col: startCol
        });
        continue;
      }
      if (/[a-zA-Z_]/.test(ch)) {
        const startCol = col;
        let id = '';
        while (i < len && /[a-zA-Z0-9_]/.test(source[i])) {
          id += source[i++];
          col++;
        }
        tokens.push({ type: 'IDENT', value: id, line, col: startCol });
        continue;
      }
      const two = source.slice(i, i + 2);
      if (['==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '%=', '->'].includes(two)) {
        tokens.push({ type: 'OP', value: two, line, col });
        i += 2;
        col += 2;
        continue;
      }
      if ('+-*/%=<>!&|^~?:;,.(){}[]'.includes(ch)) {
        tokens.push({ type: 'OP', value: ch, line, col });
        i++;
        col++;
        continue;
      }
      throw { line, col, msg: `stray '${ch}' in program` };
    }
    tokens.push({ type: 'EOF', value: '', line, col });
    return tokens;
  }

  function compile(source) {
    const logs = ['$ gcc main.c -o main -lm'];
    let tokens;
    try {
      tokens = tokenize(source);
    } catch (err) {
      logs.push(`main.c:${err.line || 1}:${err.col || 1}: error: ${err.msg}`);
      return { ok: false, logs };
    }

    const stack = [];
    const pairs = { '(': ')', '{': '}', '[': ']' };
    const codeTokens = [];
    for (const t of tokens) {
      if (t.type === 'PREPROC') {
        const m = t.value.match(/^#include\s*<([^>]+)>/);
        if (m && !KNOWN_HEADERS.has(m[1])) {
          logs.push(`main.c:${t.line}:1: warning: non-standard header <${m[1]}>`);
        }
        continue;
      }
      if (t.type === 'OP' && pairs[t.value]) stack.push(t);
      else if (t.type === 'OP' && [')', '}', ']'].includes(t.value)) {
        const top = stack.pop();
        if (!top || pairs[top.value] !== t.value) {
          logs.push(`main.c:${t.line}:${t.col}: error: unexpected '${t.value}'`);
          return { ok: false, logs };
        }
      }
      codeTokens.push(t);
    }
    if (stack.length) {
      const u = stack[stack.length - 1];
      logs.push(`main.c:${u.line}:${u.col}: error: unclosed '${u.value}'`);
      return { ok: false, logs };
    }

    let pos = 0;
    const peek = (o = 0) => codeTokens[pos + o] || codeTokens[codeTokens.length - 1];
    const next = () => codeTokens[pos++];
    const match = (type, val) => {
      const t = peek();
      if (t.type === type && (val === undefined || t.value === val)) {
        pos++;
        return t;
      }
      return null;
    };
    const expect = (type, val, hint) => {
      const t = peek();
      if (t.type === type && (val === undefined || t.value === val)) {
        pos++;
        return t;
      }
      throw { line: t.line, col: t.col, msg: hint || `expected '${val || type}' before '${t.value || 'EOF'}'` };
    };

    const customTypes = new Set(['tm']);
    function isTypeStart(o = 0) {
      const t = peek(o);
      if (!t || t.type !== 'IDENT') return false;
      if (['const', 'static', 'inline', 'struct'].includes(t.value)) return true;
      return TYPE_KEYWORDS.has(t.value) || customTypes.has(t.value);
    }

    function parseType() {
      let isConst = false,
        base = 'int',
        isPtr = false;
      while (peek().type === 'IDENT' && ['const', 'static', 'inline', 'unsigned', 'signed'].includes(peek().value)) {
        if (peek().value === 'const') isConst = true;
        next();
      }
      if (match('IDENT', 'struct')) {
        base = 'struct ' + expect('IDENT', undefined, 'expected struct name').value;
      } else {
        base = expect('IDENT', undefined, 'expected type name').value;
      }
      while (match('OP', '*')) isPtr = true;
      return { base, isConst, isPtr };
    }

    function parseProgram() {
      const functions = {};
      const globals = [];
      while (peek().type !== 'EOF') {
        if (match('IDENT', 'typedef')) {
          if (match('IDENT', 'struct')) {
            if (peek().type === 'IDENT') next();
            if (match('OP', '{')) {
              while (peek().type !== 'EOF' && !(peek().type === 'OP' && peek().value === '}')) next();
              expect('OP', '}');
            }
            const alias = expect('IDENT').value;
            customTypes.add(alias);
            expect('OP', ';');
            continue;
          }
          while (peek().type !== 'EOF' && !(peek().type === 'OP' && peek().value === ';')) next();
          expect('OP', ';');
          continue;
        }
        if (peek().type === 'IDENT' && peek().value === 'struct' && peek(2).value === '{') {
          next();
          const sname = expect('IDENT').value;
          customTypes.add(sname);
          expect('OP', '{');
          while (peek().type !== 'EOF' && !(peek().type === 'OP' && peek().value === '}')) next();
          expect('OP', '}');
          expect('OP', ';');
          continue;
        }
        const retType = parseType();
        const name = expect('IDENT', undefined, 'expected identifier').value;
        if (match('OP', '(')) {
          const params = [];
          if (!(peek().type === 'OP' && peek().value === ')')) {
            if (peek().type === 'IDENT' && peek().value === 'void' && peek(1).value === ')') {
              next();
            } else {
              do {
                const pt = parseType();
                const pname = peek().type === 'IDENT' ? next().value : '_p' + params.length;
                if (match('OP', '[')) {
                  while (!match('OP', ']')) next();
                }
                params.push({ type: pt, name: pname });
              } while (match('OP', ','));
            }
          }
          expect('OP', ')');
          if (match('OP', ';')) continue;
          const body = parseBlock();
          functions[name] = { name, retType, params, body };
        } else {
          let init = null;
          if (match('OP', '=')) init = parseExpr();
          expect('OP', ';');
          globals.push({ type: 'VarDecl', varType: retType, name, init });
        }
      }
      return { functions, globals };
    }

    function parseBlock() {
      expect('OP', '{');
      const stmts = [];
      while (peek().type !== 'EOF' && !(peek().type === 'OP' && peek().value === '}')) {
        stmts.push(parseStmt());
      }
      expect('OP', '}');
      return { type: 'Block', stmts };
    }

    function parseVarDeclStmt(requireSemi = true) {
      const baseType = parseType();
      const decls = [];
      do {
        let isPtr = baseType.isPtr;
        while (match('OP', '*')) isPtr = true;
        const name = expect('IDENT', undefined, 'expected variable name').value;
        const dims = [];
        while (match('OP', '[')) {
          if (!(peek().type === 'OP' && peek().value === ']')) dims.push(parseExpr());
          else dims.push({ type: 'Number', value: 0, isFloat: false });
          expect('OP', ']');
        }
        let init = null;
        if (match('OP', '=')) {
          if (match('OP', '{')) {
            const items = [];
            if (!(peek().type === 'OP' && peek().value === '}')) {
              do {
                if (match('OP', '{')) {
                  const sub = [];
                  if (!(peek().type === 'OP' && peek().value === '}')) {
                    do {
                      sub.push(parseExpr());
                    } while (match('OP', ','));
                  }
                  expect('OP', '}');
                  items.push({ type: 'InitList', items: sub });
                } else {
                  items.push(parseExpr());
                }
              } while (match('OP', ','));
            }
            expect('OP', '}');
            init = { type: 'InitList', items };
          } else {
            init = parseExpr();
          }
        }
        decls.push({ name, varType: { ...baseType, isPtr }, dims, init });
      } while (match('OP', ','));
      if (requireSemi) expect('OP', ';', "expected ';' after declaration");
      return { type: 'MultiVarDecl', decls };
    }

    function parseStmt() {
      if (peek().type === 'OP' && peek().value === '{') return parseBlock();
      if (match('OP', ';')) return { type: 'Empty' };
      if (match('IDENT', 'if')) {
        expect('OP', '(');
        const cond = parseExpr();
        expect('OP', ')');
        const thenBranch = parseStmt();
        const elseBranch = match('IDENT', 'else') ? parseStmt() : null;
        return { type: 'If', cond, thenBranch, elseBranch };
      }
      if (match('IDENT', 'while')) {
        expect('OP', '(');
        const cond = parseExpr();
        expect('OP', ')');
        const body = parseStmt();
        return { type: 'While', cond, body };
      }
      if (match('IDENT', 'do')) {
        const body = parseStmt();
        expect('IDENT', 'while');
        expect('OP', '(');
        const cond = parseExpr();
        expect('OP', ')');
        expect('OP', ';');
        return { type: 'DoWhile', body, cond };
      }
      if (match('IDENT', 'for')) {
        expect('OP', '(');
        let init = null;
        if (!match('OP', ';')) {
          if (isTypeStart()) {
            init = parseVarDeclStmt(true);
          } else {
            init = { type: 'ExprStmt', expr: parseExpr() };
            expect('OP', ';');
          }
        }
        const cond = peek().type === 'OP' && peek().value === ';' ? null : parseExpr();
        expect('OP', ';');
        const update = peek().type === 'OP' && peek().value === ')' ? null : parseExpr();
        expect('OP', ')');
        const body = parseStmt();
        return { type: 'For', init, cond, update, body };
      }
      if (match('IDENT', 'switch')) {
        expect('OP', '(');
        const expr = parseExpr();
        expect('OP', ')');
        expect('OP', '{');
        const cases = [];
        while (peek().type !== 'EOF' && !(peek().type === 'OP' && peek().value === '}')) {
          if (match('IDENT', 'case')) {
            const val = parseExpr();
            expect('OP', ':');
            const stmts = [];
            while (
              peek().type !== 'EOF' &&
              !(peek().type === 'OP' && peek().value === '}') &&
              !(peek().type === 'IDENT' && (peek().value === 'case' || peek().value === 'default'))
            ) {
              stmts.push(parseStmt());
            }
            cases.push({ test: val, stmts });
          } else if (match('IDENT', 'default')) {
            expect('OP', ':');
            const stmts = [];
            while (
              peek().type !== 'EOF' &&
              !(peek().type === 'OP' && peek().value === '}') &&
              !(peek().type === 'IDENT' && (peek().value === 'case' || peek().value === 'default'))
            ) {
              stmts.push(parseStmt());
            }
            cases.push({ test: null, stmts });
          } else {
            throw { line: peek().line, col: peek().col, msg: "expected 'case' or 'default' in switch" };
          }
        }
        expect('OP', '}');
        return { type: 'Switch', expr, cases };
      }
      if (match('IDENT', 'break')) {
        expect('OP', ';');
        return { type: 'Break' };
      }
      if (match('IDENT', 'continue')) {
        expect('OP', ';');
        return { type: 'Continue' };
      }
      if (match('IDENT', 'return')) {
        const value = peek().type === 'OP' && peek().value === ';' ? null : parseExpr();
        expect('OP', ';', "expected ';' after return statement");
        return { type: 'Return', value };
      }
      if (isTypeStart()) return parseVarDeclStmt(true);
      const expr = parseExpr();
      expect('OP', ';', "expected ';' after statement");
      return { type: 'ExprStmt', expr };
    }

    function parseExpr() {
      return parseAssign();
    }
    function parseAssign() {
      const left = parseTernary();
      const t = peek();
      if (t.type === 'OP' && ['=', '+=', '-=', '*=', '/=', '%='].includes(t.value)) {
        next();
        const right = parseAssign();
        return { type: 'Assign', op: t.value, left, right };
      }
      return left;
    }
    function parseTernary() {
      const expr = parseOr();
      if (match('OP', '?')) {
        const thenExpr = parseExpr();
        expect('OP', ':');
        const elseExpr = parseTernary();
        return { type: 'Ternary', cond: expr, thenExpr, elseExpr };
      }
      return expr;
    }
    function parseOr() {
      let left = parseAnd();
      while (match('OP', '||')) left = { type: 'Binary', op: '||', left, right: parseAnd() };
      return left;
    }
    function parseAnd() {
      let left = parseEquality();
      while (match('OP', '&&')) left = { type: 'Binary', op: '&&', left, right: parseEquality() };
      return left;
    }
    function parseEquality() {
      let left = parseRel();
      while (peek().type === 'OP' && ['==', '!='].includes(peek().value)) {
        const op = next().value;
        left = { type: 'Binary', op, left, right: parseRel() };
      }
      return left;
    }
    function parseRel() {
      let left = parseAdd();
      while (peek().type === 'OP' && ['<', '<=', '>', '>='].includes(peek().value)) {
        const op = next().value;
        left = { type: 'Binary', op, left, right: parseAdd() };
      }
      return left;
    }
    function parseAdd() {
      let left = parseMul();
      while (peek().type === 'OP' && ['+', '-'].includes(peek().value)) {
        const op = next().value;
        left = { type: 'Binary', op, left, right: parseMul() };
      }
      return left;
    }
    function parseMul() {
      let left = parseUnary();
      while (peek().type === 'OP' && ['*', '/', '%'].includes(peek().value)) {
        const op = next().value;
        left = { type: 'Binary', op, left, right: parseUnary() };
      }
      return left;
    }
    function parseUnary() {
      if (peek().type === 'OP' && peek().value === '(' && isTypeStart(1)) {
        const save = pos;
        next();
        const castType = parseType();
        if (match('OP', ')')) {
          return { type: 'Cast', castType, expr: parseUnary() };
        }
        pos = save;
      }
      if (peek().type === 'IDENT' && peek().value === 'sizeof') {
        next();
        expect('OP', '(');
        let target;
        if (isTypeStart()) target = { kind: 'type', t: parseType() };
        else target = { kind: 'expr', expr: parseExpr() };
        expect('OP', ')');
        return { type: 'Sizeof', target };
      }
      if (peek().type === 'OP' && ['-', '+', '!', '&', '*', '++', '--'].includes(peek().value)) {
        const op = next().value;
        return { type: 'Unary', op, expr: parseUnary() };
      }
      return parsePostfix();
    }
    function parsePostfix() {
      let expr = parsePrimary();
      while (true) {
        if (match('OP', '(')) {
          const args = [];
          if (!(peek().type === 'OP' && peek().value === ')')) {
            do {
              args.push(parseExpr());
            } while (match('OP', ','));
          }
          expect('OP', ')');
          expr = { type: 'Call', callee: expr, args };
        } else if (match('OP', '[')) {
          const idx = parseExpr();
          expect('OP', ']');
          expr = { type: 'Index', target: expr, index: idx };
        } else if (match('OP', '.')) {
          const prop = expect('IDENT').value;
          expr = { type: 'Member', target: expr, prop, arrow: false };
        } else if (match('OP', '->')) {
          const prop = expect('IDENT').value;
          expr = { type: 'Member', target: expr, prop, arrow: true };
        } else if (peek().type === 'OP' && (peek().value === '++' || peek().value === '--')) {
          const op = next().value;
          expr = { type: 'Postfix', op, expr };
        } else break;
      }
      return expr;
    }
    function parsePrimary() {
      const t = peek();
      if (t.type === 'NUMBER') {
        next();
        return { type: 'Number', value: t.value, isFloat: t.isFloat };
      }
      if (t.type === 'STRING') {
        next();
        return { type: 'String', value: t.value };
      }
      if (t.type === 'CHAR') {
        next();
        return { type: 'Char', value: t.value };
      }
      if (t.type === 'IDENT') {
        next();
        if (t.value === 'true') return { type: 'Number', value: 1, isFloat: false };
        if (t.value === 'false') return { type: 'Number', value: 0, isFloat: false };
        if (t.value === 'NULL') return { type: 'Null' };
        return { type: 'Ident', name: t.value };
      }
      if (match('OP', '(')) {
        const e = parseExpr();
        expect('OP', ')');
        return e;
      }
      throw { line: t.line, col: t.col, msg: `unexpected token '${t.value || 'EOF'}'` };
    }

    try {
      const ast = parseProgram();
      if (!ast.functions.main) {
        logs.push("ld: error: undefined reference to 'main'");
        return { ok: false, logs };
      }
      logs.push('Build succeeded (0 errors, 0 warnings)');
      return { ok: true, logs, ast };
    } catch (err) {
      logs.push(`main.c:${err.line || 1}:${err.col || 1}: error: ${err.msg}`);
      return { ok: false, logs };
    }
  }

  function formatPrintf(fmt, args) {
    let out = '',
      ai = 0;
    for (let i = 0; i < fmt.length; i++) {
      if (fmt[i] !== '%') {
        out += fmt[i];
        continue;
      }
      if (fmt[i + 1] === '%') {
        out += '%';
        i++;
        continue;
      }
      const m = fmt.slice(i).match(/^%([-+0 ]*)(\d*)(?:\.(\d+))?(l|ll|z)?([diuoxXfFeEgGcsp])/);
      if (!m) {
        out += '%';
        continue;
      }
      i += m[0].length - 1;
      const flags = m[1],
        width = parseInt(m[2] || '0', 10),
        prec = m[3] !== undefined ? parseInt(m[3], 10) : null,
        spec = m[5];
      const val = args[ai++];
      let str = '';
      if (spec === 'd' || spec === 'i' || spec === 'u') {
        str = String(Math.trunc(Number(val) || 0));
      } else if (spec === 'f' || spec === 'F') {
        str = (Number(val) || 0).toFixed(prec !== null ? prec : 6);
      } else if (spec === 'c') {
        str = typeof val === 'string' ? val.charAt(0) : String.fromCharCode(Number(val) || 0);
      } else if (spec === 's') {
        str = val && val.__cstr ? val.value : String(val ?? '');
        const nul = str.indexOf('\0');
        if (nul >= 0) str = str.slice(0, nul);
      } else if (spec === 'p') {
        str = val ? '0x7ffee4b2c8ac' : '0x0';
      } else {
        str = String(val ?? '');
      }
      if (width > str.length) {
        const pad = flags.includes('0') ? '0' : ' ';
        str = flags.includes('-') ? str.padEnd(width, ' ') : str.padStart(width, pad);
      }
      out += str;
    }
    return out;
  }

  async function run(ast, opts) {
    const { onPrint, readLine, signal, maxSteps = 25000 } = opts;
    let steps = 0;
    const BREAK = Symbol('BREAK'),
      CONT = Symbol('CONT');

    function tickStep() {
      if (signal.aborted) throw { aborted: true };
      if (++steps > maxSteps) throw { runtimeErr: 'Execution limit reached (possible infinite loop).' };
    }

    function makeEnv(parent = null) {
      const map = new Map();
      return {
        parent,
        define(name, box) {
          map.set(name, box);
        },
        getBox(name) {
          if (map.has(name)) return map.get(name);
          return parent ? parent.getBox(name) : null;
        }
      };
    }

    const globalEnv = makeEnv(null);

    async function buildArray(dims, varType, init, env) {
      const sz = Math.max(1, Number(await evalExpr(dims[0], env)) || 64);
      if (dims.length === 1) {
        if (varType.base === 'char') {
          const initStr = init ? String(await evalExpr(init, env)) : '';
          return { __cstr: true, value: initStr, size: sz };
        }
        const arr = new Array(sz).fill(0);
        if (init && init.type === 'InitList') {
          for (let k = 0; k < init.items.length; k++) arr[k] = await evalExpr(init.items[k], env);
        }
        return arr;
      }
      const outer = [];
      for (let r = 0; r < sz; r++) {
        const subInit = init && init.type === 'InitList' ? init.items[r] : null;
        outer.push(await buildArray(dims.slice(1), varType, subInit, env));
      }
      return outer;
    }

    async function execBlock(block, env) {
      const inner = makeEnv(env);
      for (const s of block.stmts) {
        const res = await execStmt(s, inner);
        if (res) return res;
      }
      return null;
    }

    async function execStmt(stmt, env) {
      tickStep();
      if (!stmt || stmt.type === 'Empty') return null;
      if (stmt.type === 'Block') return await execBlock(stmt, env);
      if (stmt.type === 'Break') return { ctrl: BREAK };
      if (stmt.type === 'Continue') return { ctrl: CONT };
      if (stmt.type === 'Return') {
        const v = stmt.value ? await evalExpr(stmt.value, env) : 0;
        return { ctrl: 'RETURN', value: v };
      }
      if (stmt.type === 'MultiVarDecl') {
        for (const d of stmt.decls) {
          let val = 0;
          if (d.dims && d.dims.length) {
            val = await buildArray(d.dims, d.varType, d.init, env);
          } else if (d.init) {
            val = await evalExpr(d.init, env);
          } else if (d.varType.isPtr) {
            val = null;
          }
          env.define(d.name, { value: val, type: d.varType });
        }
        return null;
      }
      if (stmt.type === 'ExprStmt') {
        await evalExpr(stmt.expr, env);
        return null;
      }
      if (stmt.type === 'If') {
        const c = await evalExpr(stmt.cond, env);
        if (c) return await execStmt(stmt.thenBranch, env);
        else if (stmt.elseBranch) return await execStmt(stmt.elseBranch, env);
        return null;
      }
      if (stmt.type === 'While') {
        while (await evalExpr(stmt.cond, env)) {
          tickStep();
          const r = await execStmt(stmt.body, env);
          if (r) {
            if (r.ctrl === BREAK) break;
            if (r.ctrl === CONT) continue;
            return r;
          }
        }
        return null;
      }
      if (stmt.type === 'DoWhile') {
        do {
          tickStep();
          const r = await execStmt(stmt.body, env);
          if (r) {
            if (r.ctrl === BREAK) break;
            if (r.ctrl === CONT) continue;
            return r;
          }
        } while (await evalExpr(stmt.cond, env));
        return null;
      }
      if (stmt.type === 'For') {
        const fEnv = makeEnv(env);
        if (stmt.init) await execStmt(stmt.init, fEnv);
        while (stmt.cond ? await evalExpr(stmt.cond, fEnv) : true) {
          tickStep();
          const r = await execStmt(stmt.body, fEnv);
          if (r) {
            if (r.ctrl === BREAK) break;
            if (r.ctrl !== CONT) return r;
          }
          if (stmt.update) await evalExpr(stmt.update, fEnv);
        }
        return null;
      }
      if (stmt.type === 'Switch') {
        const val = await evalExpr(stmt.expr, env);
        let matched = false;
        for (const c of stmt.cases) {
          if (!matched && c.test !== null) {
            const cv = await evalExpr(c.test, env);
            if (cv === val) matched = true;
          }
          if (matched) {
            for (const s of c.stmts) {
              const r = await execStmt(s, env);
              if (r) {
                if (r.ctrl === BREAK) return null;
                return r;
              }
            }
          }
        }
        if (!matched) {
          const def = stmt.cases.find((c) => c.test === null);
          if (def) {
            for (const s of def.stmts) {
              const r = await execStmt(s, env);
              if (r) {
                if (r.ctrl === BREAK) return null;
                return r;
              }
            }
          }
        }
        return null;
      }
      return null;
    }

    async function getLValue(node, env) {
      if (node.type === 'Ident') {
        const box = env.getBox(node.name);
        if (!box) throw { runtimeErr: `undeclared identifier '${node.name}'` };
        return {
          get: () => box.value,
          set: (v) => {
            box.value = v;
          },
          box
        };
      }
      if (node.type === 'Index') {
        const arr = await evalExpr(node.target, env);
        const idx = Math.trunc(Number(await evalExpr(node.index, env)));
        if (arr && arr.__cstr) {
          return {
            get: () => arr.value.charAt(idx) || '\0',
            set: (v) => {
              const ch = typeof v === 'string' ? v.charAt(0) : String.fromCharCode(Number(v) || 0);
              if (ch === '\0') arr.value = arr.value.slice(0, Math.max(0, idx));
              else arr.value = arr.value.slice(0, idx) + ch + arr.value.slice(idx + 1);
            },
            box: {
              get value() {
                return arr.value.charAt(idx) || '\0';
              },
              set value(v) {
                const ch = typeof v === 'string' ? v.charAt(0) : String.fromCharCode(Number(v) || 0);
                if (ch === '\0') arr.value = arr.value.slice(0, Math.max(0, idx));
                else arr.value = arr.value.slice(0, idx) + ch + arr.value.slice(idx + 1);
              }
            }
          };
        }
        return {
          get: () => arr[idx],
          set: (v) => {
            arr[idx] = v;
          },
          box: {
            get value() {
              return arr[idx];
            },
            set value(v) {
              arr[idx] = v;
            }
          }
        };
      }
      if (node.type === 'Unary' && node.op === '*') {
        const ptr = await evalExpr(node.expr, env);
        if (!ptr || !ptr.__ptr) throw { runtimeErr: 'Segmentation fault (dereferenced NULL/invalid pointer)' };
        return {
          get: () => ptr.box.value,
          set: (v) => {
            ptr.box.value = v;
          },
          box: ptr.box
        };
      }
      if (node.type === 'Member') {
        const obj = await evalExpr(node.target, env);
        return {
          get: () => obj[node.prop],
          set: (v) => {
            obj[node.prop] = v;
          }
        };
      }
      throw { runtimeErr: 'Invalid assignment target' };
    }

    async function evalExpr(node, env) {
      tickStep();
      if (node.type === 'Number') return node.value;
      if (node.type === 'String') return node.value;
      if (node.type === 'Char') return node.value;
      if (node.type === 'Null') return null;
      if (node.type === 'Ident') {
        if (node.name === 'stdin') return '__STDIN__';
        const box = env.getBox(node.name);
        if (!box) throw { runtimeErr: `undeclared variable '${node.name}'` };
        return box.value;
      }
      if (node.type === 'Sizeof') {
        if (node.target.kind === 'type') {
          const b = node.target.t.base;
          if (b === 'char' || b === 'bool') return 1;
          if (b === 'double' || b === 'long' || b === 'time_t') return 8;
          return 4;
        }
        const v = await evalExpr(node.target.expr, env);
        if (v && v.__cstr) return v.size;
        if (Array.isArray(v)) return v.length * 4;
        return 4;
      }
      if (node.type === 'Cast') {
        const v = await evalExpr(node.expr, env);
        if (node.castType.base === 'int') return Math.trunc(Number(v) || 0);
        if (node.castType.base === 'float' || node.castType.base === 'double') return Number(v) || 0;
        return v;
      }
      if (node.type === 'Unary') {
        if (node.op === '&') {
          const lv = await getLValue(node.expr, env);
          return { __ptr: true, box: lv.box };
        }
        if (node.op === '*') {
          const p = await evalExpr(node.expr, env);
          if (!p || !p.__ptr) throw { runtimeErr: 'Segmentation fault (NULL pointer dereference)' };
          return p.box.value;
        }
        if (node.op === '++' || node.op === '--') {
          const lv = await getLValue(node.expr, env);
          const nv = Number(lv.get()) + (node.op === '++' ? 1 : -1);
          lv.set(nv);
          return nv;
        }
        const v = await evalExpr(node.expr, env);
        if (node.op === '-') return -Number(v);
        if (node.op === '+') return +Number(v);
        if (node.op === '!') return v ? 0 : 1;
      }
      if (node.type === 'Postfix') {
        const lv = await getLValue(node.expr, env);
        const old = Number(lv.get());
        lv.set(old + (node.op === '++' ? 1 : -1));
        return old;
      }
      if (node.type === 'Assign') {
        const lv = await getLValue(node.left, env);
        const r = await evalExpr(node.right, env);
        let res = r;
        if (node.op === '+=') res = Number(lv.get()) + Number(r);
        else if (node.op === '-=') res = Number(lv.get()) - Number(r);
        else if (node.op === '*=') res = Number(lv.get()) * Number(r);
        else if (node.op === '/=') res = Number(lv.get()) / Number(r);
        else if (node.op === '%=') res = Number(lv.get()) % Number(r);
        lv.set(res);
        return res;
      }
      if (node.type === 'Ternary') {
        return (await evalExpr(node.cond, env)) ? await evalExpr(node.thenExpr, env) : await evalExpr(node.elseExpr, env);
      }
      if (node.type === 'Binary') {
        if (node.op === '&&') return (await evalExpr(node.left, env)) && (await evalExpr(node.right, env)) ? 1 : 0;
        if (node.op === '||') return (await evalExpr(node.left, env)) || (await evalExpr(node.right, env)) ? 1 : 0;
        const l = await evalExpr(node.left, env);
        const r = await evalExpr(node.right, env);
        switch (node.op) {
          case '+':
            return Number(l) + Number(r);
          case '-':
            return Number(l) - Number(r);
          case '*':
            return Number(l) * Number(r);
          case '/':
            if (Number(r) === 0) throw { runtimeErr: 'Floating point exception (division by zero)' };
            return Number.isInteger(l) && Number.isInteger(r) && !node.left.isFloat && !node.right.isFloat
              ? Math.trunc(l / r)
              : l / r;
          case '%':
            return Math.trunc(l) % Math.trunc(r);
          case '==':
            return l === r ? 1 : 0;
          case '!=':
            return l !== r ? 1 : 0;
          case '<':
            return l < r ? 1 : 0;
          case '<=':
            return l <= r ? 1 : 0;
          case '>':
            return l > r ? 1 : 0;
          case '>=':
            return l >= r ? 1 : 0;
        }
      }
      if (node.type === 'Index') {
        const arr = await evalExpr(node.target, env);
        const idx = Math.trunc(Number(await evalExpr(node.index, env)));
        if (arr && arr.__cstr) return arr.value.charAt(idx) || '\0';
        return arr[idx];
      }
      if (node.type === 'Member') {
        const obj = await evalExpr(node.target, env);
        if (!obj) throw { runtimeErr: 'Segmentation fault (NULL struct pointer)' };
        return obj[node.prop];
      }
      if (node.type === 'Call') {
        const fnName = node.callee.name;
        const args = [];
        for (const a of node.args) args.push(await evalExpr(a, env));

        if (fnName === 'printf') {
          onPrint(formatPrintf(String(args[0] || ''), args.slice(1)));
          return 0;
        }
        if (fnName === 'scanf') {
          const fmt = String(args[0] || '').trim();
          const specs = fmt.match(/%(?:l|ll)?[dfcs]/g) || [];
          let count = 0;
          for (let k = 0; k < specs.length; k++) {
            const raw = await readLine();
            if (raw === null) break;
            const target = args[k + 1];
            const sp = specs[k];
            let parsed = raw.trim();
            if (sp === '%d' || sp === '%ld') parsed = parseInt(parsed, 10) || 0;
            else if (sp === '%f' || sp === '%lf') parsed = parseFloat(parsed) || 0;
            else if (sp === '%c') parsed = parsed.charAt(0) || ' ';
            if (target && target.__ptr) target.box.value = parsed;
            else if (target && target.__cstr) target.value = String(parsed);
            count++;
          }
          return count;
        }
        if (fnName === 'fgets') {
          const buf = args[0];
          const raw = await readLine();
          if (buf && buf.__cstr) buf.value = (raw ?? '') + '\n';
          return buf;
        }
        if (fnName === 'getchar') {
          const raw = await readLine();
          return (raw || '\n').charAt(0);
        }
        if (fnName === 'strlen') {
          const s = args[0] && args[0].__cstr ? args[0].value : String(args[0] || '');
          return s.length;
        }
        if (fnName === 'strcspn') {
          const s1 = args[0] && args[0].__cstr ? args[0].value : String(args[0] || '');
          const s2 = args[1] && args[1].__cstr ? args[1].value : String(args[1] || '');
          for (let idx = 0; idx < s1.length; idx++) {
            if (s2.includes(s1[idx])) return idx;
          }
          return s1.length;
        }
        if (fnName === 'strcpy') {
          if (args[0] && args[0].__cstr) args[0].value = args[1]?.__cstr ? args[1].value : String(args[1] || '');
          return args[0];
        }
        if (fnName === 'strcmp') {
          const a = args[0]?.__cstr ? args[0].value : String(args[0] || '');
          const b = args[1]?.__cstr ? args[1].value : String(args[1] || '');
          return a === b ? 0 : a < b ? -1 : 1;
        }
        if (fnName === 'toupper') return String(args[0] || '').toUpperCase();
        if (fnName === 'tolower') return String(args[0] || '').toLowerCase();
        if (fnName === 'sqrt') return Math.sqrt(Number(args[0]));
        if (fnName === 'pow') return Math.pow(Number(args[0]), Number(args[1]));
        if (fnName === 'round') return Math.round(Number(args[0]));
        if (fnName === 'ceil') return Math.ceil(Number(args[0]));
        if (fnName === 'floor') return Math.floor(Number(args[0]));
        if (fnName === 'abs' || fnName === 'fabs') return Math.abs(Number(args[0]));
        if (fnName === 'log') return Math.log(Number(args[0]));
        if (fnName === 'sin') return Math.sin(Number(args[0]));
        if (fnName === 'cos') return Math.cos(Number(args[0]));
        if (fnName === 'tan') return Math.tan(Number(args[0]));
        if (fnName === 'srand') return 0;
        if (fnName === 'rand') return Math.floor(Math.random() * 32768);
        if (fnName === 'time') {
          const sec = Math.floor(Date.now() / 1000);
          if (args[0] && args[0].__ptr) args[0].box.value = sec;
          return sec;
        }
        if (fnName === 'localtime') {
          const d = new Date();
          return {
            tm_hour: d.getHours(),
            tm_min: d.getMinutes(),
            tm_sec: d.getSeconds(),
            tm_mday: d.getDate(),
            tm_mon: d.getMonth(),
            tm_year: d.getFullYear() - 1900
          };
        }
        if (fnName === 'sleep' || fnName === 'Sleep') {
          const ms = fnName === 'sleep' ? Number(args[0]) * 1000 : Number(args[0]);
          await new Promise((resolve, reject) => {
            const timer = setTimeout(resolve, Math.max(50, ms));
            signal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer);
                reject({ aborted: true });
              },
              { once: true }
            );
          });
          return 0;
        }
        if (fnName === 'malloc' || fnName === 'calloc') {
          const n = fnName === 'calloc' ? Number(args[0]) : Math.max(1, Math.ceil(Number(args[0]) / 4));
          return new Array(n).fill(0);
        }
        if (fnName === 'realloc') {
          const oldArr = Array.isArray(args[0]) ? args[0] : [];
          const n = Math.max(1, Math.ceil(Number(args[1]) / 4));
          const nextArr = new Array(n).fill(0);
          for (let i = 0; i < Math.min(oldArr.length, n); i++) nextArr[i] = oldArr[i];
          return nextArr;
        }
        if (fnName === 'free') return 0;

        const fn = ast.functions[fnName];
        if (!fn) throw { runtimeErr: `undefined function '${fnName}'` };
        const fEnv = makeEnv(globalEnv);
        fn.params.forEach((p, idx) => fEnv.define(p.name, { value: args[idx] ?? 0, type: p.type }));
        const res = await execBlock(fn.body, fEnv);
        return res && res.ctrl === 'RETURN' ? res.value : 0;
      }
      return 0;
    }

    for (const g of ast.globals) {
      globalEnv.define(g.name, { value: g.init ? await evalExpr(g.init, globalEnv) : 0, type: g.varType });
    }
    const res = await execBlock(ast.functions.main.body, globalEnv);
    return res && res.ctrl === 'RETURN' ? Number(res.value) || 0 : 0;
  }

  return { compile, run };
})();

// =========================================================================
// 7a. NATIVE GCC BRIDGE (SAFE STORAGE ACCESS FOR MOBILE SANDBOXES)
// =========================================================================
function getSavedCompilerUrl() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem('functionc.compilerUrl') || 'http://127.0.0.1:8787';
    }
  } catch (e) {}
  return 'http://127.0.0.1:8787';
}

const FALLBACK_COMPILER_URL = getSavedCompilerUrl();
let resolvedCompilerBase = '';

async function apiFetch(path, options = {}) {
  const candidates = resolvedCompilerBase ? [resolvedCompilerBase, ''] : ['', FALLBACK_COMPILER_URL];
  let lastErr = null;
  for (const base of candidates) {
    try {
      const res = await fetch(`${base}${path}`, options);
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('text/html') && base === '') continue;
      resolvedCompilerBase = base;
      return res;
    } catch (err) {
      lastErr = err;
      if (err?.name === 'AbortError') throw err;
    }
  }
  throw lastErr || new Error('Could not reach local compile server');
}

const NativeCompiler = {
  async health(signal) {
    const res = await apiFetch('/api/health', { signal });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'GCC unavailable');
    return data;
  },
  async compile({ code, stdin, run = true, signal }) {
    const res = await apiFetch('/api/compile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, stdin, run }),
      signal
    });
    const data = await res.json();
    if (!res.ok && !data.stage) throw new Error(data.error || `Server error ${res.status}`);
    return data;
  },
  async saveLocal({ kind, name, code, buildId, dialog = false }) {
    const res = await apiFetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, name, code, buildId, dialog })
    });
    const data = await res.json();
    if (!res.ok && !data.stage && !data.cancelled) {
      throw new Error(data.error || `Save failed (${res.status})`);
    }
    return data;
  },
  async reveal(saveId) {
    const res = await apiFetch('/api/reveal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ saveId })
    });
    return res.json();
  },
  downloadUrl(buildId, name, kind = 'exe') {
    return `${resolvedCompilerBase}/api/download/${encodeURIComponent(buildId)}?name=${encodeURIComponent(name)}&kind=${encodeURIComponent(kind)}`;
  }
};

async function browserSaveFallback(blob, filename) {
  if (typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({ suggestedName: filename });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { ok: true, method: 'picker', fileName: handle.name || filename };
    } catch (err) {
      if (err?.name === 'AbortError') return { ok: false, cancelled: true };
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return { ok: true, method: 'blob', fileName: filename };
}

function formatBytes(n) {
  if (!n && n !== 0) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

// =========================================================================
// 7b. COMPILER VIEW (WITH FULLSCREEN EDITOR TOGGLE & DOWNLOADS)
// =========================================================================
function CompilerView({ code, setCode, stdin, setStdin }) {
  const [selectedTpl, setSelectedTpl] = useState('');
  const [outputText, setOutputText] = useState('$ gcc main.c -o main -lm\nReady. Click "Compile & Run" to execute.');
  const [isError, setIsError] = useState(false);
  const [badge, setBadge] = useState({ text: 'Ready', tone: 'neutral' });
  const [waitingStdin, setWaitingStdin] = useState(false);
  const [liveInput, setLiveInput] = useState('');
  const [isEditorFullscreen, setIsEditorFullscreen] = useState(false);

  const [engine, setEngine] = useState('native');
  const [native, setNative] = useState({ status: 'checking', gcc: '', exeName: 'main.exe', error: '' });
  const [lastBuild, setLastBuild] = useState(null);
  const [fileName, setFileName] = useState('main');
  const [busy, setBusy] = useState(false);
  const [savedInfo, setSavedInfo] = useState(null);

  const abortRef = useRef(null);
  const stdinResolverRef = useRef(null);
  const consoleRef = useRef(null);
  const liveInRef = useRef(null);

  const stopExecution = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (stdinResolverRef.current) {
      stdinResolverRef.current(null);
      stdinResolverRef.current = null;
    }
    setWaitingStdin(false);
  };

  useEffect(() => () => stopExecution(), []);

  useEffect(() => {
    if (!isEditorFullscreen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsEditorFullscreen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isEditorFullscreen]);

  useEffect(() => {
    if (consoleRef.current) consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
  }, [outputText]);

  const checkNative = async () => {
    setNative((n) => ({ ...n, status: 'checking', error: '' }));
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3000);
    try {
      const h = await NativeCompiler.health(ctrl.signal);
      setNative({ status: 'online', gcc: h.gcc, exeName: h.exeName || 'main.exe', error: '' });
      return true;
    } catch (err) {
      setNative({ status: 'offline', gcc: '', exeName: 'main.exe', error: err?.name === 'AbortError' ? 'timed out' : err?.message || 'unreachable' });
      return false;
    } finally {
      clearTimeout(t);
    }
  };

  useEffect(() => {
    checkNative().then((online) => {
      if (!online) setEngine('browser');
    });
  }, []);

  const exeFresh = Boolean(lastBuild && lastBuild.code === code);
  const cleanName = (fileName || 'main').replace(/\.(c|exe|zip)$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_') || 'main';

  const handleDownload = async (kind, useDialog = false) => {
    if (busy) return;
    setBusy(true);
    if (!useDialog) setSavedInfo(null);
    try {
      if (kind !== 'c' && native.status !== 'online') {
        const up = await checkNative();
        if (!up) {
          throw new Error('Native GCC server is offline. Start it with: node server/compile-server.mjs');
        }
      }
      if (kind !== 'c' && !exeFresh) {
        setBadge({ text: 'Building .exe...', tone: 'running' });
      }
      try {
        const r = await NativeCompiler.saveLocal({
          kind,
          name: cleanName,
          code,
          buildId: exeFresh ? lastBuild.buildId : undefined,
          dialog: useDialog
        });
        if (r.cancelled) return;
        if (!r.ok) {
          if (r.stage === 'compile') {
            setIsError(true);
            setOutputText(`$ ${r.command || 'gcc main.c'}\n${r.compileOutput || r.error || 'Compilation failed.'}`);
            setBadge({ text: 'Compile Error', tone: 'error' });
            throw new Error('Fix the compile errors shown in the terminal before downloading the executable.');
          }
          throw new Error(r.error || 'Download failed.');
        }
        if (r.buildId) {
          setLastBuild({
            buildId: r.buildId,
            code,
            exeSize: r.exeSize || lastBuild?.exeSize || r.size,
            exeName: r.exeName || native.exeName || 'main.exe'
          });
          setBadge({ text: 'Build OK', tone: 'ok' });
        }
        setSavedInfo({
          ok: true,
          saveId: r.saveId,
          savedPath: r.savedPath,
          fileName: r.fileName,
          size: r.size,
          kind,
          buildId: r.buildId || (exeFresh ? lastBuild.buildId : null)
        });
        return;
      } catch (serverErr) {
        if (kind === 'c' && !/Fix the compile errors/.test(String(serverErr?.message || ''))) {
          const normalized = code.endsWith('\n') ? code : code + '\n';
          const blob = new Blob([normalized], { type: 'text/x-csrc;charset=utf-8' });
          const fb = await browserSaveFallback(blob, `${cleanName}.c`);
          if (!fb.cancelled) {
            setSavedInfo({
              ok: true,
              fileName: fb.fileName,
              size: blob.size,
              kind: 'c'
            });
          }
          return;
        }
        throw serverErr;
      }
    } catch (err) {
      setSavedInfo({ ok: false, error: err?.message || 'Download failed' });
    } finally {
      setBusy(false);
    }
  };

  const handleNativeRun = async () => {
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBusy(true);
    setIsError(false);
    setBadge({ text: 'Compiling...', tone: 'running' });
    setOutputText('$ gcc main.c -o main.exe -lm\nCompiling with native GCC...');
    try {
      const r = await NativeCompiler.compile({ code, stdin, run: true, signal: ctrl.signal });
      if (!r.ok) {
        setIsError(true);
        setOutputText(`$ ${r.command || 'gcc main.c'}\n${r.compileOutput || r.error || 'Compilation failed.'}`);
        setBadge({ text: r.stage === 'compile' ? 'Compile Error' : 'Server Error', tone: 'error' });
        return;
      }
      setLastBuild({ buildId: r.buildId, code, exeSize: r.exeSize, exeName: r.exeName });
      const exe = r.exeName === 'main.exe' ? 'main.exe' : './main';
      let out = `$ ${r.command}\n`;
      if (r.compileOutput) out += `${r.compileOutput}\n`;
      out += `Build OK — ${r.exeName} (${formatBytes(r.exeSize)}) in ${r.compileMs} ms\n\n`;
      out += stdin.trim() ? `$ ${exe} < stdin\n` : `$ ${exe}\n`;
      out += r.stdout || '';
      if (r.stderr) out += (out.endsWith('\n') ? '' : '\n') + r.stderr;
      if (r.truncated) out += '\n[Output truncated]';
      if (r.timedOut) {
        out += `\n\n[Killed after ${r.timeoutMs} ms — infinite loop or waiting for input? Pre-fill stdin below.]`;
        setBadge({ text: 'Timed Out', tone: 'warn' });
      } else {
        out += `\n\n[Process exited with code ${r.exitCode} in ${r.runMs} ms]`;
        setBadge({ text: `Exit Code: ${r.exitCode}`, tone: r.exitCode === 0 ? 'ok' : 'warn' });
      }
      setOutputText(out);
    } catch (err) {
      if (err?.name === 'AbortError') {
        setOutputText((o) => `${o}\n[Request cancelled]`);
        setBadge({ text: 'Stopped', tone: 'warn' });
      } else {
        setIsError(true);
        setNative((n) => ({ ...n, status: 'offline', error: err?.message || 'unreachable' }));
        setOutputText(
          'Could not reach the native compile server.\n\n' +
            'Start it in a terminal from the project folder:\n  node server/compile-server.mjs\n\n' +
            'Or switch the engine to "In-Browser" to run without GCC.'
        );
        setBadge({ text: 'Server Offline', tone: 'error' });
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  };

  const handleTemplateChange = (key) => {
    setSelectedTpl(key);
    if (!key || !MOCK_DATA.compilerTemplates[key]) return;
    stopExecution();
    setCode(MOCK_DATA.compilerTemplates[key].code);
    setStdin(MOCK_DATA.compilerTemplates[key].stdin);
  };

  const handleReset = () => {
    stopExecution();
    setSelectedTpl('');
    setCode(MOCK_DATA.compilerTemplates.hello.code);
    setStdin('');
    setIsError(false);
    setBadge({ text: 'Ready', tone: 'neutral' });
    setOutputText('$ gcc main.c -o main -lm\nReady. Click "Compile & Run" to execute.');
  };

  const handleRun = async () => {
    stopExecution();
    if (engine === 'native') return handleNativeRun();
    const queue = stdin.trim() ? stdin.split('\n') : [];
    const compiled = CCompilerEngine.compile(code);
    if (!compiled.ok) {
      setIsError(true);
      setOutputText(compiled.logs.join('\n'));
      setBadge({ text: 'Compile Error', tone: 'error' });
      return;
    }

    setIsError(false);
    let stdout = compiled.logs.join('\n') + '\n$ ./main\n';
    setOutputText(stdout);
    setBadge({ text: 'Running...', tone: 'running' });

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const exitCode = await CCompilerEngine.run(compiled.ast, {
        signal: ctrl.signal,
        onPrint: (chunk) => {
          stdout = applyTerminalText(stdout, chunk);
          setOutputText(stdout);
        },
        readLine: async () => {
          if (queue.length) {
            const v = queue.shift();
            stdout += v + '\n';
            setOutputText(stdout);
            return v;
          }
          setWaitingStdin(true);
          setTimeout(() => liveInRef.current?.focus(), 30);
          const val = await new Promise((resolve) => {
            stdinResolverRef.current = resolve;
          });
          if (val !== null) {
            stdout += val + '\n';
            setOutputText(stdout);
          }
          return val;
        }
      });
      setBadge({ text: `Exit Code: ${exitCode}`, tone: 'ok' });
    } catch (err) {
      if (err && err.aborted) {
        stdout += '\n[Process terminated by user]\n';
        setOutputText(stdout);
        setBadge({ text: 'Stopped', tone: 'warn' });
      } else {
        stdout += `\nRuntime Error: ${err?.runtimeErr || err?.message || 'Unknown error'}\n`;
        setOutputText(stdout);
        setBadge({ text: 'Runtime Error', tone: 'error' });
      }
    } finally {
      abortRef.current = null;
    }
  };

  const submitLiveStdin = () => {
    if (!stdinResolverRef.current) return;
    const val = liveInput;
    setLiveInput('');
    setWaitingStdin(false);
    const res = stdinResolverRef.current;
    stdinResolverRef.current = null;
    res(val);
  };

  const lineNums = useMemo(
    () => Array.from({ length: code.split('\n').length }, (_, i) => i + 1).join('\n'),
    [code]
  );

  const badgeStyles = {
    neutral: 'bg-[#0b0e14] border-[#263147] text-slate-400',
    running: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300',
    ok: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
    warn: 'bg-amber-500/20 border-amber-400/50 text-amber-300',
    error: 'bg-rose-500/20 border-rose-500/50 text-rose-300'
  };

  return (
    <div className="pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <span className="text-cyan-400">{ICONS.terminalBolt('w-6 h-6')}</span>
            <span>Compiler</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {engine === 'native'
              ? 'Real GCC build on your machine — run it, then download the .c source or the compiled .exe.'
              : 'Simulated in-browser C runtime with GCC-style diagnostics & live interactive terminal I/O.'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedTpl}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="bg-[#121722] border border-[#263147] rounded-xl px-3 py-2 text-xs font-mono text-white"
          >
            <option value="">Load Template...</option>
            {Object.entries(MOCK_DATA.compilerTemplates).map(([k, t]) => (
              <option key={k} value={k}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl bg-[#121722] hover:bg-[#182030] border border-[#263147] text-xs font-mono font-bold text-slate-300"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleRun}
            className="px-4 py-2 rounded-xl font-extrabold text-xs neo-btn border-2 border-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 flex items-center gap-1.5"
          >
            {ICONS.playTriangle('w-3.5 h-3.5')}
            <span>{busy && engine === 'native' ? 'Compiling...' : 'Compile & Run'}</span>
          </button>
          <button
            type="button"
            onClick={stopExecution}
            className="px-3.5 py-2 rounded-xl font-extrabold text-xs neo-btn border-2 border-black bg-rose-500/85 hover:bg-rose-400 text-slate-950 flex items-center gap-1.5"
          >
            {ICONS.stopSquare('w-3.5 h-3.5')}
            <span>Stop</span>
          </button>
        </div>
      </div>

      <div className="mb-4 rounded-2xl bg-[#121722] border-2 border-[#263147] neo-badge p-3 flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex rounded-xl border border-[#263147] bg-[#0b0e14] p-1 font-mono text-xs" role="tablist" aria-label="Compiler engine">
            {[
              { id: 'native', label: 'Native GCC' },
              { id: 'browser', label: 'In-Browser' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={engine === opt.id}
                onClick={() => {
                  stopExecution();
                  setEngine(opt.id);
                  if (opt.id === 'native' && native.status !== 'online') checkNative();
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                  engine === opt.id ? 'bg-cyan-400 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {engine === 'native' ? (
            <div className="flex items-center gap-2 font-mono text-[11px]">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  native.status === 'online' ? 'bg-emerald-400' : native.status === 'checking' ? 'bg-amber-400' : 'bg-rose-500'
                }`}
              />
              {native.status === 'online' && <span className="text-emerald-300">{native.gcc}</span>}
              {native.status === 'checking' && <span className="text-amber-300">Connecting to GCC server...</span>}
              {native.status === 'offline' && (
                <span className="text-rose-300">
                  Server offline — run <code className="px-1 rounded bg-black/40 text-slate-200">node server/compile-server.mjs</code>
                </span>
              )}
              {native.status !== 'checking' && (
                <button type="button" onClick={checkNative} className="underline text-slate-400 hover:text-white">
                  {native.status === 'online' ? 'Recheck' : 'Retry'}
                </button>
              )}
            </div>
          ) : (
            <span className="font-mono text-[11px] text-slate-400">Interactive stdin, no install needed. Executable download needs Native GCC.</span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <label className="flex items-center rounded-xl border border-[#263147] bg-[#0b0e14] font-mono text-xs overflow-hidden">
            <span className="sr-only">File name</span>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              spellCheck={false}
              className="w-24 sm:w-28 bg-transparent px-2.5 py-2 text-white focus:outline-none"
              aria-label="Download file name"
            />
          </label>
          <button
            type="button"
            onClick={() => handleDownload('c', false)}
            disabled={busy}
            className="px-3 py-2 rounded-xl bg-[#182030] hover:bg-[#1f293d] border border-[#263147] text-xs font-mono font-bold text-slate-200 flex items-center gap-1.5 disabled:opacity-50"
          >
            {ICONS.downloadTray('w-3.5 h-3.5')}
            <span>Download .c</span>
          </button>
          <button
            type="button"
            onClick={() => handleDownload('exe', false)}
            disabled={busy || native.status === 'checking'}
            className="px-3 py-2 rounded-xl font-extrabold text-xs neo-btn border-2 border-black bg-emerald-400 hover:bg-emerald-300 text-slate-950 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {ICONS.downloadTray('w-3.5 h-3.5')}
            <span>Download {native.exeName && native.exeName.endsWith('.exe') ? '.exe' : 'binary'}</span>
            {exeFresh && <span className="font-mono font-bold opacity-75">· {formatBytes(lastBuild.exeSize)}</span>}
          </button>
          <button
            type="button"
            onClick={() => handleDownload('zip', false)}
            disabled={busy || native.status === 'checking'}
            className="px-3 py-2 rounded-xl bg-[#182030] hover:bg-[#1f293d] border border-[#263147] text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {ICONS.folderBolt('w-4 h-4')}
            <span>.c + .exe (.zip)</span>
          </button>
        </div>
      </div>

      {savedInfo && (
        <div
          className={`mb-4 rounded-xl border px-3.5 py-2.5 font-mono text-xs flex flex-wrap items-center justify-between gap-2 ${
            savedInfo.ok
              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
              : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
          }`}
        >
          <div className="min-w-0 break-all">
            {savedInfo.ok ? (
              <>
                <span className="font-extrabold">Downloaded:</span>{' '}
                <span>{savedInfo.savedPath || savedInfo.fileName}</span>{' '}
                {savedInfo.size ? <span className="opacity-75">({formatBytes(savedInfo.size)})</span> : null}
              </>
            ) : (
              <span>{savedInfo.error}</span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {savedInfo.ok && savedInfo.saveId && (
              <button
                type="button"
                onClick={() => NativeCompiler.reveal(savedInfo.saveId)}
                className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#182030] border border-[#263147] text-[11px] font-bold text-white"
              >
                Show in Folder
              </button>
            )}
            {savedInfo.ok && savedInfo.savedPath && (
              <button
                type="button"
                onClick={() => handleDownload(savedInfo.kind || 'exe', true)}
                disabled={busy}
                className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#182030] border border-[#263147] text-[11px] font-bold text-cyan-300"
              >
                Save As...
              </button>
            )}
            {savedInfo.ok && savedInfo.buildId && (
              <a
                href={NativeCompiler.downloadUrl(savedInfo.buildId, cleanName, savedInfo.kind || 'exe')}
                download
                className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#182030] border border-[#263147] text-[11px] font-bold text-slate-200"
              >
                Browser Link
              </a>
            )}
            <button
              type="button"
              onClick={() => setSavedInfo(null)}
              aria-label="Dismiss download message"
              className="px-2 py-1 rounded-lg hover:bg-black/25 text-slate-300"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          className={
            isEditorFullscreen
              ? 'fixed inset-0 z-[70] bg-[#121722] flex flex-col overflow-hidden'
              : 'rounded-2xl bg-[#121722] border-2 border-[#263147] neo-badge overflow-hidden flex flex-col'
          }
        >
          <div className="px-3.5 sm:px-4 py-2 bg-[#182030] border-b border-[#263147] flex items-center justify-between gap-2 font-mono text-xs shrink-0">
            <span className="text-cyan-300 font-bold truncate">{cleanName}.c</span>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-slate-500 hidden sm:inline">
                {engine === 'native' && exeFresh
                  ? `built → ${cleanName}${native.exeName.endsWith('.exe') ? '.exe' : ''}`
                  : 'Tab = 2 spaces'}
              </span>
              {isEditorFullscreen && (
                <button
                  type="button"
                  onClick={handleRun}
                  className="px-2.5 py-1 rounded-lg font-extrabold text-[11px] bg-cyan-400 text-slate-950 border border-black inline-flex items-center gap-1"
                >
                  {ICONS.playTriangle('w-3 h-3')}
                  <span>Run</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsEditorFullscreen((f) => !f)}
                title={isEditorFullscreen ? 'Exit Full Screen (Esc)' : 'Expand Editor to Full Screen'}
                className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#1f293d] border border-[#263147] text-[11px] font-bold text-slate-200 inline-flex items-center gap-1.5"
              >
                {isEditorFullscreen ? ICONS.fullscreenExit('w-3.5 h-3.5') : ICONS.fullscreenExpand('w-3.5 h-3.5')}
                <span>{isEditorFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
              </button>
            </div>
          </div>
          <div className="flex flex-1 min-h-[240px] sm:min-h-[340px] bg-[#0b0e14] overflow-hidden">
            <pre className="select-none py-3.5 px-2.5 sm:px-3 text-right font-mono text-xs text-slate-600 bg-[#121722]/60 border-r border-[#263147] leading-relaxed">
              {lineNums}
            </pre>
            <textarea
              spellCheck={false}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  const el = e.target;
                  const s = el.selectionStart;
                  const end = el.selectionEnd;
                  setCode(code.substring(0, s) + '  ' + code.substring(end));
                  setTimeout(() => {
                    el.selectionStart = el.selectionEnd = s + 2;
                  }, 0);
                }
              }}
              className="flex-1 bg-transparent p-3 sm:p-3.5 font-mono text-base sm:text-[13px] text-slate-100 leading-relaxed focus:outline-none resize-none"
            />
          </div>
          <div className="p-3 bg-[#182030]/60 border-t border-[#263147] shrink-0">
            <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">
              {engine === 'native' ? 'Stdin (piped into the program)' : 'Pre-fill Stdin (optional, one line per scanf/fgets)'}
            </label>
            <textarea
              rows={2}
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder={engine === 'native' ? 'e.g. 7 3' : 'Leave empty for live interactive input...'}
              className="w-full rounded-xl bg-[#0b0e14] border border-[#263147] px-3 py-2 font-mono text-base sm:text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#121722] border-2 border-[#263147] neo-badge overflow-hidden flex flex-col">
          <div className="px-4 py-2 bg-[#182030] border-b border-[#263147] flex items-center justify-between font-mono text-xs">
            <span className="text-slate-300 font-bold">Compiler &amp; Terminal Output</span>
            <span className={`px-2 py-0.5 rounded-md border text-[11px] ${badgeStyles[badge.tone]}`}>{badge.text}</span>
          </div>
          <pre
            ref={consoleRef}
            className={`flex-1 min-h-[220px] sm:min-h-[340px] max-h-[440px] overflow-y-auto p-3.5 sm:p-4 bg-black/80 font-mono text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
              isError ? 'text-rose-400' : 'text-emerald-300'
            }`}
          >
            {outputText}
          </pre>
          {waitingStdin && (
            <div className="border-t border-[#263147] bg-[#182030] px-3 py-2.5 flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-cyan-300">stdin &gt;</span>
              <input
                ref={liveInRef}
                type="text"
                value={liveInput}
                onChange={(e) => setLiveInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitLiveStdin();
                }}
                placeholder="Type input and press Enter..."
                className="flex-1 bg-[#0b0e14] border border-[#263147] rounded-lg px-3 py-1.5 font-mono text-base sm:text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={submitLiveStdin}
                className="px-3.5 py-2 rounded-lg bg-cyan-400 text-slate-950 font-mono font-extrabold text-xs"
              >
                Send
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 8. PRACTICE ARENA VIEW (WITH +2 REINFORCEMENT & TRACE EXPLANATIONS)
// =========================================================================
function PracticeView({ filter, setFilter, onAwardXp }) {
  const [queue, setQueue] = useState([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const buildNewQueue = (selectedModId) => {
    const mods =
      selectedModId === 'all'
        ? MOCK_DATA.curriculum.modules
        : MOCK_DATA.curriculum.modules.filter((m) => m.id === selectedModId);
    const pool = mods
      .flatMap((m) =>
        m.lessons.flatMap((l) =>
          l.steps
            .filter((s) => s.type === 'quiz')
            .map((quiz) => ({
              lessonId: l.id,
              title: l.title,
              modFile: m.file,
              quiz
            }))
        )
      );
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(8, pool.length));
    setQueue(shuffled);
    setIdx(0);
    setScore(0);
    setAnswered(false);
    setFeedback(null);
  };

  useEffect(() => {
    buildNewQueue(filter);
  }, [filter]);

  const current = queue[idx];

  const handleAnswer = (optIdx) => {
    if (!current) return;
    if (optIdx === current.quiz.answerIndex) {
      if (!answered) {
        setScore((s) => s + 1);
        onAwardXp(10);
      }
      setAnswered(true);
      setFeedback({
        ok: true,
        text: `Correct! (+10 XP)\n${current.quiz.explanation}`
      });
    } else {
      if (!feedback || feedback.ok) {
        setQueue((prev) => {
          const sameModPool = MOCK_DATA.curriculum.modules
            .flatMap((m) =>
              m.lessons.flatMap((l) =>
                l.steps
                  .filter((s) => s.type === 'quiz')
                  .map((quiz) => ({
                    lessonId: l.id,
                    title: l.title,
                    modFile: m.file,
                    quiz
                  }))
              )
            )
            .filter((x) => x.quiz.question !== current.quiz.question);
          const extras = [...sameModPool].sort(() => Math.random() - 0.5).slice(0, 2);
          return [...prev, ...extras];
        });
      }
      setFeedback({
        ok: false,
        text: `Not quite!\n${current.quiz.explanation}\n(+2 reinforcement questions queued!)`
      });
    }
  };

  return (
    <div className="pt-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <span className="text-cyan-400">{ICONS.targetArrow('w-5 h-5')}</span>
            <span>Practice Arena (C Tracing &amp; Array Drills)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Randomized CCPROG1 &amp; CCPROG2 tracing drill (+2 reinforcement questions queued automatically on a miss).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-[#121722] border border-[#263147] rounded-xl px-3 py-2 text-xs font-mono text-white"
          >
            <option value="all">All Modules</option>
            {MOCK_DATA.curriculum.modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.file}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => buildNewQueue(filter)}
            className="px-3.5 py-2 rounded-xl bg-[#121722] hover:bg-[#182030] border border-[#263147] text-xs font-bold text-slate-200"
          >
            New Drill
          </button>
        </div>
      </div>

      {queue.length === 0 || idx >= queue.length ? (
        <div className="rounded-2xl bg-[#121722] border-2 border-[#263147] neo-badge p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl neo-badge border-2 border-black flex items-center justify-center bg-cyan-400 text-slate-950">
            {ICONS.medalBolt('w-8 h-8')}
          </div>
          <h3 className="text-xl font-extrabold text-white">Drill Complete!</h3>
          <p className="text-sm text-slate-300 font-mono">
            Score: {score} / {queue.length}
          </p>
          <button
            type="button"
            onClick={() => buildNewQueue(filter)}
            className="px-5 py-2.5 rounded-xl font-extrabold text-sm neo-btn border-2 border-black bg-cyan-400 text-slate-950"
          >
            Run Another Drill
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#121722] border-2 border-[#263147] neo-badge p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="truncate">
              {current.modFile} &bull; {current.title}
            </span>
          </div>
          <p className="text-sm sm:text-base font-bold text-white">{current.quiz.question}</p>
          {current.quiz.arrayVisual && <ArrayVisualLab visual={current.quiz.arrayVisual} />}
          {current.quiz.code && (
            <pre className="p-4 rounded-xl bg-[#0b0e14] border border-[#263147] text-xs sm:text-sm font-mono whitespace-pre-wrap break-words">
              <code dangerouslySetInnerHTML={{ __html: highlightCode(current.quiz.code) }} />
            </pre>
          )}
          <div className="space-y-2">
            {current.quiz.options.map((opt, optIdx) => (
              <button
                key={optIdx}
                type="button"
                onClick={() => handleAnswer(optIdx)}
                className="w-full text-left px-4 py-3 rounded-xl bg-[#0b0e14] hover:bg-[#182030] border border-[#263147] text-xs sm:text-sm text-slate-200 transition"
              >
                <span className="font-mono text-slate-500 mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                {opt}
              </button>
            ))}
          </div>
          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                feedback.ok
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
              }`}
            >
              <div className="whitespace-pre-line leading-relaxed">{feedback.text}</div>
              {feedback.ok && (
                <button
                  type="button"
                  onClick={() => {
                    setIdx((i) => i + 1);
                    setAnswered(false);
                    setFeedback(null);
                  }}
                  className="shrink-0 self-end sm:self-center px-3.5 py-1.5 rounded-lg font-extrabold text-xs bg-cyan-400 text-slate-950"
                >
                  Next
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 9. NOTES VIEW (2 COLLAPSIBLE FOLDERS + UNIT PDF EXPORT FOR ALL 4 UNITS)
// =========================================================================
function ReferenceView({ query, setQuery }) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [isDissolving, setIsDissolving] = useState(false);
  const [openFolders, setOpenFolders] = useState({ cheatsheet: true, terminology: true });
  const [pdfNotice, setPdfNotice] = useState('');
  const searchInputRef = useRef(null);

  const q = query.trim().toLowerCase();
  const cheatCards = MOCK_DATA.references.filter(
    (c) => !q || c.title.toLowerCase().includes(q) || c.tags.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
  );
  const termCards = MOCK_DATA.terminologyNotes.filter(
    (t) =>
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.tags.toLowerCase().includes(q) ||
      t.explanation.toLowerCase().includes(q) ||
      t.code.toLowerCase().includes(q)
  );

  const toggleFolder = (key) => {
    setOpenFolders((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleClearSearch = () => {
    if (!query || isDissolving) return;
    setIsDissolving(true);
    setTimeout(() => {
      setQuery('');
      setIsDissolving(false);
      searchInputRef.current?.focus();
    }, 220);
  };

  const handleDownloadUnitPdf = (unit) => {
    const blob = buildUnitPdfBlob(unit);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FunctionC_${unit.badge.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    setPdfNotice(`Downloaded FunctionC_${unit.badge.replace(/\s+/g, '_')}.pdf`);
    setTimeout(() => setPdfNotice(''), 3200);
  };

  const handleCopy = (code, key) => {
    const ta = document.createElement('textarea');
    ta.value = code;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (e) {}
    document.body.removeChild(ta);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1300);
  };

  const cheatOpen = Boolean(q) || openFolders.cheatsheet;
  const termOpen = Boolean(q) || openFolders.terminology;

  return (
    <div className="pt-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <span className="text-cyan-400">{ICONS.cassette('w-5 h-5')}</span>
            <span>Notes &amp; Reference Folders</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Dedicated C syntax cheat sheet, CCPROG1/CCPROG2 array &amp; pointer rules, and Unit PDF exports.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <span className="text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-4 h-4 leading-none pointer-events-none z-10">
            {ICONS.searchIcon('w-4 h-4')}
          </span>
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, arrays & identifiers..."
            className={`w-full h-10 bg-[#121722] border border-[#263147] rounded-xl pl-9 pr-9 text-base sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 search-input-text ${
              isDissolving ? 'is-dissolving' : ''
            }`}
          />
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Clear notes search"
            tabIndex={query ? 0 : -1}
            className={`search-clear-btn absolute right-2 top-1/2 w-6 h-6 rounded-lg bg-[#182030] border border-[#263147] text-slate-300 flex items-center justify-center ${
              query && !isDissolving ? 'is-visible' : ''
            }`}
          >
            {ICONS.closeX('w-3 h-3')}
          </button>
        </div>
      </div>

      <div className="rounded-2xl surface-primary border-2 neo-badge p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-xs font-extrabold uppercase text-cyan-300 flex items-center gap-1.5">
            {ICONS.downloadTray('w-4 h-4')}
            <span>Download Unit Content as PDF</span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Export any Unit&apos;s complete lessons, code snippets, and sample outputs as a printable PDF study packet.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {MOCK_DATA.curriculum.units.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => handleDownloadUnitPdf(u)}
              className="px-3 py-2 rounded-xl bg-cyan-400 text-slate-950 font-mono font-extrabold text-xs border-2 border-black neo-btn inline-flex items-center gap-1.5"
            >
              {ICONS.downloadTray('w-3.5 h-3.5')}
              <span>{u.badge} PDF</span>
            </button>
          ))}
        </div>
      </div>

      {pdfNotice && (
        <div className="rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-3.5 py-2 font-mono text-xs text-emerald-200">
          {pdfNotice}
        </div>
      )}

      <section className={`unit-section filing-drawer-stack ${cheatOpen ? 'is-open' : ''}`}>
        <div className="w-full">
          <div className="archival-tab-row pos-left">
            <button type="button" onClick={() => toggleFolder('cheatsheet')} className="archival-tab is-index-divider">
              {ICONS.folderNum('01', 'w-4 h-4')}
              <span>FOLDER 01 &bull; CHEAT SHEET</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => toggleFolder('cheatsheet')}
            aria-expanded={cheatOpen}
            className="unit-header-btn unit-folder-header surface-primary neo-badge flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-cyan-400 border-2 border-black flex items-center justify-center shrink-0">
                {ICONS.folderNum('01', 'w-6 h-6')}
              </div>
              <div className="min-w-0">
                <div className="font-mono text-xs sm:text-sm font-extrabold uppercase text-cyan-300 truncate">
                  01 — C Syntax Cheat Sheet
                </div>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  Quick-copy C syntax templates, array initializers, pointers &amp; heap memory ({cheatCards.length} cards)
                </p>
              </div>
            </div>
            <span className="chevron-rot text-cyan-300 shrink-0">{ICONS.chevron('w-3.5 h-3.5')}</span>
          </button>
        </div>

        <div className="unit-collapse">
          <div className="unit-collapse-inner">
            <div className="unit-folder-body">
              {cheatCards.length === 0 ? (
                <div className="text-xs font-mono text-slate-400 py-4">No cheat sheet cards match &ldquo;{query}&rdquo;.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cheatCards.map((c, idx) => {
                    const key = `cheat_${idx}`;
                    return (
                      <div key={c.title} className="rounded-2xl bg-[#121722] border border-[#263147] p-4 flex flex-col">
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <h3 className="font-bold text-sm text-white">{c.title}</h3>
                          <button
                            type="button"
                            onClick={() => handleCopy(c.code, key)}
                            className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#182030] border border-[#263147] font-mono text-[11px] font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition"
                          >
                            {copiedKey === key ? (
                              'Copied!'
                            ) : (
                              <>
                                {ICONS.copyIcon('w-3.5 h-3.5')}
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="flex-1 bg-[#0b0e14] border border-[#263147] rounded-xl p-3.5 text-xs font-mono whitespace-pre-wrap break-words leading-relaxed">
                          <code dangerouslySetInnerHTML={{ __html: highlightCode(c.code) }} />
                        </pre>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className={`unit-section filing-drawer-stack ${termOpen ? 'is-open' : ''}`}>
        <div className="w-full">
          <div className="archival-tab-row pos-left">
            <button type="button" onClick={() => toggleFolder('terminology')} className="archival-tab is-tertiary-divider">
              {ICONS.folderNum('02', 'w-4 h-4')}
              <span>FOLDER 02 &bull; TERMINOLOGY &amp; EXAM TRAPS</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => toggleFolder('terminology')}
            aria-expanded={termOpen}
            className="unit-header-btn unit-folder-header surface-tertiary neo-badge flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-cyan-400 border-2 border-black flex items-center justify-center shrink-0">
                {ICONS.folderNum('02', 'w-6 h-6')}
              </div>
              <div className="min-w-0">
                <div className="font-mono text-xs sm:text-sm font-extrabold uppercase text-cyan-300 truncate">
                  02 — C Terminology, Arrays &amp; CCPROG Exam Traps
                </div>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  How identifiers &amp; arrays work in memory, row-major offsets &amp; shortcuts ({termCards.length} topics)
                </p>
              </div>
            </div>
            <span className="chevron-rot text-cyan-300 shrink-0">{ICONS.chevron('w-3.5 h-3.5')}</span>
          </button>
        </div>

        <div className="unit-collapse">
          <div className="unit-collapse-inner">
            <div className="unit-folder-body">
              {termCards.length === 0 ? (
                <div className="text-xs font-mono text-slate-400 py-4">No terminology topics match &ldquo;{query}&rdquo;.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {termCards.map((t, idx) => {
                    const key = `term_${idx}`;
                    return (
                      <div key={t.title} className="rounded-2xl bg-[#121722] border border-[#263147] p-4 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-sm text-white">{t.title}</h3>
                          <button
                            type="button"
                            onClick={() => handleCopy(t.code, key)}
                            className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#182030] border border-[#263147] font-mono text-[11px] font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition shrink-0"
                          >
                            {copiedKey === key ? (
                              'Copied!'
                            ) : (
                              <>
                                {ICONS.copyIcon('w-3.5 h-3.5')}
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{t.explanation}</p>
                        <pre className="mt-auto bg-[#0b0e14] border border-[#263147] rounded-xl p-3 text-xs font-mono whitespace-pre-wrap break-words leading-relaxed">
                          <code dangerouslySetInnerHTML={{ __html: highlightCode(t.code) }} />
                        </pre>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// =========================================================================
// 10. FULL-SCREEN INTERACTIVE LESSON / TEST / UNIT MASTERY MODAL
// =========================================================================
function LessonModal({ session, onClose, onCompleteSession, onOpenInCompiler }) {
  const [stepQueue, setStepQueue] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [showSampleOut, setShowSampleOut] = useState(false);
  const [selectedToken, setSelectedToken] = useState(null);
  const [buildFb, setBuildFb] = useState(null);
  const [buildSolved, setBuildSolved] = useState(false);
  const [quizFb, setQuizFb] = useState(null);
  const [quizSolved, setQuizSolved] = useState(false);

  const [compCode, setCompCode] = useState('');
  const [compStdin, setCompStdin] = useState('');
  const [compOut, setCompOut] = useState('Click "Compile & Run" to build and execute your C code.');
  const [compIsErr, setCompIsErr] = useState(false);
  const [compStatus, setCompStatus] = useState('Idle');
  const [compWaiting, setCompWaiting] = useState(false);
  const [compLiveIn, setCompLiveIn] = useState('');
  const [compVerifyFb, setCompVerifyFb] = useState(null);
  const [compVerified, setCompVerified] = useState(false);
  const [compDlBusy, setCompDlBusy] = useState(false);
  const [compSavedInfo, setCompSavedInfo] = useState(null);

  const abortRef = useRef(null);
  const stdinResolverRef = useRef(null);
  const liveInRef = useRef(null);

  const stopComp = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (stdinResolverRef.current) {
      stdinResolverRef.current(null);
      stdinResolverRef.current = null;
    }
    setCompWaiting(false);
  };

  useEffect(() => {
    if (!session) return;
    setStepQueue(session.steps.map((s) => ({ ...s })));
    setStepIdx(0);
    setShowSampleOut(false);
    setSelectedToken(null);
    setBuildFb(null);
    setBuildSolved(false);
    setQuizFb(null);
    setQuizSolved(false);
    setCompVerifyFb(null);
    setCompVerified(false);
  }, [session]);

  useEffect(() => {
    stopComp();
    const current = stepQueue[stepIdx];
    if (current && current.type === 'compiler') {
      setCompCode(current.starterCode);
      setCompStdin(current.defaultStdin);
      setCompOut('Click "Compile & Run" to build and execute your C code.');
      setCompIsErr(false);
      setCompStatus('Idle');
      setCompVerifyFb(null);
      setCompVerified(false);
      setCompSavedInfo(null);
    }
  }, [stepIdx, stepQueue]);

  useEffect(() => () => stopComp(), []);

  if (!session) return null;

  const totalSteps = stepQueue.length;
  const isComplete = totalSteps > 0 && stepIdx >= totalSteps;
  const pct = isComplete ? 100 : totalSteps ? Math.round(((stepIdx + 1) / totalSteps) * 100) : 0;
  const step = stepQueue[stepIdx];

  const enqueueRemediation = (wrongStep) => {
    setStepQueue((prev) => {
      const originId = wrongStep.originLessonId || session.id;
      const originLesson = getAllLessons().find((l) => l.id === originId);
      const pool = originLesson
        ? originLesson.steps.filter((s) => s.type === 'quiz' || s.type === 'build')
        : prev.filter((s) => s.type === 'quiz' || s.type === 'build');
      const alternatives = pool.filter((s) => (s.question || s.prompt) !== (wrongStep.question || wrongStep.prompt));
      const source = alternatives.length >= 2 ? alternatives : pool.length ? pool : [wrongStep];
      const shuffled = [...source].sort(() => Math.random() - 0.5);
      const extra1 = { ...shuffled[0], isRemediation: true };
      const extra2 = { ...shuffled[1 % shuffled.length], isRemediation: true };
      return [...prev, extra1, extra2];
    });
  };

  const advanceStep = () => {
    stopComp();
    setShowSampleOut(false);
    setSelectedToken(null);
    setBuildFb(null);
    setBuildSolved(false);
    setQuizFb(null);
    setQuizSolved(false);
    const nextIdx = stepIdx + 1;
    setStepIdx(nextIdx);
    if (nextIdx >= stepQueue.length) {
      onCompleteSession(session);
    }
  };

  const handleCheckBuild = () => {
    if (!selectedToken) {
      setBuildFb({ type: 'warn', text: 'Tap a token above to fill the blank first.' });
      return;
    }
    if (selectedToken === step.answer[0]) {
      setBuildFb({ type: 'ok', text: 'Spot on! Great code assembly.' });
      setBuildSolved(true);
    } else {
      if (!buildFb || buildFb.type !== 'err') {
        enqueueRemediation(step);
      }
      setBuildFb({
        type: 'err',
        text: 'Not quite — +2 reinforcement questions added to help you master this concept. Try another token!'
      });
    }
  };

  const handleSelectQuiz = (optIdx) => {
    if (optIdx === step.answerIndex) {
      setQuizFb({ type: 'ok', text: step.explanation });
      setQuizSolved(true);
    } else {
      if (!quizFb || quizFb.type !== 'err') {
        enqueueRemediation(step);
      }
      setQuizFb({ type: 'err', text: `${step.explanation}\n(+2 extra practice questions added!)` });
    }
  };

  const handleRunComp = async () => {
    stopComp();
    const queue = compStdin.trim() ? compStdin.split('\n') : [];
    const compiled = CCompilerEngine.compile(compCode);
    if (!compiled.ok) {
      setCompIsErr(true);
      setCompOut(compiled.logs.join('\n'));
      setCompStatus('Compile Error');
      return;
    }
    setCompIsErr(false);
    let text = compiled.logs.join('\n') + '\n$ ./main\n';
    setCompOut(text);
    setCompStatus('Running...');

    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const codeExit = await CCompilerEngine.run(compiled.ast, {
        signal: ctrl.signal,
        onPrint: (chunk) => {
          text = applyTerminalText(text, chunk);
          setCompOut(text);
        },
        readLine: async () => {
          if (queue.length) {
            const v = queue.shift();
            text += v + '\n';
            setCompOut(text);
            return v;
          }
          setCompWaiting(true);
          setTimeout(() => liveInRef.current?.focus(), 30);
          const val = await new Promise((resolve) => {
            stdinResolverRef.current = resolve;
          });
          if (val !== null) {
            text += val + '\n';
            setCompOut(text);
          }
          return val;
        }
      });
      setCompStatus(`Exit ${codeExit}`);
    } catch (err) {
      if (err && err.aborted) {
        setCompOut((prev) => prev + '\n[Stopped]\n');
        setCompStatus('Stopped');
      } else {
        setCompOut((prev) => prev + `\nRuntime Error: ${err?.runtimeErr || err?.message}\n`);
        setCompStatus('Error');
      }
    } finally {
      abortRef.current = null;
    }
  };

  const handleVerifyComp = async () => {
    stopComp();
    const compiled = CCompilerEngine.compile(compCode);
    if (!compiled.ok) {
      setCompVerifyFb({ ok: false, text: compiled.logs.join(' | ') });
      return;
    }
    const queue = step.verifyStdin ? step.verifyStdin.split('\n') : [];
    let captured = '';
    const ctrl = new AbortController();
    const autoStop = setTimeout(() => ctrl.abort(), 2300);
    try {
      await CCompilerEngine.run(compiled.ast, {
        signal: ctrl.signal,
        onPrint: (chunk) => {
          captured = applyTerminalText(captured, chunk);
        },
        readLine: async () => (queue.length ? queue.shift() : '0')
      });
    } catch (e) {}
    clearTimeout(autoStop);

    if (step.verifyFn(captured)) {
      setCompVerifyFb({ ok: true, text: 'Verified! Your C program compiled and passed all output checks.' });
      setCompVerified(true);
    } else {
      setCompVerifyFb({ ok: false, text: step.verifyHint });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-2.5">
      <div className="w-full h-screen h-[100dvh] sm:h-full max-w-none bg-[#121722] border-0 sm:border-2 border-slate-700 rounded-none sm:rounded-2xl neo-badge flex flex-col overflow-hidden">
        <div className="px-3.5 sm:px-6 py-3 sm:py-3.5 border-b border-[#263147] flex items-center justify-between gap-2.5 bg-[#182030] shrink-0">
          <div className="min-w-0">
            <div className="font-mono text-[10px] sm:text-[11px] text-slate-400 truncate">{session.breadcrumb}</div>
            <h2 className="font-extrabold text-sm sm:text-lg text-white truncate">{session.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopComp();
              onClose();
            }}
            className="px-3 py-2 rounded-xl bg-[#0b0e14] hover:bg-[#1f293d] border border-[#263147] text-xs font-mono font-bold text-slate-300 hover:text-white shrink-0 min-h-[38px]"
          >
            ESC
          </button>
        </div>

        <div className="px-3.5 sm:px-6 py-2 bg-[#0b0e14] border-b border-[#263147] flex items-center gap-3 shrink-0">
          <div className="flex-1 h-2 bg-[#121722] rounded-full overflow-hidden border border-[#263147]">
            <div className="h-full rounded-full transition-all duration-300 bg-cyan-400" style={{ width: `${pct}%` }} />
          </div>
          <span className="font-mono text-xs font-bold text-slate-400">{isComplete ? 'Complete!' : `${pct}%`}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 sm:p-8">
          <div className="max-w-5xl mx-auto space-y-4 sm:space-y-5">
            {isComplete ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-20 h-20 mx-auto rounded-2xl neo-badge border-2 border-black flex items-center justify-center bg-cyan-400 text-slate-950">
                  {ICONS.medalBolt('w-11 h-11')}
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {session.mode === 'unitMastery'
                    ? 'Unit Mastery & Machine Problems Passed!'
                    : session.mode === 'moduleTest'
                    ? 'Module Mastery Test Passed!'
                    : 'Lesson Mastered!'}
                </h3>
                <p className="text-sm sm:text-base text-slate-400">
                  You completed <span className="font-mono text-white">{session.title}</span> and filed its sheet.
                </p>
                {session.mode === 'moduleTest' && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b0e14] border border-cyan-400/50 font-mono font-extrabold text-sm text-cyan-300">
                    {ICONS.coinsBolt('w-4 h-4')}
                    <span>+150 XP Module Bonus</span>
                  </div>
                )}
                {session.mode === 'unitMastery' && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b0e14] border border-cyan-400/50 font-mono font-extrabold text-sm text-cyan-300">
                    {ICONS.coinsBolt('w-4 h-4')}
                    <span>+300 XP Cumulative Unit Mastery Bonus</span>
                  </div>
                )}
              </div>
            ) : step?.type === 'concept' ? (
              <>
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                  {ICONS.speechLines('w-4 h-4')}
                  <span>Concept &amp; Visual Memory Map</span>
                </div>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{step.concept}</p>
                {step.arrayVisual && <ArrayVisualLab visual={step.arrayVisual} />}
                <div className="rounded-xl bg-[#0b0e14] border border-[#263147] overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-[#263147] flex items-center justify-between gap-2 bg-[#182030]/60 flex-wrap">
                    <span className="font-mono text-[11px] text-slate-400">{session.modFile}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenInCompiler(step.code)}
                        className="px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold flex items-center gap-1.5 bg-[#121722] hover:bg-[#1f293d] border border-[#263147] text-cyan-300 transition"
                      >
                        {ICONS.terminalBolt('w-3.5 h-3.5')}
                        <span>Open in Compiler</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSampleOut(true)}
                        className="px-3 py-1 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 bg-cyan-400 text-slate-950"
                      >
                        {ICONS.playSun('w-3.5 h-3.5')}
                        <span>Run Sample</span>
                      </button>
                    </div>
                  </div>
                  <pre className="p-4 text-xs sm:text-sm font-mono whitespace-pre-wrap break-words leading-relaxed">
                    <code dangerouslySetInnerHTML={{ __html: highlightCode(step.code) }} />
                  </pre>
                  {showSampleOut && (
                    <div className="border-t border-[#263147] bg-black/70 px-4 py-3 font-mono text-xs text-emerald-400">
                      <div className="text-[10px] text-slate-500 uppercase mb-1">Console Output</div>
                      <pre className="whitespace-pre-wrap break-words">{step.output}</pre>
                    </div>
                  )}
                </div>
              </>
            ) : step?.type === 'compiler' ? (
              <>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                    {ICONS.terminalBolt('w-4 h-4')}
                    <span>{step.originLessonTitle || 'Live C Compiler Lab'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      disabled={compDlBusy}
                      onClick={async () => {
                        const base = (session.id || 'project').replace(/[^a-zA-Z0-9_-]/g, '_');
                        setCompDlBusy(true);
                        try {
                          const r = await NativeCompiler.saveLocal({ kind: 'c', name: base, code: compCode });
                          if (r.ok) setCompSavedInfo({ ok: true, ...r, kind: 'c', baseName: base });
                        } catch {
                          const blob = new Blob([compCode.endsWith('\n') ? compCode : compCode + '\n'], {
                            type: 'text/x-csrc;charset=utf-8'
                          });
                          const fb = await browserSaveFallback(blob, `${base}.c`);
                          if (!fb.cancelled) setCompSavedInfo({ ok: true, fileName: fb.fileName, size: blob.size, kind: 'c' });
                        } finally {
                          setCompDlBusy(false);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#1f293d] border border-[#263147] font-mono text-[11px] font-bold text-slate-200 inline-flex items-center gap-1"
                    >
                      {ICONS.downloadTray('w-3 h-3')}
                      <span>Download .c</span>
                    </button>
                    <button
                      type="button"
                      disabled={compDlBusy}
                      onClick={async () => {
                        const base = (session.id || 'project').replace(/[^a-zA-Z0-9_-]/g, '_');
                        setCompDlBusy(true);
                        setCompSavedInfo(null);
                        try {
                          const r = await NativeCompiler.saveLocal({ kind: 'exe', name: base, code: compCode });
                          if (!r.ok) {
                            setCompIsErr(true);
                            if (r.compileOutput) setCompOut(`$ ${r.command || 'gcc main.c'}\n${r.compileOutput}`);
                            setCompSavedInfo({ ok: false, error: r.error || 'Fix compile errors before downloading .exe.' });
                          } else {
                            setCompSavedInfo({ ok: true, ...r, kind: 'exe', baseName: base });
                          }
                        } catch (err) {
                          setCompSavedInfo({ ok: false, error: err?.message || 'Start node server/compile-server.mjs for .exe builds.' });
                        } finally {
                          setCompDlBusy(false);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 font-mono text-[11px] font-bold text-emerald-300 inline-flex items-center gap-1"
                    >
                      {ICONS.downloadTray('w-3 h-3')}
                      <span>Download .exe</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenInCompiler(compCode, compStdin)}
                      className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#1f293d] border border-[#263147] font-mono text-[11px] font-bold text-cyan-300 inline-flex items-center gap-1"
                    >
                      {ICONS.terminalBolt('w-3 h-3')}
                      <span>Open in Compiler</span>
                    </button>
                    {step.solutionCode && (
                      <button
                        type="button"
                        onClick={() => {
                          stopComp();
                          setCompCode(step.solutionCode);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 font-mono text-[11px] font-bold text-amber-300"
                      >
                        Load Solution
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        stopComp();
                        setCompCode(step.starterCode);
                        setCompStdin(step.defaultStdin);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#0b0e14] hover:bg-[#1f293d] border border-[#263147] font-mono text-[11px] font-bold text-slate-300"
                    >
                      Reset Starter Code
                    </button>
                  </div>
                </div>
                {compSavedInfo && (
                  <div
                    className={`rounded-xl border px-3 py-2 font-mono text-[11px] flex flex-wrap items-center justify-between gap-2 ${
                      compSavedInfo.ok
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                        : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                    }`}
                  >
                    <span className="break-all">
                      {compSavedInfo.ok
                        ? `Downloaded: ${compSavedInfo.savedPath || compSavedInfo.fileName} (${formatBytes(compSavedInfo.size)})`
                        : compSavedInfo.error}
                    </span>
                    <button type="button" onClick={() => setCompSavedInfo(null)} className="px-1.5 text-slate-300">
                      ✕
                    </button>
                  </div>
                )}
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{step.instructions}</p>
                <div className="space-y-3">
                  <textarea
                    spellCheck={false}
                    rows={10}
                    value={compCode}
                    onChange={(e) => setCompCode(e.target.value)}
                    className="w-full rounded-xl bg-[#0b0e14] border border-[#263147] focus:border-cyan-400 focus:outline-none p-3 sm:p-3.5 font-mono text-base sm:text-[13px] text-slate-100 leading-relaxed resize-y"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">
                        Pre-fill Stdin (one input per line)
                      </label>
                      <textarea
                        rows={3}
                        value={compStdin}
                        onChange={(e) => setCompStdin(e.target.value)}
                        className="w-full rounded-xl bg-[#0b0e14] border border-[#263147] focus:border-cyan-400 focus:outline-none p-2.5 font-mono text-base sm:text-xs text-slate-200"
                      />
                    </div>
                    <div className="flex flex-col justify-end gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleRunComp}
                          className="flex-1 px-3.5 py-2.5 rounded-xl font-extrabold text-xs neo-btn border-2 border-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 flex items-center justify-center gap-1.5"
                        >
                          {ICONS.playTriangle('w-3.5 h-3.5')}
                          <span>Compile &amp; Run</span>
                        </button>
                        <button
                          type="button"
                          onClick={stopComp}
                          className="px-3.5 py-2.5 rounded-xl font-extrabold text-xs neo-btn border-2 border-black bg-rose-500/85 hover:bg-rose-400 text-slate-950 flex items-center justify-center gap-1.5"
                        >
                          {ICONS.stopSquare('w-3.5 h-3.5')}
                          <span>Stop</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={handleVerifyComp}
                        className="w-full px-3.5 py-2 rounded-xl font-extrabold text-xs neo-btn border-2 border-black bg-emerald-400 hover:bg-emerald-300 text-slate-950 flex items-center justify-center gap-1.5"
                      >
                        {ICONS.checkBolt('w-4 h-4')}
                        <span>Verify &amp; Pass</span>
                      </button>
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/80 border border-[#263147] overflow-hidden">
                    <div className="px-3 py-1.5 border-b border-[#263147] bg-[#182030]/70 flex items-center justify-between font-mono text-[11px]">
                      <span className="text-slate-400">gcc main.c -o main -lm</span>
                      <span className="text-slate-400">{compStatus}</span>
                    </div>
                    <pre
                      className={`p-3.5 font-mono text-xs min-h-[90px] max-h-48 overflow-y-auto whitespace-pre-wrap break-words ${
                        compIsErr ? 'text-rose-400' : 'text-emerald-300'
                      }`}
                    >
                      {compOut}
                    </pre>
                    {compWaiting && (
                      <div className="border-t border-[#263147] bg-[#182030] px-3 py-2 flex items-center gap-2">
                        <span className="font-mono text-xs text-cyan-300">&gt;</span>
                        <input
                          ref={liveInRef}
                          type="text"
                          value={compLiveIn}
                          onChange={(e) => setCompLiveIn(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && stdinResolverRef.current) {
                              const v = compLiveIn;
                              setCompLiveIn('');
                              setCompWaiting(false);
                              const res = stdinResolverRef.current;
                              stdinResolverRef.current = null;
                              res(v);
                            }
                          }}
                          className="flex-1 bg-[#0b0e14] border border-[#263147] rounded-lg px-2.5 py-1.5 font-mono text-base sm:text-xs text-white"
                        />
                      </div>
                    )}
                  </div>
                  {compVerifyFb && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs ${
                        compVerifyFb.ok
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                          : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                      }`}
                    >
                      {compVerifyFb.text}
                    </div>
                  )}
                </div>
              </>
            ) : step?.type === 'build' ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                    {ICONS.pencilPad('w-4 h-4')}
                    <span>Tap-to-Build</span>
                  </div>
                  {step.originLessonTitle && (
                    <span className="font-mono text-[11px] text-slate-400 truncate">{step.originLessonTitle}</span>
                  )}
                </div>
                <p className="text-sm text-slate-200">{step.prompt}</p>
                <pre className="p-4 rounded-xl bg-[#0b0e14] border border-[#263147] text-xs sm:text-sm font-mono whitespace-pre-wrap break-words leading-relaxed">
                  <code
                    dangerouslySetInnerHTML={{
                      __html: escapeHtml(step.template).replace(
                        '___',
                        `<span class="px-2 py-0.5 rounded bg-[#182030] border border-cyan-400 text-cyan-300 font-bold">${escapeHtml(
                          selectedToken || '___'
                        )}</span>`
                      )
                    }}
                  />
                </pre>
                <div className="flex flex-wrap gap-2 pt-1">
                  {step.tokens.map((tok) => (
                    <button
                      key={tok}
                      type="button"
                      onClick={() => {
                        setSelectedToken(tok);
                        setBuildFb(null);
                      }}
                      className={`px-3.5 py-2 rounded-xl font-mono text-xs sm:text-sm font-bold border-2 transition ${
                        selectedToken === tok
                          ? 'bg-cyan-400/20 border-cyan-400 text-cyan-200'
                          : 'bg-[#0b0e14] border-[#263147] text-slate-200 hover:bg-[#182030]'
                      }`}
                    >
                      {tok}
                    </button>
                  ))}
                </div>
                {buildFb && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      buildFb.type === 'ok'
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300 font-semibold'
                        : buildFb.type === 'warn'
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                        : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                    }`}
                  >
                    {buildFb.text}
                  </div>
                )}
              </>
            ) : step?.type === 'quiz' ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-300">
                    {ICONS.targetArrow('w-4 h-4')}
                    <span>{step.isRemediation ? 'Reinforcement Trace Check' : 'Code & Flow Trace Check'}</span>
                  </div>
                  {step.originLessonTitle && (
                    <span className="font-mono text-[11px] text-slate-400 truncate">{step.originLessonTitle}</span>
                  )}
                </div>
                <p className="text-sm sm:text-base font-semibold text-white">{step.question}</p>
                {step.arrayVisual && <ArrayVisualLab visual={step.arrayVisual} />}
                {step.code && (
                  <pre className="p-3.5 rounded-xl bg-[#0b0e14] border border-[#263147] text-xs sm:text-sm font-mono whitespace-pre-wrap break-words">
                    <code dangerouslySetInnerHTML={{ __html: highlightCode(step.code) }} />
                  </pre>
                )}
                <div className="space-y-2">
                  {step.options.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectQuiz(optIdx)}
                      className="w-full text-left px-4 py-3 rounded-xl bg-[#0b0e14] hover:bg-[#182030] border border-[#263147] text-xs sm:text-sm font-medium text-slate-200 transition"
                    >
                      <span className="font-mono text-slate-500 mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                      {opt}
                    </button>
                  ))}
                </div>
                {quizFb && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs leading-relaxed whitespace-pre-line ${
                      quizFb.type === 'ok'
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                        : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                    }`}
                  >
                    <strong>{quizFb.type === 'ok' ? 'Correct!' : 'Not quite!'}</strong>{' '}
                    {quizFb.text}
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>

        <div className="px-3.5 sm:px-6 py-3 sm:py-3.5 border-t border-[#263147] bg-[#182030] flex flex-wrap items-center justify-between gap-2.5 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {isComplete ? (
            <>
              <div />
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-extrabold text-sm neo-btn border-2 border-black bg-cyan-400 text-slate-950"
              >
                Back to Directory
              </button>
            </>
          ) : step?.type === 'concept' ? (
            <>
              <span className="text-[11px] sm:text-xs font-mono text-slate-500">
                Interact with the memory map above or start tracing questions
              </span>
              <button
                type="button"
                onClick={advanceStep}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-extrabold text-sm neo-btn border-2 border-black bg-cyan-400 text-slate-950"
              >
                {stepQueue[stepIdx + 1]?.type === 'compiler' ? 'Open Compiler Lab' : 'Start Tracing Questions'}
              </button>
            </>
          ) : step?.type === 'compiler' ? (
            <>
              <span className="text-[11px] sm:text-xs font-mono text-slate-500">100% client-side C compiler &amp; runtime</span>
              {compVerified && (
                <button
                  type="button"
                  onClick={advanceStep}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-extrabold text-sm neo-btn border-2 border-black bg-cyan-400 text-slate-950"
                >
                  {stepIdx + 1 >= stepQueue.length ? 'Finish Mastery' : 'Next Problem'}
                </button>
              )}
            </>
          ) : step?.type === 'build' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setSelectedToken(null);
                  setBuildFb(null);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-[#0b0e14] hover:bg-[#1f293d] border border-[#263147] text-xs font-mono font-bold text-slate-300"
              >
                Reset
              </button>
              {buildSolved ? (
                <button
                  type="button"
                  onClick={advanceStep}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-extrabold text-sm neo-btn border-2 border-black bg-cyan-400 text-slate-950"
                >
                  Continue
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCheckBuild}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl font-extrabold text-sm neo-btn border-2 border-black bg-cyan-400 text-slate-950"
                >
                  Check Answer
                </button>
              )}
            </>
          ) : (
            <>
              <span className="text-[11px] sm:text-xs font-mono text-slate-500">
                Answer correctly to advance (+2 Qs on miss)
              </span>
              {quizSolved && (
                <button
                  type="button"
                  onClick={advanceStep}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-extrabold text-sm neo-btn border-2 border-black bg-cyan-400 text-slate-950"
                >
                  Continue
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 12. SETTINGS MODAL
// =========================================================================
function SettingsModal({ isOpen, onClose, activePreset, onSelectPreset }) {
  if (!isOpen) return null;

  const categories = [
    { key: 'curated', title: 'Curated Editorial Palettes' },
    { key: 'persona', title: 'Persona Series Palettes' },
    { key: 'lightMinimal', title: 'White & Light Minimalist' },
    { key: 'seasonal', title: 'Seasonal Palettes' },
    { key: 'darkMinimal', title: 'Dark Minimalist' },
    { key: 'cyber', title: 'Neon & Cyber' }
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: UI_PRESETS[activePreset]?.isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(4, 6, 10, 0.52)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] bg-[#121722] border-2 border-slate-700 rounded-2xl neo-badge flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#263147] bg-[#182030] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0">
              {ICONS.gear('w-5 h-5')}
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Settings &amp; UI Presets</h3>
              <p className="text-xs text-slate-400">Preview Botanical, Persona, minimalist, seasonal &amp; cyber palettes live.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-[#0b0e14] hover:bg-[#1f293d] border border-[#263147] text-xs font-mono font-bold text-slate-300 hover:text-white"
          >
            DONE
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {categories.map((cat) => {
            const list = Object.values(UI_PRESETS).filter((p) => p.category === cat.key);
            if (!list.length) return null;
            return (
              <div key={cat.key} className="space-y-2.5">
                <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  {cat.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {list.map((p) => {
                    const selected = activePreset === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelectPreset(p.id)}
                        className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                          selected
                            ? 'bg-cyan-500/15 border-cyan-400'
                            : 'bg-[#0b0e14]/85 border-[#263147] hover:bg-[#182030]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-extrabold text-xs sm:text-sm text-white">{p.name}</span>
                          {selected && (
                            <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded bg-cyan-400 text-slate-950">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mb-2.5">{p.desc}</p>
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 flex-1 rounded border border-black/20" style={{ backgroundColor: p.bgMain }} />
                          <span className="h-2.5 flex-1 rounded border border-black/20" style={{ backgroundColor: p.bgCard }} />
                          <span className="h-2.5 flex-1 rounded border border-black/20" style={{ backgroundColor: p.accentSoft }} />
                          <span className="h-2.5 flex-1 rounded border border-black/20" style={{ backgroundColor: p.accent }} />
                          <span className="h-2.5 flex-1 rounded border border-black/20" style={{ backgroundColor: p.tertiary }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 13. MAIN APP COMPONENT (4 UNITS: UNIT 03 = ARRAYS & MEMORY LAB, UNIT 04 = PROJECTS)
// =========================================================================
function FunctionCApp() {
  const [state, setState] = useState(() => loadState());
  const [showIntro, setShowIntro] = useState(true);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [sideNavOpen, setSideNavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeSession, setActiveSession] = useState(null);
  const [compilerCode, setCompilerCode] = useState(MOCK_DATA.compilerTemplates.hello.code);
  const [compilerStdin, setCompilerStdin] = useState('');
  const [isSearchDissolving, setIsSearchDissolving] = useState(false);
  const [unitTilts, setUnitTilts] = useState({});
  const mainSearchInputRef = useRef(null);

  const handleFinishIntro = () => {
    setShowIntro(false);
    try {
      const seenTour = localStorage.getItem('functionc_tour_seen');
      if (!seenTour) {
        setTourStep(0);
        setTourOpen(true);
      }
    } catch (e) {}
  };

  const closeTour = () => {
    setTourOpen(false);
    try {
      localStorage.setItem('functionc_tour_seen', '1');
    } catch (e) {}
  };

  const handleUnitPointerMove = (unitId, e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 7;
    const rotateX = (0.5 - y) * 6;
    setUnitTilts((prev) => ({
      ...prev,
      [unitId]: { rotateX, rotateY, hovered: true, pressed: prev[unitId]?.pressed || false }
    }));
  };

  const handleUnitPointerLeave = (unitId) => {
    setUnitTilts((prev) => ({
      ...prev,
      [unitId]: { rotateX: 0, rotateY: 0, hovered: false, pressed: false }
    }));
  };

  const handleUnitPointerDown = (unitId) => {
    setUnitTilts((prev) => ({
      ...prev,
      [unitId]: { ...(prev[unitId] || { rotateX: 0, rotateY: 0, hovered: true }), pressed: true }
    }));
  };

  const handleUnitPointerUp = (unitId) => {
    setUnitTilts((prev) => ({
      ...prev,
      [unitId]: { ...(prev[unitId] || { rotateX: 0, rotateY: 0, hovered: true }), pressed: false }
    }));
  };

  const handleClearMainSearch = () => {
    if (!state.treeQuery || isSearchDissolving) return;
    setIsSearchDissolving(true);
    setTimeout(() => {
      setState((prev) => ({ ...prev, treeQuery: '' }));
      setIsSearchDissolving(false);
      mainSearchInputRef.current?.focus();
    }, 220);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }, [state]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSideNavOpen(false);
        setSettingsOpen(false);
        if (tourOpen) closeTour();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tourOpen]);

  const theme = UI_PRESETS[state.uiPreset] || UI_PRESETS.retro1Bit;
  const allLessons = useMemo(() => getAllLessons(), []);
  const doneCount = state.completedLessons.length;
  const totalPct = allLessons.length ? Math.round((doneCount / allLessons.length) * 100) : 0;
  const nextLesson = allLessons.find((l) => !state.completedLessons.includes(l.id)) || allLessons[0] || { id: '', title: 'Start' };

  const q = state.treeQuery.trim().toLowerCase();
  const filteredModules = useMemo(() => {
    return MOCK_DATA.curriculum.modules
      .map((m) => {
        if (!q) return m;
        const modMatch = m.file.toLowerCase().includes(q) || m.title.toLowerCase().includes(q);
        const lessons = modMatch
          ? m.lessons
          : m.lessons.filter((l) => l.title.toLowerCase().includes(q) || l.sym.toLowerCase().includes(q));
        return lessons.length ? { ...m, lessons } : null;
      })
      .filter(Boolean);
  }, [q]);

  const groupedUnits = useMemo(() => {
    const cumulativeModules = [];
    return MOCK_DATA.curriculum.units
      .map((unit) => {
        const unitAllModules = unit.moduleIds
          .map((id) => MOCK_DATA.curriculum.modules.find((m) => m.id === id))
          .filter(Boolean);
        cumulativeModules.push(...unitAllModules);
        const scopeModules = [...cumulativeModules];
        const scopeLessons = scopeModules.flatMap((m) => m.lessons);
        const scopeDone = scopeLessons.filter((l) => state.completedLessons.includes(l.id)).length;
        const scopeComplete = scopeLessons.length > 0 && scopeDone === scopeLessons.length;

        const unitFilteredModules = unit.moduleIds
          .map((id) => filteredModules.find((m) => m.id === id))
          .filter(Boolean);
        const unitLessons = unitAllModules.flatMap((m) => m.lessons);
        const unitDone = unitLessons.filter((l) => state.completedLessons.includes(l.id)).length;
        const unitPct = unitLessons.length ? Math.round((unitDone / unitLessons.length) * 100) : 0;

        return {
          ...unit,
          allModules: unitAllModules,
          scopeModules,
          scopeComplete,
          modules: unitFilteredModules,
          pct: unitPct,
          isComplete: unitLessons.length > 0 && unitDone === unitLessons.length
        };
      })
      .filter((u) => u.modules.length > 0);
  }, [filteredModules, state.completedLessons]);

  const toggleUnit = (unitId) => {
    setState((prev) => {
      const exists = prev.expandedUnits.includes(unitId);
      return {
        ...prev,
        expandedUnits: exists ? prev.expandedUnits.filter((id) => id !== unitId) : [...prev.expandedUnits, unitId]
      };
    });
  };

  const toggleModule = (modId) => {
    setState((prev) => {
      const exists = prev.expandedModules.includes(modId);
      return {
        ...prev,
        expandedModules: exists ? prev.expandedModules.filter((id) => id !== modId) : [...prev.expandedModules, modId]
      };
    });
  };

  const expandAll = () => {
    setState((prev) => ({
      ...prev,
      expandedUnits: MOCK_DATA.curriculum.units.map((u) => u.id),
      expandedModules: MOCK_DATA.curriculum.modules.map((m) => m.id)
    }));
  };

  const collapseAll = () => {
    setState((prev) => ({
      ...prev,
      expandedUnits: [],
      expandedModules: []
    }));
  };

  const jumpToModule = (modId) => {
    const parentUnit = MOCK_DATA.curriculum.units.find((u) => u.moduleIds.includes(modId));
    setState((prev) => ({
      ...prev,
      activeTab: 'learn',
      expandedUnits:
        parentUnit && !prev.expandedUnits.includes(parentUnit.id)
          ? [...prev.expandedUnits, parentUnit.id]
          : prev.expandedUnits,
      expandedModules: prev.expandedModules.includes(modId) ? prev.expandedModules : [...prev.expandedModules, modId]
    }));
    setSideNavOpen(false);
    setTimeout(() => {
      const el = document.getElementById(`branch-${modId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleOpenLesson = (lessonId) => {
    const lesson = allLessons.find((l) => l.id === lessonId);
    if (!lesson) return;
    setActiveSession({
      mode: 'lesson',
      id: lesson.id,
      modId: lesson.modId,
      modFile: lesson.modFile,
      breadcrumb: `${MOCK_DATA.curriculum.rootFolder} ${lesson.modFile} / ${lesson.title}`,
      title: lesson.title,
      steps: lesson.steps
    });
  };

  const handleOpenModuleTest = (mod) => {
    const testSteps = mod.lessons.flatMap((l) =>
      l.steps
        .filter((s) => s.type === 'quiz' || s.type === 'build' || s.type === 'compiler')
        .map((s) => ({ ...s, originLessonId: l.id, originLessonTitle: l.title }))
    );
    setActiveSession({
      mode: 'moduleTest',
      id: `test_${mod.id}`,
      modId: mod.id,
      modFile: mod.file,
      breadcrumb: `${MOCK_DATA.curriculum.rootFolder} ${mod.file} / Module Mastery Test`,
      title: `${mod.title} — Mastery Test`,
      steps: testSteps
    });
  };

  const handleOpenUnitMastery = (unit) => {
    const codeBlockPool = unit.scopeModules.flatMap((mod) =>
      mod.lessons.flatMap((lesson) =>
        lesson.steps
          .filter((s) => (s.type === 'quiz' && Boolean(s.code)) || s.type === 'build')
          .map((s) => ({
            ...s,
            originLessonId: lesson.id,
            originLessonTitle: `${mod.file} • ${lesson.title}`
          }))
      )
    );
    const selectedCodeQuestions = [...codeBlockPool]
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(10, codeBlockPool.length));
    const machineProblems = (UNIT_MACHINE_PROBLEMS[unit.id] || []).map((mp) => ({ ...mp }));

    setActiveSession({
      mode: 'unitMastery',
      id: `unit_mastery_${unit.id}`,
      unitId: unit.id,
      modFile: `${unit.badge.toLowerCase().replace(/\s+/g, '_')}_mastery.c`,
      breadcrumb: `${MOCK_DATA.curriculum.rootFolder} ${unit.badge} / Cumulative Unit Mastery & Machine Problems`,
      title: `${unit.badge}: ${unit.title} — Unit Mastery`,
      steps: [...selectedCodeQuestions, ...machineProblems]
    });
  };

  const handleCompleteSession = (session) => {
    if (!session) return;
    setState((prev) => {
      if (session.mode === 'lesson') {
        if (prev.completedLessons.includes(session.id)) return prev;
        const completedLesson = allLessons.find((l) => l.id === session.id);
        return {
          ...prev,
          completedLessons: [...prev.completedLessons, session.id],
          xp: prev.xp + (completedLesson ? completedLesson.xp : 25)
        };
      }
      if (session.mode === 'moduleTest') {
        if (prev.completedModuleTests.includes(session.modId)) return prev;
        return {
          ...prev,
          completedModuleTests: [...prev.completedModuleTests, session.modId],
          xp: prev.xp + 150
        };
      }
      if (session.mode === 'unitMastery') {
        if (prev.completedUnitMasteries.includes(session.unitId)) return prev;
        return {
          ...prev,
          completedUnitMasteries: [...prev.completedUnitMasteries, session.unitId],
          xp: prev.xp + 300
        };
      }
      return prev;
    });
  };

  const toggleQuickComplete = (lessonId, ev) => {
    if (ev) ev.stopPropagation();
    const lesson = allLessons.find((l) => l.id === lessonId);
    if (!lesson) return;
    setState((prev) => {
      const done = prev.completedLessons.includes(lessonId);
      return {
        ...prev,
        completedLessons: done
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
        xp: done ? Math.max(0, prev.xp - lesson.xp) : prev.xp + lesson.xp
      };
    });
  };

  const tabs = [
    { id: 'learn', label: 'Learn', icon: ICONS.folderBolt('w-4 h-4') },
    { id: 'compiler', label: 'Compiler', icon: ICONS.terminalBolt('w-4 h-4') },
    { id: 'practice', label: 'Practice', icon: ICONS.targetArrow('w-4 h-4') },
    { id: 'reference', label: 'Notes', icon: ICONS.cassette('w-4 h-4') }
  ];

  return (
    <div className="min-h-screen min-h-[100dvh] w-full max-w-full overflow-x-hidden flex flex-col app-shell">
      {showIntro && <OpeningSplash theme={theme} onFinish={handleFinishIntro} />}

      <GuidedTourOverlay
        isOpen={tourOpen}
        stepIdx={tourStep}
        theme={theme}
        onPrev={() => setTourStep((s) => Math.max(0, s - 1))}
        onNext={() => {
          if (tourStep >= TOUR_STEPS.length - 1) closeTour();
          else setTourStep((s) => s + 1);
        }}
        onSkip={closeTour}
      />

      <style>{`
        :root {
          --bg-main: ${theme.bgMain};
          --bg-card: ${theme.bgCard};
          --bg-elev: ${theme.bgElev};
          --bg-hover: ${theme.bgHover};
          --border-main: ${theme.border};
          --tree-line: ${theme.treeLine};
          --accent: ${theme.accent};
          --accent-soft: ${theme.accentSoft};
          --tertiary: ${theme.tertiary};
          --accent-glow: ${theme.accentGlow};
          --accent-glow-dim: ${theme.accentGlowDim};
          --grid-dot: ${theme.gridDot};
        }
        html, body, #root {
          max-width: 100%;
          overflow-x: hidden;
        }
        *, *::before, *::after {
          box-sizing: border-box;
        }
        .font-mono, code, pre, textarea.font-mono, input.font-mono, select.font-mono {
          font-variant-numeric: slashed-zero;
          font-feature-settings: "zero" 1;
        }
        @keyframes gridDrift {
          0% { background-position: 0px 0px, 0px 0px; }
          100% { background-position: 32px 32px, 32px 32px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .app-shell { animation: none !important; }
        }
        .app-shell {
          background-color: var(--bg-main);
          background-image:
            linear-gradient(to right, ${
              theme.isLight ? 'rgba(15, 23, 42, 0.032)' : 'rgba(255, 255, 255, 0.025)'
            } 1px, transparent 1px),
            linear-gradient(to bottom, ${
              theme.isLight ? 'rgba(15, 23, 42, 0.032)' : 'rgba(255, 255, 255, 0.025)'
            } 1px, transparent 1px);
          background-size: 32px 32px;
          animation: gridDrift 28s linear infinite;
          color: ${theme.isLight ? '#0f172a' : '#f1f5f9'};
          transition: background-color 0.25s ease, color 0.25s ease;
        }
        .search-input-text {
          transition: opacity 0.22s ease, filter 0.22s ease;
        }
        .search-input-text.is-dissolving {
          opacity: 0.12;
          filter: blur(2px);
        }
        .search-clear-btn {
          opacity: 0;
          transform: translateY(-50%) scale(0.75);
          filter: blur(3px);
          pointer-events: none;
          transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), filter 0.22s ease;
        }
        .search-clear-btn.is-visible {
          opacity: 1;
          transform: translateY(-50%) scale(1);
          filter: blur(0px);
          pointer-events: auto;
        }
        @keyframes btnPulseRing {
          0% {
            box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 55%, transparent);
          }
          70% {
            box-shadow: 0 0 0 9px color-mix(in srgb, var(--accent) 0%, transparent);
          }
          100% {
            box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 0%, transparent);
          }
        }
        button {
          position: relative;
          transform-origin: center bottom;
          transition:
            transform 0.16s cubic-bezier(0.22, 1, 0.36, 1),
            background-color 0.18s ease,
            border-color 0.18s ease,
            opacity 0.18s ease,
            box-shadow 0.28s ease;
        }
        button:hover:not(:disabled) {
          transform: scale(0.985, 0.97);
        }
        button:active:not(:disabled) {
          transform: scale(0.965, 0.935);
          animation: btnPulseRing 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .unit-header-btn:hover:not(:disabled),
        .unit-header-btn:active:not(:disabled),
        .archival-tab:hover:not(:disabled),
        .archival-tab:active:not(:disabled) {
          transform: none !important;
          animation: none !important;
        }
        .bg-\\[\\#0b0e14\\], .bg-\\[\\#0b0e14\\]\\/95, .bg-\\[\\#0b0e14\\]\\/85, .bg-\\[\\#0b0e14\\]\\/80 {
          background-color: var(--bg-main) !important;
        }
        .bg-\\[\\#121722\\], .bg-\\[\\#121722\\]\\/90, .bg-\\[\\#121722\\]\\/70, .bg-\\[\\#121722\\]\\/65, .bg-\\[\\#121722\\]\\/60 {
          background-color: var(--bg-card) !important;
        }
        .bg-\\[\\#182030\\], .bg-\\[\\#182030\\]\\/70, .bg-\\[\\#182030\\]\\/60, .hover\\:bg-\\[\\#182030\\]:hover {
          background-color: var(--bg-elev) !important;
        }
        .hover\\:bg-\\[\\#1f293d\\]:hover {
          background-color: var(--bg-hover) !important;
        }
        .border-\\[\\#263147\\], .border-\\[\\#263147\\]\\/80, .border-\\[\\#263147\\]\\/75, .border-\\[\\#263147\\]\\/70 {
          border-color: var(--border-main) !important;
        }
        .text-cyan-300, .text-cyan-400, .text-sky-400 {
          color: var(--accent) !important;
        }
        .bg-cyan-400 {
          background-color: var(--accent) !important;
          color: ${theme.isLight ? '#ffffff' : '#0f172a'} !important;
        }
        ${!theme.isLight ? `.folder-bolt-icon { color: #ffffff !important; }` : ''}
        .border-black {
          border-color: color-mix(in srgb, var(--accent) 45%, var(--border-main)) !important;
        }
        .bg-cyan-500\\/10, .bg-cyan-500\\/15, .bg-cyan-400\\/15, .bg-cyan-400\\/20 {
          background-color: color-mix(in srgb, var(--accent) 12%, transparent) !important;
        }
        .border-cyan-400, .border-cyan-400\\/80, .border-cyan-400\\/75, .border-cyan-400\\/55, .border-cyan-400\\/50, .border-cyan-400\\/45, .border-cyan-400\\/40, .border-cyan-500\\/25 {
          border-color: color-mix(in srgb, var(--accent) 55%, transparent) !important;
        }
        .tertiary-pill {
          background-color: color-mix(in srgb, var(--tertiary) 14%, transparent) !important;
          border-color: color-mix(in srgb, var(--tertiary) 45%, transparent) !important;
          color: var(--tertiary) !important;
        }
        .tertiary-text {
          color: var(--tertiary) !important;
        }
        .progress-grad {
          background: linear-gradient(90deg, var(--accent), var(--tertiary)) !important;
        }
        .surface-primary {
          background-color: color-mix(in srgb, var(--accent) ${theme.isLight ? '10%' : '14%'}, var(--bg-card)) !important;
          border-color: color-mix(in srgb, var(--accent) ${theme.isLight ? '38%' : '45%'}, var(--border-main)) !important;
        }
        .surface-secondary {
          background-color: color-mix(in srgb, var(--accent-soft) ${theme.isLight ? '11%' : '15%'}, var(--bg-card)) !important;
          border-color: color-mix(in srgb, var(--accent-soft) ${theme.isLight ? '38%' : '45%'}, var(--border-main)) !important;
        }
        .surface-tertiary {
          background-color: color-mix(in srgb, var(--tertiary) ${theme.isLight ? '8%' : '11%'}, var(--bg-card)) !important;
          border-color: color-mix(in srgb, var(--tertiary) ${theme.isLight ? '32%' : '38%'}, var(--border-main)) !important;
        }
        .surface-header-bar {
          background-color: color-mix(in srgb, var(--accent) ${theme.isLight ? '8%' : '12%'}, var(--bg-card)) !important;
          border-bottom-color: color-mix(in srgb, var(--accent) 32%, var(--border-main)) !important;
        }
        .sidebar-themed {
          background-color: ${theme.isLight ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 22%, var(--bg-card))'} !important;
          border-right-color: color-mix(in srgb, var(--accent) 55%, var(--border-main)) !important;
        }
        ${
          theme.isLight
            ? `
          .sidebar-themed .sb-title,
          .sidebar-themed .sb-text { color: #ffffff !important; }
          .sidebar-themed .sb-muted { color: rgba(255, 255, 255, 0.78) !important; }
          .sidebar-themed .sb-item {
            background-color: rgba(255, 255, 255, 0.12) !important;
            border-color: rgba(255, 255, 255, 0.22) !important;
            color: #ffffff !important;
          }
          .sidebar-themed .sb-item:hover {
            background-color: rgba(255, 255, 255, 0.22) !important;
          }
          .sidebar-themed .sb-item-active {
            background-color: #ffffff !important;
            border-color: #ffffff !important;
            color: var(--accent) !important;
          }
          .sidebar-themed .sb-logo {
            background-color: #ffffff !important;
            color: var(--accent) !important;
          }
        `
            : `
          .sidebar-themed .sb-title { color: #ffffff !important; }
          .sidebar-themed .sb-text { color: #f1f5f9 !important; }
          .sidebar-themed .sb-muted { color: var(--accent-soft) !important; }
          .sidebar-themed .sb-item {
            background-color: color-mix(in srgb, var(--bg-main) 75%, transparent) !important;
            border-color: color-mix(in srgb, var(--accent) 32%, var(--border-main)) !important;
            color: #f1f5f9 !important;
          }
          .sidebar-themed .sb-item:hover {
            background-color: color-mix(in srgb, var(--accent) 20%, var(--bg-card)) !important;
          }
          .sidebar-themed .sb-item-active {
            background-color: var(--accent) !important;
            border-color: var(--accent) !important;
            color: #0f172a !important;
          }
          .sidebar-themed .sb-logo {
            background-color: var(--accent) !important;
            color: #0f172a !important;
          }
        `
        }
        ${
          theme.isLight
            ? `
          .text-white, .text-slate-100, .text-slate-200 { color: #0f172a !important; }
          .text-slate-300 { color: #334155 !important; }
          .text-slate-400 { color: #475569 !important; }
          .text-slate-500 { color: #64748b !important; }
          .text-rose-200, .text-rose-300, .text-rose-400 { color: #9f1239 !important; }
          .bg-rose-500\\/15 { background-color: #ffe4e6 !important; }
          .border-rose-400\\/50, .border-rose-500\\/50 { border-color: #f43f5e !important; }
          .text-emerald-200, .text-emerald-300, .text-emerald-400 { color: #065f46 !important; }
          .bg-emerald-500\\/15 { background-color: #d1fae5 !important; }
          .border-emerald-400\\/50 { border-color: #10b981 !important; }
          .text-amber-200, .text-amber-300, .text-amber-400 { color: #92400e !important; }
          .bg-amber-500\\/15 { background-color: #fef3c7 !important; }
          .border-amber-400\\/50, .border-amber-400\\/40 { border-color: #f59e0b !important; }
          .border-slate-700 { border-color: #cbd5e1 !important; }
          .bg-black\\/80 { background-color: #f1f5f9 !important; }
          .syn-kw { color: #7c3aed; font-weight: 600; }
          .syn-ty { color: #0284c7; }
          .syn-st { color: #15803d; }
          .syn-nu { color: #b45309; }
          .syn-cm { color: #64748b; font-style: italic; }
          .syn-pp { color: #be185d; font-weight: 600; }
        `
            : `
          .syn-kw { color: #c084fc; font-weight: 600; }
          .syn-ty { color: #38bdf8; }
          .syn-st { color: #4ade80; }
          .syn-nu { color: #fbbf24; }
          .syn-cm { color: #64748b; font-style: italic; }
          .syn-pp { color: #f472b6; font-weight: 600; }
        `
        }
        .chevron-rot { display: inline-flex; transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1); }
        .tree-module.is-open > .module-header-btn .chevron-rot,
        .unit-section.is-open .unit-header-btn .chevron-rot { transform: rotate(180deg); }

        .unit-collapse {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          will-change: grid-template-rows, opacity;
          transition:
            grid-template-rows 0.34s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.24s ease;
        }
        .unit-section.is-open > .unit-collapse {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .unit-collapse-inner {
          overflow: hidden;
          min-height: 0;
          contain: layout paint;
        }

        .module-collapse {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition:
            grid-template-rows 0.4s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.28s ease;
        }
        .tree-module.is-open > .module-collapse {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .module-collapse-inner {
          overflow: hidden;
          min-height: 0;
          transform: translateY(-6px);
          transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .tree-module.is-open > .module-collapse > .module-collapse-inner {
          transform: translateY(0);
        }

        .filing-drawer-stack {
          display: flex;
          flex-direction: column;
          width: 100%;
        }
        .unit-tilt-wrapper {
          perspective: 1100px;
          width: 100%;
        }
        .unit-tilt-card {
          transform-style: preserve-3d;
          will-change: transform;
          transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
        }
        .unit-tilt-card.is-tilting {
          transition: transform 0.08s ease-out, box-shadow 0.2s ease;
          box-shadow: 0 14px 28px -10px color-mix(in srgb, var(--accent) 26%, rgba(0, 0, 0, 0.35));
        }
        .archival-tab-row {
          display: flex;
          width: 100%;
          padding: 0 12px;
          position: relative;
          z-index: 2;
          margin-bottom: -2px;
        }
        .archival-tab-row {
          display: flex;
          width: 100%;
          padding: 0 12px;
          position: relative;
          z-index: 2;
          margin-bottom: -1.5px;
        }
        @media (min-width: 640px) {
          .archival-tab-row {
            padding: 0 20px;
          }
        }
        .archival-tab-row.pos-left { justify-content: flex-start; }

        .archival-tab {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 16px 4px 16px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.04em;
          border-top: 1.5px solid var(--border-main);
          border-left: 1.5px solid var(--border-main);
          border-right: 1.5px solid var(--border-main);
          border-top-left-radius: 10px;
          border-top-right-radius: 10px;
          background-color: var(--bg-card);
          color: var(--accent);
          cursor: pointer;
          max-width: 85%;
        }
        .archival-tab.is-index-divider {
          background-color: var(--accent);
          color: ${theme.isLight ? '#ffffff' : '#0f172a'} !important;
          border-color: var(--accent);
        }
        .archival-tab.is-secondary-divider {
          background-color: var(--accent-soft);
          color: ${theme.isLight ? '#ffffff' : '#0f172a'} !important;
          border-color: var(--accent-soft);
        }
        .archival-tab.is-tertiary-divider {
          background-color: var(--tertiary);
          color: ${theme.isLight ? '#ffffff' : '#0f172a'} !important;
          border-color: var(--tertiary);
        }

        .unit-folder-header {
          position: relative;
          z-index: 1;
          width: 100%;
          border: 2px solid var(--border-main);
          border-radius: 16px;
          padding: 16px 18px;
          text-align: left;
          transition: background-color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
        }
        .unit-folder-body {
          margin-top: 12px;
          padding-left: 10px;
          border-left: 2px dashed color-mix(in srgb, var(--accent) 35%, var(--border-main));
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        @media (min-width: 640px) {
          .unit-folder-body {
            padding-left: 20px;
            gap: 16px;
          }
        }

        .archival-folder-plate {
          position: relative;
          z-index: 1;
          width: 100%;
          border: 1.5px solid var(--border-main);
          border-radius: 14px;
          background-color: var(--bg-card);
          transition: background-color 0.2s ease, border-color 0.2s ease;
        }
        .archival-folder-plate:hover {
          background-color: var(--bg-elev);
        }

        .module-papers-well {
          margin-top: 8px;
          margin-left: 6px;
          padding: 10px;
          border-radius: 14px;
          background-color: color-mix(in srgb, var(--accent) ${theme.isLight ? '5%' : '8%'}, var(--bg-elev));
          border: 1.5px solid color-mix(in srgb, var(--accent) 32%, var(--border-main));
        }
        @media (min-width: 640px) {
          .module-papers-well {
            margin-left: 18px;
            padding: 14px 16px;
          }
        }
        @keyframes flowCascadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .unit-section.is-open .flow-module-item {
          animation: flowCascadeIn 0.36s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          animation-delay: calc(var(--flow-i, 0) * 45ms);
        }
        .tree-module.is-open .flow-sheet-item {
          animation: flowCascadeIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          animation-delay: calc(var(--flow-i, 0) * 32ms);
        }
        .side-unit-collapse {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition:
            grid-template-rows 0.34s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.24s ease;
        }
        .side-unit-group.is-open > .side-unit-collapse {
          grid-template-rows: 1fr;
          opacity: 1;
        }
        .side-unit-collapse-inner {
          overflow: hidden;
          min-height: 0;
        }
        .side-unit-group.is-open .side-flow-item {
          animation: flowCascadeIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          animation-delay: calc(var(--flow-i, 0) * 30ms);
        }
        .doc-sheet-row {
          position: relative;
          border-radius: 10px;
          background-color: var(--bg-card);
          background-image: repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 23px,
            ${theme.isLight ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.06)'} 24px
          );
          border: 1.5px solid var(--border-main);
          transition: background-color 0.16s ease, border-color 0.16s ease;
        }
        .doc-sheet-row:hover {
          background-color: var(--bg-elev);
          border-color: var(--accent);
        }
        .doc-sheet-row.is-doc-done {
          border-color: color-mix(in srgb, var(--accent) 55%, var(--border-main));
          background-color: color-mix(in srgb, var(--accent) ${theme.isLight ? '8%' : '14%'}, var(--bg-card));
        }
        .doc-sheet-row.is-doc-next {
          border-color: color-mix(in srgb, var(--accent) 65%, var(--border-main));
          box-shadow: ${theme.minimal ? '0 2px 8px color-mix(in srgb, var(--accent) 12%, transparent)' : '0 0 14px var(--accent-glow-dim)'};
        }
        .doc-sheet-row.is-doc-unaccomplished {
          background-color: ${theme.isLight ? '#f1f5f9' : '#14171f'} !important;
          background-image: none !important;
          border-color: ${theme.isLight ? '#cbd5e1' : '#252a36'} !important;
          opacity: 0.62;
          filter: grayscale(0.85);
        }
        .doc-sheet-row.is-doc-unaccomplished:hover {
          opacity: 0.88;
          filter: grayscale(0.35);
          border-color: color-mix(in srgb, var(--accent) 45%, var(--border-main)) !important;
        }
        .doc-sheet-row.is-doc-unaccomplished .doc-sheet-title {
          color: ${theme.isLight ? '#64748b' : '#7c8598'} !important;
        }
        .doc-sheet-row.is-doc-unaccomplished .tertiary-pill {
          background-color: ${theme.isLight ? '#e2e8f0' : '#1e222d'} !important;
          border-color: ${theme.isLight ? '#cbd5e1' : '#2e3444'} !important;
          color: ${theme.isLight ? '#64748b' : '#7c8598'} !important;
        }

        .side-nav-backdrop {
          background-color: ${theme.isLight ? 'rgba(15, 23, 42, 0.25)' : 'rgba(15, 23, 42, 0.45)'};
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.25s ease;
        }
        .side-nav-backdrop.is-open {
          opacity: 1;
          pointer-events: auto;
        }
        .side-nav-panel {
          transform: translateX(-100%);
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .side-nav-panel.is-open {
          transform: translateX(0);
        }

        /* ==================== ARCHIVAL FILING CABINET DRAWER ==================== */
        .cabinet-drawer-stage {
          position: relative;
          margin-top: 14px;
          padding: 10px 6px 0 6px;
          display: flex;
          flex-direction: column;
        }
        @media (min-width: 640px) {
          .cabinet-drawer-stage {
            padding: 12px 14px 0 14px;
          }
        }
        .cabinet-back-stack {
          display: flex;
          flex-direction: column;
          width: 100%;
          position: relative;
          z-index: 1;
        }
        .cabinet-folder-row {
          position: relative;
          width: 100%;
          margin-top: -12px;
          display: flex;
          flex-direction: column;
        }
        .cabinet-folder-row:first-child {
          margin-top: 0;
        }
        .cabinet-tab-lane {
          display: flex;
          width: 100%;
          padding: 0 8px;
          position: relative;
          z-index: 2;
        }
        @media (min-width: 640px) {
          .cabinet-tab-lane {
            padding: 0 18px;
          }
        }
        .cabinet-tab-lane.lane-left { justify-content: flex-start; }
        .cabinet-tab-lane.lane-center { justify-content: center; }
        .cabinet-tab-lane.lane-right { justify-content: flex-end; }
        .cabinet-tab-ear {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 18px 4px 18px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.03em;
          border-top: 1.5px solid var(--border-main);
          border-left: 1.5px solid var(--border-main);
          border-right: 1.5px solid var(--border-main);
          border-top-left-radius: 10px;
          border-top-right-radius: 10px;
          background-color: var(--bg-elev);
          color: var(--accent);
          cursor: pointer;
          max-width: 82%;
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease, border-color 0.2s ease;
        }
        .cabinet-tab-ear:hover {
          transform: translateY(-2px);
          background-color: var(--bg-card);
          border-color: var(--accent);
        }
        .cabinet-folder-ledge {
          height: 12px;
          width: 100%;
          border-top: 1.5px solid var(--border-main);
          border-left: 1.5px solid var(--border-main);
          border-right: 1.5px solid var(--border-main);
          border-top-left-radius: 14px;
          border-top-right-radius: 14px;
          background-color: var(--bg-card);
        }
        @keyframes cabinetPageFoldIn {
          0% {
            opacity: 0;
            transform: perspective(1200px) rotateX(-16deg) translateY(20px) scale(0.975);
          }
          55% {
            opacity: 1;
            transform: perspective(1200px) rotateX(3deg) translateY(-3px) scale(1.004);
          }
          100% {
            opacity: 1;
            transform: perspective(1200px) rotateX(0deg) translateY(0) scale(1);
          }
        }
        @keyframes cabinetTabFlip {
          0% {
            opacity: 0.4;
            transform: perspective(800px) rotateX(-24deg) translateY(6px);
          }
          100% {
            opacity: 1;
            transform: perspective(800px) rotateX(0deg) translateY(0);
          }
        }
        .cabinet-active-sheet {
          position: relative;
          z-index: 10;
          margin-top: -10px;
          width: 100%;
          border-radius: 16px;
          border: 2px solid color-mix(in srgb, var(--accent) 55%, var(--border-main));
          background-color: var(--bg-card);
          box-shadow: 0 18px 36px -14px rgba(0, 0, 0, 0.35);
          overflow: hidden;
          transform-origin: center bottom;
          will-change: transform, opacity;
        }
        .unit-section.is-open .cabinet-active-sheet {
          animation: cabinetPageFoldIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .cabinet-tab-ear.is-active {
          background-color: var(--accent);
          color: ${theme.isLight ? '#ffffff' : '#0f172a'} !important;
          border-color: var(--accent);
          z-index: 6;
          transform-origin: center bottom;
          animation: cabinetTabFlip 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .cabinet-drawer-front {
          position: relative;
          z-index: 12;
          margin-top: -6px;
          width: 100%;
          height: 44px;
          background-color: color-mix(in srgb, var(--bg-elev) 90%, var(--bg-card));
          border: 2px solid var(--border-main);
          border-radius: 6px 6px 18px 18px;
          clip-path: polygon(0% 0%, 100% 0%, 96.5% 100%, 3.5% 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 10px 24px -10px rgba(0, 0, 0, 0.28);
        }
        .cabinet-drawer-handle {
          width: 72px;
          height: 18px;
          border-radius: 4px 4px 8px 8px;
          border: 1.5px solid var(--border-main);
          background-color: var(--bg-card);
          display: flex;
          flex-direction: column;
          justify-content: space-evenly;
          padding: 2px 6px;
        }
        .cabinet-drawer-handle span {
          display: block;
          width: 100%;
          height: 1.5px;
          background-color: var(--border-main);
          border-radius: 99px;
        }
      `}</style>

      {/* ==================== TOP NAVBAR ==================== */}
      <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] surface-header-bar backdrop-blur-md border-b border-[#263147]">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              id="tour-sidebar-btn"
              type="button"
              onClick={() => setSideNavOpen(true)}
              aria-label="Open Side Navigation Menu"
              className="p-2.5 rounded-xl surface-primary hover:opacity-90 border text-cyan-300 transition shrink-0"
            >
              {ICONS.menuBars('w-5 h-5')}
            </button>

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, activeTab: 'learn' }))}
              className="flex items-center gap-2 sm:gap-2.5 select-none text-left min-w-0"
            >
              <div
                style={{ backgroundColor: '#ffffff', color: '#285747' }}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl neo-badge border-2 border-black flex items-center justify-center shrink-0"
              >
                {ICONS.crownEyeLogo('w-7 h-8', '#ffffff', '#285747', 'none')}
              </div>
              <div className="min-w-0">
                <span className="font-extrabold text-sm sm:text-lg tracking-tight text-white block truncate">
                  Function<span className="italic">C</span>
                </span>
                <div className="hidden sm:flex items-center gap-2">
                  <div className="w-16 h-1.5 bg-[#121722] rounded-full overflow-hidden border border-[#263147]">
                    <div
                      className="h-full rounded-full progress-grad transition-all duration-500"
                      style={{ width: `${totalPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-cyan-300 font-bold">{totalPct}%</span>
                </div>
              </div>
            </button>
          </div>

          <nav id="tour-nav" className="hidden md:flex items-center gap-1 surface-primary border rounded-xl p-1">
            {tabs.map((t) => {
              const active = state.activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, activeTab: t.id }))}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-cyan-400 text-slate-950 font-extrabold'
                      : 'text-slate-400 hover:text-white hover:bg-[#182030]'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl surface-secondary border text-[11px] sm:text-xs font-mono font-bold text-amber-300">
              {ICONS.sunBurst('w-3.5 h-3.5 sm:w-4 sm:h-4')}
              <span>{state.streak}</span>
            </div>
            <div className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl surface-tertiary border text-[11px] sm:text-xs font-mono font-bold tertiary-text">
              {ICONS.coinsBolt('w-3.5 h-3.5 sm:w-4 sm:h-4')}
              <span>{state.xp}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setState((prev) => ({ ...prev, activeTab: 'learn' }));
                setTourStep(0);
                setTourOpen(true);
              }}
              title="Start Interactive Walkthrough Tour"
              className="inline-flex px-2 sm:px-2.5 py-2 rounded-xl surface-primary hover:opacity-90 border text-[11px] font-mono font-bold text-cyan-300 transition"
            >
              Tour
            </button>
            <button
              id="tour-settings-btn"
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Settings & UI Color Presets"
              className="p-2.5 rounded-xl surface-primary hover:opacity-90 border text-cyan-300 transition"
            >
              {ICONS.gear('w-4 h-4')}
            </button>
          </div>
        </div>

        {/* Mobile Quick-Switch Tab Strip */}
        <nav
          id="tour-mobile-nav"
          aria-label="Mobile Navigation Tabs"
          className="md:hidden border-t border-[#263147]/70 px-2.5 py-1.5 flex items-center justify-between gap-1 overflow-x-auto whitespace-nowrap surface-header-bar"
        >
          {tabs.map((t) => {
            const active = state.activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, activeTab: t.id }))}
                className={`flex-1 py-2 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                  active
                    ? 'bg-cyan-400 text-slate-950 font-extrabold'
                    : 'text-slate-400 hover:text-white hover:bg-[#182030]'
                }`}
              >
                {t.icon}
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* ==================== SLIDE-OUT SIDE MENU ==================== */}
      <div
        onClick={() => setSideNavOpen(false)}
        className={`side-nav-backdrop fixed inset-0 z-50 ${sideNavOpen ? 'is-open' : ''}`}
      />
      <aside
        aria-label="FunctionC Side Navigation"
        className={`side-nav-panel sidebar-themed fixed top-0 left-0 bottom-0 h-screen h-[100dvh] z-50 w-[80vw] max-w-[300px] sm:w-[46vw] sm:max-w-[330px] border-r-2 flex flex-col overflow-hidden ${
          sideNavOpen ? 'is-open' : ''
        }`}
      >
        <div className="px-4 h-16 border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div
              style={{ backgroundColor: '#ffffff', color: '#285747' }}
              className="w-9 h-9 rounded-lg border-2 border-black/80 flex items-center justify-center shrink-0"
            >
              {ICONS.crownEyeLogo('w-6 h-7', '#ffffff', '#285747', 'none')}
            </div>
            <div className="min-w-0">
              <div className="sb-title font-extrabold text-sm truncate">
                Function<span className="italic">C</span>
              </div>
              <div className="sb-muted font-mono text-[10px] font-bold truncate">{totalPct}% Mastered</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSideNavOpen(false)}
            aria-label="Close Side Navigation"
            className="sb-item p-1.5 rounded-lg border shrink-0 transition"
          >
            {ICONS.closeX('w-4 h-4')}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
          <div className="space-y-1.5">
            <div className="sb-muted px-2 font-mono text-[10px] font-bold uppercase tracking-wider">Workspace</div>
            {tabs.map((t) => {
              const active = state.activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setState((prev) => ({ ...prev, activeTab: t.id }));
                    setSideNavOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-2.5 transition ${
                    active ? 'sb-item-active font-extrabold' : 'sb-item'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <div className="px-2 flex items-center justify-between">
              <span className="sb-muted font-mono text-[10px] font-bold uppercase tracking-wider">
                Units &amp; Modules
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={expandAll}
                  title="Expand All Units & Modules"
                  className="sb-item p-1 rounded border transition"
                >
                  {ICONS.expandIcon('w-3 h-3')}
                </button>
                <button
                  type="button"
                  onClick={collapseAll}
                  title="Collapse All Units & Modules"
                  className="sb-item p-1 rounded border transition"
                >
                  {ICONS.collapseIcon('w-3 h-3')}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {MOCK_DATA.curriculum.units.map((unit) => {
                const uMods = unit.moduleIds
                  .map((id) => MOCK_DATA.curriculum.modules.find((m) => m.id === id))
                  .filter(Boolean);
                const uLessons = uMods.flatMap((m) => m.lessons);
                const uDone = uLessons.filter((l) => state.completedLessons.includes(l.id)).length;
                const uPct = uLessons.length ? Math.round((uDone / uLessons.length) * 100) : 0;
                const uOpen = state.expandedUnits.includes(unit.id);

                return (
                  <div key={unit.id} className={`side-unit-group space-y-1 ${uOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      onClick={() => toggleUnit(unit.id)}
                      className="sb-item w-full text-left px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition"
                    >
                      <span className="sb-text font-mono text-[10px] font-extrabold truncate">
                        {unit.badge} &bull; {unit.title}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="sb-muted font-mono text-[10px] font-bold">{uPct}%</span>
                        <span
                          className={`sb-text inline-flex transition-transform duration-300 ${
                            uOpen ? 'rotate-180' : ''
                          }`}
                        >
                          {ICONS.chevron('w-3 h-3')}
                        </span>
                      </div>
                    </button>

                    <div className="side-unit-collapse">
                      <div className="side-unit-collapse-inner space-y-1 pt-0.5">
                        {uMods.map((mod, mIdx) => {
                          const modDone = mod.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
                          const modPct = mod.lessons.length ? Math.round((modDone / mod.lessons.length) * 100) : 0;
                          const ModIcon = typeof ICONS[mod.icon] === 'function' ? ICONS[mod.icon] : ICONS.fileCode;

                          return (
                            <button
                              key={mod.id}
                              type="button"
                              style={{ '--flow-i': mIdx }}
                              onClick={() => jumpToModule(mod.id)}
                              className="side-flow-item sb-item w-full text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="sb-text shrink-0">{ModIcon('w-4 h-4')}</span>
                                <span className="sb-text font-mono text-[11px] truncate">{mod.file}</span>
                              </div>
                              <div className="w-12 h-1.5 bg-black/25 rounded-full overflow-hidden border border-white/20 shrink-0">
                                <div
                                  className="h-full rounded-full bg-white transition-all duration-300"
                                  style={{ width: `${modPct}%` }}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-white/15 shrink-0 space-y-2">
          <button
            type="button"
            onClick={() => {
              setSideNavOpen(false);
              setState((prev) => ({ ...prev, activeTab: 'learn' }));
              setTourStep(0);
              setTourOpen(true);
            }}
            className="sb-item w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 transition"
          >
            {ICONS.eyeSun('w-3.5 h-3.5')}
            <span>Interactive Tour</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSideNavOpen(false);
              setSettingsOpen(true);
            }}
            className="sb-item w-full px-3 py-2.5 rounded-xl border text-xs font-mono font-bold flex items-center justify-center gap-2 transition"
          >
            {ICONS.gear('w-3.5 h-3.5')}
            <span>Settings &amp; Themes</span>
          </button>
        </div>
      </aside>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 pb-16">
        {state.activeTab === 'learn' && (
          <div>
            <div
              id="tour-search"
              className="sticky top-[calc(102px+env(safe-area-inset-top))] md:top-16 z-30 -mx-3 sm:-mx-4 px-3 sm:px-4 py-2.5 sm:py-3 mb-4 sm:mb-5 bg-[#0b0e14]/95 backdrop-blur-md border-b border-[#263147]/80"
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <div className="relative flex-1">
                  <span className="text-cyan-300 absolute left-3.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-4 h-4 leading-none pointer-events-none z-10">
                    {ICONS.searchIcon('w-4 h-4')}
                  </span>
                  <input
                    ref={mainSearchInputRef}
                    type="text"
                    value={state.treeQuery}
                    onChange={(e) => setState((prev) => ({ ...prev, treeQuery: e.target.value }))}
                    placeholder="Search C lessons, arrays, row-major, pointers, malloc..."
                    className={`w-full h-10 surface-primary border rounded-xl pl-10 pr-10 text-base sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 search-input-text ${
                      isSearchDissolving ? 'is-dissolving' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleClearMainSearch}
                    aria-label="Clear search query"
                    tabIndex={state.treeQuery ? 0 : -1}
                    className={`search-clear-btn absolute right-2.5 top-1/2 w-6 h-6 rounded-lg surface-secondary border text-slate-300 flex items-center justify-center ${
                      state.treeQuery && !isSearchDissolving ? 'is-visible' : ''
                    }`}
                  >
                    {ICONS.closeX('w-3 h-3')}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => nextLesson?.id && handleOpenLesson(nextLesson.id)}
                  className="w-full sm:w-auto h-10 shrink-0 px-4 rounded-xl font-extrabold text-xs sm:text-sm neo-btn border-2 border-black inline-flex items-center justify-center gap-2 leading-none bg-cyan-400 hover:bg-cyan-300 text-slate-950"
                >
                  {ICONS.playSun('w-4 h-4')}
                  <span className="truncate">
                    {doneCount === allLessons.length ? 'Replay Track' : `Continue: ${nextLesson.title}`}
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl surface-primary border-2 neo-badge p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 neo-badge border-2 border-black bg-cyan-400 text-slate-950">
                    {ICONS.folderBolt('w-7 h-7')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-extrabold text-lg sm:text-xl text-cyan-300">
                        {MOCK_DATA.curriculum.rootFolder}
                      </span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded-md tertiary-pill border">
                        {MOCK_DATA.curriculum.units.length} units &bull; {MOCK_DATA.curriculum.modules.length} modules
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{MOCK_DATA.curriculum.tagline}</p>
                  </div>
                </div>
                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={expandAll}
                      className="px-2.5 py-1 rounded-lg bg-[#121722] hover:bg-[#182030] border border-[#263147] text-[11px] font-mono font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition"
                    >
                      {ICONS.expandIcon('w-3 h-3')}
                      <span>Expand All</span>
                    </button>
                    <button
                      type="button"
                      onClick={collapseAll}
                      className="px-2.5 py-1 rounded-lg bg-[#121722] hover:bg-[#182030] border border-[#263147] text-[11px] font-mono font-bold text-slate-300 hover:text-white inline-flex items-center gap-1.5 transition"
                    >
                      {ICONS.collapseIcon('w-3 h-3')}
                      <span>Collapse All</span>
                    </button>
                  </div>
                  <div className="w-full sm:w-44 flex items-center gap-2.5">
                    <div className="flex-1 h-2.5 bg-[#0b0e14] rounded-full overflow-hidden border border-[#263147]">
                      <div
                        className="h-full rounded-full progress-grad transition-all duration-500"
                        style={{ width: `${totalPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-bold text-cyan-300">{totalPct}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div id="tour-units" className="mt-6 space-y-7">
              {groupedUnits.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm font-mono">
                  No lessons matching &ldquo;{state.treeQuery}&rdquo;.
                </div>
              ) : (
                groupedUnits.map((unit, uIdx) => {
                  const unitOpen = Boolean(q) || state.expandedUnits.includes(unit.id);
                  const unitNum = String(uIdx + 1).padStart(2, '0');
                  const tilt = unitTilts[unit.id] || { rotateX: 0, rotateY: 0, hovered: false, pressed: false };

                  return (
                    <section key={unit.id} className={`unit-section filing-drawer-stack ${unitOpen ? 'is-open' : ''}`}>
                      <div className="unit-tilt-wrapper">
                        <div
                          onPointerMove={(e) => handleUnitPointerMove(unit.id, e)}
                          onPointerLeave={() => handleUnitPointerLeave(unit.id)}
                          onPointerDown={() => handleUnitPointerDown(unit.id)}
                          onPointerUp={() => handleUnitPointerUp(unit.id)}
                          style={{
                            transform: `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(
                              2
                            )}deg) translateY(${tilt.pressed ? '1px' : tilt.hovered ? '-2px' : '0px'}) scale(${
                              tilt.pressed ? '0.985' : '1'
                            })`
                          }}
                          className={`unit-tilt-card w-full ${tilt.hovered ? 'is-tilting' : ''}`}
                        >
                          <div className="archival-tab-row pos-left">
                            <button
                              type="button"
                              onClick={() => toggleUnit(unit.id)}
                              className="archival-tab is-secondary-divider"
                            >
                              {ICONS.folderNum(unitNum, 'w-4 h-4')}
                              <span>{unit.badge}</span>
                              <span>&bull;</span>
                              <span>{unitOpen ? 'OPEN FOLDER' : 'FOLDER'}</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleUnit(unit.id)}
                            aria-expanded={unitOpen}
                            className="unit-header-btn unit-folder-header surface-tertiary hover:opacity-95 neo-badge flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-cyan-400 border-2 border-black flex items-center justify-center shrink-0">
                                {ICONS.folderNum(unitNum, 'w-6 h-6')}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-extrabold tracking-wide uppercase text-cyan-300">
                                  <span>{unit.badge}</span>
                                  <span className="opacity-50">/</span>
                                  <span className="text-white truncate">{unit.title}</span>
                                </div>
                                <p className="text-xs text-slate-400 truncate mt-0.5">{unit.subtitle}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                              <div className="w-32 sm:w-40 flex items-center gap-2.5">
                                <div className="flex-1 h-2 bg-[#0b0e14] rounded-full overflow-hidden border border-[#263147]">
                                  <div
                                    className="h-full rounded-full progress-grad transition-all duration-500"
                                    style={{ width: `${unit.pct}%` }}
                                  />
                                </div>
                                <span className="font-mono text-[11px] font-bold text-cyan-300 shrink-0">{unit.pct}%</span>
                              </div>
                              <span className="chevron-rot text-cyan-300">{ICONS.chevron('w-3.5 h-3.5')}</span>
                            </div>
                          </button>
                        </div>
                      </div>

                      <div className="unit-collapse">
                        <div className="unit-collapse-inner">
                          <div className="cabinet-drawer-stage">
                            {(() => {
                              const activeMod =
                                unit.modules.find((m) => state.expandedModules.includes(m.id)) || unit.modules[0];
                              const activeOrig = MOCK_DATA.curriculum.modules.find((om) => om.id === activeMod.id);
                              const activeIdx = unit.modules.findIndex((m) => m.id === activeMod.id);
                              // Keep strict sequential folder order:
                              // modules BEFORE activeIdx stack above it; modules AFTER activeIdx stack below it.
                              const backBefore = unit.modules.slice(0, activeIdx);
                              const backAfter = unit.modules.slice(activeIdx + 1);

                              const laneClasses = ['lane-center', 'lane-right', 'lane-left'];

                              const renderBackTab = (mod, idx, offset) => {
                                const modDone = (MOCK_DATA.curriculum.modules.find((om) => om.id === mod.id)?.lessons || []).filter(
                                  (l) => state.completedLessons.includes(l.id)
                                ).length;
                                const modTotal = (MOCK_DATA.curriculum.modules.find((om) => om.id === mod.id)?.lessons || []).length;
                                const modComplete = modTotal > 0 && modDone === modTotal;
                                const lane = laneClasses[(idx + offset) % laneClasses.length];
                                const ModIcon = typeof ICONS[mod.icon] === 'function' ? ICONS[mod.icon] : ICONS.fileCode;

                                return (
                                  <div key={mod.id} id={`branch-${mod.id}`} className="cabinet-folder-row scroll-mt-36">
                                    <div className={`cabinet-tab-lane ${lane}`}>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setState((prev) => ({
                                            ...prev,
                                            expandedModules: [
                                              ...prev.expandedModules.filter((id) => !unit.moduleIds.includes(id)),
                                              mod.id
                                            ]
                                          }));
                                          setTimeout(() => {
                                            const el = document.getElementById(`branch-${mod.id}`);
                                            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                          }, 40);
                                        }}
                                        className="cabinet-tab-ear"
                                      >
                                        {ModIcon('w-3 h-3')}
                                        <span className="truncate">{mod.title}</span>
                                        {modComplete && <span className="text-emerald-400">&#10003;</span>}
                                      </button>
                                    </div>
                                    <div className="cabinet-folder-ledge" />
                                  </div>
                                );
                              };

                              const actDone = activeOrig.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
                              const actTotal = activeOrig.lessons.length;
                              const actPct = actTotal ? Math.round((actDone / actTotal) * 100) : 0;
                              const actComplete = actTotal > 0 && actDone === actTotal;
                              const testPassed = state.completedModuleTests.includes(activeMod.id);
                              const ActIcon = typeof ICONS[activeMod.icon] === 'function' ? ICONS[activeMod.icon] : ICONS.fileCode;

                              return (
                                <>
                                  {/* Sequential Previous Pages (Stacked Above Active Sheet) */}
                                  {backBefore.length > 0 && (
                                    <div className="cabinet-back-stack">
                                      {backBefore.map((mod, idx) => renderBackTab(mod, idx, 0))}
                                    </div>
                                  )}

                                  {/* Active Tab Ear Directly Attached to the Featured Sheet */}
                                  <div
                                    key={`tab-${activeMod.id}`}
                                    id={`branch-${activeMod.id}`}
                                    className="cabinet-folder-row scroll-mt-36"
                                    style={{ zIndex: 11 }}
                                  >
                                    <div className={`cabinet-tab-lane ${laneClasses[activeIdx % laneClasses.length]}`}>
                                      <button type="button" className="cabinet-tab-ear is-active">
                                        {ActIcon('w-3.5 h-3.5')}
                                        <span className="truncate">{activeMod.file}</span>
                                        {actComplete && <span>&#10003;</span>}
                                      </button>
                                    </div>
                                  </div>

                                  {/* Featured Active Module Dossier Sheet */}
                                  <div
                                    key={`sheet-${activeMod.id}`}
                                    className="cabinet-active-sheet p-4 sm:p-5 space-y-4"
                                  >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-dashed border-[#263147]">
                                      <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-11 h-11 rounded-xl bg-cyan-400 border-2 border-black flex items-center justify-center shrink-0">
                                          {ActIcon('w-6 h-6')}
                                        </div>
                                        <div className="min-w-0">
                                          <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                                            {unit.badge} &bull; ACTIVE DOSSIER #{String(activeIdx + 1).padStart(2, '0')}
                                          </div>
                                          <h3 className="font-extrabold text-base sm:text-xl text-white truncate">
                                            {activeMod.title}
                                          </h3>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-3 shrink-0">
                                        <div className="w-24 sm:w-28 h-2.5 bg-[#0b0e14] rounded-full overflow-hidden border border-[#263147]">
                                          <div
                                            className="h-full rounded-full progress-grad transition-all duration-500"
                                            style={{ width: `${actPct}%` }}
                                          />
                                        </div>
                                        <span className="font-mono text-xs font-extrabold text-cyan-300">{actPct}%</span>
                                      </div>
                                    </div>

                                    <div className="space-y-2">
                                      {activeMod.lessons.map((lesson, lIdx) => {
                                        const isDone = state.completedLessons.includes(lesson.id);
                                        const isNext = nextLesson && lesson.id === nextLesson.id;

                                        return (
                                          <div
                                            key={lesson.id}
                                            onClick={() => handleOpenLesson(lesson.id)}
                                            role="button"
                                            tabIndex={0}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                handleOpenLesson(lesson.id);
                                              }
                                            }}
                                            className={`doc-sheet-row w-full cursor-pointer text-left flex items-center justify-between gap-2 px-3 sm:px-3.5 py-2.5 ${
                                              isDone ? 'is-doc-done' : isNext ? 'is-doc-next' : 'is-doc-unaccomplished'
                                            }`}
                                          >
                                            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                                              <span className="font-mono text-[10px] font-bold text-slate-400 shrink-0">
                                                #{String(lIdx + 1).padStart(2, '0')}
                                              </span>
                                              {isDone ? (
                                                <span className="shrink-0 text-cyan-300">{ICONS.crownBadge('w-4 h-4')}</span>
                                              ) : isNext ? (
                                                <span className="shrink-0 text-sky-400">{ICONS.eyeSun('w-4 h-4')}</span>
                                              ) : (
                                                <span className="shrink-0 text-slate-500">{ICONS.lockPad('w-3.5 h-3.5')}</span>
                                              )}
                                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0 flex-1">
                                                <span
                                                  className={`doc-sheet-title font-bold text-xs sm:text-sm truncate sm:w-56 md:w-64 shrink-0 ${
                                                    isDone ? 'text-slate-200' : 'text-white'
                                                  }`}
                                                >
                                                  {lesson.title}
                                                </span>
                                                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded border tertiary-pill w-fit max-w-full truncate">
                                                  {lesson.sym}
                                                </span>
                                              </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                              {isDone ? (
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-extrabold bg-cyan-400/15 text-cyan-300 border border-cyan-400/40">
                                                  FILED
                                                </span>
                                              ) : isNext ? (
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-extrabold bg-cyan-400">
                                                  OPEN
                                                </span>
                                              ) : null}
                                              <button
                                                type="button"
                                                onClick={(ev) => toggleQuickComplete(lesson.id, ev)}
                                                title={isDone ? 'Mark incomplete' : 'Quick-file complete'}
                                                className={`w-7 h-7 rounded-lg border flex items-center justify-center transition ${
                                                  isDone
                                                    ? 'bg-cyan-400/20 border-cyan-400 text-cyan-300'
                                                    : 'bg-[#0b0e14] border-[#263147] text-slate-400 hover:text-white'
                                                }`}
                                              >
                                                {ICONS.checkBolt('w-3.5 h-3.5')}
                                              </button>
                                            </div>
                                          </div>
                                        );
                                      })}

                                      <div
                                        onClick={() => {
                                          if (actComplete) handleOpenModuleTest(activeOrig);
                                        }}
                                        role={actComplete ? 'button' : undefined}
                                        tabIndex={actComplete ? 0 : -1}
                                        onKeyDown={(e) => {
                                          if (actComplete && (e.key === 'Enter' || e.key === ' ')) {
                                            e.preventDefault();
                                            handleOpenModuleTest(activeOrig);
                                          }
                                        }}
                                        className={`w-full text-left flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-dashed transition-all ${
                                          actComplete
                                            ? 'cursor-pointer surface-primary border-cyan-400 hover:opacity-95'
                                            : 'opacity-75 cursor-not-allowed surface-tertiary'
                                        }`}
                                      >
                                        <div className="flex items-center gap-2 min-w-0">
                                          <span className={`shrink-0 ${actComplete ? 'text-cyan-300' : 'text-slate-400'}`}>
                                            {actComplete ? ICONS.medalBolt('w-4 h-4') : ICONS.lockPad('w-4 h-4')}
                                          </span>
                                          <div className="min-w-0">
                                            <div className="font-mono text-xs font-extrabold text-white truncate">
                                              EXAM: {activeMod.title} — Mastery Test
                                            </div>
                                            <div className="font-mono text-[10px] text-slate-400 truncate">
                                              {actComplete
                                                ? 'Unlocked! Comprehensive module exam (+150 XP)'
                                                : 'File all sheets in this folder to unlock'}
                                            </div>
                                          </div>
                                        </div>
                                        <div className="shrink-0">
                                          {actComplete ? (
                                            <span className="px-2.5 py-1 rounded-lg font-mono text-[10px] font-extrabold bg-cyan-400">
                                              {testPassed ? 'PASSED' : 'START EXAM'}
                                            </span>
                                          ) : (
                                            <span className="font-mono text-[10px] text-slate-400">{actPct}%</span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Sequential Upcoming Pages (Stacked Below Active Sheet) */}
                                  {backAfter.length > 0 && (
                                    <div className="cabinet-back-stack" style={{ zIndex: 11, marginTop: '-2px' }}>
                                      {backAfter.map((mod, idx) => renderBackTab(mod, activeIdx + 1 + idx, 0))}
                                    </div>
                                  )}

                                  {/* Physical Filing Cabinet Drawer Front Lip & Handle */}
                                  <div className="cabinet-drawer-front" aria-hidden="true">
                                    <div className="cabinet-drawer-handle">
                                      <span />
                                      <span />
                                    </div>
                                  </div>
                                </>
                              );
                            })()}

                            {unit.id !== 'unit_4' &&
                              (() => {
                                const unitMasteryPassed = state.completedUnitMasteries.includes(unit.id);
                                const canStartUnitMastery = unit.scopeComplete;
                                const scopeLabel =
                                  unit.id === 'unit_1'
                                    ? 'Modules 01–06 • Code-Block Questions + 2 Machine Problems'
                                    : unit.id === 'unit_2'
                                    ? 'Modules 01–13 (Cumulative) • Code-Block Questions + 2 Machine Problems'
                                    : 'Modules 01–16 (Arrays & Memory) • Code-Block Questions + 2 Machine Problems';
                                const unlockText =
                                  unit.id === 'unit_1'
                                    ? 'Unit 01'
                                    : unit.id === 'unit_2'
                                    ? 'Units 01 & 02'
                                    : 'Units 01, 02 & 03';
                                return (
                                  <div style={{ '--flow-i': unit.modules.length }} className="flow-module-item w-full pt-1">
                                    <div className="archival-tab-row pos-left">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (canStartUnitMastery) handleOpenUnitMastery(unit);
                                        }}
                                        className="archival-tab is-tertiary-divider"
                                      >
                                        {canStartUnitMastery
                                          ? ICONS.crownBadge('w-3.5 h-3.5')
                                          : ICONS.lockPad('w-3.5 h-3.5')}
                                        <span>{unit.badge} FINAL DOSSIER</span>
                                      </button>
                                    </div>
                                    <div
                                      onClick={() => {
                                        if (canStartUnitMastery) handleOpenUnitMastery(unit);
                                      }}
                                      role={canStartUnitMastery ? 'button' : undefined}
                                      tabIndex={canStartUnitMastery ? 0 : -1}
                                      onKeyDown={(e) => {
                                        if (canStartUnitMastery && (e.key === 'Enter' || e.key === ' ')) {
                                          e.preventDefault();
                                          handleOpenUnitMastery(unit);
                                        }
                                      }}
                                      className={`archival-folder-plate surface-tertiary px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                                        canStartUnitMastery ? 'cursor-pointer' : 'opacity-80 cursor-not-allowed'
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <div className="font-extrabold text-xs sm:text-sm text-white truncate">
                                          {unit.title} — Cumulative Unit Mastery &amp; Machine Problems
                                        </div>
                                        <div className="font-mono text-[10px] text-slate-400 truncate">
                                          {canStartUnitMastery
                                            ? scopeLabel
                                            : `Complete all folders in ${unlockText} to unlock`}
                                        </div>
                                      </div>
                                      <div className="shrink-0 self-end sm:self-center">
                                        {canStartUnitMastery ? (
                                          <span className="px-2.5 py-1 rounded-lg font-mono text-[10px] font-extrabold bg-cyan-400 neo-btn border border-black inline-block">
                                            {unitMasteryPassed ? 'RETAKE DOSSIER' : 'OPEN UNIT MASTERY'}
                                          </span>
                                        ) : (
                                          <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-[#121722] border border-[#263147] text-slate-500">
                                            LOCKED
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })()}
                          </div>
                        </div>
                      </div>
                    </section>
                  );
                })
              )}
            </div>
          </div>
        )}

        {state.activeTab === 'compiler' && (
          <CompilerView
            code={compilerCode}
            setCode={setCompilerCode}
            stdin={compilerStdin}
            setStdin={setCompilerStdin}
          />
        )}

        {state.activeTab === 'practice' && (
          <PracticeView
            filter={state.practiceFilter}
            setFilter={(f) => setState((prev) => ({ ...prev, practiceFilter: f }))}
            onAwardXp={(pts) => setState((prev) => ({ ...prev, xp: prev.xp + pts }))}
          />
        )}

        {state.activeTab === 'reference' && (
          <ReferenceView
            query={state.refQuery}
            setQuery={(rq) => setState((prev) => ({ ...prev, refQuery: rq }))}
          />
        )}
      </main>

      <LessonModal
        session={activeSession}
        onClose={() => setActiveSession(null)}
        onCompleteSession={handleCompleteSession}
        onOpenInCompiler={(code, stdin = '') => {
          setCompilerCode(code);
          setCompilerStdin(stdin);
          setActiveSession(null);
          setState((prev) => ({ ...prev, activeTab: 'compiler' }));
        }}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        activePreset={state.uiPreset}
        onSelectPreset={(presetId) => setState((prev) => ({ ...prev, uiPreset: presetId }))}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <FunctionCApp />
    </AppErrorBoundary>
  );
}