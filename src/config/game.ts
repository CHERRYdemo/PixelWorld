// Game Configuration Constants

export const GAME_CONFIG = {
  // Physics
  GRAVITY: 0.6,
  JUMP_FORCE: -12,
  GROUND_Y_RATIO: 0.75, // Ground at 75% of screen height

  // Player
  PLAYER_X_RATIO: 0.25, // Player at 25% of screen width
  PLAYER_WIDTH: 24,
  PLAYER_HEIGHT: 32,

  // Obstacles
  OBSTACLE_SPEED: 2,
  OBSTACLE_INTERVAL: 3000, // 3 seconds between obstacles

  // Sky system
  DAY_CYCLE_DURATION: 20000, // 20 seconds day/night cycle
  SKY_RADIUS_RATIO: 0.35, // Celestial rotation radius (35% of screen width)

  // Animations
  TRANSITION_DURATION: 2400, // Total transition duration (ms)
  TYPEWRITER_FADE_DURATION: 800,
  NUMBER_EXPLODE_DURATION: 600,
  PARTICLE_REFORM_DURATION: 400,
  BACKGROUND_EXPAND_DURATION: 600,
  FADE_DURATION: 500,

  // Particles
  PARTICLE_COUNT: 500,

  // Collision
  COLLISION_PADDING: 4,
};

export const OBSTACLE_SEQUENCE = [
  '🌱', // seedling - low
  '⛰️', // mountain - high
  '🌊', // wave - medium
  '📚', // books - medium
  '🚪🚩', // finish line
];

export const CELESTIAL_CONFIG = {
  SUN_COLOR: '#FFD700',
  MOON_COLOR: '#F4F6F0',
  SKY_COLORS: {
    NIGHT: '#1A1A2E',
    MORNING: '#87CEEB',
    DAY: '#87CEEB',
    EVENING: '#FF6B6B',
  },
};

// Birthday validation
export function validateDate(year: number, month: number, day: number): { valid: boolean; message?: string } {
  const currentYear = new Date().getFullYear();

  if (year < 1900) {
    return { valid: false, message: '年份不能早于1900年' };
  }

  if (year > currentYear) {
    return { valid: false, message: '年份不能晚于今年' };
  }

  if (month < 1 || month > 12) {
    return { valid: false, message: '月份无效' };
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) {
    return { valid: false, message: `该月没有这一天` };
  }

  return { valid: true };
}

// Age calculation
export function calculateAge(birthday: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthday.getFullYear();

  // Subtract 1 if birthday hasn't occurred yet this year
  const monthDiff = today.getMonth() - birthday.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthday.getDate())) {
    age--;
  }

  return age;
}
