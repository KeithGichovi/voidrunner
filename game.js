/**
 * VOID RUNNER - MAXIMUM OVERDRIVE EDITION
 * An intense runner game with dimension-shifting mechanics
 * @file game.js
 */

/** @type {HTMLCanvasElement} */
const canvas = document.getElementById('gameCanvas');

/** @type {CanvasRenderingContext2D} */
const ctx = canvas.getContext('2d');

// UI Elements
/** @type {HTMLElement} */
const startScreen = document.getElementById('start-screen');
/** @type {HTMLElement} */
const gameOverScreen = document.getElementById('game-over-screen');
/** @type {HTMLElement} */
const startBtn = document.getElementById('start-btn');
/** @type {HTMLElement} */
const restartBtn = document.getElementById('restart-btn');
/** @type {HTMLElement} */
const scoreDisplay = document.getElementById('score');
/** @type {HTMLElement} */
const highScoreDisplay = document.getElementById('high-score');
/** @type {HTMLElement} */
const finalScoreDisplay = document.getElementById('final-score');
/** @type {HTMLElement} */
const bestScoreDisplay = document.getElementById('best-score');

// ============== AUDIO ENGINE ==============

/**
 * Manages all game audio using the Web Audio API.
 * Generates procedural sound effects and background music.
 * @class
 */
class AudioEngine {
  /**
   * Create an AudioEngine instance.
   */
  constructor() {
    /** @type {AudioContext|null} */
    this.ctx = null;
    /** @type {boolean} */
    this.initialized = false;
    /** @type {boolean} */
    this.musicPlaying = false;
    /** @type {number} */
    this.bassFreq = 55;
    /** @type {AudioNode[]} */
    this.musicNodes = [];
  }

  /**
   * Initialize the audio context and create master audio nodes.
   * Must be called after user interaction due to browser autoplay policies.
   * @returns {void}
   */
  init() {
    if (this.initialized) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.3;
    this.masterGain.connect(this.ctx.destination);

    // Compressor for that punchy sound
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -24;
    this.compressor.knee.value = 30;
    this.compressor.ratio.value = 12;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.25;
    this.compressor.connect(this.masterGain);

    this.initialized = true;
  }

  /**
   * Play a rising tone sound effect for single jump.
   * @returns {void}
   */
  playJump() {
    if (!this.initialized) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.compressor);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  /**
   * Play a dual-oscillator sound effect for double jump.
   * Higher pitch than single jump to indicate the special action.
   * @returns {void}
   */
  playDoubleJump() {
    if (!this.initialized) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.compressor);
    osc.type = 'square';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.15);
    osc2.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(2400, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    osc.start();
    osc2.start();
    osc.stop(this.ctx.currentTime + 0.2);
    osc2.stop(this.ctx.currentTime + 0.2);
  }

  /**
   * Play a filtered white noise burst for dash action.
   * Creates a whoosh-like sound effect.
   * @returns {void}
   */
  playDash() {
    if (!this.initialized) return;
    const noise = this.ctx.createBufferSource();
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.2, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    filter.Q.value = 1;
    const gain = this.ctx.createGain();
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.compressor);
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    filter.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.15);
    noise.start();
    noise.stop(this.ctx.currentTime + 0.2);
  }

  /**
   * Play a phaser-like sound for dimension shifting.
   * Two oscillators sweep in opposite frequency directions.
   * @returns {void}
   */
  playDimensionShift() {
    if (!this.initialized) return;
    // Whooshy phaser sound for dimension shift
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.compressor);
    osc.type = 'sine';
    osc2.type = 'triangle';
    // Sweeping frequencies in opposite directions
    osc.frequency.setValueAtTime(200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.15);
    osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.3);
    osc2.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.15);
    osc2.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.3);
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.35);
    osc.start();
    osc2.start();
    osc.stop(this.ctx.currentTime + 0.35);
    osc2.stop(this.ctx.currentTime + 0.35);
  }

  /**
   * Play ascending arpeggio for power-up collection.
   * Creates a rewarding musical feedback.
   * @returns {void}
   */
  playPowerUp() {
    if (!this.initialized) return;
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.compressor);
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, this.ctx.currentTime + i * 0.08);
      gain.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + i * 0.08 + 0.2);
      osc.start(this.ctx.currentTime + i * 0.08);
      osc.stop(this.ctx.currentTime + i * 0.08 + 0.3);
    });
  }

  /**
   * Play a quick high-pitched chirp for near-miss events.
   * @returns {void}
   */
  playNearMiss() {
    if (!this.initialized) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.compressor);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1500, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(2500, this.ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  /**
   * Play a dramatic descending cascade for player death.
   * Multiple oscillators create an epic failure sound.
   * @returns {void}
   */
  playDeath() {
    if (!this.initialized) return;
    // Epic death sound
    for (let i = 0; i < 5; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.compressor);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200 - i * 30, this.ctx.currentTime + i * 0.1);
      osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + i * 0.1 + 0.3);
      gain.gain.setValueAtTime(0.3, this.ctx.currentTime + i * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + i * 0.1 + 0.4);
      osc.start(this.ctx.currentTime + i * 0.1);
      osc.stop(this.ctx.currentTime + i * 0.1 + 0.5);
    }
  }

  /**
   * Play a heavy impact sound for destroying obstacles in rage mode.
   * @returns {void}
   */
  playRageDestroy() {
    if (!this.initialized) return;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.compressor);
    osc.type = 'sawtooth';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.15);
    osc2.frequency.setValueAtTime(100, this.ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    osc.start();
    osc2.start();
    osc.stop(this.ctx.currentTime + 0.2);
    osc2.stop(this.ctx.currentTime + 0.2);
  }

  /**
   * Play a combo confirmation sound with pitch based on combo level.
   * @param {number} level - The current combo multiplier level.
   * @returns {void}
   */
  playCombo(level) {
    if (!this.initialized) return;
    const baseFreq = 400 + level * 100;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.compressor);
    osc.type = 'square';
    osc2.type = 'sine';
    osc.frequency.value = baseFreq;
    osc2.frequency.value = baseFreq * 1.5;
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    osc.start();
    osc2.start();
    osc.stop(this.ctx.currentTime + 0.15);
    osc2.stop(this.ctx.currentTime + 0.15);
  }

  /**
   * Start the procedural background music loop.
   * @returns {void}
   */
  startMusic() {
    if (!this.initialized || this.musicPlaying) return;
    this.musicPlaying = true;
    this.playBeat();
  }

  /**
   * Play a single beat of the background music and schedule the next.
   * BPM increases with score for intensifying gameplay.
   * @returns {void}
   */
  playBeat() {
    if (!this.musicPlaying || !this.initialized) return;

    // Kick
    const kick = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kick.connect(kickGain);
    kickGain.connect(this.compressor);
    kick.frequency.setValueAtTime(150, this.ctx.currentTime);
    kick.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.1);
    kickGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    kickGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    kick.start();
    kick.stop(this.ctx.currentTime + 0.2);

    // Bass synth
    const bass = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    const bassFilter = this.ctx.createBiquadFilter();
    bass.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.compressor);
    bass.type = 'sawtooth';
    bass.frequency.value = this.bassFreq;
    bassFilter.type = 'lowpass';
    bassFilter.frequency.value = 300;
    bassGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    bassGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    bass.start();
    bass.stop(this.ctx.currentTime + 0.3);

    // Schedule next beat
    const bpm = 140 + Math.min(score, 100);
    const beatInterval = 60 / bpm;

    // Alternate bass notes
    this.bassFreq = this.bassFreq === 55 ? 73 : 55;

    setTimeout(() => this.playBeat(), beatInterval * 1000);
  }

  /**
   * Stop the background music loop.
   * @returns {void}
   */
  stopMusic() {
    this.musicPlaying = false;
  }
}

/** @type {AudioEngine} */
const audio = new AudioEngine();

// ============== RESPONSIVE SCALING ==============

/** @type {number} Scale factor for game elements based on screen size */
let scaleFactor = 1;

/** @type {number} Base width used for scaling calculations */
const BASE_WIDTH = 1920;

/** @type {number} Base height used for scaling calculations */
const BASE_HEIGHT = 1080;

