// Local storage utility for persisting game state and animations

export interface GameState {
  multiplier: number;
  crashed: boolean;
  crashMultiplier: number;
  bet1: number;
  bet2: number;
  betMode1: 'bet' | 'auto';
  betMode2: 'bet' | 'auto';
  showCenter: boolean;
  isPostCrashLoader: boolean;
  recentCrashes: string[];
  lastUpdate: number;
}

export interface AnimationState {
  planePosition: { x: number; y: number };
  trailPoints: Array<{ x: number; y: number }>;
  lastTrailPoint: { x: number; y: number } | null;
  startAnchor: { x: number; y: number } | null;
  animationProgress: number;
  lastUpdate: number;
}

const GAME_STATE_KEY = 'aviator_game_state';
const ANIMATION_STATE_KEY = 'aviator_animation_state';
const STORAGE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

export const saveGameState = (state: Partial<GameState>): void => {
  try {
    const existingState = getGameState();
    const newState: GameState = {
      ...existingState,
      ...state,
      lastUpdate: Date.now()
    };
    localStorage.setItem(GAME_STATE_KEY, JSON.stringify(newState));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
};

export const getGameState = (): GameState => {
  try {
    const stored = localStorage.getItem(GAME_STATE_KEY);
    if (!stored) return getDefaultGameState();
    
    const state: GameState = JSON.parse(stored);
    
    // Check if state is expired
    if (Date.now() - state.lastUpdate > STORAGE_EXPIRY) {
      localStorage.removeItem(GAME_STATE_KEY);
      return getDefaultGameState();
    }
    
    return state;
  } catch (error) {
    console.error('Failed to get game state:', error);
    return getDefaultGameState();
  }
};

export const saveAnimationState = (state: Partial<AnimationState>): void => {
  try {
    const existingState = getAnimationState();
    const newState: AnimationState = {
      ...existingState,
      ...state,
      lastUpdate: Date.now()
    };
    localStorage.setItem(ANIMATION_STATE_KEY, JSON.stringify(newState));
  } catch (error) {
    console.error('Failed to save animation state:', error);
  }
};

export const getAnimationState = (): AnimationState => {
  try {
    const stored = localStorage.getItem(ANIMATION_STATE_KEY);
    if (!stored) return getDefaultAnimationState();
    
    const state: AnimationState = JSON.parse(stored);
    
    // Check if state is expired
    if (Date.now() - state.lastUpdate > STORAGE_EXPIRY) {
      localStorage.removeItem(ANIMATION_STATE_KEY);
      return getDefaultAnimationState();
    }
    
    return state;
  } catch (error) {
    console.error('Failed to get animation state:', error);
    return getDefaultAnimationState();
  }
};

export const clearGameState = (): void => {
  try {
    localStorage.removeItem(GAME_STATE_KEY);
    localStorage.removeItem(ANIMATION_STATE_KEY);
  } catch (error) {
    console.error('Failed to clear game state:', error);
  }
};

const getDefaultGameState = (): GameState => ({
  multiplier: 1.0,
  crashed: false,
  crashMultiplier: 1.0,
  bet1: 1.0,
  bet2: 1.0,
  betMode1: 'bet',
  betMode2: 'bet',
  showCenter: true,
  isPostCrashLoader: false,
  recentCrashes: [],
  lastUpdate: Date.now()
});

const getDefaultAnimationState = (): AnimationState => ({
  planePosition: { x: 10, y: -2 },
  trailPoints: [],
  lastTrailPoint: null,
  startAnchor: null,
  animationProgress: 0,
  lastUpdate: Date.now()
});

// Auto-save game state every 5 seconds
export const startAutoSave = (getCurrentState: () => Partial<GameState>): (() => void) => {
  const intervalId = setInterval(() => {
    const currentState = getCurrentState();
    saveGameState(currentState);
  }, 5000);

  return () => clearInterval(intervalId);
};
