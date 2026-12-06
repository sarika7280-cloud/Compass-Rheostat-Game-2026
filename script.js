(() => {
  'use strict';

  /* =========================================================================
     CONSTANTS & LEVEL DEFINITIONS
     ========================================================================= */
  const CANVAS_WIDTH = 1200;
  const CANVAS_HEIGHT = 700;
  const SAVE_KEY = 'compass_rheostat_save_v1';

  const TRACK = {
    startX: 112,
    beltEndX: 755,
    mergeEndX: 895,
    lockEndX: 1038,
    deliverX: 1098,
    centerY: 252,
    laneYs2: [174, 330],
    laneYs3: [142, 252, 362],
  };

  const CARGO_TYPES = {
    standard: {
      id: 'standard',
      label: 'Supply Crate',
      radius: 19,
      speedMult: 1.0,
      points: 100,
      fill: '#c88c48',
      trim: '#7d501f',
      accent: '#f6d889',
    },
    express: {
      id: 'express',
      label: 'Express Dispatch',
      radius: 16,
      speedMult: 1.26,
      points: 135,
      fill: '#b91c1c',
      trim: '#7f1d1d',
      accent: '#fde68a',
    },
    astrolabe: {
      id: 'astrolabe',
      label: 'Astrolabe Chest',
      radius: 22,
      speedMult: 0.78,
      points: 165,
      fill: '#1e3a5f',
      trim: '#0f172a',
      accent: '#e7be63',
    },
  };

  const LEVELS = [
    {
      id: 1,
      name: 'Basic Navigation',
      subtitle: 'Calm Harbor Waters',
      difficulty: 'Apprentice',
      lanes: 2,
      quota: 10,
      timeLimit: 75,
      bpm: 76,
      baseSpeed: 106,
      spawnInterval: 3.55,
      maxSimultaneous: 4,
      tempMode: 'stable',
      stormEnabled: false,
      stormMaxDeclination: 0,
      cargoTypes: ['standard'],
      tags: ['2 Conveyor Lanes', 'Stable 20°C', '76 BPM'],
      description:
        'Learn the Compass Rheostat. Two shipping belts converge at the Harbor Lock. Steer your compass bearing to stagger crate arrivals so no two crates enter the lock together.',
      tip:
        'Hold A / D (or Left / Right) to favor North vs. South belt speeds, W / S to control master pace, and tap Space on the golden beat ring for bonus rhythm multipliers.',
    },
    {
      id: 2,
      name: 'Temperature Challenge',
      subtitle: 'Thermal Expansion & Contraction',
      difficulty: 'Navigator',
      lanes: 2,
      quota: 12,
      timeLimit: 80,
      bpm: 84,
      baseSpeed: 112,
      spawnInterval: 3.1,
      maxSimultaneous: 5,
      tempMode: 'cycle',
      stormEnabled: false,
      stormMaxDeclination: 0,
      cargoTypes: ['standard', 'astrolabe'],
      tags: ['2 Lanes', 'Thermal Cycles', 'Astrolabe Cargo', '84 BPM'],
      description:
        'Boiler currents sweep the chart! High heat expands cargo size and accelerates belts; freezing troughs stiffen conveyor gears and slow speed response.',
      tip:
        'Watch the brass Thermometer! Give extra spacing during Heat Expansion (>45°C), and press Space on the chronometer beat to vent thermal extremes.',
    },
    {
      id: 3,
      name: 'Magnetic Storm',
      subtitle: 'Declination Squalls',
      difficulty: 'Quartermaster',
      lanes: 3,
      quota: 14,
      timeLimit: 85,
      bpm: 90,
      baseSpeed: 118,
      spawnInterval: 2.75,
      maxSimultaneous: 6,
      tempMode: 'mild',
      stormEnabled: true,
      stormMaxDeclination: 36,
      cargoTypes: ['standard', 'express'],
      tags: ['3 Lanes', 'Magnetic Storms', 'Express Cargo', '90 BPM'],
      description:
        'Three lanes feed the Harbor Lock while periodic Magnetic Declination Storms deflect the Compass Needle and pull your conveyor balance off-course.',
      tip:
        'When the violet Magnetic Needle swings off True North, counter-steer with A / D to keep the teal Effective Bearing needle aligned. Beat pulses dampen storm pull!',
    },
    {
      id: 4,
      name: 'Cargo Management',
      subtitle: 'Multi-Speed Fleet',
      difficulty: 'Captain',
      lanes: 3,
      quota: 18,
      timeLimit: 90,
      bpm: 96,
      baseSpeed: 128,
      spawnInterval: 2.25,
      maxSimultaneous: 7,
      tempMode: 'mild',
      stormEnabled: true,
      stormMaxDeclination: 18,
      cargoTypes: ['standard', 'express', 'astrolabe'],
      tags: ['3 Lanes', 'Mixed Cargo Speeds', 'Minor Squalls', '96 BPM'],
      description:
        'Fast Express Dispatches and heavy Astrolabe Chests share three high-speed belts. Express parcels can overtake slower chests even on the same lane!',
      tip:
        'Watch for fast red Express parcels behind heavy blue Astrolabe chests. Use W / S master throttle carefully and keep the Target Bearing arc aligned.',
    },
    {
      id: 5,
      name: 'Master Cartographer',
      subtitle: 'The Tempest Meridian',
      difficulty: 'Master',
      lanes: 3,
      quota: 22,
      timeLimit: 100,
      bpm: 106,
      baseSpeed: 140,
      spawnInterval: 1.95,
      maxSimultaneous: 8,
      tempMode: 'extreme',
      stormEnabled: true,
      stormMaxDeclination: 46,
      cargoTypes: ['standard', 'express', 'astrolabe'],
      tags: ['3 Lanes', 'Extreme Thermal', 'Heavy Storms', '106 BPM'],
      description:
        'Every maritime hazard converges: violent thermal swings, fierce magnetic declination storms, mixed-weight fleets, and relentless chronometer tempo.',
      tip:
        'Stay calm on the beat! Tap Space every measure to vent heat, calm storm drift, and lock in x4 rhythm multipliers while clearing the Harbor Lock.',
    },
  ];

  /* =========================================================================
     DOM REFERENCES
     ========================================================================= */
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const dom = {
    hudLevelName: document.getElementById('hud-level-name'),
    hudLevel: document.getElementById('hud-level'),
    hudCargo: document.getElementById('hud-cargo'),
    hudScore: document.getElementById('hud-score'),
    hudTimer: document.getElementById('hud-timer'),
    hudTemp: document.getElementById('hud-temp'),
    hudIntegrity: document.getElementById('hud-integrity'),
    hudStatus: document.getElementById('hud-status'),
    liveTipBar: document.getElementById('live-tip-bar'),
    liveTipText: document.getElementById('live-tip-text'),

    btnPause: document.getElementById('btn-pause'),
    btnRestartHud: document.getElementById('btn-restart-hud'),
    btnMute: document.getElementById('btn-mute'),
    btnMenuHud: document.getElementById('btn-menu-hud'),

    screens: {
      menu: document.getElementById('screen-menu'),
      levels: document.getElementById('screen-levels'),
      instructions: document.getElementById('screen-instructions'),
      briefing: document.getElementById('screen-briefing'),
      pause: document.getElementById('screen-pause'),
      complete: document.getElementById('screen-complete'),
      gameover: document.getElementById('screen-gameover'),
      victory: document.getElementById('screen-victory'),
    },

    menuUnlockedCount: document.getElementById('menu-unlocked-count'),
    menuBestScore: document.getElementById('menu-best-score'),
    btnPlay: document.getElementById('btn-play'),
    btnLevelSelect: document.getElementById('btn-level-select'),
    btnInstructions: document.getElementById('btn-instructions'),
    btnMenuMute: document.getElementById('btn-menu-mute'),

    levelGrid: document.getElementById('level-grid'),
    btnLevelsBack: document.getElementById('btn-levels-back'),
    btnResetProgress: document.getElementById('btn-reset-progress'),

    btnInstructionsBack: document.getElementById('btn-instructions-back'),
    btnInstructionsPlay: document.getElementById('btn-instructions-play'),

    briefingEyebrow: document.getElementById('briefing-eyebrow'),
    briefingTitle: document.getElementById('briefing-title'),
    briefingDesc: document.getElementById('briefing-desc'),
    briefingTags: document.getElementById('briefing-tags'),
    briefingTip: document.getElementById('briefing-tip'),
    btnBriefingStart: document.getElementById('btn-briefing-start'),
    btnBriefingLevels: document.getElementById('btn-briefing-levels'),

    pauseLevelHint: document.getElementById('pause-level-hint'),
    btnResume: document.getElementById('btn-resume'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnPauseLevels: document.getElementById('btn-pause-levels'),
    btnPauseMenu: document.getElementById('btn-pause-menu'),

    completeStats: document.getElementById('complete-stats'),
    btnNextLevel: document.getElementById('btn-next-level'),
    btnCompleteRestart: document.getElementById('btn-complete-restart'),
    btnCompleteLevels: document.getElementById('btn-complete-levels'),
    btnCompleteMenu: document.getElementById('btn-complete-menu'),

    gameoverReason: document.getElementById('gameover-reason'),
    gameoverStats: document.getElementById('gameover-stats'),
    btnGameoverRestart: document.getElementById('btn-gameover-restart'),
    btnGameoverLevels: document.getElementById('btn-gameover-levels'),
    btnGameoverMenu: document.getElementById('btn-gameover-menu'),

    victoryStats: document.getElementById('victory-stats'),
    btnVictoryReplay: document.getElementById('btn-victory-replay'),
    btnVictoryLevels: document.getElementById('btn-victory-levels'),
    btnVictoryMenu: document.getElementById('btn-victory-menu'),
  };

  /* =========================================================================
     SOUND SYNTHESIS ENGINE (Web Audio API, zero external files)
     ========================================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration, type = 'sine', volume = 0.12, slideTo = null) {
      const audio = this.ensureContext();
      if (!audio || this.muted) return;

      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    tick(accent = false) {
      this.playTone(accent ? 880 : 620, 0.045, 'triangle', accent ? 0.075 : 0.045, accent ? 440 : 320);
    }

    syncBeat(perfect = false) {
      if (perfect) {
        this.playTone(523.25, 0.16, 'triangle', 0.12);
        setTimeout(() => this.playTone(783.99, 0.2, 'sine', 0.11), 45);
      } else {
        this.playTone(440, 0.13, 'triangle', 0.09);
      }
    }

    missBeat() {
      this.playTone(190, 0.09, 'sine', 0.06, 150);
    }

    deliver() {
      this.playTone(587.33, 0.12, 'sine', 0.11);
      setTimeout(() => this.playTone(880, 0.18, 'triangle', 0.1), 55);
    }

    collision() {
      this.playTone(165, 0.28, 'sawtooth', 0.16, 58);
      setTimeout(() => this.playTone(110, 0.24, 'square', 0.1, 48), 35);
    }

    stormWarning() {
      this.playTone(260, 0.25, 'sawtooth', 0.08, 390);
      setTimeout(() => this.playTone(390, 0.28, 'triangle', 0.08, 220), 140);
    }

    levelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.26, 'triangle', 0.12), idx * 95);
      });
    }

    victory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.34, 'triangle', 0.13), idx * 110);
      });
    }

    gameOver() {
      const notes = [330, 277.18, 220];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.26, 'sawtooth', 0.1), idx * 140);
      });
    }
  }

  /* =========================================================================
     PERSISTENCE (localStorage)
     ========================================================================= */
  function loadSaveData() {
    const fallback = {
      unlockedLevel: 1,
      bestScores: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      muted: false,
    };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: clamp(Number(parsed.unlockedLevel) || 1, 1, LEVELS.length),
        bestScores: {
          1: Number(parsed.bestScores?.[1]) || 0,
          2: Number(parsed.bestScores?.[2]) || 0,
          3: Number(parsed.bestScores?.[3]) || 0,
          4: Number(parsed.bestScores?.[4]) || 0,
          5: Number(parsed.bestScores?.[5]) || 0,
        },
        muted: Boolean(parsed.muted),
      };
    } catch {
      return fallback;
    }
  }

  function writeSaveData(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  /* =========================================================================
     UTILITIES
     ========================================================================= */
  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function formatTimer(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function getTotalBestScore(saveData) {
    return Object.values(saveData.bestScores).reduce((sum, val) => sum + val, 0);
  }

  /* =========================================================================
     GAME STATE
     ========================================================================= */
  const sound = new SoundEngine();
  let saveData = loadSaveData();
  sound.muted = saveData.muted;

  const keys = new Set();

  const game = {
    mode: 'menu', // 'menu' | 'levels' | 'instructions' | 'briefing' | 'playing' | 'paused' | 'complete' | 'gameover' | 'victory'
    currentLevelIndex: 0,
    elapsed: 0,
    timeLeft: 75,
    score: 0,
    cargoScore: 0,
    rhythmScore: 0,
    delivered: 0,
    integrity: 3,
    maxIntegrity: 3,

    // Controls & Rheostat
    rheostatAngle: 0, // Player dial: -60..+60 degrees
    throttle: 1.0, // Master speed: 0.45..1.75
    targetBearing: 0, // Moving optimal navigation bearing (-42..+42)
    bearingTimer: 0,
    effectiveBearing: 0,

    // Environmental state
    temperature: 20, // Celsius
    sizeFactor: 1.0,
    thermalSpeedMult: 1.0,
    beltInertia: 7.5,

    // Magnetic Storm state
    stormTimer: 9,
    stormActive: false,
    stormDurationLeft: 0,
    stormTargetDeclination: 0,
    stormDeclination: 0,
    stormDampenTimer: 0,

    // Chronometer Rhythm state
    beatElapsed: 0,
    beatIndex: 0,
    beatPhase: 0, // 0..1
    lastPulsedBeatIndex: -1,
    combo: 1,
    pulseWaveAlpha: 0,
    pulseFeedbackText: '',
    pulseFeedbackTimer: 0,
    pulseFeedbackColor: '#f6d889',

    // Conveyor Lanes
    laneSpeeds: [106, 106, 106],
    beltOffsets: [0, 0, 0],
    cargos: [],
    nextCargoId: 1,
    spawnTimer: 1.0,
    lastSpawnLane: -1,

    // Visual FX
    particles: [],
    floatingTexts: [],
    shakeTimer: 0,
    shakeMagnitude: 0,
    junctionCaution: false,
    oceanTime: 0,
  };

  /* =========================================================================
     SCREEN & HUD MANAGEMENT
     ========================================================================= */
  function showScreen(screenName) {
    Object.entries(dom.screens).forEach(([key, el]) => {
      el.classList.toggle('hidden', key !== screenName);
    });
  }

  function updateMuteLabels() {
    const label = sound.muted ? 'Sound: Off' : 'Sound: On';
    dom.btnMute.textContent = label;
    dom.btnMenuMute.textContent = label;
  }

  function toggleMute() {
    sound.muted = !sound.muted;
    saveData.muted = sound.muted;
    writeSaveData(saveData);
    updateMuteLabels();
  }

  function refreshMenuStats() {
    dom.menuUnlockedCount.textContent = `${saveData.unlockedLevel} / ${LEVELS.length}`;
    dom.menuBestScore.textContent = getTotalBestScore(saveData).toLocaleString();
    const nextPlayable = clamp(saveData.unlockedLevel, 1, LEVELS.length);
    dom.btnPlay.textContent =
      saveData.unlockedLevel > 1
        ? `Play Expedition (Level ${nextPlayable})`
        : 'Play Expedition (Level 1)';
  }

  function renderLevelGrid() {
    dom.levelGrid.innerHTML = '';
    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= saveData.unlockedLevel;
      const best = saveData.bestScores[lvl.id] || 0;

      const card = document.createElement('div');
      card.className = `level-card${unlocked ? '' : ' locked'}`;

      const tagsHtml = lvl.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('');

      card.innerHTML = `
        <div>
          <div class="level-card-top">
            <span class="level-badge">Level ${lvl.id} · ${lvl.difficulty}</span>
            <span class="level-best">${unlocked ? `Best: ${best.toLocaleString()}` : 'Locked'}</span>
          </div>
          <h3>${lvl.name}</h3>
          <p>${lvl.description}</p>
        </div>
        <div>
          <div class="level-meta-tags">${tagsHtml}</div>
          <div style="margin-top: 10px;">
            <button type="button" class="btn ${unlocked ? 'btn-primary' : 'btn-secondary'}" style="width:100%" ${
              unlocked ? '' : 'disabled'
            }>
              ${unlocked ? `Chart Level ${lvl.id}` : 'Complete Previous Level'}
            </button>
          </div>
        </div>
      `;

      if (unlocked) {
        const btn = card.querySelector('button');
        btn.addEventListener('click', () => openLevelBriefing(idx));
      }

      dom.levelGrid.appendChild(card);
    });
  }

  function updateHud() {
    const level = LEVELS[game.currentLevelIndex];
    dom.hudLevelName.textContent = `Level ${level.id} — ${level.name}`;
    dom.hudLevel.textContent = `${level.id} / ${LEVELS.length}`;
    dom.hudCargo.textContent = `${game.delivered} / ${level.quota}`;
    dom.hudScore.textContent = game.score.toLocaleString();
    dom.hudTimer.textContent = formatTimer(game.timeLeft);

    const tempInt = Math.round(game.temperature);
    dom.hudTemp.classList.remove('temp-stable', 'temp-hot', 'temp-cold');
    if (tempInt >= 42) {
      dom.hudTemp.textContent = `${tempInt}°C · Expanding`;
      dom.hudTemp.classList.add('temp-hot');
    } else if (tempInt <= 12) {
      dom.hudTemp.textContent = `${tempInt}°C · Contracting`;
      dom.hudTemp.classList.add('temp-cold');
    } else {
      dom.hudTemp.textContent = `${tempInt}°C · Stable`;
      dom.hudTemp.classList.add('temp-stable');
    }

    const hearts = '♥'.repeat(game.integrity) + '♡'.repeat(Math.max(0, game.maxIntegrity - game.integrity));
    dom.hudIntegrity.textContent = hearts;

    dom.hudStatus.className = 'metric-value';
    if (game.mode === 'playing') {
      if (game.stormActive) {
        dom.hudStatus.textContent = 'Magnetic Storm';
        dom.hudStatus.classList.add('status-storm');
      } else if (game.junctionCaution) {
        dom.hudStatus.textContent = 'Lock Caution!';
        dom.hudStatus.classList.add('status-danger');
      } else {
        dom.hudStatus.textContent = 'Navigating';
        dom.hudStatus.classList.add('status-active');
      }
    } else if (game.mode === 'paused') {
      dom.hudStatus.textContent = 'Paused';
      dom.hudStatus.classList.add('status-paused');
    } else if (game.mode === 'complete' || game.mode === 'victory') {
      dom.hudStatus.textContent = 'Charted';
      dom.hudStatus.classList.add('status-active');
    } else if (game.mode === 'gameover') {
      dom.hudStatus.textContent = 'Failed';
      dom.hudStatus.classList.add('status-danger');
    } else {
      dom.hudStatus.textContent = 'Standby';
      dom.hudStatus.classList.add('status-standby');
    }

    const inSession = game.mode === 'playing' || game.mode === 'paused';
    dom.btnPause.disabled = !inSession;
    dom.btnPause.textContent = game.mode === 'paused' ? 'Resume' : 'Pause';
    dom.btnRestartHud.disabled = !(inSession || game.mode === 'briefing');
    dom.liveTipBar.classList.toggle('hidden', game.mode !== 'playing');
  }

  /* =========================================================================
     LEVEL INITIALIZATION & STATE TRANSITIONS
     ========================================================================= */
  function openMainMenu() {
    game.mode = 'menu';
    refreshMenuStats();
    showScreen('menu');
    updateHud();
  }

  function openLevelSelect() {
    game.mode = 'levels';
    renderLevelGrid();
    showScreen('levels');
    updateHud();
  }

  function openInstructions() {
    game.mode = 'instructions';
    showScreen('instructions');
    updateHud();
  }

  function openLevelBriefing(levelIndex) {
    game.currentLevelIndex = clamp(levelIndex, 0, LEVELS.length - 1);
    const level = LEVELS[game.currentLevelIndex];
    resetLevelState(level);
    game.mode = 'briefing';

    dom.briefingEyebrow.textContent = `Level ${level.id} of ${LEVELS.length} · ${level.difficulty}`;
    dom.briefingTitle.textContent = level.name;
    dom.briefingDesc.textContent = level.description;
    dom.briefingTags.innerHTML = level.tags.map((t) => `<span class="tag-chip">${t}</span>`).join('');
    dom.briefingTip.textContent = level.tip;

    showScreen('briefing');
    updateHud();
  }

  function resetLevelState(level) {
    game.elapsed = 0;
    game.timeLeft = level.timeLimit;
    game.score = 0;
    game.cargoScore = 0;
    game.rhythmScore = 0;
    game.delivered = 0;
    game.integrity = game.maxIntegrity;

    game.rheostatAngle = 0;
    game.throttle = 1.0;
    game.targetBearing = 0;
    game.bearingTimer = 5;
    game.effectiveBearing = 0;

    game.temperature = 20;
    game.sizeFactor = 1.0;
    game.thermalSpeedMult = 1.0;
    game.beltInertia = 7.5;

    game.stormTimer = level.stormEnabled ? 6.5 : 9999;
    game.stormActive = false;
    game.stormDurationLeft = 0;
    game.stormTargetDeclination = 0;
    game.stormDeclination = 0;
    game.stormDampenTimer = 0;

    game.beatElapsed = 0;
    game.beatIndex = 0;
    game.beatPhase = 0;
    game.lastPulsedBeatIndex = -1;
    game.combo = 1;
    game.pulseWaveAlpha = 0;
    game.pulseFeedbackText = '';
    game.pulseFeedbackTimer = 0;

    game.laneSpeeds = [level.baseSpeed, level.baseSpeed, level.baseSpeed];
    game.beltOffsets = [0, 0, 0];
    game.cargos = [];
    game.nextCargoId = 1;
    game.spawnTimer = 0.7;
    game.lastSpawnLane = -1;

    game.particles = [];
    game.floatingTexts = [];
    game.shakeTimer = 0;
    game.shakeMagnitude = 0;
    game.junctionCaution = false;

    dom.liveTipText.textContent = `Level ${level.id}: ${level.tip}`;
  }

  function blurFocusedElement() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  function startLevel(levelIndex = game.currentLevelIndex) {
    game.currentLevelIndex = clamp(levelIndex, 0, LEVELS.length - 1);
    const level = LEVELS[game.currentLevelIndex];
    resetLevelState(level);
    game.mode = 'playing';
    showScreen(null);
    blurFocusedElement();
    sound.ensureContext();
    spawnCargo(level);
    updateHud();
  }

  function pauseGame() {
    if (game.mode !== 'playing') return;
    game.mode = 'paused';
    keys.clear();
    const level = LEVELS[game.currentLevelIndex];
    dom.pauseLevelHint.textContent = `Level ${level.id}: ${level.name} — ${game.delivered} of ${level.quota} cargo delivered.`;
    showScreen('pause');
    updateHud();
  }

  function resumeGame() {
    if (game.mode !== 'paused') return;
    game.mode = 'playing';
    showScreen(null);
    blurFocusedElement();
    updateHud();
  }

  function triggerGameOver(reason) {
    game.mode = 'gameover';
    sound.gameOver();
    const level = LEVELS[game.currentLevelIndex];
    dom.gameoverReason.textContent = reason;
    dom.gameoverStats.innerHTML = `
      <div class="stat-box"><span>Level</span><strong>${level.id} · ${level.name}</strong></div>
      <div class="stat-box"><span>Cargo Delivered</span><strong>${game.delivered} / ${level.quota}</strong></div>
      <div class="stat-box"><span>Score Reached</span><strong>${game.score.toLocaleString()}</strong></div>
      <div class="stat-box"><span>Time Remaining</span><strong>${formatTimer(game.timeLeft)}</strong></div>
    `;
    showScreen('gameover');
    updateHud();
  }

  function completeCurrentLevel() {
    const level = LEVELS[game.currentLevelIndex];
    const timeBonus = Math.round(game.timeLeft * 15);
    const integrityBonus = game.integrity * 150;
    const totalScore = game.score + timeBonus + integrityBonus;
    game.score = totalScore;

    // Persist progress
    if (totalScore > (saveData.bestScores[level.id] || 0)) {
      saveData.bestScores[level.id] = totalScore;
    }
    if (level.id >= saveData.unlockedLevel && level.id < LEVELS.length) {
      saveData.unlockedLevel = level.id + 1;
    }
    writeSaveData(saveData);

    const statsHtml = `
      <div class="stat-box"><span>Cargo Score</span><strong>${game.cargoScore.toLocaleString()}</strong></div>
      <div class="stat-box"><span>Rhythm Bonus</span><strong>${game.rhythmScore.toLocaleString()}</strong></div>
      <div class="stat-box"><span>Time &amp; Integrity</span><strong>+${(timeBonus + integrityBonus).toLocaleString()}</strong></div>
      <div class="stat-box"><span>Final Level Score</span><strong>${totalScore.toLocaleString()}</strong></div>
    `;

    if (level.id === LEVELS.length) {
      game.mode = 'victory';
      sound.victory();
      dom.victoryStats.innerHTML = `
        ${statsHtml}
        <div class="stat-box" style="grid-column: 1 / -1;">
          <span>Total Campaign Best Score</span>
          <strong>${getTotalBestScore(saveData).toLocaleString()}</strong>
        </div>
      `;
      showScreen('victory');
    } else {
      game.mode = 'complete';
      sound.levelComplete();
      dom.completeStats.innerHTML = statsHtml;
      showScreen('complete');
    }
    updateHud();
  }

  /* =========================================================================
     CARGO SPAWNING & GEOMETRY HELPERS
     ========================================================================= */
  function getLaneYList(lanes) {
    return lanes === 2 ? TRACK.laneYs2 : TRACK.laneYs3;
  }

  function getCargoPosition(cargo, lanes) {
    const laneYs = getLaneYList(lanes);
    const laneY = laneYs[cargo.lane];
    if (cargo.x <= TRACK.beltEndX) {
      return { x: cargo.x, y: laneY };
    }
    if (cargo.x <= TRACK.mergeEndX) {
      const t = (cargo.x - TRACK.beltEndX) / (TRACK.mergeEndX - TRACK.beltEndX);
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
      return { x: cargo.x, y: lerp(laneY, TRACK.centerY, ease) };
    }
    return { x: cargo.x, y: TRACK.centerY };
  }

  function spawnCargo(level) {
    const remainingNeeded = level.quota - (game.delivered + game.cargos.length);
    if (remainingNeeded <= 0) return false;
    if (game.cargos.length >= level.maxSimultaneous) return false;

    const laneCount = level.lanes;
    const candidateLanes = [];
    for (let i = 0; i < laneCount; i++) {
      const blocked = game.cargos.some((c) => c.lane === i && c.x < TRACK.startX + 115);
      if (!blocked) candidateLanes.push(i);
    }
    if (candidateLanes.length === 0) return false;

    // Prefer a different lane from the previous spawn when possible
    let chosenLane = candidateLanes[Math.floor(Math.random() * candidateLanes.length)];
    if (candidateLanes.length > 1 && chosenLane === game.lastSpawnLane) {
      const others = candidateLanes.filter((l) => l !== game.lastSpawnLane);
      chosenLane = others[Math.floor(Math.random() * others.length)];
    }
    game.lastSpawnLane = chosenLane;

    const typeKey = level.cargoTypes[Math.floor(Math.random() * level.cargoTypes.length)];
    let spec = CARGO_TYPES[typeKey];

    // Prevent impossible same-lane rear-end collisions (faster parcel catching slower chest)
    const trailingOnLane = game.cargos
      .filter((c) => c.lane === chosenLane)
      .sort((a, b) => a.x - b.x)[0];
    if (trailingOnLane && spec.speedMult > trailingOnLane.speedMult && trailingOnLane.x < 380) {
      spec = CARGO_TYPES[trailingOnLane.type];
    }

    game.cargos.push({
      id: game.nextCargoId++,
      lane: chosenLane,
      x: TRACK.startX,
      type: spec.id,
      label: spec.label,
      baseRadius: spec.radius,
      speedMult: spec.speedMult,
      points: spec.points,
      fill: spec.fill,
      trim: spec.trim,
      accent: spec.accent,
      wobbleSeed: Math.random() * Math.PI * 2,
    });
    return true;
  }

  /* =========================================================================
     RHYTHM BEAT PULSE ACTION
     ========================================================================= */
  function triggerBeatPulse() {
    if (game.mode !== 'playing') return;

    const inWindow = game.beatPhase <= 0.25 || game.beatPhase >= 0.75;
    const isPerfect = game.beatPhase <= 0.13 || game.beatPhase >= 0.87;
    const targetBeat = game.beatPhase >= 0.75 ? game.beatIndex + 1 : game.beatIndex;

    if (inWindow && targetBeat !== game.lastPulsedBeatIndex) {
      game.lastPulsedBeatIndex = targetBeat;
      game.combo = Math.min(4, game.combo + 1);
      const bonus = (isPerfect ? 60 : 40) * game.combo;
      game.score += bonus;
      game.rhythmScore += bonus;
      game.pulseWaveAlpha = 1.0;

      // Stabilize storm & thermal drift slightly on good rhythm sync
      game.stormDampenTimer = Math.max(game.stormDampenTimer, 1.5);
      if (game.temperature > 28) game.temperature = Math.max(24, game.temperature - 3.5);
      if (game.temperature < 14) game.temperature = Math.min(18, game.temperature + 3.5);

      game.pulseFeedbackText = isPerfect
        ? `PERFECT SYNC ×${game.combo} (+${bonus})`
        : `GOOD SYNC ×${game.combo} (+${bonus})`;
      game.pulseFeedbackColor = isPerfect ? '#f6d889' : '#5eead4';
      game.pulseFeedbackTimer = 1.1;

      sound.syncBeat(isPerfect);
      addFloatingText(225, 470, game.pulseFeedbackText, game.pulseFeedbackColor);
    } else {
      game.combo = 1;
      game.pulseFeedbackText = 'OFF BEAT · RESET ×1';
      game.pulseFeedbackColor = '#fca5a5';
      game.pulseFeedbackTimer = 0.85;
      sound.missBeat();
    }
  }

  /* =========================================================================
     PARTICLES & FLOATING TEXT
     ========================================================================= */
  function addFloatingText(x, y, text, color) {
    game.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 45 + Math.random() * 140;
      game.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  /* =========================================================================
     SIMULATION UPDATE
     ========================================================================= */
  function updateSimulation(dt) {
    const level = LEVELS[game.currentLevelIndex];
    game.elapsed += dt;
    game.oceanTime += dt;

    // Countdown timer
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      triggerGameOver('The voyage chronometer expired before the manifest was fulfilled.');
      return;
    }

    // Input handling (Compass Bearing & Master Throttle)
    const steerLeft = keys.has('ArrowLeft') || keys.has('KeyA');
    const steerRight = keys.has('ArrowRight') || keys.has('KeyD');
    const speedUp = keys.has('ArrowUp') || keys.has('KeyW');
    const speedDown = keys.has('ArrowDown') || keys.has('KeyS');

    if (steerLeft && !steerRight) {
      game.rheostatAngle = clamp(game.rheostatAngle - 110 * dt, -60, 60);
    } else if (steerRight && !steerLeft) {
      game.rheostatAngle = clamp(game.rheostatAngle + 110 * dt, -60, 60);
    }

    if (speedUp && !speedDown) {
      game.throttle = clamp(game.throttle + 0.85 * dt, 0.45, 1.75);
    } else if (speedDown && !speedUp) {
      game.throttle = clamp(game.throttle - 0.85 * dt, 0.45, 1.75);
    }

    // Target Bearing gently moves on higher levels to reward active navigation
    game.bearingTimer -= dt;
    if (game.bearingTimer <= 0) {
      game.bearingTimer = level.id >= 3 ? 6.5 : 9.0;
      game.targetBearing = (Math.random() * 2 - 1) * (level.id === 1 ? 24 : 38);
    }

    // Temperature System
    if (level.tempMode === 'stable') {
      game.temperature = lerp(game.temperature, 20, dt * 1.5);
    } else if (level.tempMode === 'mild') {
      const targetTemp = 28 + Math.sin(game.elapsed * 0.25) * 14;
      game.temperature = lerp(game.temperature, targetTemp, dt * 0.9);
    } else if (level.tempMode === 'cycle') {
      const targetTemp = 36 + Math.sin(game.elapsed * 0.31) * 34; // 2°C to 70°C
      game.temperature = lerp(game.temperature, targetTemp, dt * 1.1);
    } else if (level.tempMode === 'extreme') {
      const targetTemp = 36 + Math.sin(game.elapsed * 0.39) * 42; // -6°C to 78°C
      game.temperature = lerp(game.temperature, targetTemp, dt * 1.25);
    }

    // Thermal expansion/contraction physics
    if (game.temperature > 35) {
      const heatNorm = clamp((game.temperature - 35) / 45, 0, 1);
      game.sizeFactor = 1 + heatNorm * 0.23;
      game.thermalSpeedMult = 1 + heatNorm * 0.24;
      game.beltInertia = 9.5;
    } else if (game.temperature < 14) {
      const coldNorm = clamp((14 - game.temperature) / 22, 0, 1);
      game.sizeFactor = 1 - coldNorm * 0.08;
      game.thermalSpeedMult = 1 - coldNorm * 0.25;
      game.beltInertia = 3.2; // Sluggish contraction response
    } else {
      game.sizeFactor = 1.0;
      game.thermalSpeedMult = 1.0;
      game.beltInertia = 7.5;
    }

    // Magnetic Declination Storm System
    if (game.stormDampenTimer > 0) {
      game.stormDampenTimer = Math.max(0, game.stormDampenTimer - dt);
    }
    if (level.stormEnabled) {
      if (!game.stormActive) {
        game.stormTimer -= dt;
        if (game.stormTimer <= 0) {
          game.stormActive = true;
          game.stormDurationLeft = 7.5 + Math.random() * 2.5;
          const sign = Math.random() < 0.5 ? -1 : 1;
          game.stormTargetDeclination = sign * (level.stormMaxDeclination * (0.72 + Math.random() * 0.28));
          sound.stormWarning();
          addFloatingText(600, 74, 'MAGNETIC DECLINATION STORM!', '#d8b4fe');
        }
      } else {
        game.stormDurationLeft -= dt;
        // Subtle geomagnetic wobble during storm
        const wobble = Math.sin(game.elapsed * 3.1) * 5;
        const dampen = game.stormDampenTimer > 0 ? 0.45 : 1.0;
        game.stormDeclination = lerp(
          game.stormDeclination,
          (game.stormTargetDeclination + wobble) * dampen,
          dt * 2.2
        );
        if (game.stormDurationLeft <= 0) {
          game.stormActive = false;
          game.stormTimer = level.id === 5 ? 6.5 : 9.5;
          game.stormTargetDeclination = 0;
        }
      }
    }
    if (!game.stormActive) {
      game.stormDeclination = lerp(game.stormDeclination, 0, dt * 2.5);
    }

    // Effective bearing combines player dial + magnetic storm interference
    game.effectiveBearing = clamp(game.rheostatAngle + game.stormDeclination * 0.82, -72, 72);

    // Chronometer Rhythm Beat Update
    const beatInterval = 60 / level.bpm;
    const prevBeatIndex = game.beatIndex;
    game.beatElapsed += dt;
    game.beatIndex = Math.floor(game.beatElapsed / beatInterval);
    game.beatPhase = (game.beatElapsed % beatInterval) / beatInterval;
    if (game.beatIndex !== prevBeatIndex) {
      sound.tick(game.beatIndex % 4 === 0);
    }

    if (game.pulseWaveAlpha > 0) {
      game.pulseWaveAlpha = Math.max(0, game.pulseWaveAlpha - dt * 2.1);
    }
    if (game.pulseFeedbackTimer > 0) {
      game.pulseFeedbackTimer = Math.max(0, game.pulseFeedbackTimer - dt);
    }

    // Calculate per-lane belt velocities
    const bias = game.effectiveBearing / 60; // ~ -1.2 to +1.2
    const targetLaneSpeeds = [];
    if (level.lanes === 2) {
      targetLaneSpeeds[0] = level.baseSpeed * game.throttle * game.thermalSpeedMult * clamp(1 - bias * 0.56, 0.35, 1.75);
      targetLaneSpeeds[1] = level.baseSpeed * game.throttle * game.thermalSpeedMult * clamp(1 + bias * 0.56, 0.35, 1.75);
      targetLaneSpeeds[2] = level.baseSpeed;
    } else {
      targetLaneSpeeds[0] = level.baseSpeed * game.throttle * game.thermalSpeedMult * clamp(1 - bias * 0.56, 0.35, 1.75);
      targetLaneSpeeds[1] =
        level.baseSpeed * game.throttle * game.thermalSpeedMult * clamp(1.16 - Math.abs(bias) * 0.44, 0.45, 1.45);
      targetLaneSpeeds[2] = level.baseSpeed * game.throttle * game.thermalSpeedMult * clamp(1 + bias * 0.56, 0.35, 1.75);
    }

    for (let i = 0; i < 3; i++) {
      game.laneSpeeds[i] = lerp(game.laneSpeeds[i], targetLaneSpeeds[i], clamp(dt * game.beltInertia, 0, 1));
      game.beltOffsets[i] = (game.beltOffsets[i] + game.laneSpeeds[i] * dt) % 40;
    }

    // Spawn Cargo
    game.spawnTimer -= dt;
    if (game.spawnTimer <= 0) {
      const spawned = spawnCargo(level);
      game.spawnTimer = spawned ? level.spawnInterval * (0.9 + Math.random() * 0.2) : 0.45;
    }

    // Move Cargo
    const lockBaseSpeed = level.baseSpeed * game.throttle * game.thermalSpeedMult;
    for (const cargo of game.cargos) {
      const laneSpeed = game.laneSpeeds[cargo.lane];
      const activeSpeed = cargo.x <= TRACK.mergeEndX ? laneSpeed : lerp(laneSpeed, lockBaseSpeed, 0.75);
      cargo.x += activeSpeed * cargo.speedMult * dt;
    }

    // Check Harbor Junction Caution (two different lanes approaching merge closely)
    const approaching = game.cargos.filter((c) => c.x >= TRACK.beltEndX - 110 && c.x <= TRACK.lockEndX);
    game.junctionCaution = false;
    for (let i = 0; i < approaching.length; i++) {
      for (let j = i + 1; j < approaching.length; j++) {
        if (approaching[i].lane !== approaching[j].lane && Math.abs(approaching[i].x - approaching[j].x) < 72) {
          game.junctionCaution = true;
        }
      }
    }

    // Collision Detection
    const removedIds = new Set();
    for (let i = 0; i < game.cargos.length; i++) {
      const a = game.cargos[i];
      if (removedIds.has(a.id)) continue;
      const posA = getCargoPosition(a, level.lanes);
      const radA = a.baseRadius * game.sizeFactor;

      for (let j = i + 1; j < game.cargos.length; j++) {
        const b = game.cargos[j];
        if (removedIds.has(b.id)) continue;
        const posB = getCargoPosition(b, level.lanes);
        const radB = b.baseRadius * game.sizeFactor;

        const dist = Math.hypot(posA.x - posB.x, posA.y - posB.y);
        if (dist < (radA + radB) * 0.88) {
          removedIds.add(a.id);
          removedIds.add(b.id);

          const midX = (posA.x + posB.x) * 0.5;
          const midY = (posA.y + posB.y) * 0.5;
          spawnParticles(midX, midY, '#ef4444', 18);
          spawnParticles(midX, midY, '#fbbf24', 10);
          addFloatingText(midX, midY - 18, 'COLLISION! -1 INTEGRITY', '#fca5a5');

          game.integrity = Math.max(0, game.integrity - 1);
          game.combo = 1;
          game.shakeTimer = 0.35;
          game.shakeMagnitude = 8;
          sound.collision();
          break;
        }
      }
    }

    if (removedIds.size > 0) {
      game.cargos = game.cargos.filter((c) => !removedIds.has(c.id));
    }

    if (game.integrity <= 0) {
      triggerGameOver('Cargo collisions depleted your ship & harbor integrity!');
      return;
    }

    // Delivery Check
    const stillActive = [];
    for (const cargo of game.cargos) {
      if (cargo.x >= TRACK.deliverX) {
        game.delivered += 1;
        const onBearing = Math.abs(game.effectiveBearing - game.targetBearing) <= 15;
        const bearingMult = onBearing ? 1.5 : 1.0;
        const earned = Math.round(cargo.points * bearingMult * (1 + (game.combo - 1) * 0.25));
        game.score += earned;
        game.cargoScore += earned;

        spawnParticles(TRACK.deliverX, TRACK.centerY, '#2dd4bf', 12);
        addFloatingText(
          TRACK.deliverX - 24,
          TRACK.centerY - 22,
          `+${earned}${onBearing ? ' BEARING!' : ''}`,
          '#5eead4'
        );
        sound.deliver();
      } else {
        stillActive.push(cargo);
      }
    }
    game.cargos = stillActive;

    // Check Level Complete
    if (game.delivered >= level.quota) {
      completeCurrentLevel();
      return;
    }

    // Update FX
    if (game.shakeTimer > 0) {
      game.shakeTimer = Math.max(0, game.shakeTimer - dt);
    }

    game.particles = game.particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      return p.life > 0;
    });

    game.floatingTexts = game.floatingTexts.filter((ft) => {
      ft.y -= 28 * dt;
      ft.life -= dt;
      return ft.life > 0;
    });

    updateHud();
  }

  /* =========================================================================
     CANVAS RENDERING
     ========================================================================= */
  function renderFrame() {
    const level = LEVELS[game.currentLevelIndex];
    ctx.save();

    if (game.shakeTimer > 0) {
      const mag = game.shakeMagnitude * (game.shakeTimer / 0.35);
      ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag);
    }

    drawOceanBackground();
    drawNauticalChart(level);
    drawConveyorNetwork(level);
    drawCargos(level);
    drawEnvironmentalOverlays();
    drawParticlesAndTexts();
    drawInstrumentConsole(level);

    ctx.restore();
  }

  function drawOceanBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, '#091d30');
    grad.addColorStop(0.6, '#0b253d');
    grad.addColorStop(1, '#061320');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Animated ocean contour waves
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 12; row++) {
      const baseY = 25 + row * 60;
      ctx.strokeStyle = row % 2 === 0 ? 'rgba(56, 189, 248, 0.08)' : 'rgba(45, 212, 191, 0.05)';
      ctx.beginPath();
      for (let x = 0; x <= CANVAS_WIDTH; x += 24) {
        const wave = Math.sin(x * 0.012 + game.oceanTime * 1.1 + row * 0.9) * 8;
        if (x === 0) ctx.moveTo(x, baseY + wave);
        else ctx.lineTo(x, baseY + wave);
      }
      ctx.stroke();
    }
  }

  function drawNauticalChart(level) {
    const chartX = 34;
    const chartY = 38;
    const chartW = 1132;
    const chartH = 408;

    // Outer brass frame & drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    roundRect(ctx, chartX + 4, chartY + 6, chartW, chartH, 14);
    ctx.fill();

    const parchmentGrad = ctx.createRadialGradient(600, 230, 80, 600, 240, 680);
    parchmentGrad.addColorStop(0, '#f5e8c8');
    parchmentGrad.addColorStop(0.75, '#e7d2a3');
    parchmentGrad.addColorStop(1, '#cfb178');
    ctx.fillStyle = parchmentGrad;
    roundRect(ctx, chartX, chartY, chartW, chartH, 14);
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = '#8b6324';
    ctx.stroke();

    ctx.save();
    roundRect(ctx, chartX, chartY, chartW, chartH, 14);
    ctx.clip();

    // Latitude / Longitude graticule
    ctx.strokeStyle = 'rgba(91, 69, 49, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = chartX + 60; gx < chartX + chartW; gx += 75) {
      ctx.beginPath();
      ctx.moveTo(gx, chartY);
      ctx.lineTo(gx, chartY + chartH);
      ctx.stroke();
    }
    for (let gy = chartY + 50; gy < chartY + chartH; gy += 65) {
      ctx.beginPath();
      ctx.moveTo(chartX, gy);
      ctx.lineTo(chartX + chartW, gy);
      ctx.stroke();
    }

    // Portolan rhumb lines radiating from chart center
    ctx.strokeStyle = 'rgba(122, 84, 29, 0.11)';
    const originX = 460;
    const originY = 248;
    for (let a = 0; a < 16; a++) {
      const ang = (a * Math.PI) / 8;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX + Math.cos(ang) * 900, originY + Math.sin(ang) * 900);
      ctx.stroke();
    }

    // Faint compass watermark
    ctx.strokeStyle = 'rgba(122, 84, 29, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(originX, originY, 82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(originX, originY, 64, 0, Math.PI * 2);
    ctx.stroke();

    // Chart zone labels
    ctx.fillStyle = 'rgba(65, 44, 23, 0.72)';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('WEST DISPATCH DOCK', 52, 64);
    ctx.textAlign = 'center';
    ctx.fillText('HARBOR MERGE LOCK', 966, 64);
    ctx.textAlign = 'right';
    ctx.fillText(`CHART SECTOR ${level.id} · ${level.name.toUpperCase()}`, 1144, 64);

    // Subtle cargo speed key in chart bottom-right
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = 'rgba(65, 44, 23, 0.72)';
    ctx.fillText('Cargo: Crate (1.0x) · Express (1.26x) · Astrolabe (0.78x)', 1144, 434);

    ctx.restore();
  }

  function drawConveyorNetwork(level) {
    const laneYs = getLaneYList(level.lanes);
    const laneLabels = level.lanes === 2 ? ['NORTH BELT', 'SOUTH BELT'] : ['NORTH BELT', 'CENTER BELT', 'SOUTH BELT'];

    // Draw curved merge rails first
    for (let i = 0; i < laneYs.length; i++) {
      const y = laneYs[i];
      drawConveyorTrack(TRACK.startX - 18, y, TRACK.beltEndX, y, game.beltOffsets[i], game.laneSpeeds[i], laneLabels[i]);

      // Merge ramp from beltEndX to mergeEndX
      ctx.save();
      ctx.strokeStyle = '#5c4123';
      ctx.lineWidth = 34;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(TRACK.beltEndX, y);
      ctx.bezierCurveTo(TRACK.beltEndX + 70, y, TRACK.mergeEndX - 70, TRACK.centerY, TRACK.mergeEndX, TRACK.centerY);
      ctx.stroke();

      ctx.strokeStyle = '#3d2c1a';
      ctx.lineWidth = 24;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(246, 216, 137, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = -game.beltOffsets[i];
      ctx.stroke();
      ctx.restore();
    }

    // Shared Harbor Lock channel
    const lockY = TRACK.centerY;
    ctx.save();
    ctx.fillStyle = game.junctionCaution ? 'rgba(220, 38, 38, 0.16)' : 'rgba(19, 53, 82, 0.16)';
    roundRect(ctx, TRACK.mergeEndX - 12, lockY - 40, TRACK.lockEndX - TRACK.mergeEndX + 26, 80, 12);
    ctx.fill();
    ctx.strokeStyle = game.junctionCaution ? '#ef4444' : '#9e7328';
    ctx.lineWidth = game.junctionCaution ? 3 : 2;
    ctx.stroke();

    drawConveyorTrack(
      TRACK.mergeEndX - 4,
      lockY,
      TRACK.deliverX + 16,
      lockY,
      (game.oceanTime * level.baseSpeed * game.throttle) % 40,
      level.baseSpeed * game.throttle,
      ''
    );
    ctx.restore();

    // Delivery Gate Archway
    const gateX = TRACK.deliverX + 6;
    ctx.fillStyle = '#123352';
    ctx.strokeStyle = '#f6d889';
    ctx.lineWidth = 2.5;
    roundRect(ctx, gateX - 14, lockY - 46, 44, 92, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2dd4bf';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HARBOR', gateX + 8, lockY - 5);
    ctx.fillText('GATE', gateX + 8, lockY + 10);

    // Beat resonance pulse around Harbor Gate
    if (game.pulseWaveAlpha > 0.02) {
      ctx.save();
      ctx.strokeStyle = `rgba(246, 216, 137, ${game.pulseWaveAlpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gateX + 8, lockY, 36 + (1 - game.pulseWaveAlpha) * 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawConveyorTrack(x1, y1, x2, y2, offset, speed, label) {
    const width = x2 - x1;
    const beltH = 34;

    // Brass frame
    ctx.fillStyle = '#755321';
    roundRect(ctx, x1, y1 - beltH / 2 - 4, width, beltH + 8, 10);
    ctx.fill();

    // Belt bed
    ctx.fillStyle = '#2d2318';
    roundRect(ctx, x1 + 4, y1 - beltH / 2, width - 8, beltH, 8);
    ctx.fill();

    // Animated chevron treads
    ctx.save();
    roundRect(ctx, x1 + 4, y1 - beltH / 2, width - 8, beltH, 8);
    ctx.clip();

    ctx.strokeStyle = 'rgba(212, 168, 79, 0.35)';
    ctx.lineWidth = 2.2;
    for (let cx = x1 - 40 + offset; cx < x2 + 20; cx += 28) {
      ctx.beginPath();
      ctx.moveTo(cx, y1 - 11);
      ctx.lineTo(cx + 10, y1);
      ctx.lineTo(cx, y1 + 11);
      ctx.stroke();
    }
    ctx.restore();

    // Rotating brass gears at belt ends
    drawBrassGear(x1 + 12, y1, 12, game.oceanTime * (speed * 0.04));
    drawBrassGear(x2 - 12, y1, 12, game.oceanTime * (speed * 0.04));

    if (label) {
      ctx.fillStyle = '#3b2814';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${label} · ${Math.round(speed)} px/s`, x1 + 6, y1 - beltH / 2 - 9);
    }
  }

  function drawBrassGear(cx, cy, r, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = '#d4a84f';
    ctx.strokeStyle = '#4a3210';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCargos(level) {
    for (const cargo of game.cargos) {
      const pos = getCargoPosition(cargo, level.lanes);
      const r = cargo.baseRadius * game.sizeFactor;
      const bob = Math.sin(game.oceanTime * 5 + cargo.wobbleSeed) * 1.1;

      ctx.save();
      ctx.translate(pos.x, pos.y + bob);

      // Soft shadow
      ctx.fillStyle = 'rgba(20, 14, 7, 0.28)';
      ctx.beginPath();
      ctx.ellipse(2, r * 0.55, r * 0.95, r * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      if (cargo.type === 'standard') {
        // Wooden supply crate
        roundRect(ctx, -r, -r, r * 2, r * 2, 6);
        ctx.fillStyle = cargo.fill;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = cargo.trim;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-r + 4, -r + 4);
        ctx.lineTo(r - 4, r - 4);
        ctx.moveTo(r - 4, -r + 4);
        ctx.lineTo(-r + 4, r - 4);
        ctx.strokeStyle = cargo.accent;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else if (cargo.type === 'express') {
        // Express wax-sealed diamond parcel
        ctx.rotate(Math.PI / 4);
        const s = r * 0.88;
        roundRect(ctx, -s, -s, s * 2, s * 2, 4);
        ctx.fillStyle = cargo.fill;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = cargo.accent;
        ctx.stroke();

        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Heavy Astrolabe brass chest (octagonal/round emblem)
        ctx.fillStyle = cargo.fill;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = cargo.accent;
        ctx.stroke();

        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.68, 0);
        ctx.lineTo(r * 0.68, 0);
        ctx.moveTo(0, -r * 0.68);
        ctx.lineTo(0, r * 0.68);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  function drawEnvironmentalOverlays() {
    // Thermal haze or frost tint inside chart area
    if (game.temperature >= 42) {
      const alpha = clamp((game.temperature - 42) / 40, 0, 1) * 0.16;
      ctx.fillStyle = `rgba(249, 115, 22, ${alpha})`;
      roundRect(ctx, 34, 38, 1132, 408, 14);
      ctx.fill();
    } else if (game.temperature <= 12) {
      const alpha = clamp((12 - game.temperature) / 22, 0, 1) * 0.18;
      ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
      roundRect(ctx, 34, 38, 1132, 408, 14);
      ctx.fill();
    }

    // Magnetic Storm lightning arcs & aurora wash
    if (Math.abs(game.stormDeclination) > 2) {
      const stormAlpha = clamp(Math.abs(game.stormDeclination) / 40, 0, 1) * 0.16;
      ctx.fillStyle = `rgba(168, 85, 247, ${stormAlpha})`;
      roundRect(ctx, 34, 38, 1132, 408, 14);
      ctx.fill();

      ctx.save();
      ctx.strokeStyle = `rgba(216, 180, 254, ${stormAlpha * 2.6})`;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        const startX = 140 + ((game.oceanTime * 90 + i * 320) % 900);
        ctx.beginPath();
        ctx.moveTo(startX, 52);
        ctx.lineTo(startX + 18, 95);
        ctx.lineTo(startX - 10, 145);
        ctx.lineTo(startX + 14, 195);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawParticlesAndTexts() {
    for (const p of game.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const ft of game.floatingTexts) {
      const alpha = clamp(ft.life / ft.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#07131f';
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  function drawInstrumentConsole(level) {
    const deckY = 460;
    const deckH = 224;

    // Brass Instrument Desk Backing
    const deskGrad = ctx.createLinearGradient(0, deckY, 0, deckY + deckH);
    deskGrad.addColorStop(0, '#0d2338');
    deskGrad.addColorStop(1, '#071422');
    ctx.fillStyle = deskGrad;
    roundRect(ctx, 34, deckY, 1132, deckH, 14);
    ctx.fill();

    ctx.strokeStyle = 'rgba(212, 168, 79, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawCompassInstrument(200, 560, 84);
    drawThermalAndSpeedPanel(360, 476, 420, 192, level);
    drawChronometerPanel(810, 476, 336, 192, level);
  }

  function drawCompassInstrument(cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);

    // Beat pulse halo
    const pulseR = radius + 4 + (1 - game.beatPhase) * 10;
    ctx.strokeStyle =
      game.beatPhase <= 0.24 || game.beatPhase >= 0.76
        ? 'rgba(246, 216, 137, 0.75)'
        : 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = game.beatPhase <= 0.24 || game.beatPhase >= 0.76 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    // Brass outer rim
    const rimGrad = ctx.createRadialGradient(0, 0, radius - 14, 0, 0, radius);
    rimGrad.addColorStop(0, '#f6d889');
    rimGrad.addColorStop(0.6, '#c29238');
    rimGrad.addColorStop(1, '#684814');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Compass inner dial
    ctx.fillStyle = '#081726';
    ctx.beginPath();
    ctx.arc(0, 0, radius - 10, 0, Math.PI * 2);
    ctx.fill();

    // Optimal Target Bearing Arc (golden glow on top half)
    const targetRad = ((game.targetBearing - 90) * Math.PI) / 180;
    ctx.strokeStyle = 'rgba(246, 216, 137, 0.55)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 22, targetRad - 0.24, targetRad + 0.24);
    ctx.stroke();

    // Degree tick marks
    for (let deg = 0; deg < 360; deg += 15) {
      const a = ((deg - 90) * Math.PI) / 180;
      const inner = deg % 45 === 0 ? radius - 22 : radius - 16;
      ctx.strokeStyle = deg % 90 === 0 ? '#f6d889' : 'rgba(226, 232, 240, 0.35)';
      ctx.lineWidth = deg % 90 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * (radius - 11), Math.sin(a) * (radius - 11));
      ctx.stroke();
    }

    // Cardinal letters
    ctx.fillStyle = '#f6d889';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, -radius + 29);
    ctx.fillText('S', 0, radius - 29);
    ctx.fillText('W', -radius + 29, 0);
    ctx.fillText('E', radius - 29, 0);

    // Magnetic Storm Needle (violet/cyan deflected needle)
    const magRad = ((game.stormDeclination - 90) * Math.PI) / 180;
    ctx.save();
    ctx.rotate(magRad + Math.PI / 2);
    ctx.fillStyle = Math.abs(game.stormDeclination) > 2 ? '#c084fc' : 'rgba(148, 163, 184, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, -radius + 26);
    ctx.lineTo(5, 0);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Effective Resulting Bearing Needle (teal)
    const effRad = ((game.effectiveBearing - 90) * Math.PI) / 180;
    ctx.save();
    ctx.rotate(effRad + Math.PI / 2);
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(0, -radius + 20);
    ctx.stroke();
    ctx.restore();

    // Player Brass Rheostat Pointer
    const playerRad = ((game.rheostatAngle - 90) * Math.PI) / 180;
    ctx.save();
    ctx.rotate(playerRad + Math.PI / 2);
    ctx.fillStyle = '#f6d889';
    ctx.beginPath();
    ctx.moveTo(0, -radius + 18);
    ctx.lineTo(6, 12);
    ctx.lineTo(0, 6);
    ctx.lineTo(-6, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Center brass cap
    ctx.fillStyle = '#2dd4bf';
    ctx.strokeStyle = '#f6d889';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Label & mini-legend beneath dial
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`DIAL ${Math.round(game.rheostatAngle)}° | EFF ${Math.round(game.effectiveBearing)}°`, 0, radius + 16);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Gold: Dial · Violet: Storm · Teal: Net', 0, radius + 31);

    ctx.restore();
  }

  function drawThermalAndSpeedPanel(x, y, w, h, level) {
    ctx.fillStyle = 'rgba(7, 19, 31, 0.65)';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 168, 79, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f6d889';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('THERMAL RHEOSTAT & BELT DRIVE', x + 14, y + 22);

    // Thermometer bar
    const tempNorm = clamp((game.temperature + 10) / 95, 0, 1);
    const barX = x + 16;
    const barY = y + 44;
    const barW = w - 32;
    const barH = 16;

    const thermGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    thermGrad.addColorStop(0, '#38bdf8');
    thermGrad.addColorStop(0.35, '#2dd4bf');
    thermGrad.addColorStop(0.65, '#f59e0b');
    thermGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    roundRect(ctx, barX, barY, barW, barH, 8);
    ctx.fill();

    ctx.fillStyle = thermGrad;
    roundRect(ctx, barX + 2, barY + 2, Math.max(8, (barW - 4) * tempNorm), barH - 4, 6);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px monospace';
    ctx.fillText(
      `Temp: ${Math.round(game.temperature)}°C · Size ×${game.sizeFactor.toFixed(2)} · Master Throttle ${Math.round(
        game.throttle * 100
      )}%`,
      barX,
      barY + 34
    );

    // Per-lane speed gauges
    const names = level.lanes === 2 ? ['North Belt', 'South Belt'] : ['North Belt', 'Center Belt', 'South Belt'];
    for (let i = 0; i < level.lanes; i++) {
      const rowY = y + 98 + i * 28;
      const spd = game.laneSpeeds[i];
      const spdNorm = clamp(spd / 280, 0, 1);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(names[i], barX, rowY + 12);

      const meterX = barX + 96;
      const meterW = barW - 154;
      ctx.fillStyle = '#0f172a';
      roundRect(ctx, meterX, rowY, meterW, 14, 5);
      ctx.fill();

      ctx.fillStyle = spd > level.baseSpeed * 1.25 ? '#f59e0b' : '#2dd4bf';
      roundRect(ctx, meterX + 2, rowY + 2, Math.max(6, (meterW - 4) * spdNorm), 10, 4);
      ctx.fill();

      ctx.textAlign = 'right';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`${Math.round(spd)}`, barX + barW, rowY + 11);
    }
  }

  function drawChronometerPanel(x, y, w, h, level) {
    ctx.fillStyle = 'rgba(7, 19, 31, 0.65)';
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 168, 79, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f6d889';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`CHRONOMETER · ${level.bpm} BPM`, x + 14, y + 22);

    // Beat sync indicator bar
    const beatBarX = x + 16;
    const beatBarY = y + 38;
    const beatBarW = w - 32;
    ctx.fillStyle = '#0f172a';
    roundRect(ctx, beatBarX, beatBarY, beatBarW, 18, 9);
    ctx.fill();

    // Sweet spot zone at edges/center (we draw center = beat 0/1)
    const centerSpotX = beatBarX + beatBarW * 0.5;
    ctx.fillStyle = 'rgba(246, 216, 137, 0.25)';
    roundRect(ctx, centerSpotX - 34, beatBarY + 2, 68, 14, 6);
    ctx.fill();

    // Moving beat cursor (wraps cleanly through center at beatPhase = 0)
    const centeredPhase = game.beatPhase > 0.5 ? game.beatPhase - 1 : game.beatPhase; // -0.5 .. +0.5
    const cursorX = centerSpotX + centeredPhase * (beatBarW - 20);
    ctx.fillStyle = Math.abs(centeredPhase) <= 0.24 ? '#f6d889' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(cursorX, beatBarY + 9, 7, 0, Math.PI * 2);
    ctx.fill();

    // Combo & Bearing Alignment readout
    const onBearing = Math.abs(game.effectiveBearing - game.targetBearing) <= 15;
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#5eead4';
    ctx.fillText(`Rhythm Combo: ×${game.combo}`, beatBarX, y + 82);

    ctx.fillStyle = onBearing ? '#f6d889' : '#94a3b8';
    ctx.fillText(
      onBearing ? 'Bearing: ALIGNED (×1.5 Cargo)' : `Target Bearing: ${Math.round(game.targetBearing)}°`,
      beatBarX,
      y + 105
    );

    // Manifest Progress Bar
    const progNorm = clamp(game.delivered / level.quota, 0, 1);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '11px monospace';
    ctx.fillText(`Voyage Manifest: ${game.delivered} / ${level.quota} Delivered`, beatBarX, y + 132);

    ctx.fillStyle = '#0f172a';
    roundRect(ctx, beatBarX, y + 142, beatBarW, 14, 7);
    ctx.fill();

    ctx.fillStyle = '#34d399';
    roundRect(ctx, beatBarX + 2, y + 144, Math.max(4, (beatBarW - 4) * progNorm), 10, 5);
    ctx.fill();

    // Storm or Pulse feedback line
    ctx.font = 'bold 11px monospace';
    if (game.pulseFeedbackTimer > 0) {
      ctx.fillStyle = game.pulseFeedbackColor;
      ctx.fillText(game.pulseFeedbackText, beatBarX, y + 178);
    } else if (game.stormActive) {
      ctx.fillStyle = '#d8b4fe';
      ctx.fillText(`STORM DECLINATION: ${Math.round(game.stormDeclination)}°`, beatBarX, y + 178);
    } else {
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Press SPACE on golden beat to sync', beatBarX, y + 178);
    }
  }

  function roundRect(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  /* =========================================================================
     MAIN ANIMATION LOOP
     ========================================================================= */
  let lastTimestamp = 0;

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    const dt = Math.min(rawDt, 0.05);

    if (game.mode === 'playing') {
      updateSimulation(dt);
    } else {
      game.oceanTime += dt * 0.6;
    }

    renderFrame();
    requestAnimationFrame(loop);
  }

  /* =========================================================================
     EVENT LISTENERS (KEYBOARD & UI BUTTONS)
     ========================================================================= */
  window.addEventListener('keydown', (event) => {
    const code = event.code;

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
      if (game.mode === 'playing' || game.mode === 'briefing') {
        event.preventDefault();
      }
    }

    keys.add(code);

    if (event.repeat) return;

    if (code === 'KeyM') {
      toggleMute();
      return;
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (game.mode === 'playing') pauseGame();
      else if (game.mode === 'paused') resumeGame();
      return;
    }

    if (code === 'KeyR') {
      if (
        game.mode === 'playing' ||
        game.mode === 'paused' ||
        game.mode === 'gameover' ||
        game.mode === 'complete' ||
        game.mode === 'victory'
      ) {
        startLevel(game.currentLevelIndex);
      }
      return;
    }

    if (game.mode === 'briefing' && (code === 'Enter' || code === 'Space')) {
      startLevel(game.currentLevelIndex);
      return;
    }

    if (game.mode === 'playing' && code === 'Space') {
      triggerBeatPulse();
    }
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
  });

  // Top HUD buttons
  dom.btnPause.addEventListener('click', () => {
    if (game.mode === 'playing') pauseGame();
    else if (game.mode === 'paused') resumeGame();
  });
  dom.btnRestartHud.addEventListener('click', () => startLevel(game.currentLevelIndex));
  dom.btnMute.addEventListener('click', () => {
    toggleMute();
    blurFocusedElement();
  });
  dom.btnMenuHud.addEventListener('click', openMainMenu);

  // Main Menu buttons
  dom.btnPlay.addEventListener('click', () => {
    const targetIdx = clamp(saveData.unlockedLevel - 1, 0, LEVELS.length - 1);
    openLevelBriefing(targetIdx);
  });
  dom.btnLevelSelect.addEventListener('click', openLevelSelect);
  dom.btnInstructions.addEventListener('click', openInstructions);
  dom.btnMenuMute.addEventListener('click', toggleMute);

  // Level Select buttons
  dom.btnLevelsBack.addEventListener('click', openMainMenu);
  dom.btnResetProgress.addEventListener('click', () => {
    saveData = {
      unlockedLevel: 1,
      bestScores: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      muted: sound.muted,
    };
    writeSaveData(saveData);
    renderLevelGrid();
    refreshMenuStats();
  });

  // Instructions buttons
  dom.btnInstructionsBack.addEventListener('click', openMainMenu);
  dom.btnInstructionsPlay.addEventListener('click', () => {
    const targetIdx = clamp(saveData.unlockedLevel - 1, 0, LEVELS.length - 1);
    openLevelBriefing(targetIdx);
  });

  // Briefing buttons
  dom.btnBriefingStart.addEventListener('click', () => startLevel(game.currentLevelIndex));
  dom.btnBriefingLevels.addEventListener('click', openLevelSelect);

  // Pause buttons
  dom.btnResume.addEventListener('click', resumeGame);
  dom.btnPauseRestart.addEventListener('click', () => startLevel(game.currentLevelIndex));
  dom.btnPauseLevels.addEventListener('click', openLevelSelect);
  dom.btnPauseMenu.addEventListener('click', openMainMenu);

  // Level Complete buttons
  dom.btnNextLevel.addEventListener('click', () => {
    const nextIdx = clamp(game.currentLevelIndex + 1, 0, LEVELS.length - 1);
    openLevelBriefing(nextIdx);
  });
  dom.btnCompleteRestart.addEventListener('click', () => startLevel(game.currentLevelIndex));
  dom.btnCompleteLevels.addEventListener('click', openLevelSelect);
  dom.btnCompleteMenu.addEventListener('click', openMainMenu);

  // Game Over buttons
  dom.btnGameoverRestart.addEventListener('click', () => startLevel(game.currentLevelIndex));
  dom.btnGameoverLevels.addEventListener('click', openLevelSelect);
  dom.btnGameoverMenu.addEventListener('click', openMainMenu);

  // Victory buttons
  dom.btnVictoryReplay.addEventListener('click', () => startLevel(LEVELS.length - 1));
  dom.btnVictoryLevels.addEventListener('click', openLevelSelect);
  dom.btnVictoryMenu.addEventListener('click', openMainMenu);

  /* =========================================================================
     BOOTSTRAP
     ========================================================================= */
  updateMuteLabels();
  openMainMenu();
  requestAnimationFrame(loop);
})();