/**
 * Calculate the scale factor based on current screen dimensions.
 * Ensures game elements are appropriately sized for all devices.
 * @returns {number} The calculated scale factor (clamped between 0.5 and 1.5)
 */
function calculateScaleFactor() {
  const widthScale = canvas.width / BASE_WIDTH;
  const heightScale = canvas.height / BASE_HEIGHT;
  // Use the smaller scale to ensure everything fits, but don't go too small
  const scale = Math.min(widthScale, heightScale);
  // Clamp between 0.5 (mobile) and 1.5 (large screens)
  return Math.max(0.5, Math.min(1.5, scale));
}

// ============== GAME STATE ==============

/** @type {boolean} Whether the game is currently running */
let gameRunning = false;

/** @type {number} Current player score */
let score = 0;

/** @type {number} Highest score achieved (persisted in localStorage) */
let highScore = localStorage.getItem('voidRunnerHighScore') || 0;

/** @type {number} Current game scroll speed */
let gameSpeed = 6;

/** @type {number} Base game speed before modifiers */
let baseGameSpeed = 6;

/** @type {number} Y position of the ground */
let groundY;

/** @type {number} Global time counter (frames) */
let time = 0;

/** @type {number} Current combo multiplier */
let combo = 0;

/** @type {number} Maximum combo achieved this run */
let maxCombo = 0;

/** @type {number} Frame timestamp of last obstacle passed */
let lastObstaclePassed = 0;

/** @type {number} Remaining frames of invincibility */
let invincibleTimer = 0;

/** @type {number} Remaining frames of rage mode */
let rageTimer = 0;

/** @type {number} Obstacles destroyed during current rage mode */
let rageKills = 0;

/** @type {number} Current screen shake intensity */
let screenShake = 0;

/** @type {number} Current screen flash intensity (0-1) */
let screenFlash = 0;

/** @type {string} Color of the current screen flash */
let screenFlashColor = '#fff';

/** @type {boolean} Whether gravity is currently flipped */
let gravityFlipped = false;

/** @type {number} Current dimension (0 = reality/cyan, 1 = void/magenta) */
let currentDimension = 0;

/** @type {number} Chromatic aberration effect intensity */
let chromaticAberration = 0;

/** @type {number} Total frames since game started */
let gameTime = 0;

/** @type {number} Consecutive near-miss count */
let nearMissStreak = 0;

/**
 * @typedef {Object} DimensionTheme
 * @property {string} primary - Primary color for the dimension
 * @property {string} secondary - Secondary color for the dimension
 * @property {string} name - Display name of the dimension
 */

/**
 * Color configurations for each dimension.
 * @type {Object.<number, DimensionTheme>}
 */
const dimensionColors = {
  0: { primary: '#0ff', secondary: '#0af', name: 'REALITY' },
  1: { primary: '#f0f', secondary: '#f0a', name: 'VOID' }
};

/**
 * @typedef {Object} ColorTheme
 * @property {string} player - Player color
 * @property {string} obstacle - Obstacle color
 * @property {string} accent - Accent color for effects
 */

/**
 * Color themes that cycle as the game progresses.
 * @type {ColorTheme[]}
 */
const colorThemes = [
  { player: '#0ff', obstacle: '#f0f', accent: '#ff0' },
  { player: '#0f0', obstacle: '#f00', accent: '#0ff' },
  { player: '#f0f', obstacle: '#0ff', accent: '#f00' },
  { player: '#ff0', obstacle: '#f0f', accent: '#0f0' },
  { player: '#f60', obstacle: '#06f', accent: '#f0f' }
];

/** @type {number} Index of current color theme */
let currentTheme = 0;

/** @type {number} Theme transition progress (unused currently) */
let themeTransition = 0;

// ============== PLAYER ==============

/**
 * @typedef {Object} TrailPoint
 * @property {number} x - X position
 * @property {number} y - Y position
 * @property {number} alpha - Opacity (0-1)
 * @property {number} scale - Size scale
 */

/**
 * Player state and configuration.
 * @type {{
 *   x: number,
 *   y: number,
 *   width: number,
 *   height: number,
 *   velocityY: number,
 *   velocityX: number,
 *   jumping: boolean,
 *   doubleJump: boolean,
 *   canDoubleJump: boolean,
 *   gravity: number,
 *   jumpForce: number,
 *   rotation: number,
 *   trail: TrailPoint[],
 *   dashCooldown: number,
 *   isDashing: boolean,
 *   dashTimer: number,
 *   scale: number,
 *   glowIntensity: number
 * }}
 */
const player = {
  x: 120,
  y: 0,
  width: 35,
  height: 35,
  velocityY: 0,
  velocityX: 0,
  jumping: false,
  doubleJump: false,
  canDoubleJump: true,
  baseGravity: 0.7,
  baseJumpForce: -15,
  gravity: 0.7,
  jumpForce: -15,
  rotation: 0,
  trail: [],
  dashCooldown: 0,
  isDashing: false,
  dashTimer: 0,
  scale: 1,
  glowIntensity: 1
};

// ============== GAME OBJECTS ==============

/**
 * @typedef {Object} Obstacle
 * @property {number} x - X position
 * @property {number} y - Y position
 * @property {number} width - Width in pixels
 * @property {number} height - Height in pixels
 * @property {string} type - Obstacle type ('spike', 'block', 'floating', 'double', 'laser', 'wave')
 * @property {boolean} passed - Whether player has passed this obstacle
 * @property {boolean} nearMissTriggered - Whether near-miss was already registered
 * @property {number} time - Frames since obstacle was created
 * @property {number} dimension - Which dimension (0, 1, or 2 for both)
 * @property {number} [rotation] - Current rotation (for block type)
 * @property {number} [baseY] - Base Y position (for floating/wave types)
 * @property {number} [warning] - Warning frames remaining (for laser type)
 * @property {number} [amplitude] - Wave amplitude (for wave type)
 * @property {number} [frequency] - Wave frequency (for wave type)
 * @property {boolean} [destroyed] - Whether destroyed by rage mode
 */

/** @type {Obstacle[]} */
let obstacles = [];

/**
 * @typedef {Object} Particle
 * @property {number} x - X position
 * @property {number} y - Y position
 * @property {number} vx - X velocity
 * @property {number} vy - Y velocity
 * @property {number} size - Particle size
 * @property {number} life - Remaining life (0-1)
 * @property {string} color - Particle color
 * @property {string} type - Particle type ('jump', 'dash', 'explosion', 'sparkle', 'dimension')
 */

/** @type {Particle[]} */
let particles = [];

/**
 * @typedef {Object} Star
 * @property {number} x - X position
 * @property {number} y - Y position
 * @property {number} z - Depth/parallax factor
 * @property {number} size - Star size
 * @property {string} color - Star color
 */

/** @type {Star[]} */
let backgroundStars = [];

/**
 * @typedef {Object} PulseRing
 * @property {number} x - Center X position
 * @property {number} y - Center Y position
 * @property {number} radius - Current radius
 * @property {number} maxRadius - Maximum radius before fade out
 * @property {number} alpha - Current opacity
 * @property {string} color - Ring color
 */

/** @type {PulseRing[]} */
let pulseRings = [];

/**
 * @typedef {Object} PowerUp
 * @property {number} x - X position
 * @property {number} y - Y position
 * @property {number} width - Width in pixels
 * @property {number} height - Height in pixels
 * @property {string} type - Power-up type ('invincible', 'multiplier', 'magnet', 'rage')
 * @property {number} rotation - Current rotation
 * @property {number} pulse - Pulse animation scale
 * @property {boolean} [collected] - Whether collected by player
 */

/** @type {PowerUp[]} */
let powerUps = [];

/**
 * @typedef {Object} FloatingText
 * @property {number} x - X position
 * @property {number} y - Y position
 * @property {string} text - Text content
 * @property {string} color - Text color
 * @property {number} size - Font size
 * @property {number} life - Remaining life (0-1)
 * @property {number} vy - Y velocity
 */

/** @type {FloatingText[]} */
let floatingTexts = [];

/**
 * @typedef {Object} LightningBolt
 * @property {{x: number, y: number}[]} points - Array of points forming the bolt
 * @property {number} life - Remaining life (0-1)
 * @property {string} color - Bolt color
 */

