import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSVGAssets } from '../utils/svgAssetManager';
import OptimizedImage from './OptimizedImage';
import PlaneSprite from "./PlaneSprite";
import TakeoffMotion from "./TakeoffMotion";
import LoadingScreen from './LoadingScreen';
import { saveGameState, getGameState, saveAnimationState, getAnimationState, startAutoSave } from '../utils/localStorage';
import av1 from "../assets/av.png";
import av5 from "../assets/av-5.png";
import av20 from "../assets/av-20.png";
import av69 from "../assets/av-69.png";
import LoaderBar from './LoaderBar';
import ProvablyFairRoundModal from './ProvablyFairRoundModal';
import CrashGameButton from './CrashGameButton';
import { useEnhancedAuth } from '../contexts/EnhancedAuthContext';

interface GamePanelProps {
  animationEnabled: boolean;
  onProfileRefresh?: (reason: string) => void;
}

interface CrashData {
  multiplier: number;
  crashed: boolean;
  roundId?: string;
  isCrash?: boolean;
  timer?: number;
  betAllowed?: boolean;
  checkTimer?: number;
}

const GamePanel: React.FC<GamePanelProps> = ({ animationEnabled, onProfileRefresh }) => {
  const { enhancedApiService, isAuthenticated, token: authToken } = useEnhancedAuth();

  const svgAssets = useSVGAssets();
  const [isLoading, setIsLoading] = useState(true);
  const [showCenter, setShowCenter] = useState(true);
  const [multiplier, setMultiplier] = useState(1.0);
  const [crashed, setCrashed] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [currentRoundId, setCurrentRoundId] = useState<string>('');
  const [isPostCrashLoader, setIsPostCrashLoader] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);

  const [bet1, setBet1] = useState<number>(100.0);
  const [bet2, setBet2] = useState<number>(100.0);
  const [betInput1, setBetInput1] = useState<string>('100');
  const [betInput2, setBetInput2] = useState<string>('100');
  const [betMode1, setBetMode1] = useState<'bet' | 'auto'>('bet');
  const [betMode2, setBetMode2] = useState<'bet' | 'auto'>('bet');
  // Auto cashout state with localStorage persistence
  const [autoCashout1, setAutoCashout1] = useState<boolean>(false);
  const [autoCashout2, setAutoCashout2] = useState<boolean>(false)
  // const [autoCashout1, setAutoCashout1] = useState<boolean>(() => {
  //   return localStorage.getItem('aviator2d_autoCashout1') === 'true';
  // });
  // const [autoCashout2, setAutoCashout2] = useState<boolean>(() => {
  //   return localStorage.getItem('aviator2d_autoCashout2') === 'true';
  // });
  const [autoCashoutTarget1, setAutoCashoutTarget1] = useState<string>(() => {
    return localStorage.getItem('aviator2d_autoCashoutTarget1') || '1.10';
  });
  const [autoCashoutTarget2, setAutoCashoutTarget2] = useState<string>(() => {
    return localStorage.getItem('aviator2d_autoCashoutTarget2') || '1.10';
  });

  // Auto cashout processing flags to prevent multiple requests
  const [isAutoCashoutProcessing1, setIsAutoCashoutProcessing1] = useState(false);
  const [isAutoCashoutProcessing2, setIsAutoCashoutProcessing2] = useState(false);

  // Bet states for auto cashout
  const [betId1, setBetId1] = useState<string>('');
  const [betId2, setBetId2] = useState<string>('');
  const [betPlaced1, setBetPlaced1] = useState<boolean>(false);
  const [betPlaced2, setBetPlaced2] = useState<boolean>(false);

  // Auto cashout complete triggers for button reset
  const [shouldResetButton1, setShouldResetButton1] = useState<boolean>(false);
  const [shouldResetButton2, setShouldResetButton2] = useState<boolean>(false);
  const [toastTrigger1, setToastTrigger1] = useState<{ rate: number; amount: number; type: "AUTO" | "MANUAL" } | null>(null);
  const [toastTrigger2, setToastTrigger2] = useState<{ rate: number; amount: number; type: "AUTO" | "MANUAL" } | null>(null);
  const [crashMultiplier, setCrashMultiplier] = useState<number>(1.0);
  const [showMoreMultipliers, setShowMoreMultipliers] = useState(false);
  const [showRoundModal, setShowRoundModal] = useState(false);
  const [roundModalData, setRoundModalData] = useState<any>(null);
  const [recentCrashes, setRecentCrashes] = useState<string[]>([]);
  const [rawCrashData, setRawCrashData] = useState<any[]>([]);
  const [trailPoints, setTrailPoints] = useState<Array<{ x: number; y: number }>>([]);
  const lastTrailPointRef = useRef<{ x: number; y: number } | null>(null);
  const startAnchorRef = useRef<{ x: number; y: number } | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const crashTimerRef = useRef<number | null>(null);
  const isCrashDisplayActive = useRef<boolean>(false);

  const PLANE_COLOR_RGB = { r: 229, g: 5, b: 57 };
  const rgbaPlane = (alpha: number) => `rgba(${PLANE_COLOR_RGB.r}, ${PLANE_COLOR_RGB.g}, ${PLANE_COLOR_RGB.b}, ${alpha})`;

  const ANCHOR_EXTRA_LEFT_PX = 2; // Further reduced to bring rope closer to plane
  const ANCHOR_EXTRA_DOWN_PX = 2; // Further reduced to bring rope closer to plane
  const ROPE_LINE_WIDTH = 5;

  const gameAreaRef = useRef<HTMLDivElement | null>(null);

  const protectedSetShowCenter = (value: boolean) => {
    if (isCrashDisplayActive.current && value === true) {
      return;
    }
    setShowCenter(value);
  };

  // WebSocket connection setup
  useEffect(() => {
    const connectWebSocket = () => {
      try {
        const ws = new WebSocket('wss://casino.api.progames.bet/ws/crash');

        ws.onopen = () => {
          setWsConnected(true);

          try {
            ws.send(JSON.stringify({ type: 'connect', game: 'aviator' }));
          } catch (error) {
            console.warn('Failed to send initial message:', error);
          }

          // Set up heartbeat to keep connection alive
          const heartbeat = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              try {
                ws.send(JSON.stringify({ type: 'ping' }));
              } catch (error) {
                console.warn('Heartbeat failed:', error);
              }
            }
          }, 30000); // Send ping every 30 seconds

          // Store heartbeat interval for cleanup
          wsRef.current = ws;
          (ws as any).heartbeatInterval = heartbeat;
        };

        ws.onmessage = (event) => {
          try {
            let data: CrashData;

            // Handle different message formats
            if (Array.isArray(event.data)) {
              data = event.data[0] || {};
            } else if (typeof event.data === 'string') {
              data = JSON.parse(event.data);
            } else {
              data = event.data;
            }


            // Handle different types of messages
            if (data.roundId && data.roundId !== currentRoundId) {
              // New round starting
              if (isCrashDisplayActive.current) {
                return; // Skip this update
              }

              setCurrentRoundId(data.roundId);
              setMultiplier(1.0);
              setCrashed(false);
              setCrashMultiplier(1.0);

              // Reset bet states on new round
              setBetPlaced1(false);
              setBetPlaced2(false);
              setBetId1('');
              setBetId2('');

              // Only reset post-crash loader flag if we're not currently in post-crash state
              if (!isPostCrashLoader) {
                protectedSetShowCenter(true);
              } else {
                console.log('New round detected but post-crash loader is active, not interfering');
              }
            }

            if (data.multiplier && data.multiplier > 1.0) {
              // Game is running, update multiplier
              if (isCrashDisplayActive.current) {
                return; // Skip this update
              }

              setMultiplier(data.multiplier);
              protectedSetShowCenter(false);
              setCrashed(false);
            }
            // Handle the actual crash message
            if (data.isCrash === true) {
              const finalMultiplier = data.multiplier;

              setCrashMultiplier(finalMultiplier);
              setCrashed(true);
              protectedSetShowCenter(false);

              // Reset bet states on crash
              setBetPlaced1(false);
              setBetPlaced2(false);
              setBetId1('');
              setBetId2('');

              // Update recent crashes list with new crash
              const newCrash = `${finalMultiplier.toFixed(2)}x`;

              setRecentCrashes(prevCrashes => {
                // Add new crash at the beginning and keep only first 20
                return [newCrash, ...prevCrashes.slice(0, 19)];
              });

              // Set blocking flag to prevent any setShowCenter(true) calls
              isCrashDisplayActive.current = true;

              // Clear any existing crash timer
              if (crashTimerRef.current) {
                clearTimeout(crashTimerRef.current);
              }

              // Start new 2-second timer for crash display, then show loader
              crashTimerRef.current = setTimeout(() => {
                console.log('Crash display timer completed, showing post-crash loader');
                isCrashDisplayActive.current = false;
                setIsPostCrashLoader(true); // Mark that we're in post-crash loader phase
                protectedSetShowCenter(true);
                crashTimerRef.current = null;
              }, 2000);

              return;
            }

            // Handle new round starting (timer: 6)
            if (data.timer === 6) {
              return;
            }

          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          setWsConnected(false);
        };

        ws.onclose = () => {
          setWsConnected(false);

          // Clear heartbeat interval
          if ((ws as any).heartbeatInterval) {
            clearInterval((ws as any).heartbeatInterval);
          }
        };

        wsRef.current = ws;

        return () => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.close();
          }
        };
      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        setWsConnected(false);
      }
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        // Clear heartbeat interval
        if ((wsRef.current as any).heartbeatInterval) {
          clearInterval((wsRef.current as any).heartbeatInterval);
        }
        wsRef.current.close();
      }
    };
  }, [currentRoundId]);

  // Handle WebSocket connection status changes
  useEffect(() => {
    if (!wsConnected) {
      protectedSetShowCenter(true);
      setMultiplier(1.0);
      setCrashed(false);
      setIsPostCrashLoader(false); // Reset post-crash loader flag
    }
  }, [wsConnected]);

  // Load game state from local storage on component mount
  useEffect(() => {
    try {
      const savedGameState = getGameState();
      const savedAnimationState = getAnimationState();

      // Restore game state
      setShowCenter(savedGameState.showCenter);
      setMultiplier(savedGameState.multiplier);
      setCrashed(savedGameState.crashed);
      setCrashMultiplier(savedGameState.crashMultiplier);
      setBet1(savedGameState.bet1);
      setBet2(savedGameState.bet2);
      setBetMode1(savedGameState.betMode1);
      setBetMode2(savedGameState.betMode2);
      setIsPostCrashLoader(savedGameState.isPostCrashLoader);
      setRecentCrashes(savedGameState.recentCrashes);

      // Restore animation state
      setTrailPoints(savedAnimationState.trailPoints);
      lastTrailPointRef.current = savedAnimationState.lastTrailPoint;
      startAnchorRef.current = savedAnimationState.startAnchor;

      console.log('Game state restored from local storage');
    } catch (error) {
      console.error('Failed to restore game state:', error);
    }
  }, []);

  // Auto-save game state every 5 seconds
  useEffect(() => {
    const stopAutoSave = startAutoSave(() => ({
      showCenter,
      multiplier,
      crashed,
      crashMultiplier,
      bet1,
      bet2,
      betMode1,
      betMode2,
      isPostCrashLoader,
      recentCrashes
    }));

    return stopAutoSave;
  }, [showCenter, multiplier, crashed, crashMultiplier, bet1, bet2, betMode1, betMode2, isPostCrashLoader, recentCrashes]);

  // Save animation state when it changes
  useEffect(() => {
    saveAnimationState({
      planePosition: { x: 10, y: -2 },
      trailPoints,
      lastTrailPoint: lastTrailPointRef.current,
      startAnchor: startAnchorRef.current,
      animationProgress: 0 // This will be updated by TakeoffMotion
    });
  }, [trailPoints]);

  // Debug: Monitor post-crash loader state changes
  useEffect(() => {
    console.log('isPostCrashLoader changed to:', isPostCrashLoader);
  }, [isPostCrashLoader]);



  // Allow clearing while typing; enforce min 100 on blur
  const handleBetInputChange = (
    numSetter: React.Dispatch<React.SetStateAction<number>>,
    strSetter: React.Dispatch<React.SetStateAction<string>>
  ) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    strSetter(raw);
    if (raw.trim() === '') return;
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) numSetter(parsed);
  };

  const handleBetInputBlur = (
    numSetter: React.Dispatch<React.SetStateAction<number>>,
    strSetter: React.Dispatch<React.SetStateAction<string>>
  ) => (e: React.FocusEvent<HTMLInputElement>) => {
    const raw = e.target.value.trim();
    const parsed = parseFloat(raw);
    if (raw === '' || isNaN(parsed) || parsed < 100) {
      numSetter(100);
      strSetter('100');
      return;
    }
    const normalized = Math.floor(parsed);
    numSetter(normalized);
    strSetter(String(normalized));
  };

  // 3D-like helpers: add quick amounts and set MAX based on balance
  const { balance } = useEnhancedAuth();
  const addQuickAmount = (setter: React.Dispatch<React.SetStateAction<number>>, amount: number) => () => {
    setter((prev: number) => Math.max(100, prev + amount));
  };
  const setMaxBet = (setter: React.Dispatch<React.SetStateAction<number>>) => () => {
    if (typeof balance === 'number' && !isNaN(balance)) {
      const maxVal = Math.max(100, Math.floor(balance));
      setter(maxVal);
    }
  };

  // Fetch recent crash data from API
  const fetchRecentCrashes = useCallback(async () => {
    if (!isAuthenticated || !authToken) {
      console.log('Not authenticated, cannot fetch recent crashes');
      setRecentCrashes([]);
      return;
    }

    try {
      console.log('🔐 Fetching recent crashes with authenticated token...');

      // Use enhanced API service with proper Bearer token
      const result = await enhancedApiService.getRecentCrashes();

      console.log('🔐 Raw API result:', result);
      console.log('🔐 Result type:', typeof result);
      console.log('🔐 Result keys:', Object.keys(result || {}));
      console.log('🔐 Result errorCode:', result?.errorCode);
      console.log('🔐 Result data exists:', !!result?.data);

      // Handle both response formats:
      // 1. Wrapped format: { errorCode: 0, data: [...] }
      // 2. Direct format: [...] (direct array)
      let crashData = null;

      if (result.errorCode === 0 && result.data) {
        // Wrapped format
        crashData = result.data;
        console.log('🔐 Using wrapped format with data:', crashData);
      } else if (Array.isArray(result)) {
        // Direct array format
        crashData = result;
        console.log('🔐 Using direct array format:', crashData);
      } else {
        console.error('❌ Unknown response format:', result);
        setRecentCrashes([]);
        return;
      }

      if (crashData) {
        console.log('🔐 API call successful, checking data...');
        console.log('🔐 crashData:', crashData);
        console.log('🔐 crashData length:', Array.isArray(crashData) ? crashData.length : 'Not an array');
        console.log('🔐 First few items:', Array.isArray(crashData) ? crashData.slice(0, 3) : 'Not an array');

        // Process different response formats
        let crashMultipliers: string[] = [];

        if (Array.isArray(crashData)) {
          console.log('🔐 Processing array format data...');
          // Handle array format
          crashMultipliers = crashData.map((crash: any, index: number) => {
            let multiplier: number;

            // Check if crash has result field (object format)
            if (crash && typeof crash === 'object' && crash.result !== undefined) {
              multiplier = parseFloat(crash.result);
            } else if (typeof crash === 'number') {
              // Direct number format
              multiplier = crash;
            } else if (typeof crash === 'string') {
              // String format
              multiplier = parseFloat(crash);
            } else {
              console.log('⚠️ Unknown crash data format:', crash);
              return null;
            }

            if (isNaN(multiplier) || multiplier <= 0) {
              console.log('⚠️ Invalid multiplier value:', crash, 'parsed as:', multiplier);
              return null;
            }

            // Format to exactly 2 decimal places (no rounding)
            const formatted = (Math.floor(multiplier * 100) / 100).toFixed(2);
            return `${formatted}x`;
          }).filter((item): item is string => Boolean(item));
          console.log('🔐 After processing array, crashMultipliers:', crashMultipliers);
        } else if (typeof crashData === 'object') {
          console.log('🔐 Processing object format data...');
          console.log('🔐 Object keys:', Object.keys(crashData));
          // Handle object with numbered keys format
          crashMultipliers = Object.keys(crashData)
            .filter(key => !isNaN(parseInt(key)))
            .sort((a, b) => parseInt(b) - parseInt(a)) // Sort newest first
            .map(key => {
              const crash = crashData[key];
              let multiplier: number;

              if (crash && typeof crash === 'object' && crash.result !== undefined) {
                multiplier = parseFloat(crash.result);
              } else if (typeof crash === 'number') {
                multiplier = crash;
              } else if (typeof crash === 'string') {
                multiplier = parseFloat(crash);
              } else {
                console.log(`⚠️ Crash[${key}] unknown format:`, crash);
                return null;
              }

              if (isNaN(multiplier) || multiplier <= 0) {
                console.log(`⚠️ Crash[${key}] invalid value:`, crash, 'parsed as:', multiplier);
                return null;
              }

              // Format to exactly 2 decimal places (no rounding)
              const formatted = (Math.floor(multiplier * 100) / 100).toFixed(2);
              return `${formatted}x`;
            }).filter((item): item is string => Boolean(item));
          console.log('🔐 After processing object, crashMultipliers:', crashMultipliers);
        } else {
          console.log('⚠️ Unknown data format, crashData is:', crashData);
          console.log('⚠️ crashData type:', typeof crashData);
          crashMultipliers = [];
        }

        console.log('🔐 Processed crashMultipliers:', crashMultipliers);
        console.log('🔐 crashMultipliers length:', crashMultipliers.length);
        console.log('🔐 crashMultipliers type:', typeof crashMultipliers);
        console.log('🔐 crashMultipliers is array:', Array.isArray(crashMultipliers));

        // Store raw crash data for modal
        console.log('🔍 API Response - result:', result);
        console.log('🔍 API Response - result.data:', result.data);
        console.log('🔍 API Response - result.data type:', typeof result.data);
        console.log('🔍 API Response - result.data length:', Array.isArray(result.data) ? result.data.length : 'Not array');
        console.log('🔍 API Response - result keys:', Object.keys(result));
        console.log('🔍 API Response - result.errorCode:', result.errorCode);

        // Handle different API response formats
        let crashDataToStore = [];
        if (result.errorCode === 0 && result.data) {
          crashDataToStore = result.data;
          console.log('✅ Using wrapped format: result.data');
        } else if (Array.isArray(result)) {
          crashDataToStore = result;
          console.log('✅ Using direct array format: result');
        } else {
          crashDataToStore = [result];
          console.log('✅ Using single object format: [result]');
        }

        setRawCrashData(crashDataToStore);

        // Simply set the API data
        setRecentCrashes(crashMultipliers);

        console.log('✅ Successfully fetched recent crashes:', crashMultipliers);
        console.log('✅ Set recentCrashes state with length:', crashMultipliers.length);
        console.log('✅ Raw crash data stored:', crashDataToStore);
        console.log('✅ First crash data item:', crashDataToStore[0]);
        console.log('✅ First crash data keys:', crashDataToStore[0] ? Object.keys(crashDataToStore[0]) : 'No data');
      } else {
        console.error('❌ No crash data available');
        setRecentCrashes([]);
      }
    } catch (error) {
      console.error('❌ Error fetching recent crashes:', error);
      console.error('❌ Error type:', typeof error);
      console.error('❌ Error message:', (error as any)?.message);
      console.error('❌ Full error:', error);

      setRecentCrashes([]);
    }
  }, [isAuthenticated, authToken, enhancedApiService]);

  // Function to trigger profile refresh after game actions
  const triggerProfileRefresh = useCallback((reason: string) => {
    console.log(`🔄 GamePanel: triggerProfileRefresh called with reason: ${reason}`);
    console.log(`🔄 GamePanel: onProfileRefresh exists:`, !!onProfileRefresh);

    if (onProfileRefresh) {
      console.log(`🔄 GamePanel: Triggering profile refresh - reason: ${reason}`);
      // Add a small delay to prevent rapid successive calls
      setTimeout(() => {
        onProfileRefresh(reason);
      }, 100);
    } else {
      console.log(`❌ GamePanel: onProfileRefresh is not available`);
    }
  }, [onProfileRefresh]);

  // Auto cashout handlers with localStorage persistence
  const handleAutoCashout1Change = useCallback((enabled: boolean) => {
    setAutoCashout1(enabled);
    // localStorage.setItem('aviator2d_autoCashout1', enabled.toString());
  }, []);

  const handleAutoCashout2Change = useCallback((enabled: boolean) => {
    setAutoCashout2(enabled);
    localStorage.setItem('aviator2d_autoCashout2', enabled.toString());
  }, []);

  const handleAutoCashoutTarget1Change = useCallback((target: string) => {
    setAutoCashoutTarget1(target);
    localStorage.setItem('aviator2d_autoCashoutTarget1', target);
  }, []);

  const handleAutoCashoutTarget2Change = useCallback((target: string) => {
    setAutoCashoutTarget2(target);
    localStorage.setItem('aviator2d_autoCashoutTarget2', target);
  }, []);

  // Auto cashout function
  const executeAutoCashout = useCallback(async (betId: string, roundId: string, multiplier: number, panelNumber: 1 | 2) => {
    if (!isAuthenticated || !authToken || !enhancedApiService) {
      console.log('❌ Auto cashout: Not authenticated');
      return;
    }

    const processingFlag = panelNumber === 1 ? isAutoCashoutProcessing1 : isAutoCashoutProcessing2;
    const setProcessingFlag = panelNumber === 1 ? setIsAutoCashoutProcessing1 : setIsAutoCashoutProcessing2;

    if (processingFlag) {
      console.log(`❌ Auto cashout ${panelNumber}: Already processing`);
      return;
    }

    try {
      setProcessingFlag(true);

      const result = await enhancedApiService.cashOut(betId, roundId, parseFloat(multiplier.toFixed(2)), "MANUAL", '04');

      if (result.status === true || result.errorCode === 0) {
        console.log(`✅ Auto cashout ${panelNumber}: Success`);

        // Reset bet state
        if (panelNumber === 1) {
          setBetPlaced1(false);
          setBetId1('');
          // Trigger button reset for panel 1
          setShouldResetButton1(true);
          // Reset the flag after a short delay
          setTimeout(() => setShouldResetButton1(false), 100);
          // Fire toast trigger for panel 1 with amount (prefer API winLoss, fallback to payout)
          const payout1 = Number.isFinite(bet1) ? bet1 * multiplier : 0;
          const wonAmount1 = (result && typeof result.winLoss === 'number') ? result.winLoss : payout1;
          setToastTrigger1({ rate: multiplier, amount: wonAmount1, type: 'MANUAL' });
        } else {
          setBetPlaced2(false);
          setBetId2('');
          // Trigger button reset for panel 2
          setShouldResetButton2(true);
          // Reset the flag after a short delay
          setTimeout(() => setShouldResetButton2(false), 100);
          // Fire toast trigger for panel 2 with amount (prefer API winLoss, fallback to payout)
          const payout2 = Number.isFinite(bet2) ? bet2 * multiplier : 0;
          const wonAmount2 = (result && typeof result.winLoss === 'number') ? result.winLoss : payout2;
          setToastTrigger2({ rate: multiplier, amount: wonAmount2, type: 'MANUAL' });
        }

        // Trigger profile refresh
        triggerProfileRefresh('after_cashout');
      } else {
        console.error(`❌ Auto cashout ${panelNumber}: Failed`, result.errorMessage);
      }
    } catch (error) {
      console.error(`❌ Auto cashout ${panelNumber}: Error`, error);
    } finally {
      setProcessingFlag(false);
    }
  }, [isAuthenticated, authToken, enhancedApiService, isAutoCashoutProcessing1, isAutoCashoutProcessing2, triggerProfileRefresh]);

  // Debug: Log when triggerProfileRefresh function changes
  useEffect(() => {
    console.log(`🔄 GamePanel: triggerProfileRefresh function updated, onProfileRefresh exists:`, !!onProfileRefresh);
  }, [onProfileRefresh]);

  // Auto cashout logic - monitor multiplier and trigger cashout when target is reached
  useEffect(() => {
    if (autoCashout1 && betPlaced1 && betId1 && currentRoundId && multiplier >= parseFloat(autoCashoutTarget1) && !isAutoCashoutProcessing1) {
      console.log(`🔄 Auto cashout 1: Target reached ${multiplier}x >= ${autoCashoutTarget1}x`);
      executeAutoCashout(betId1, currentRoundId, multiplier, 1);
    }
  }, [autoCashout1, betPlaced1, betId1, currentRoundId, multiplier, autoCashoutTarget1, isAutoCashoutProcessing1, executeAutoCashout]);

  useEffect(() => {
    if (autoCashout2 && betPlaced2 && betId2 && currentRoundId && multiplier >= parseFloat(autoCashoutTarget2) && !isAutoCashoutProcessing2) {
      console.log(`🔄 Auto cashout 2: Target reached ${multiplier}x >= ${autoCashoutTarget2}x`);
      executeAutoCashout(betId2, currentRoundId, multiplier, 2);
    }
  }, [autoCashout2, betPlaced2, betId2, currentRoundId, multiplier, autoCashoutTarget2, isAutoCashoutProcessing2, executeAutoCashout]);

  // Fetch recent crashes on component mount and refresh every 10 seconds
  useEffect(() => {
    if (isAuthenticated && authToken && enhancedApiService) {
      fetchRecentCrashes();

      // Refresh every 10 seconds for more current data
      const interval = setInterval(fetchRecentCrashes, 10000);

      return () => clearInterval(interval);
    }
  }, [isAuthenticated, authToken, enhancedApiService, fetchRecentCrashes]);

  // Use recent crashes from API only
  const allMultipliers = recentCrashes;

  const multipliers = allMultipliers.slice(0, 18);

  // Function to find raw crash data for a specific multiplier
  const findRawCrashData = useCallback((multiplier: string) => {
    const multiplierValue = parseFloat(multiplier);
    if (isNaN(multiplierValue)) return null;

    console.log('🔍 findRawCrashData: Looking for multiplier:', multiplierValue);
    console.log('🔍 findRawCrashData: Available rawCrashData:', rawCrashData);
    console.log('🔍 findRawCrashData: rawCrashData length:', rawCrashData.length);

    if (rawCrashData.length === 0) {
      console.log('❌ findRawCrashData: No raw crash data available');
      return null;
    }

    // Find the crash data that matches this multiplier
    const crashData = rawCrashData.find(crash => {
      console.log('🔍 Checking crash:', crash);
      console.log('🔍 Crash keys:', Object.keys(crash || {}));

      if (crash && typeof crash === 'object') {
        // Check different possible result fields
        const result = crash.result || crash.multiplier || crash.value;
        console.log('🔍 Crash result field:', result);
        console.log('🔍 Crash result type:', typeof result);

        if (result !== undefined) {
          const crashValue = parseFloat(result);
          const difference = Math.abs(crashValue - multiplierValue);
          console.log('🔍 Comparing:', crashValue, 'vs', multiplierValue, 'diff:', difference);

          if (difference < 0.01) {
            console.log('✅ Match found!');
            return true;
          }
        }
      }
      return false;
    });

    // If no exact match found, try to find the closest match
    if (!crashData && rawCrashData.length > 0) {
      console.log('🔍 No exact match found, trying closest match...');
      const closestCrash = rawCrashData.reduce((closest, crash) => {
        if (crash && typeof crash === 'object') {
          const result = crash.result || crash.multiplier || crash.value;
          if (result !== undefined) {
            const crashValue = parseFloat(result);
            const difference = Math.abs(crashValue - multiplierValue);
            const closestDifference = closest ? Math.abs(parseFloat(closest.result || closest.multiplier || closest.value || '0') - multiplierValue) : Infinity;

            if (difference < closestDifference) {
              return crash;
            }
          }
        }
        return closest;
      }, null);

      if (closestCrash) {
        console.log('🔍 Using closest match:', closestCrash);
        return closestCrash;
      }
    }

    console.log('🔍 Final result:', crashData);
    return crashData;
  }, [rawCrashData]);

  // Monitor recentCrashes changes
  useEffect(() => {
    console.log('🔄 GamePanel: recentCrashes changed:', recentCrashes);
    console.log('🔄 GamePanel: Length:', recentCrashes.length);
    console.log('🔄 GamePanel: First 5 items:', recentCrashes.slice(0, 5));
  }, [recentCrashes]);

  // Hide loading screen when everything is ready
  useEffect(() => {
    if (wsConnected) {
      // Add a small delay to ensure smooth transition and all components are loaded
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [wsConnected]);

  // Ensure bet amounts start at 100
  useEffect(() => {
    console.log('🎯 Setting initial bet amounts to 100');
    setBet1(100.0);
    setBet2(100.0);
    setBetInput1('100');
    setBetInput2('100');
  }, []);

  const planeFrames = [svgAssets.plane0, svgAssets.plane1, svgAssets.plane2, svgAssets.plane3];

  useEffect(() => {
    const el = gameAreaRef.current;
    if (!el) return;
    const planeH = 112;
    const initialX = 10;
    const initialY = -2;
    const baseY = el.clientHeight - planeH;
    // Adjust rope connection point to better match plane position
    const planeW = 150;
    const tailOffsetX = 2; // Fixed pixel offset for more precise connection
    const tailOffsetY = 67; // Fixed pixel offset for more precise connection

    if (showCenter) {
      setTrailPoints([]);
      lastTrailPointRef.current = null;
      startAnchorRef.current = null;
    } else {
      const startX = Math.max(0, initialX + tailOffsetX - ANCHOR_EXTRA_LEFT_PX);
      const startYBase = baseY + initialY + tailOffsetY + ANCHOR_EXTRA_DOWN_PX;
      const startY = Math.max(el.clientHeight, startYBase);
      const startPoint = { x: startX, y: startY };
      startAnchorRef.current = startPoint;
      setTrailPoints([startPoint, startPoint]);
      lastTrailPointRef.current = startPoint;
    }
  }, [showCenter]);

  // Clear rope immediately on crash
  useEffect(() => {
    if (crashed) {
      setTrailPoints([]);
      lastTrailPointRef.current = null;
      startAnchorRef.current = null;
    }
  }, [crashed]);

  // Capture plane positions and map to tail anchor in canvas coordinates
  const handleAnimate = useCallback((p: { x: number; y: number }) => {
    const el = gameAreaRef.current;
    if (!el) return;
    if (crashed) return;

    // Add debouncing to prevent excessive updates
    if (lastTrailPointRef.current &&
      Math.abs(p.x - lastTrailPointRef.current.x) < 2 &&
      Math.abs(p.y - lastTrailPointRef.current.y) < 2) {
      return;
    }

    const planeH = 112;
    const planeW = 150;
    // Match the rope connection point with the initial setup
    const tailOffsetX = 45; // Same as initial setup
    const tailOffsetY = 85; // Same as initial setup
    const baseY = el.clientHeight - planeH;

    const tailX = p.x + tailOffsetX;
    const tailY = baseY + p.y + tailOffsetY;

    const anchor = startAnchorRef.current;
    if (!anchor) return;
    const nextPoint = { x: tailX, y: tailY };
    lastTrailPointRef.current = nextPoint;
    setTrailPoints([anchor, nextPoint]);
  }, [crashed]);

  // Draw trail (curved rope) on canvas
  useEffect(() => {
    const canvas = trailCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const el = gameAreaRef.current;
    if (!el) return;

    // Throttle canvas updates to prevent excessive redraws
    let animationFrameId: number | null = null;
    const drawTrail = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (showCenter || crashed) return;

      const anchor = startAnchorRef.current;
      const tail = lastTrailPointRef.current;
      if (!anchor || !tail) return;

      // Compute a sagging control point for a quadratic curve (rope-like)
      const dx = tail.x - anchor.x;
      const dy = tail.y - anchor.y;
      const distance = Math.hypot(dx, dy);
      const midX = anchor.x + dx * 0.5;
      const baseY = Math.max(anchor.y, tail.y);
      // Adjust sag to make rope look more connected to plane
      const sag = Math.max(20, Math.min(120, distance * 0.15));
      const ctrlY = Math.min(canvas.height - 1, baseY + sag);
      const ctrlX = midX;

      // Trim tail so the line connects properly to the plane
      const trimPx = 8; // Reduced trim to connect more directly to plane
      const dxNorm = distance > 0 ? dx / distance : 0;
      const dyNorm = distance > 0 ? dy / distance : 0;
      const tTailX = tail.x - dxNorm * trimPx;
      const tTailY = tail.y - dyNorm * trimPx;

      // Under-fill from curve down to bottom
      ctx.save();
      ctx.fillStyle = rgbaPlane(0.28);
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tTailX, tTailY);
      ctx.lineTo(tTailX, canvas.height);
      ctx.lineTo(anchor.x, canvas.height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Core stroke
      ctx.save();
      ctx.strokeStyle = rgbaPlane(1);
      ctx.lineWidth = ROPE_LINE_WIDTH;
      ctx.lineJoin = 'miter';
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tTailX, tTailY);
      ctx.stroke();
      ctx.restore();
    };

    // Use requestAnimationFrame for smooth rendering
    animationFrameId = requestAnimationFrame(drawTrail);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [trailPoints, showCenter, crashed]);



  // Show loading screen until everything is ready
  if (isLoading) {
    return <LoadingScreen message="Connecting..." />;
  }

  return (
    <div className="center-panel">
      {showRoundModal && (
        <>
          <ProvablyFairRoundModal open={showRoundModal} onClose={() => setShowRoundModal(false)} roundData={roundModalData} />
        </>
      )}
      <div className="multiplier-bar-wrapper">
        <div className="multiplier-bar">
          {multipliers.map((m, idx) => {
            const value = parseFloat(m);
            let colorClass = "mult-blue";
            if (value >= 10) colorClass = "mult-pink";
            else if (value >= 2) colorClass = "mult-purple";
            return (
              <span key={idx} className={colorClass} onClick={() => {
                const crashData = findRawCrashData(m);
                console.log('🔍 Modal: Looking for crash data for multiplier:', m);
                console.log('🔍 Modal: Found crash data:', crashData);

                if (crashData) {
                  // Use real API data
                  console.log('🔍 Modal: Raw crash data structure:', JSON.stringify(crashData, null, 2));

                  const modalData = {
                    roundNumber: crashData.roundId || `Round ${idx + 1}`,
                    multiplier: m,
                    time: crashData.timestamp ? new Date(crashData.timestamp).toLocaleTimeString() : new Date().toLocaleTimeString(),
                    serverSeed: crashData.serverSeed || 'N/A',
                    clientSeeds: crashData.userSeed && Array.isArray(crashData.userSeed) && crashData.userSeed.length > 0 ? [{
                      player: crashData.userSeed[0].username || `Player N1`,
                      avatar: av5, // Default avatar
                      seed: crashData.userSeed[0].userSeed || 'N/A'
                    }] : [{
                      player: 'Player N1',
                      avatar: av5,
                      seed: 'N/A'
                    }],
                    hash: crashData.combinedSHA512 || 'N/A',
                    hex: crashData.hex || 'N/A',
                    decimal: crashData.decimal || 'N/A',
                    result: crashData.result ? parseFloat(crashData.result).toFixed(2) + 'x' : 'N/A'
                  };

                  console.log('🔍 Modal: Using real API data:', modalData);
                  setRoundModalData(modalData);
                } else {
                  // No API data found - show modal with fallback values
                  console.log('❌ Modal: No crash data found for multiplier:', m);
                  console.log('❌ Modal: Available raw crash data:', rawCrashData);

                  const modalData = {
                    roundNumber: `Round ${idx + 1}`,
                    multiplier: m,
                    time: new Date().toLocaleTimeString(),
                    serverSeed: 'Server seed not available',
                    clientSeeds: [
                      { player: 'd***5', avatar: av5, seed: 'Client seed not available' }
                    ],
                    hash: 'Hash not available',
                    hex: 'Hex not available',
                    decimal: 'Decimal not available',
                    result: parseFloat(m).toFixed(2) + 'x'
                  };

                  console.log('🔍 Modal: Using fallback data with N/A values:', modalData);
                  setRoundModalData(modalData);
                }

                // Always show modal
                setShowRoundModal(true);
              }}> {m} </span>);
          })}
          <button className="multiplier-more-btn" onClick={() => setShowMoreMultipliers(v => !v)} aria-label="Show more multipliers">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="12" cy="12" r="12" fill="rgba(255,255,255,0.08)" /> <circle cx="6" cy="12" r="2" fill="#888" /> <circle cx="12" cy="12" r="2" fill="#888" /> <circle cx="18" cy="12" r="2" fill="#888" /> </svg>
          </button>
        </div>
        {showMoreMultipliers && (<div className="multiplier-history-modal">
          <div className="multiplier-history-header"> Round History <button className="multiplier-history-close" onClick={() => setShowMoreMultipliers(false)} aria-label="Close"> <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"> <circle cx="9" cy="9" r="9" fill="rgba(0,0,0,0.18)" /> <path d="M5 5L13 13M13 5L5 13" stroke="#fff" strokeWidth="2" strokeLinecap="round" /> </svg> </button></div>
          <div className="multiplier-history-list"> {allMultipliers.map((m, idx) => { const value = parseFloat(m); let colorClass = "mult-blue"; if (value >= 10) colorClass = "mult-pink"; else if (value >= 2) colorClass = "mult-purple"; return (<span key={idx} className={colorClass}>{m}</span>); })} </div>
        </div>)}
      </div>

      <div className={`game-area ${!showCenter ? 'in-flight' : ''}`} ref={gameAreaRef}>
        {!showCenter && (
          <div className="multiplier-center-text">
            {crashed ? (
              <>
                <div className="crash-indicator flew-away">FLEW AWAY!</div>
                <span className="multiplier-main crash-number">
                  {crashMultiplier.toFixed(2)}
                  <span className="multiplier-x">x</span>
                </span>
              </>
            ) : (
              <span className="multiplier-main">
                {multiplier.toFixed(2)}
                <span className="multiplier-x">x</span>
              </span>
            )}
          </div>
        )}

        {showCenter && (
          <div className="centered-content">
            <OptimizedImage src={svgAssets.partnersLogo} alt="UFC Aviator Partners" className="partners-logo" />
            <LoaderBar
              duration={isPostCrashLoader ? 7000 : 2000}
              onComplete={() => {
                const duration = isPostCrashLoader ? 7000 : 2000;
                console.log(`Loader completed after ${duration}ms, isPostCrashLoader:`, isPostCrashLoader);
                protectedSetShowCenter(false);
                // Add a small delay before resetting the flag to ensure smooth transition
                setTimeout(() => {
                  setIsPostCrashLoader(false);
                  console.log('Post-crash loader flag reset');
                }, 100);
              }}
            />
            <OptimizedImage src={svgAssets.officialBadge} alt="Official Game" className="official-badge" />
          </div>
        )}

        {/* Multiplier glow layers */}
        {(() => {
          const active = (!showCenter && !crashed) ? 'is-visible' : '';
          const glowVariant = multiplier < 2 ? 'variant-blue' : (multiplier < 10 ? 'variant-purple' : 'variant-pink');
          return (
            <>
              <OptimizedImage src={svgAssets.blurImage} alt="" aria-hidden className={`multiplier-blur-bg ${active}`} />
              <div className={`multiplier-blue-glow ${active} ${glowVariant}`} aria-hidden />
            </>
          );
        })()}

        {/* Trail overlay */}
        <canvas ref={trailCanvasRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 6,
            opacity: animationEnabled ? 1 : 0,
            visibility: animationEnabled ? 'visible' : 'hidden',
          }} />

        <div className="plane-animation">
          <TakeoffMotion
            isActive={!crashed && !showCenter}
            crashed={crashed}
            gameAreaRef={gameAreaRef}
            onAnimate={handleAnimate}
            showCenter={showCenter}
            animationEnabled={animationEnabled}
          >
            <PlaneSprite
              frames={planeFrames}
              width={100}
              height={75}
              isActive={true} // Always animate, TakeoffMotion controls visibility
              showCenter={showCenter}
            />
          </TakeoffMotion>
        </div>

        {/* <div className="bottom-right-avatars">
          <img src={av5} alt="Avatar 5" className="avatar-img" />
          <img src={av1} alt="avatar" />
          <img src={av1} alt="avatar" />
          <span className="avatar-count">199</span>
        </div> */}
        <div className="rotating-sun"> <OptimizedImage src={svgAssets.bgSun} alt="rotating sun" /> </div>
        <div className="blur-center"> <OptimizedImage src={svgAssets.blurImage} alt="blur effect" /> </div>
      </div>

      <div className="bet-controls ">
        {[{ value: bet1, setter: setBet1, mode: betMode1, setMode: setBetMode1 }, { value: bet2, setter: setBet2, mode: betMode2, setMode: setBetMode2 }].map((bet, index) => (
          <div key={index} className="bet-section">
            <div className="mode-buttons">
              <button className={`mode-btn${bet.mode === 'bet' ? ' active' : ''}`} onClick={() => bet.setMode('bet')} type="button" > Bet </button>
              <button className={`mode-btn${bet.mode === 'auto' ? ' active' : ''}`} onClick={() => bet.setMode('auto')} type="button" > Auto </button>
            </div>
            <div className="best-class" style={{ marginTop: bet.mode === 'auto' ? '0px' : '20px' }}>
              <div>
                <div style={{ fontWeight: '600' }} className="increment">
                  <button style={{
                    height: '24px', width: '24px', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    borderRadius: '50%', maxWidth: '24px', boxSizing: 'border-box',
                    padding: 0, margin: 0,
                  }} onClick={() => {
                    const next = Math.max(100, bet.value - 1);
                    bet.setter(next);
                    (index === 0 ? setBetInput1 : setBetInput2)(String(next));
                  }}>-</button>
                  <input style={{ fontFamily: '"Inter", sans-serif' }}
                    type="text"
                    value={index === 0 ? betInput1 : betInput2}
                    onChange={handleBetInputChange(
                      bet.setter,
                      index === 0 ? setBetInput1 : setBetInput2
                    )}
                    onBlur={handleBetInputBlur(
                      bet.setter,
                      index === 0 ? setBetInput1 : setBetInput2
                    )}
                    inputMode="numeric"
                  />
                  <button style={{
                    height: '24px', width: '24px', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    borderRadius: '50%', maxWidth: '24px', boxSizing: 'border-box',
                    padding: 0, margin: 0,
                  }} onClick={() => {
                    const next = Math.max(100, bet.value + 1);
                    bet.setter(next);
                    (index === 0 ? setBetInput1 : setBetInput2)(String(next));
                  }}>+</button>
                </div>
                <div className="preset-buttons">
                  {[100, 200, 500, 1000].map((val) => (
                    <button key={val} onClick={() => {
                      const next = Math.max(100, bet.value + val);
                      bet.setter(next);
                      (index === 0 ? setBetInput1 : setBetInput2)(String(next));
                    }}>+{val}</button>
                  ))}
                  {/* <button onClick={setMaxBet(bet.setter)}>MAX</button> */}
                </div>
              </div>
              <CrashGameButton
                bet={bet.value}
                onProfileRefresh={triggerProfileRefresh}
                autoCashoutEnabled={index === 0 ? autoCashout1 : autoCashout2}
                autoCashoutTarget={parseFloat(index === 0 ? autoCashoutTarget1 : autoCashoutTarget2)}
                onBetPlaced={(betId, roundId) => {
                  if (index === 0) {
                    setBetId1(betId);
                    setBetPlaced1(true);
                  } else {
                    setBetId2(betId);
                    setBetPlaced2(true);
                  }
                }}
                onBetReset={() => {
                  if (index === 0) {
                    setBetId1('');
                    setBetPlaced1(false);
                  } else {
                    setBetId2('');
                    setBetPlaced2(false);
                  }
                }}
                shouldReset={index === 0 ? shouldResetButton1 : shouldResetButton2}
                externalToastTrigger={index === 0 ? toastTrigger1 : toastTrigger2}
              />
            </div>
            {bet.mode === 'auto' &&
              <div style={{ width: '100%', height: '1px', backgroundColor: '#141516', marginBottom: '0px', marginTop: '4px' }}
                className='w-full h-[1px] bg-[#141516] my-[6px] '></div>}
            {
              bet.mode === 'auto' &&
              (<div className="auto-bet-extra">
                <button className="auto-play-btn">Auto Play</button>
                <div
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  className='flex items-center justify-center'>
                  <div className="auto-cashout-label">Auto Cash Out</div>
                  <label style={{ outline: 'none', border: 'none' }} className="switch auto-cashout-switch">
                    <input style={{ outline: 'none' }}
                      type="checkbox"
                      checked={index === 0 ? autoCashout1 : autoCashout2}
                      onChange={(e) => (index === 0 ? handleAutoCashout1Change : handleAutoCashout2Change)(e.target.checked)}
                    />
                    <span style={{ outline: 'none' }} className="slider" />
                  </label>
                  <div
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      backgroundColor: '#141516', borderRadius: '32px', padding: '0 3px'
                    }}>
                    <input
                      style={{ width: '40px', fontSize: '12px', lineHeight: '14px', borderRadius: '0', background: 'none', padding: '0', fontWeight: 'normal', fontFamily: '"Inter", sans-serif', border: 'none' }}
                      type="text"
                      value={index === 0 ? autoCashoutTarget1 : autoCashoutTarget2}
                      onChange={(e) => (index === 0 ? handleAutoCashoutTarget1Change : handleAutoCashoutTarget2Change)(e.target.value)}
                      onBlur={(e) => {
                        const raw = e.target.value.trim();
                        if (raw === '') { (index === 0 ? handleAutoCashoutTarget1Change : handleAutoCashoutTarget2Change)('1.10'); return; }
                        const num = parseFloat(raw);
                        if (isNaN(num) || num < 1.10) { (index === 0 ? handleAutoCashoutTarget1Change : handleAutoCashoutTarget2Change)('1.10'); return; }
                        const norm = Math.min(99.99, Math.max(1.10, num));
                        (index === 0 ? handleAutoCashoutTarget1Change : handleAutoCashoutTarget2Change)(norm.toFixed(2));
                      }}
                      inputMode="decimal"
                      className="auto-cashout-input"
                    />
                    <button style={{ padding: '2px', paddingRight: '10px' }} className="auto-cashout-close">×</button>
                  </div>
                </div>
              </div>)
            }
          </div>
        ))}
      </div>
    </div >


  );
};

export default GamePanel; 