/** @type {LightningBolt[]} */
let lightningBolts = [];

/**
 * @typedef {Object} Shockwave
 * @property {number} x - Center X position
 * @property {number} y - Center Y position
 * @property {number} radius - Current radius
 * @property {number} maxRadius - Maximum radius
 * @property {number} alpha - Current opacity
 */

/** @type {Shockwave[]} */
let shockwaves = [];

// ============== INITIALIZATION ==============

/**
 * Initialize the game.
 * Sets up canvas, loads high score, creates background, and starts game loop.
 * @returns {void}
 */
function init() {
  resizeCanvas();
  highScoreDisplay.textContent = `BEST: ${highScore}`;
  createBackgroundStars();
  gameLoop();
}

/**
 * Resize the canvas to fill the window.
 * Updates ground position, player position, and scale factor accordingly.
 * @returns {void}
 */
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  // Calculate responsive scale factor
  scaleFactor = calculateScaleFactor();

  // Scale ground position based on screen height
  groundY = canvas.height - Math.floor(120 * scaleFactor);

  // Update player dimensions based on scale
  const basePlayerSize = 35;
  player.width = Math.floor(basePlayerSize * scaleFactor);
  player.height = Math.floor(basePlayerSize * scaleFactor);

  // Scale player position
  player.x = Math.floor(120 * scaleFactor);

  // Scale physics to match scaled world
  player.gravity = player.baseGravity * scaleFactor;
  player.jumpForce = player.baseJumpForce * scaleFactor;

  // Ensure player is on the ground
  if (!gameRunning) {
    player.y = groundY - player.height;
  }

  // Recreate stars to fill new canvas size
  if (backgroundStars.length > 0) {
    createBackgroundStars();
  }
}

/**
 * Create the background star field.
 * Generates 300 stars with varying depths for parallax effect.
 * @returns {void}
 */
function createBackgroundStars() {
  backgroundStars = [];
  for (let i = 0; i < 300; i++) {
    backgroundStars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: Math.random() * 3 + 1,
      size: Math.random() * 2 + 0.5,
      color: `hsl(${Math.random() * 60 + 180}, 100%, ${Math.random() * 50 + 50}%)`
    });
  }
}

// ============== INPUT HANDLING ==============

/** @type {boolean} Whether jump key is currently held */
let jumpPressed = false;

/** @type {boolean} Whether dash key is currently held */
let dashPressed = false;

/** @type {boolean} Whether gravity/dimension shift key is currently held */
let gravityPressed = false;

/**
 * Handle player jump action.
 * Supports single jump and double jump with different velocities.
 * @returns {void}
 */
function handleJump() {
  if (!gameRunning) return;

  if (!player.jumping) {
    player.velocityY = player.jumpForce * (gravityFlipped ? -1 : 1);
    player.jumping = true;
    player.canDoubleJump = true;
    createJumpParticles();
    audio.playJump();
  } else if (player.canDoubleJump) {
    player.velocityY = player.jumpForce * 0.85 * (gravityFlipped ? -1 : 1);
    player.canDoubleJump = false;
    player.doubleJump = true;
    createJumpParticles();
    createPulseRing(player.x + player.width / 2, player.y + player.height / 2, getThemeColor('player'));
    audio.playDoubleJump();
    screenShake = 5;
  }
}

/**
 * Handle player dash action.
 * Grants brief invincibility and horizontal boost with cooldown.
 * @returns {void}
 */
function handleDash() {
  if (!gameRunning || player.dashCooldown > 0 || player.isDashing) return;

  player.isDashing = true;
  player.dashTimer = 15;
  player.dashCooldown = 60;
  player.velocityX = 20;
  screenShake = 8;
  chromaticAberration = 15;
  audio.playDash();

  // Dash particles
  for (let i = 0; i < 30; i++) {
    particles.push({
      x: player.x,
      y: player.y + Math.random() * player.height,
      vx: -Math.random() * 15 - 5,
      vy: (Math.random() - 0.5) * 4,
      size: Math.random() * 6 + 3,
      life: 1,
      color: getThemeColor('player'),
      type: 'dash'
    });
  }

  createShockwave(player.x, player.y + player.height / 2);
}

/**
 * Handle dimension shift action.
 * Shifts between reality and void dimensions, also flips gravity.
 * @returns {void}
 */
function handleDimensionShift() {
  if (!gameRunning) return;

  // Shift dimension AND flip gravity together
  currentDimension = currentDimension === 0 ? 1 : 0;
  gravityFlipped = !gravityFlipped;
  player.velocityY = gravityFlipped ? -10 : 10;

  screenShake = 15;
  chromaticAberration = 25;
  screenFlash = 0.4;
  screenFlashColor = dimensionColors[currentDimension].primary;
  audio.playDimensionShift();

  // Dimension shift particles - two colors swirling
  for (let i = 0; i < 50; i++) {
    const angle = (Math.PI * 2 / 50) * i;
    const color = i % 2 === 0 ? dimensionColors[0].primary : dimensionColors[1].primary;
    particles.push({
      x: player.x + player.width / 2,
      y: player.y + player.height / 2,
      vx: Math.cos(angle) * 10,
      vy: Math.sin(angle) * 10,
      size: Math.random() * 5 + 2,
      life: 1,
      color: color,
      type: 'dimension'
    });
  }

  createPulseRing(player.x + player.width / 2, player.y + player.height / 2, dimensionColors[currentDimension].primary, 180);
  createFloatingText(player.x + 50, player.y - 30, dimensionColors[currentDimension].name, dimensionColors[currentDimension].primary, 24);
}

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !jumpPressed) {
    jumpPressed = true;
    handleJump();
    e.preventDefault();
  }
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !dashPressed) {
    dashPressed = true;
    handleDash();
    e.preventDefault();
  }
  if (e.code === 'KeyG' && !gravityPressed) {
    gravityPressed = true;
    handleDimensionShift();
    e.preventDefault();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'Space') jumpPressed = false;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') dashPressed = false;
  if (e.code === 'KeyG') gravityPressed = false;
});

// Touch controls
/** @type {number} Starting X position of touch */
let touchStartX = 0;

/** @type {number} Starting Y position of touch */
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  handleJump();
  e.preventDefault();
});

canvas.addEventListener('touchmove', (e) => {
  const dx = e.touches[0].clientX - touchStartX;
  const dy = e.touches[0].clientY - touchStartY;

  if (Math.abs(dx) > 50 && !dashPressed) {
    dashPressed = true;
    handleDash();
  }
  if (Math.abs(dy) > 50 && !gravityPressed) {
    gravityPressed = true;
    handleDimensionShift();
  }
  e.preventDefault();
});

canvas.addEventListener('touchend', () => {
  dashPressed = false;
  gravityPressed = false;
});

canvas.addEventListener('mousedown', (e) => {
  if (gameRunning) {
    if (e.button === 0) handleJump();
    if (e.button === 2) handleDash();
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

startBtn.addEventListener('click', () => {
  audio.init();
  startGame();
});
restartBtn.addEventListener('click', startGame);
window.addEventListener('resize', resizeCanvas);

// ============== ON-SCREEN TOUCH BUTTONS ==============

/** @type {HTMLElement|null} */
const touchJumpBtn = document.getElementById('touch-jump');
/** @type {HTMLElement|null} */
const touchDashBtn = document.getElementById('touch-dash');
/** @type {HTMLElement|null} */
const touchFlipBtn = document.getElementById('touch-flip');

if (touchJumpBtn) {
  touchJumpBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleJump();
  });
}

if (touchDashBtn) {
  touchDashBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleDash();
  });
}

if (touchFlipBtn) {
  touchFlipBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    handleDimensionShift();
  });
}

// ============== GAME FUNCTIONS ==============

/**
 * Get a color from the current theme.
 * @param {string} type - The type of color ('player', 'obstacle', or 'accent').
 * @returns {string} The hex color string.
 */
function getThemeColor(type) {
  const t1 = colorThemes[currentTheme];
  const t2 = colorThemes[(currentTheme + 1) % colorThemes.length];
  // Simple color return for now, could interpolate
  return t1[type];
}

/**
 * Start a new game.
 * Resets all game state and begins gameplay.
 * @returns {void}
 */
function startGame() {
  startScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');

  gameRunning = true;
  score = 0;
  combo = 0;
  maxCombo = 0;
  gameSpeed = 6;
  baseGameSpeed = 6;
  gameTime = 0;
  obstacles = [];
  particles = [];
  pulseRings = [];
  powerUps = [];
  floatingTexts = [];
  lightningBolts = [];
  shockwaves = [];
  gravityFlipped = false;
  currentDimension = 0;
  invincibleTimer = 0;
  rageTimer = 0;
  rageKills = 0;
  currentTheme = 0;
  nearMissStreak = 0;

  player.y = groundY - player.height;
  player.velocityY = 0;
  player.velocityX = 0;
  player.jumping = false;
  player.doubleJump = false;
  player.canDoubleJump = true;
  player.rotation = 0;
  player.trail = [];
  player.dashCooldown = 0;
  player.isDashing = false;
  player.scale = 1;

  scoreDisplay.textContent = '0';

  audio.startMusic();
  spawnObstacle();
}

/**
 * End the current game.
 * Updates high score, plays death effects, and shows game over screen.
 * @returns {void}
 */
function gameOver() {
  gameRunning = false;
  audio.stopMusic();
  audio.playDeath();

  if (score > highScore) {
    highScore = score;
    localStorage.setItem('voidRunnerHighScore', highScore);
    createFloatingText(canvas.width / 2, canvas.height / 2 - 50, 'NEW HIGH SCORE!', '#ff0', 48);
  }

  finalScoreDisplay.textContent = score;
  bestScoreDisplay.textContent = highScore;
  highScoreDisplay.textContent = `BEST: ${highScore}`;

  // Epic death effects
  screenShake = 30;
  chromaticAberration = 30;
  screenFlash = 1;
  screenFlashColor = '#f00';


  setTimeout(() => {
    gameOverScreen.classList.remove('hidden');
  }, 1500);
}

/**
 * Spawn a new obstacle at the right edge of the screen.
 * Randomly selects obstacle type with weighted probabilities.
 * Obstacle sizes are scaled based on screen size.
 * @returns {void}
 */
function spawnObstacle() {
  const types = ['spike', 'block', 'floating', 'double', 'laser', 'wave'];
  const weights = [3, 2, 2, 2, 1, 1];
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  let type = types[0];

  for (let i = 0; i < types.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      type = types[i];
      break;
    }
  }

  // More variety at higher scores
  if (score > 30 && Math.random() < 0.3) {
    type = types[Math.floor(Math.random() * types.length)];
  }

  // Assign to a dimension: 0 (reality), 1 (void), or 2 (both - rare)
  let dimension = Math.random() < 0.15 ? 2 : (Math.random() < 0.5 ? 0 : 1);

  let obstacle = {
    x: canvas.width + 50,
    type: type,
    passed: false,
    nearMissTriggered: false,
    time: 0,
    dimension: dimension
  };

  // Scale obstacle dimensions based on screen size
  const s = scaleFactor;

  switch (type) {
    case 'spike':
      obstacle.width = Math.floor(35 * s);
      obstacle.height = Math.floor(55 * s);
      obstacle.y = groundY - obstacle.height;
      break;
    case 'block':
      obstacle.width = Math.floor(45 * s);
      obstacle.height = Math.floor(45 * s);
      obstacle.y = groundY - obstacle.height;
      obstacle.rotation = 0;
      break;
    case 'floating':
      obstacle.width = Math.floor(70 * s);
      obstacle.height = Math.floor(25 * s);
      obstacle.y = groundY - Math.floor(120 * s) - Math.random() * Math.floor(100 * s);
      obstacle.baseY = obstacle.y;
      break;
    case 'double':
      obstacle.width = Math.floor(30 * s);
      obstacle.height = Math.floor(45 * s);
      obstacle.y = groundY - obstacle.height;
      obstacles.push({
        x: canvas.width + 50,
        width: Math.floor(50 * s),
        height: Math.floor(25 * s),
        y: groundY - Math.floor(130 * s),
        baseY: groundY - Math.floor(130 * s),
        type: 'floating-pair',
        passed: false,
        nearMissTriggered: false,
        time: 0,
        dimension: dimension // Same dimension as the ground spike
      });
      break;
    case 'laser':
      obstacle.width = Math.floor(15 * s);
      obstacle.height = Math.floor(200 * s);
      obstacle.y = groundY - obstacle.height;
      obstacle.warning = 60;
      break;
    case 'wave':
      obstacle.width = Math.floor(100 * s);
      obstacle.height = Math.floor(30 * s);
      obstacle.y = groundY - Math.floor(80 * s);
      obstacle.baseY = obstacle.y;
      obstacle.amplitude = Math.floor(50 * s);
      obstacle.frequency = 0.05;
      break;
  }

  obstacles.push(obstacle);
}

/**
 * Spawn a random power-up at the right edge of the screen.
 * Power-up size is scaled based on screen size.
 * @returns {void}
 */
function spawnPowerUp() {
  const types = ['invincible', 'multiplier', 'magnet', 'rage'];
  const type = types[Math.floor(Math.random() * types.length)];

  const s = scaleFactor;
  powerUps.push({
    x: canvas.width + 30,
    y: groundY - Math.floor(150 * s) - Math.random() * Math.floor(100 * s),
    width: Math.floor(30 * s),
    height: Math.floor(30 * s),
    type: type,
    rotation: 0,
    pulse: 0
  });
}

/**
 * Update player physics and state.
 * Handles gravity, jumping, dashing, rotation, and trail effects.
 * @returns {void}
 */
function updatePlayer() {
  const effectiveGravity = player.gravity * (gravityFlipped ? -1 : 1);
  const effectiveGround = gravityFlipped ? 50 : groundY - player.height;
  const effectiveCeiling = gravityFlipped ? groundY - player.height : 50;

  // Apply gravity
  player.velocityY += effectiveGravity;
  player.y += player.velocityY;

  // Dash physics
  if (player.isDashing) {
    player.dashTimer--;
    if (player.dashTimer <= 0) {
      player.isDashing = false;
    }
  }
  player.velocityX *= 0.9;

  if (player.dashCooldown > 0) player.dashCooldown--;

  // Ground/ceiling collision
  if (!gravityFlipped && player.y >= effectiveGround) {
    player.y = effectiveGround;
    player.velocityY = 0;
    player.jumping = false;
    player.doubleJump = false;
  } else if (gravityFlipped && player.y <= effectiveCeiling) {
    player.y = effectiveCeiling;
    player.velocityY = 0;
    player.jumping = false;
    player.doubleJump = false;
  }

  // Rotation
  if (player.jumping || player.isDashing) {
    const rotationSpeed = player.isDashing ? 0.4 : (player.doubleJump ? 0.25 : 0.12);
    player.rotation += rotationSpeed * (gravityFlipped ? -1 : 1);
  } else {
    player.rotation *= 0.85;
  }

  // Scale pulse
  player.scale = 1 + Math.sin(time * 0.1) * 0.05;
  if (player.isDashing) player.scale = 1.3;
  if (invincibleTimer > 0) player.scale = 1 + Math.sin(time * 0.3) * 0.15;

  // Trail
  player.trail.unshift({
    x: player.x + player.width / 2,
    y: player.y + player.height / 2,
    alpha: 1,
    scale: player.scale
  });
  if (player.trail.length > 25) player.trail.pop();
  player.trail.forEach(t => t.alpha -= 0.04);
}

/**
 * Update all obstacles.
 * Handles movement, animations, scoring, and near-miss detection.
 * @returns {void}
 */
function updateObstacles() {
  const speed = gameSpeed;

  obstacles.forEach(obs => {
    obs.x -= speed;
    obs.time++;

    // Animate specific types
    if (obs.type === 'block') {
      obs.rotation += 0.05;
    }
    if (obs.type === 'floating' || obs.type === 'floating-pair') {
      obs.y = obs.baseY + Math.sin(obs.time * 0.05) * 20;
    }
    if (obs.type === 'wave') {
      obs.y = obs.baseY + Math.sin(obs.time * obs.frequency) * obs.amplitude;
    }
    if (obs.type === 'laser' && obs.warning > 0) {
      obs.warning--;
    }

    // Score and combo
    if (!obs.passed && obs.x + obs.width < player.x) {
      obs.passed = true;
      score++;
      combo++;
      lastObstaclePassed = time;

      if (combo > maxCombo) maxCombo = combo;

      // Combo rewards
      if (combo % 5 === 0 && combo > 0) {
        audio.playCombo(Math.min(combo / 5, 5));
        createFloatingText(player.x + 50, player.y - 30, `${combo}x COMBO!`, getThemeColor('accent'), 24 + combo);
        screenFlash = 0.2;
        screenFlashColor = getThemeColor('accent');
        score += Math.floor(combo / 2);
      }

      scoreDisplay.textContent = score;

      // Difficulty scaling
      if (score % 15 === 0) {
        gameSpeed += 0.4;
        baseGameSpeed = gameSpeed;
        // Theme shift
        currentTheme = (currentTheme + 1) % colorThemes.length;
        screenFlash = 0.3;
        screenFlashColor = getThemeColor('player');
      }
    }

    // Near miss detection - only for current dimension obstacles
    if (!obs.nearMissTriggered && !obs.passed && (obs.dimension === currentDimension || obs.dimension === 2)) {
      const nearMissDistance = 20;
      const dx = Math.abs((player.x + player.width / 2) - (obs.x + obs.width / 2));
      const dy = Math.abs((player.y + player.height / 2) - (obs.y + obs.height / 2));

      if (dx < obs.width + nearMissDistance && dy < obs.height + nearMissDistance) {
        if (dx > obs.width / 2 || dy > obs.height / 2) {
          // Near miss!
          obs.nearMissTriggered = true;
          nearMissStreak++;
          audio.playNearMiss();
          createFloatingText(player.x + 50, player.y - 20, nearMissStreak > 1 ? `CLOSE x${nearMissStreak}!` : 'CLOSE!', '#ff0', 18);
          score += nearMissStreak;
          chromaticAberration = Math.min(chromaticAberration + 5, 20);

          // Bonus for streak
          if (nearMissStreak >= 3) {
            createFloatingText(player.x + 50, player.y - 50, 'DAREDEVIL!', '#f0f', 28);
            score += 10;
          }
        }
      }
    }
  });

  // Reset near miss streak if too much time passed
  if (time - lastObstaclePassed > 120) {
    nearMissStreak = 0;
  }

  // Reset combo if too much time passed
  if (time - lastObstaclePassed > 180 && combo > 0) {
    combo = 0;
  }

  obstacles = obstacles.filter(obs => obs.x + obs.width > -100);

  // Spawn new obstacles
  const lastObstacle = obstacles[obstacles.length - 1];
  const minGap = Math.max(180 - score * 1.5, 100);
  const maxGap = Math.max(350 - score * 2, 180);

  if (!lastObstacle || lastObstacle.x < canvas.width - (minGap + Math.random() * (maxGap - minGap))) {
    spawnObstacle();

    // Chance to spawn power-up
    if (Math.random() < 0.15) {
      spawnPowerUp();
    }
  }
}

/**
 * Update all power-ups.
 * Handles movement, magnet attraction, and collection detection.
 * @returns {void}
 */
function updatePowerUps() {
  const speed = gameSpeed;

  powerUps.forEach(pu => {
    pu.x -= speed;
    pu.rotation += 0.05;
    pu.pulse = Math.sin(time * 0.1) * 0.3 + 1;

    // Magnet effect
    if (pu.type === 'magnet' || invincibleTimer > 0) {
      const dx = player.x + player.width / 2 - pu.x;
      const dy = player.y + player.height / 2 - pu.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        pu.x += dx * 0.05;
        pu.y += dy * 0.05;
      }
    }

    // Collection
    if (
      player.x < pu.x + pu.width &&
      player.x + player.width > pu.x &&
      player.y < pu.y + pu.height &&
      player.y + player.height > pu.y
    ) {
      collectPowerUp(pu);
      pu.collected = true;
    }
  });

  powerUps = powerUps.filter(pu => pu.x > -50 && !pu.collected);
}

/**
 * Apply the effects of a collected power-up.
 * @param {PowerUp} pu - The power-up that was collected.
 * @returns {void}
 */
function collectPowerUp(pu) {
  audio.playPowerUp();
  screenFlash = 0.4;
  chromaticAberration = 15;

  createPulseRing(pu.x + pu.width / 2, pu.y + pu.height / 2, '#fff', 80);

  for (let i = 0; i < 20; i++) {
    particles.push({
      x: pu.x + pu.width / 2,
      y: pu.y + pu.height / 2,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      size: Math.random() * 5 + 3,
      life: 1,
      color: '#fff',
      type: 'sparkle'
    });
  }

  switch (pu.type) {
    case 'invincible':
      invincibleTimer = 300;
      createFloatingText(pu.x, pu.y - 20, 'INVINCIBLE!', '#f0f', 28);
      screenFlashColor = '#f0f';
      break;
    case 'multiplier':
      score += 25;
      combo += 5;
      createFloatingText(pu.x, pu.y - 20, '+25 POINTS!', '#ff0', 28);
      screenFlashColor = '#ff0';
      break;
    case 'magnet':
      createFloatingText(pu.x, pu.y - 20, 'MAGNET!', '#0f0', 28);
      screenFlashColor = '#0f0';
      break;
    case 'rage':
      rageTimer = 240;
      rageKills = 0;
      createFloatingText(pu.x, pu.y - 20, 'RAGE MODE!', '#f00', 32);
      screenFlashColor = '#f00';
      screenShake = 15;
      chromaticAberration = 25;
      break;
  }

  scoreDisplay.textContent = score;
}

/**
 * Check for collisions between player and obstacles.
 * Handles invincibility, dashing immunity, rage mode destruction, and death.
 * @returns {void}
 */
function checkCollisions() {
  if (invincibleTimer > 0) {
    invincibleTimer--;
    return;
  }

  if (player.isDashing) return; // Invincible while dashing

  const playerBox = {
    x: player.x + 8,
    y: player.y + 8,
    width: player.width - 16,
    height: player.height - 16
  };

  for (const obs of obstacles) {
    // Skip lasers that are still warning
    if (obs.type === 'laser' && obs.warning > 0) continue;

    // DIMENSION CHECK - only collide with obstacles in current dimension (or both)
    if (obs.dimension !== currentDimension && obs.dimension !== 2) continue;

    if (
      playerBox.x < obs.x + obs.width &&
      playerBox.x + playerBox.width > obs.x &&
      playerBox.y < obs.y + obs.height &&
      playerBox.y + playerBox.height > obs.y
    ) {
      // RAGE MODE - destroy obstacles instead of dying!
      if (rageTimer > 0) {
        destroyObstacle(obs);
        return;
      }

      createExplosion(player.x + player.width / 2, player.y + player.height / 2);
      createLightning(player.x + player.width / 2, player.y + player.height / 2);
      gameOver();
      return;
    }
  }
}

/**
 * Destroy an obstacle during rage mode.
 * Awards points and creates destruction effects.
 * @param {Obstacle} obs - The obstacle to destroy.
 * @returns {void}
 */
function destroyObstacle(obs) {
  // Mark for removal
  obs.destroyed = true;
  rageKills++;

  // Points for destruction
  const points = 5 + rageKills * 2;
  score += points;
  scoreDisplay.textContent = score;

  // Epic destruction effects
  createExplosion(obs.x + obs.width / 2, obs.y + obs.height / 2);
  createLightning(obs.x + obs.width / 2, obs.y + obs.height / 2);
  createShockwave(obs.x + obs.width / 2, obs.y + obs.height / 2);
  createPulseRing(obs.x + obs.width / 2, obs.y + obs.height / 2, '#f00', 120);

  // Fire particles
  for (let i = 0; i < 30; i++) {
    particles.push({
      x: obs.x + obs.width / 2,
      y: obs.y + obs.height / 2,
      vx: (Math.random() - 0.5) * 20,
      vy: (Math.random() - 0.5) * 20 - 5,
      size: Math.random() * 8 + 4,
      life: 1,
      color: Math.random() > 0.5 ? '#f00' : '#ff0',
      type: 'explosion'
    });
  }

  // Floating text
  const texts = ['DESTROYED!', 'OBLITERATED!', 'CRUSHED!', 'ANNIHILATED!'];
  createFloatingText(obs.x + obs.width / 2, obs.y - 20, texts[Math.floor(Math.random() * texts.length)], '#f00', 24);
  createFloatingText(obs.x + obs.width / 2, obs.y - 50, `+${points}`, '#ff0', 20);

  // Screen effects
  screenShake = 12;
  chromaticAberration = 20;
  screenFlash = 0.3;
  screenFlashColor = '#f00';

  audio.playRageDestroy();

  // Remove destroyed obstacles
  obstacles = obstacles.filter(o => !o.destroyed);
}

// ============== PARTICLE EFFECTS ==============

/**
 * Create particles at player's feet for jump effect.
 * @returns {void}
 */
function createJumpParticles() {
  const y = gravityFlipped ? player.y : player.y + player.height;
  for (let i = 0; i < 20; i++) {
    particles.push({
      x: player.x + player.width / 2 + (Math.random() - 0.5) * 20,
      y: y,
      vx: (Math.random() - 0.5) * 10,
      vy: (gravityFlipped ? -1 : 1) * (Math.random() * 5 + 2),
      size: Math.random() * 5 + 2,
      life: 1,
      color: getThemeColor('player'),
      type: 'jump'
    });
  }
}

/**
 * Create a radial explosion of particles.
 * @param {number} x - Center X position.
 * @param {number} y - Center Y position.
 * @returns {void}
 */
function createExplosion(x, y) {
  for (let i = 0; i < 80; i++) {
    const angle = (Math.PI * 2 / 80) * i + Math.random() * 0.5;
    const speed = Math.random() * 15 + 8;
    particles.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 8 + 4,
      life: 1,
      color: Math.random() > 0.5 ? getThemeColor('player') : getThemeColor('obstacle'),
      type: 'explosion'
    });
  }

  // Add shockwave
  createShockwave(x, y);
}

/**
 * Create an expanding pulse ring effect.
 * @param {number} x - Center X position.
 * @param {number} y - Center Y position.
 * @param {string} color - Ring color.
 * @param {number} [maxRadius=100] - Maximum radius before fade out.
 * @returns {void}
 */
function createPulseRing(x, y, color, maxRadius = 100) {
  pulseRings.push({
    x: x,
    y: y,
    radius: 10,
    maxRadius: maxRadius,
    alpha: 1,
    color: color
  });
}

/**
 * Create floating text that rises and fades.
 * @param {number} x - X position.
 * @param {number} y - Y position.
 * @param {string} text - Text to display.
 * @param {string} color - Text color.
 * @param {number} size - Font size.
 * @returns {void}
 */
function createFloatingText(x, y, text, color, size) {
  floatingTexts.push({
    x: x,
    y: y,
    text: text,
    color: color,
    size: size,
    life: 1,
    vy: -2
  });
}

/**
 * Create multiple lightning bolts emanating from a point.
 * @param {number} x - Origin X position.
 * @param {number} y - Origin Y position.
 * @returns {void}
 */
function createLightning(x, y) {
  for (let i = 0; i < 5; i++) {
    const points = [];
    let px = x;
    let py = y;
    const angle = Math.random() * Math.PI * 2;
    const length = Math.random() * 100 + 50;

    for (let j = 0; j < 10; j++) {
      points.push({ x: px, y: py });
      px += Math.cos(angle) * (length / 10) + (Math.random() - 0.5) * 30;
      py += Math.sin(angle) * (length / 10) + (Math.random() - 0.5) * 30;
    }

    lightningBolts.push({
      points: points,
      life: 1,
      color: '#fff'
    });
  }
}

/**
 * Create an expanding shockwave circle effect.
 * @param {number} x - Center X position.
 * @param {number} y - Center Y position.
 * @returns {void}
 */
function createShockwave(x, y) {
  shockwaves.push({
    x: x,
    y: y,
    radius: 0,
    maxRadius: 200,
    alpha: 1
  });
}

/**
 * Update all particle systems.
 * Handles physics, fading, and removal of expired particles.
 * @returns {void}
 */
function updateParticles() {
  const timeScale = 1;

  particles.forEach(p => {
    p.x += p.vx * timeScale;
    p.y += p.vy * timeScale;
    if (p.type !== 'sparkle') p.vy += 0.3 * timeScale;
    p.life -= 0.02 * timeScale;
    p.size *= 0.97;
  });
  particles = particles.filter(p => p.life > 0);

  pulseRings.forEach(r => {
    r.radius += 6 * timeScale;
    r.alpha = 1 - (r.radius / r.maxRadius);
  });
  pulseRings = pulseRings.filter(r => r.alpha > 0);

  floatingTexts.forEach(t => {
    t.y += t.vy;
    t.life -= 0.015;
    t.vy *= 0.98;
  });
  floatingTexts = floatingTexts.filter(t => t.life > 0);

  lightningBolts.forEach(l => {
    l.life -= 0.1;
  });
  lightningBolts = lightningBolts.filter(l => l.life > 0);

  shockwaves.forEach(s => {
    s.radius += 15 * timeScale;
    s.alpha = 1 - (s.radius / s.maxRadius);
  });
  shockwaves = shockwaves.filter(s => s.alpha > 0);
}

/**
 * Update background star positions for parallax scrolling.
 * @returns {void}
 */
function updateBackgroundStars() {
  const speed = gameSpeed;
  backgroundStars.forEach(star => {
    star.x -= star.z * speed * 0.5;
    if (star.x < 0) {
      star.x = canvas.width;
      star.y = Math.random() * canvas.height;
    }
  });
}

/**
 * Update screen effects and timers.
 * Handles rage mode, screen shake decay, and visual effect decay.
 * @returns {void}
 */
function updateEffects() {
  // Rage timer
  if (rageTimer > 0) {
    rageTimer--;
    // Constant rage effects
    if (time % 3 === 0) {
      chromaticAberration = Math.max(chromaticAberration, 8);
    }
    // End of rage bonus
    if (rageTimer === 0 && rageKills > 0) {
      const bonus = rageKills * 10;
      score += bonus;
      scoreDisplay.textContent = score;
      createFloatingText(player.x + 50, player.y - 50, `RAMPAGE BONUS +${bonus}!`, '#ff0', 32);
      screenFlash = 0.5;
      screenFlashColor = '#ff0';
    }
  }

  // Screen effects decay
  screenShake *= 0.9;
  screenFlash *= 0.9;
  chromaticAberration *= 0.95;

  if (screenShake < 0.5) screenShake = 0;
  if (screenFlash < 0.01) screenFlash = 0;
  if (chromaticAberration < 0.5) chromaticAberration = 0;
}

// ============== DRAWING ==============

/**
 * Draw the background gradient and star field.
 * @returns {void}
 */
function drawBackground() {
  // Dynamic gradient based on game progress
  const hue1 = (time * 0.1 + score) % 360;
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, `hsl(${hue1}, 50%, 5%)`);
  gradient.addColorStop(0.5, `hsl(${(hue1 + 30) % 360}, 40%, 3%)`);
  gradient.addColorStop(1, '#000');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Warp speed stars
  ctx.save();
  backgroundStars.forEach(star => {
    const stretch = player.isDashing ? star.z * 20 : star.z * 3;
    ctx.beginPath();
    ctx.moveTo(star.x, star.y);
    ctx.lineTo(star.x + stretch, star.y);
    ctx.strokeStyle = star.color;
    ctx.lineWidth = star.size;
    ctx.globalAlpha = 0.5 + star.z * 0.2;
    ctx.stroke();
  });
  ctx.restore();

  // Perspective grid
  drawPerspectiveGrid();
}

/**
 * Draw the perspective grid floor effect.
 * @returns {void}
 */
function drawPerspectiveGrid() {
  const horizon = canvas.height * 0.25;
  const gridSpacing = 100;
  const speed = gameSpeed;
  const offset = (time * speed) % gridSpacing;

  ctx.strokeStyle = dimensionColors[currentDimension].primary;
  ctx.globalAlpha = 0.15;
  ctx.lineWidth = 1;

  // Vertical lines with perspective
  for (let x = -offset; x < canvas.width + gridSpacing; x += gridSpacing) {
    ctx.beginPath();
    const topX = canvas.width / 2 + (x - canvas.width / 2) * 0.2;
    ctx.moveTo(topX, horizon);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Horizontal lines with perspective
  for (let i = 0; i < 20; i++) {
    const progress = i / 20;
    const y = horizon + (canvas.height - horizon) * Math.pow(progress, 1.8);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.globalAlpha = 0.1 + progress * 0.15;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/**
 * Draw the ground line and ceiling (when gravity flipped).
 * @returns {void}
 */
function drawGround() {
  // Ground color matches current dimension
  const groundColor = dimensionColors[currentDimension].primary;

  // Main ground line with intense glow
  ctx.shadowColor = groundColor;
  ctx.shadowBlur = 30 + Math.sin(time * 0.1) * 10;
  ctx.strokeStyle = groundColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();

  // Ceiling if gravity flipped
  if (gravityFlipped) {
    ctx.beginPath();
    ctx.moveTo(0, 50);
    ctx.lineTo(canvas.width, 50);
    ctx.stroke();
  }

  ctx.shadowBlur = 0;

  // Animated ground pattern
  const speed = gameSpeed;
  const patternOffset = (time * speed) % 60;
  ctx.strokeStyle = groundColor;
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 1;

  for (let x = -patternOffset; x < canvas.width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x + 30, groundY + 50);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 30, groundY);
    ctx.lineTo(x + 60, groundY + 50);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/**
 * Draw the player character with trail, glow, and rotation effects.
 * @returns {void}
 */
function drawPlayer() {
  // Draw trail
  ctx.save();
  player.trail.forEach((t, i) => {
    if (t.alpha > 0) {
      const trailSize = (player.width / 2.5) * (1 - i / player.trail.length) * t.scale;
      ctx.beginPath();
      ctx.arc(t.x, t.y, trailSize, 0, Math.PI * 2);

      const gradient = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, trailSize);
      gradient.addColorStop(0, dimensionColors[currentDimension].primary);
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.globalAlpha = t.alpha * 0.5;
      ctx.fill();
    }
  });
  ctx.restore();

  // Draw pulse rings
  pulseRings.forEach(r => {
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = r.alpha;
    ctx.stroke();
    ctx.globalAlpha = 1;
  });

  // Draw player
  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
  ctx.rotate(player.rotation);
  ctx.scale(player.scale, player.scale);

  // Outer glow - matches current dimension
  ctx.shadowColor = dimensionColors[currentDimension].primary;
  ctx.shadowBlur = 40 + (invincibleTimer > 0 ? Math.sin(time * 0.5) * 20 : 0);

  // Diamond shape
  const size = player.width / 2;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size, 0);
  ctx.closePath();

  // Player color matches dimension, with special effects for power-ups
  let playerColor = dimensionColors[currentDimension].primary;
  if (rageTimer > 0) {
    playerColor = `hsl(${(time * 5) % 60}, 100%, 50%)`; // Red-orange-yellow
    ctx.shadowColor = '#f00';
    ctx.shadowBlur = 60 + Math.sin(time * 0.3) * 20;
  } else if (invincibleTimer > 0) {
    playerColor = `hsl(${(time * 10) % 360}, 100%, 60%)`;
  }

  const dimAlpha = currentDimension === 0 ? '0, 255, 255' : '255, 0, 255';
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.3, playerColor);
  gradient.addColorStop(1, `rgba(${dimAlpha}, 0.3)`);
  ctx.fillStyle = gradient;
  ctx.fill();

  // Inner core
  ctx.beginPath();
  ctx.arc(0, 0, size / 3, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();

  // Energy lines
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.5 + Math.sin(time * 0.2) * 0.3;
  for (let i = 0; i < 4; i++) {
    const angle = (Math.PI / 2) * i + time * 0.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * size * 0.7, Math.sin(angle) * size * 0.7);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.restore();
  ctx.shadowBlur = 0;

  // Dash cooldown indicator
  if (player.dashCooldown > 0) {
    const cooldownProgress = 1 - player.dashCooldown / 60;
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height + 15, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * cooldownProgress);
    ctx.strokeStyle = getThemeColor('player');
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

/**
 * Draw all obstacles with dimension-based styling.
 * @returns {void}
 */
function drawObstacles() {
  obstacles.forEach(obs => {
    ctx.save();

    // Determine if obstacle is in current dimension
    const inCurrentDimension = obs.dimension === currentDimension || obs.dimension === 2;
    const inBothDimensions = obs.dimension === 2;

    // Set color based on obstacle's dimension
    let obstacleColor;
    if (inBothDimensions) {
      // White/golden for obstacles in both dimensions
      obstacleColor = '#fff';
    } else if (obs.dimension === 0) {
      obstacleColor = dimensionColors[0].primary; // Cyan
    } else {
      obstacleColor = dimensionColors[1].primary; // Magenta
    }

    // Ghost effect for obstacles not in current dimension
    if (!inCurrentDimension) {
      ctx.globalAlpha = 0.25 + Math.sin(time * 0.1 + obs.x * 0.01) * 0.1;
      ctx.setLineDash([5, 5]);
    } else {
      ctx.globalAlpha = 1;
    }

    ctx.shadowColor = obstacleColor;
    ctx.shadowBlur = inCurrentDimension ? 25 : 10;
    ctx.fillStyle = obstacleColor;

    switch (obs.type) {
      case 'spike':
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.width / 2, obs.y);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.lineTo(obs.x, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();

        // Danger lines
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.width / 2, obs.y + 10);
        ctx.lineTo(obs.x + obs.width / 2, obs.y + obs.height - 10);
        ctx.stroke();
        break;

      case 'block':
        ctx.translate(obs.x + obs.width / 2, obs.y + obs.height / 2);
        ctx.rotate(obs.rotation);
        ctx.fillRect(-obs.width / 2, -obs.height / 2, obs.width, obs.height);

        // Inner pattern
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5;
        ctx.strokeRect(-obs.width / 4, -obs.height / 4, obs.width / 2, obs.height / 2);
        break;

      case 'floating':
      case 'floating-pair':
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

        // Pulsing border
        const pulseSize = Math.sin(time * 0.1) * 5;
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = obstacleColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x - pulseSize, obs.y - pulseSize, obs.width + pulseSize * 2, obs.height + pulseSize * 2);
        break;

      case 'double':
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.width / 2, obs.y);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.lineTo(obs.x, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();
        break;

      case 'laser':
        if (obs.warning > 0) {
          // Warning indicator
          ctx.globalAlpha = Math.sin(time * 0.5) * 0.5 + 0.5;
          ctx.strokeStyle = '#f00';
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 10]);
          ctx.beginPath();
          ctx.moveTo(obs.x + obs.width / 2, 0);
          ctx.lineTo(obs.x + obs.width / 2, canvas.height);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // Active laser
          ctx.fillStyle = '#f00';
          ctx.shadowColor = '#f00';
          ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

          // Core
          ctx.fillStyle = '#fff';
          ctx.fillRect(obs.x + obs.width / 3, obs.y, obs.width / 3, obs.height);
        }
        break;

      case 'wave':
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y);
        for (let i = 0; i <= obs.width; i += 5) {
          const waveY = obs.y + Math.sin((i + time * 5) * 0.1) * 10;
          ctx.lineTo(obs.x + i, waveY);
        }
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.lineTo(obs.x, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();
        break;
    }

    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.restore();
  });
}

/**
 * Draw all power-ups with type-specific colors and animations.
 * @returns {void}
 */
function drawPowerUps() {
  powerUps.forEach(pu => {
    ctx.save();
    ctx.translate(pu.x + pu.width / 2, pu.y + pu.height / 2);
    ctx.rotate(pu.rotation);
    ctx.scale(pu.pulse, pu.pulse);

    let color;
    switch (pu.type) {
      case 'invincible': color = '#f0f'; break;
      case 'multiplier': color = '#ff0'; break;
      case 'magnet': color = '#0f0'; break;
      case 'rage': color = '#f00'; break;
    }

    ctx.shadowColor = color;
    ctx.shadowBlur = 30;

    // Outer ring
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, pu.width / 2, 0, Math.PI * 2);
    ctx.stroke();

    // Inner star
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 / 5) * i - Math.PI / 2;
      const outerRadius = pu.width / 3;
      const innerRadius = pu.width / 6;

      if (i === 0) {
        ctx.moveTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
      } else {
        ctx.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
      }

      const midAngle = angle + Math.PI / 5;
      ctx.lineTo(Math.cos(midAngle) * innerRadius, Math.sin(midAngle) * innerRadius);
    }
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  });
}

/**
 * Draw all active particles.
 * @returns {void}
 */
function drawParticles() {
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.life;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

/**
 * Draw all floating text effects.
 * @returns {void}
 */
function drawFloatingTexts() {
  floatingTexts.forEach(t => {
    ctx.save();
    ctx.font = `bold ${t.size}px 'Courier New', monospace`;
    ctx.textAlign = 'center';
    ctx.fillStyle = t.color;
    ctx.shadowColor = t.color;
    ctx.shadowBlur = 20;
    ctx.globalAlpha = t.life;
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  });
}

/**
 * Draw all lightning bolt effects.
 * @returns {void}
 */
function drawLightning() {
  lightningBolts.forEach(l => {
    ctx.beginPath();
    ctx.moveTo(l.points[0].x, l.points[0].y);
    for (let i = 1; i < l.points.length; i++) {
      ctx.lineTo(l.points[i].x, l.points[i].y);
    }
    ctx.strokeStyle = l.color;
    ctx.lineWidth = 3;
    ctx.globalAlpha = l.life;
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 20;
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

/**
 * Draw all shockwave effects.
 * @returns {void}
 */
function drawShockwaves() {
  shockwaves.forEach(s => {
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.globalAlpha = s.alpha;
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

/**
 * Draw the vignette overlay effect.
 * Includes rage mode red tint when active.
 * @returns {void}
 */
function drawVignette() {
  const gradient = ctx.createRadialGradient(
    canvas.width / 2, canvas.height / 2, canvas.height / 4,
    canvas.width / 2, canvas.height / 2, canvas.height
  );
  gradient.addColorStop(0, 'transparent');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Rage mode red overlay
  if (rageTimer > 0) {
    const pulse = Math.sin(time * 0.15) * 0.05 + 0.1;
    const rageGradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, canvas.height
    );
    rageGradient.addColorStop(0, 'transparent');
    rageGradient.addColorStop(0.5, `rgba(255, 0, 0, ${pulse * 0.3})`);
    rageGradient.addColorStop(1, `rgba(255, 0, 0, ${pulse})`);
    ctx.fillStyle = rageGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

/**
 * Apply chromatic aberration effect by offsetting canvas copies.
 * @returns {void}
 */
function drawChromaticAberration() {
  if (chromaticAberration < 1) return;

  const offset = chromaticAberration;

  // This is expensive, so only do it when aberration is significant
  if (offset > 3) {
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.3;
    ctx.drawImage(canvas, -offset, 0);
    ctx.drawImage(canvas, offset, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
}

/**
 * Draw screen flash overlay effect.
 * @returns {void}
 */
function drawScreenFlash() {
  if (screenFlash > 0.01) {
    ctx.fillStyle = screenFlashColor;
    ctx.globalAlpha = screenFlash;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }
}

/**
 * Draw the game UI including dimension indicator, combo, and power-up timers.
 * @returns {void}
 */
function drawUI() {
  // Dimension indicator (top right)
  ctx.save();
  ctx.font = 'bold 24px "Courier New", monospace';
  ctx.textAlign = 'right';
  const dimColor = dimensionColors[currentDimension].primary;
  const dimName = dimensionColors[currentDimension].name;

  // Draw text outline/stroke for better readability
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 4;
  ctx.strokeText(dimName, canvas.width - 25, 35);

  // Draw the colored text
  ctx.fillStyle = dimColor;
  ctx.shadowColor = dimColor;
  ctx.shadowBlur = 20;
  ctx.fillText(dimName, canvas.width - 25, 35);

  // Small dimension indicator dots - positioned to the left of the text
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(canvas.width - 120, 30, 8, 0, Math.PI * 2);
  ctx.fillStyle = currentDimension === 0 ? dimensionColors[0].primary : 'rgba(0, 255, 255, 0.3)';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(canvas.width - 140, 30, 8, 0, Math.PI * 2);
  ctx.fillStyle = currentDimension === 1 ? dimensionColors[1].primary : 'rgba(255, 0, 255, 0.3)';
  ctx.stroke();
  ctx.fill();
  ctx.restore();

  // Combo display
  if (combo > 1) {
    ctx.save();
    ctx.font = `bold ${20 + combo * 2}px 'Courier New', monospace`;
    ctx.textAlign = 'right';
    ctx.fillStyle = getThemeColor('accent');
    ctx.shadowColor = getThemeColor('accent');
    ctx.shadowBlur = 20;
    ctx.globalAlpha = Math.min(1, combo * 0.2);
    ctx.fillText(`${combo}x`, canvas.width - 30, 80);
    ctx.restore();
  }

  // Invincible indicator
  if (invincibleTimer > 0) {
    ctx.save();
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = `hsl(${(time * 10) % 360}, 100%, 60%)`;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.fillText('INVINCIBLE', 20, canvas.height - 90);

    ctx.fillRect(20, canvas.height - 80, (invincibleTimer / 300) * 150, 8);
    ctx.restore();
  }

  // Rage mode indicator
  if (rageTimer > 0) {
    ctx.save();
    ctx.font = 'bold 20px "Courier New", monospace';
    const pulse = Math.sin(time * 0.3) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(255, ${Math.floor(50 * pulse)}, 0, ${pulse})`;
    ctx.shadowColor = '#f00';
    ctx.shadowBlur = 20 + Math.sin(time * 0.2) * 10;
    ctx.fillText('RAGE MODE', 20, canvas.height - 120);

    // Kills counter
    if (rageKills > 0) {
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillStyle = '#ff0';
      ctx.shadowColor = '#ff0';
      ctx.fillText(`${rageKills} DESTROYED`, 20, canvas.height - 100);
    }

    // Timer bar
    ctx.fillStyle = '#f00';
    ctx.shadowBlur = 10;
    ctx.fillRect(20, canvas.height - 90, (rageTimer / 240) * 150, 8);
    ctx.restore();
  }

  // Controls hint (fades after a bit)
  if (gameTime < 300 && gameRunning) {
    ctx.save();
    ctx.font = '14px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#666';
    ctx.globalAlpha = Math.max(0, 1 - gameTime / 300);
    ctx.fillText('SPACE: Jump | SHIFT: Dash | G: Shift Dimension', canvas.width / 2, canvas.height - 30);
    ctx.restore();
  }
}

/**
 * Draw CRT-style scanline overlay.
 * @returns {void}
 */
function drawScanlines() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
  for (let y = 0; y < canvas.height; y += 4) {
    ctx.fillRect(0, y, canvas.width, 2);
  }
}

// ============== MAIN GAME LOOP ==============

/**
 * Main game loop.
 * Updates game state and renders all game elements each frame.
 * @returns {void}
 */
function gameLoop() {
  time++;
  if (gameRunning) gameTime++;

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Update
  updateBackgroundStars();
  updateEffects();

  if (gameRunning) {
    updatePlayer();
    updateObstacles();
    updatePowerUps();
    checkCollisions();
  }

  updateParticles();

  // Draw with screen shake
  ctx.save();
  if (screenShake > 0.5) {
    const shakeX = (Math.random() - 0.5) * screenShake;
    const shakeY = (Math.random() - 0.5) * screenShake;
    ctx.translate(shakeX, shakeY);
  }

  drawBackground();
  drawGround();

  if (gameRunning || particles.length > 0 || floatingTexts.length > 0) {
    drawObstacles();
    drawPowerUps();
    drawPlayer();
  }

  drawParticles();
  drawShockwaves();
  drawLightning();
  drawFloatingTexts();
  drawVignette();
  drawChromaticAberration();
  drawScreenFlash();
  drawScanlines();

  ctx.restore();

  if (gameRunning) {
    drawUI();
  }

  requestAnimationFrame(gameLoop);
}

// Start!
init();
