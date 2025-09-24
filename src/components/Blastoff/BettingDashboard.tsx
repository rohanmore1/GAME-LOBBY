import React, {useEffect, useRef, useState, useCallback} from 'react';
import LuckyPlayers from "./LuckeyPlayers.tsx";
import { useAuth } from '../../contexts/AuthContext';
import './BettingDashboard.css';
import './global.css';
import './fonts.css';

interface Player {
    id: number;
    username: string;
    betAmount: number;
    cashoutTarget: number;
    hasCrashed: boolean;
    cashoutMultiplier: number | null;
    profit: number | null;
    isMe: boolean;
    hasBet: boolean;
}

interface BetHistoryEntry {
    username: string;
    betAmount: number;
    cashoutMultiplier: number | null;
    profit: number | null;
    roundId: string;
    timestamp: string;
}

// Extend Window interface for custom properties
declare global {
    interface Window {
        aviatorWebSocketCreated?: boolean;
    }
}

interface AmountSelectorProps {
  inputValue: string;
  setInputValue: (value: string) => void;
  isLocked: boolean;
}

function AmountSelector({ inputValue, setInputValue, isLocked }: AmountSelectorProps) {
    const amountOptions = [100, 500, 1000, 2000];
    
    const handleAddAmount = (amount: number) => {
        if (isLocked) return; // Disable when locked
        const currentValue = parseFloat(inputValue) || 0;
        const newValue = currentValue + amount;
        setInputValue(newValue.toString());
    };
    
    const handleMax = () => {
        if (isLocked) return; // Disable when locked
        // Get user's balance from localStorage or use 10000 as fallback
        const userBalance = localStorage.getItem('userBalance') || localStorage.getItem('balance') || '10000';
        // Format to 2 decimal places and remove decimals if they are .00
        const balanceNum = parseFloat(userBalance);
        const formattedBalance = balanceNum % 1 === 0 ? balanceNum.toString() : balanceNum.toFixed(2);
        setInputValue(formattedBalance);
    };
    
    const handleReset = () => {
        if (isLocked) return; // Disable when locked
        setInputValue("100"); // Reset to default minimum
    };

        return (
        <div className="sticky flex flex-col w-full gap-0">
            <div className="grid-cols-2 gap-2 sm:grid-cols-3 overflow-hidden p-2 grid">
                {amountOptions.map((amount) => (
                    <button 
                        key={amount}
                        className="quick-bet-button active-translate flex text-xs sm:text-base items-center justify-center gap-1 sm:gap-2 px-1 py-1 hover-scale transition-all ease-in-out border-[1px] rounded-lg"
                        onClick={() => handleAddAmount(amount)}
                        disabled={isLocked}
                    >
                        <span className="text-base text-text-white">+</span>
                        <span className="flex items-center ml-0 text-xs sm:text-base text-text-white">
                            {amount}
                        </span>
                    </button>
                ))}
            </div>
            <div className="items-center gap-1 justify-between flex">
                    <button 
                    className="max-button flex flex-grow justify-center active-translate hover-scale transition-all ease-in-out items-center gap-2 p-2 m-1 border-[1px] rounded-lg" 
                    onClick={handleMax}
                    disabled={isLocked}
                >
                    <span className="text-xs font-semibold sm:text-base text-primary-green">Max</span>
                </button>
                <button 
                    className="reset-button flex flex-grow justify-center active-translate hover-scale transition-all ease-in-out items-center gap-2 p-2 m-1 border-[1px] rounded-lg" 
                    onClick={handleReset}
                    disabled={isLocked}
                >
                    <span className="text-xs font-semibold sm:text-base text-secondary-orange">Reset</span>
                    </button>
                </div>
        </div>
    );
}

const renderPanel = (toggle: boolean, setToggle: (value: boolean) => void, ref: React.RefObject<HTMLDivElement | null>, maxHeight: string, label: string, target: string, setTarget: (value: string) => void) => (
    <>
        <div className="flex items-center w-full gap-2 space-x-4 text-sm font-semibold rounded-[16px] text-text-white">
            <label className="relative inline-flex items-center cursor-pointer">
                <input
                    type="checkbox"
                    className="sr-only peer focus:outline-none focus:ring-0"
                    checked={toggle}
                    onChange={() => setToggle(!toggle)}
                />
                <div
                    className={`w-11 h-6 border-2 rounded-full relative transition-all duration-300 ease-in-out focus:outline-none focus:ring-0 hover:outline-none
                    ${toggle ? 'border-primary-green bg-primary-green' : 'border-toggle-red bg-transparent'}`}
                    style={{
                        position: 'relative',
                        outline: 'none'
                    }}>
                    <div
                        className="absolute top-[2px] left-[2px] bg-white rounded-full h-4 w-4 transition-all duration-300 ease-in-out border-0"
                        style={{
                            transform: toggle ? 'translateX(20px)' : 'translateX(0px)',
                            border: 'none',
                            outline: 'none'
                        }}>
                    </div>
                </div>
            </label>
            {label}
        </div>
        <div
            ref={ref}
            style={{
                maxHeight: maxHeight,
                transition: "max-height 0.3s ease",
                overflow: "hidden"
            }}
            className="w-full"
        >
            <div className="flex flex-col items-start gap-2 py-[2px] w-full">
                <span className="text-sm font-bold text-text-white">Cashout at</span>
                <div className="w-full text-base font-bold text-text-white flex items-center gap-1 px-1 py-1 border-[1px] rounded-lg" style={{borderColor: '#373861'}}>
                    <div className="flex items-end gap-2 p-1 border-b-2 sm:gap-2 border-text-gray">
                        x
                        <div className="relative">
                            <input
                                min="1.10"
                                max="99.99"
                                type="text"
                                value={target}
                                placeholder="1.10"
                                                                 onChange={(e) => {
                                     const value = e.target.value;
                                     
                                     // Allow complete clearing of input
                                     if (value === '') {
                                         setTarget('');
                                         return;
                                     }
                                     
                                     // Allow only numbers and decimal point
                                     if (/^\d*\.?\d*$/.test(value)) {
                                         // Allow typing intermediate values (like "1.2" while typing "1.20")
                                         if (value === '.') {
                                             setTarget('0.');
                                         } else {
                                             // Allow partial input without validation during typing
                                             // Only validate when the value seems complete or is very low
                                             const numValue = parseFloat(value);
                                             if (!isNaN(numValue)) {
                                                 // Allow intermediate values like "1.1", "1.2" etc without auto-correction
                                                 if (numValue >= 1.0 && numValue <= 99.99) {
                                                     setTarget(value); // Allow values >= 1.0 during typing
                                                 } else if (numValue < 1.0) {
                                                     setTarget('1.10'); // Only correct if less than 1.0
                                                 } else if (numValue > 99.99) {
                                                     setTarget('99.99');
                                                 }
                                             } else {
                                                 setTarget(value); // Allow partial input
                                             }
                                         }
                                     }
                                 }}
                                onBlur={(e) => {
                                    // Ensure valid value when input loses focus
                                    const value = e.target.value.trim();
                                    
                                    // If empty, set to default minimum
                                    if (value === '') {
                                        setTarget('1.10');
                                        return;
                                    }
                                    
                                    const numValue = parseFloat(value);
                                    if (isNaN(numValue) || numValue < 1.10) {
                                        setTarget('1.10');
                                    } else if (numValue > 99.99) {
                                        setTarget('99.99');
                                    } else {
                                        // Format to 2 decimal places for display
                                        const formattedValue = numValue.toFixed(2);
                                        setTarget(formattedValue);

                                    }
                                }}
                                className="w-12 text-sm font-semibold bg-transparent md:text-xl md:font-black sm:w-20 focus:ring-0 focus:outline-none focus:border-primary-green text-text-white pr-6"
                            />
                            {/* Clear button */}
                            {target && target !== '1.10' && (
                                <button
                                    onClick={() => setTarget('1.10')}
                                    className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white text-xs"
                                    title="Reset to 1.10"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="w-[100%]">
                        <input
                            min="1.10"
                            max="99.99"
                            step="0.01"
                            type="range"
                            defaultValue="1.10"
                            className="w-full h-fit"
                                    />
                                </div>
                            </div>
            </div>
        </div>
    </>
);

const renderAutoBetPanel = (label: string, toggle: boolean, setToggle: (value: boolean) => void) => (
    <>
        <div className="flex items-center w-full gap-2 text-sm font-semibold rounded-[16px] text-text-white">
            <label className="relative inline-flex items-center cursor-pointer">
                <input
                    className="sr-only peer focus:outline-none focus:ring-0"
                    type="checkbox"
                    checked={toggle}
                    onChange={() => setToggle(!toggle)}
                />
                <div
                    className={`w-11 h-6 border-2 rounded-full relative transition-all duration-300 ease-in-out focus:outline-none focus:ring-0 hover:outline-none
                    ${toggle ? 'border-primary-green bg-primary-green' : 'border-toggle-red bg-transparent'}`}
                    style={{
                        position: 'relative',
                        outline: 'none'
                    }}>
                    <div
                        className="absolute top-[2px] left-[2px] bg-white rounded-full h-4 w-4 transition-all duration-300 ease-in-out border-0"
                        style={{
                            transform: toggle ? 'translateX(20px)' : 'translateX(0px)',
                            border: 'none',
                            outline: 'none'
                        }}>
                    </div>
                </div>
            </label>
            <span className="flex items-center h-6">{label}</span>
        </div>
    </>
);

interface BettingDashboardProps {
  showCustomPopup: (message: string, type: string) => void;
  onProfileRefresh: () => void;
  onRecentCrashesUpdate: (crashes: any[]) => void;
}

export default function BettingDashboard({ showCustomPopup, onProfileRefresh, onRecentCrashesUpdate }: BettingDashboardProps) {
    // Authentication context
    const { user, isAuthenticated } = useAuth();
    
    // Basic state
    const [inputValue1, setInputValue1] = useState(() => {
        return localStorage.getItem('inputValue1') || '100';
    }); // Panel 1 input
    const [inputValue2, setInputValue2] = useState(() => {
        return localStorage.getItem('inputValue2') || '100';
    }); // Panel 2 input
    const [activeTab, setActiveTab] = useState('dashboard');
    const [roundId, setRoundId] = useState<string | null>(null);
    const [betAllowed, setBetAllowed] = useState(false);
    const [roundStarted, setRoundStarted] = useState(false); // New state for round status
    const [currentMultiplier, setCurrentMultiplier] = useState(1.00); // Current multiplier from WebSocket
    const [gameEnded, setGameEnded] = useState(false); // Track when game/round ends
    const [timeLeft, setTimeLeft] = useState(null); // Track countdown timer
    // Recent crashes state is now managed by parent component
    const [wsConnected, setWsConnected] = useState(false); // Track WebSocket connection status
    
    // Panel 1 state with localStorage persistence
    const [state1, setState1] = useState(() => {
        return localStorage.getItem('state1') || "placebet";
    });
    const [betId1, setBetId1] = useState(() => {
        return localStorage.getItem('betId1') || null;
    });
    const [pendingBet1, setPendingBet1] = useState(() => {
        const stored = localStorage.getItem('pendingBet1');
        return stored ? JSON.parse(stored) : null;
    });
    const [isLocked1, setIsLocked1] = useState(() => {
        return localStorage.getItem('isLocked1') === 'true';
    }); // Lock state for panel 1

    
    // Panel 2 state with localStorage persistence
    const [state2, setState2] = useState(() => {
        return localStorage.getItem('state2') || "placebet";
    });
    const [betId2, setBetId2] = useState(() => {
        return localStorage.getItem('betId2') || null;
    });
    const [pendingBet2, setPendingBet2] = useState(() => {
        const stored = localStorage.getItem('pendingBet2');
        return stored ? JSON.parse(stored) : null;
    });
    const [isLocked2, setIsLocked2] = useState(() => {
        return localStorage.getItem('isLocked2') === 'true';
    }); // Lock state for panel 2

    
    // Auto cashout state with localStorage persistence
    const [autoCashout1, setAutoCashout1] = useState(() => {
        return localStorage.getItem('autoCashout1') === 'true';
    });
    const [autoCashout2, setAutoCashout2] = useState(() => {
        return localStorage.getItem('autoCashout2') === 'true';
    });
    const [autoBet1, setAutoBet1] = useState(() => {
        return localStorage.getItem('autoBet1') === 'true' || false;
    });
    const [autoBet2, setAutoBet2] = useState(() => {
        return localStorage.getItem('autoBet2') === 'true' || false;
    });
    
    // Auto cashout multiplier targets with localStorage persistence
    const [autoCashoutTarget1, setAutoCashoutTarget1] = useState(() => {
        return localStorage.getItem('autoCashoutTarget1') || '1.10';
    });
    const [autoCashoutTarget2, setAutoCashoutTarget2] = useState(() => {
        return localStorage.getItem('autoCashoutTarget2') || '1.10';
    });

    // Auto bet multiplier targets with localStorage persistence
    const [autoBetTarget1, setAutoBetTarget1] = useState(() => {
        return localStorage.getItem('autoBetTarget1') || '1.10';
    });
    const [autoBetTarget2, setAutoBetTarget2] = useState(() => {
        return localStorage.getItem('autoBetTarget2') || '1.10';
    });

    // Auto cashout processing flags to prevent multiple requests
    const [isAutoCashoutProcessing1, setIsAutoCashoutProcessing1] = useState(false);
    const [isAutoCashoutProcessing2, setIsAutoCashoutProcessing2] = useState(false);

    // Precision helper function to fix floating point issues
    const calculateExactAmount = (multiplier: number, betAmount: number) => {
        // Convert to integers to avoid floating point precision issues
        const multiplierInt = Math.round(multiplier * 100); // 1.13 becomes 113
        const betAmountInt = Math.round(betAmount * 100);   // 100.00 becomes 10000
        const result = (multiplierInt * betAmountInt) / 10000; // (113 * 10000) / 10000 = 113.00
        return Math.round(result * 100) / 100; // Ensure 2 decimal precision
    };

    // Bet history tracking
    const [betHistory, setBetHistory] = useState<BetHistoryEntry[]>(() => {
        const stored = localStorage.getItem('betHistory');
        return stored ? JSON.parse(stored) : [];
    });

    // Live players tracking for current round
    const [livePlayers, setLivePlayers] = useState<Player[]>([]);
    const [myUsername] = useState(() => {
        return localStorage.getItem('myUsername') || 'Player1';
    });
    const [luckyPlayersCount, setLuckyPlayersCount] = useState(0);
    const [totalBetAmount, setTotalBetAmount] = useState(0);
    const contentRef1 = useRef<HTMLDivElement>(null);
    const contentRef2 = useRef<HTMLDivElement>(null);
    const [maxHeight1, setMaxHeight1] = useState("0px");
    const [maxHeight2, setMaxHeight2] = useState("0px");

    // Fetch recent crashes only when WebSocket detects a crash
    const fetchRecentCrashes = useCallback(async () => {
        try {
            // Get stored token from localStorage
            const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
            
            if (!storedToken) {
                console.log('No authentication token found for API calls');
                return;
            }

            const response = await fetch('https://casino.api.progames.bet/api/v1/aviator/recentCrash', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
            });
            
            if (response.ok) {
                const data = await response.json();

                // Update parent component state
                if (onRecentCrashesUpdate) {
                    onRecentCrashesUpdate(data.crashes || data || []);
                }
            } else {

            }
        } catch (e) {

        }
    }, []);

    // WebSocket connection - using ref to prevent recreation
    const wsRef = useRef<WebSocket | null>(null);
    
    // Global flag to prevent multiple WebSocket connections
    if (!window.aviatorWebSocketCreated) {
        window.aviatorWebSocketCreated = false;
    }
    
    useEffect(() => {
        // Only create WebSocket if it doesn't exist and no global connection exists
        if (!wsRef.current && !window.aviatorWebSocketCreated) {

            window.aviatorWebSocketCreated = true;
            wsRef.current = new WebSocket('wss://casino.api.progames.bet/ws/crash');
        
            wsRef.current.onopen = () => {
                console.log('WebSocket connected successfully');
                setWsConnected(true);
            };
        
            wsRef.current.onerror = (error: Event) => {
                console.log('WebSocket connection error:', error);
                setWsConnected(false);
            };
        
            wsRef.current.onclose = (event: CloseEvent) => {
                console.log('WebSocket connection closed:', event.code, event.reason);
                setWsConnected(false);
                
                // Only show popup for unexpected closures
                if (event.code !== 1000 && event.code !== 1001) {
                    console.log('Unexpected WebSocket closure');
                    // Don't show popup immediately, let the fallback handle it
                }
            };
        
            wsRef.current.onmessage = (event: MessageEvent) => {
            try {
                const data = JSON.parse(event.data);                
                // FIRST: Check for crash message - this should be processed before anything else
                if (data.isCrash === true) {

                    setGameEnded(true);
                    setRoundStarted(false);
                    
                    // Only reset bet states if we don't have active bets that can be cashed out
                    // Don't reset betId if we're in the middle of a round with active bets
                    if (currentMultiplier <= 1.00) {

                        setState1("placebet");
                        setState2("placebet");
                        setIsLocked1(false);
                        setIsLocked2(false);
                        setBetId1(null);
                        setBetId2(null);

                    } else {

                        // Keep bet states but mark game as ended
                    }
                    
                    // Reset auto cashout processing flags when game ends
                    setIsAutoCashoutProcessing1(false);
                    setIsAutoCashoutProcessing2(false);
                    
                    // Fetch recent crashes when game actually crashes

                    fetchRecentCrashes();
                    
                    // Skip all other processing for crash messages
                    return;
                }
                
                // Check if new round started (new roundId)

                
                // Only reset states if we get a completely different roundId (not just the same one)
                if (data.roundId && data.roundId !== roundId && roundId !== null) {

                    setRoundId(data.roundId);
                    setRoundStarted(false);
                    setGameEnded(false);
                    
                    // Clear bet history for new round
                    setBetHistory([]);
                    localStorage.removeItem('betHistory');

                    
                    // Generate new live players for this round (all have already bet)
                    const newPlayers = generateLivePlayers();
                    setLivePlayers(newPlayers);

                    
                    // CRITICAL: Only reset bet states if we actually have a new round
                    // Don't reset if it's just the same round with different messages
                    if (data.roundId !== roundId) {

                        
                        // Reset panel 1
                        setIsLocked1(false);
                        setBetId1(null);
                        setIsAutoCashoutProcessing1(false);
                        
                        if (pendingBet1) {
                            setState1("cancel");
                        } else {
                            setState1("placebet");
                        }
                        
                        // Reset panel 2
                        setIsLocked2(false);
                        setBetId2(null);
                        setIsAutoCashoutProcessing2(false);
                        
                        if (pendingBet2) {
                            setState2("cancel");
                        } else {
                            setState2("placebet");
                        }
                    }
                } else if (data.roundId && roundId === null) {
                    // First time setting roundId, don't reset states

                    setRoundId(data.roundId);
                } else if (data.roundId && data.roundId === roundId) {
                    // Same roundId, just update it - NO STATE RESET

                    setRoundId(data.roundId);
                }
                
                if (typeof data.betAllowed === 'boolean') {

                    setBetAllowed(data.betAllowed);
                }
                
                // Update current multiplier from WebSocket
                if (typeof data.multiplier === 'number' || typeof data.rate === 'number') {
                    const multiplier = data.multiplier || data.rate || 1.00;

                    setCurrentMultiplier(multiplier);
                    
                    // ROUND START LOGIC: Round starts when multiplier becomes active (> 1.00)
                    if (multiplier > 1.00 && !roundStarted && !gameEnded) {

                        setRoundStarted(true);
                        setGameEnded(false);
                    }
                }
                
                // ROUND START LOGIC: Round starts when betting is disabled (betAllowed = false)
                if (typeof data.betAllowed === 'boolean' && !data.betAllowed) {

                    // Set roundStarted to true when betting is disabled (round is live)
                    setRoundStarted(true);
                    setGameEnded(false);
                }
                
                // Track countdown timer
                if (typeof data.timeLeft === 'number' || typeof data.timer === 'number' || typeof data.countdown === 'number') {
                    const timer = data.timeLeft || data.timer || data.countdown;

                    setTimeLeft(timer);
                }
                
                // Reset round status when new round starts
                if (data.roundId && typeof data.betAllowed === 'boolean' && data.betAllowed) {

                    setRoundStarted(false);
                    setGameEnded(false);
                    setCurrentMultiplier(1.00); // Reset multiplier for new round
                    
                    // DON'T reset bet states here - they should only reset when the round actually ends (crash)
                    // The bet states will be reset when isCrash becomes true

                }
            } catch (e) {


            }
        };
        }
        
        // Cleanup function - only close on unmount
        return () => {
            if (wsRef.current) {

            setWsConnected(false);
                wsRef.current.close();
                wsRef.current = null;
                window.aviatorWebSocketCreated = false;
            }
        };
    }, [fetchRecentCrashes]); // Include fetchRecentCrashes in dependencies

    // Fallback: Create a mock round if no WebSocket data is received after 10 seconds
    useEffect(() => {
        const fallbackTimer = setTimeout(() => {
            if (!roundId && !wsConnected) {

                setRoundId('fallback-round-' + Date.now());
                setBetAllowed(true);
                setCurrentMultiplier(1.00);
                showCustomPopup('WebSocket connection failed. Using fallback mode - limited functionality', 'error');
            } else if (!roundId && wsConnected) {

                setRoundId('fallback-round-' + Date.now());
                setBetAllowed(true);
                setCurrentMultiplier(1.00);
                showCustomPopup('No round data received. Using fallback mode - limited functionality', 'error');
            }
        }, 10000);

        return () => clearTimeout(fallbackTimer);
    }, [roundId, wsConnected, showCustomPopup]);

    // Handle cached bets on component mount - cashout at current rate or cancel bet
    useEffect(() => {
        const handleCachedBets = async () => {

            
            // Check for cached bets and handle based on current multiplier
            if (betId1 && state1 === "nextbet") {

                
                if (currentMultiplier > 1.00) {
                    // Round is active, cashout at current rate
                    try {
                        // Get stored token from localStorage
                        const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
                        
                        if (!storedToken) {

                            return;
                        }

                        const response = await fetch('https://casino.api.progames.bet/api/v1/aviator/cashOut', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${storedToken}`,
                            },
                            body: JSON.stringify({
                                betId: betId1,
                                roundId: roundId,
                                cashOutRate: Math.floor(currentMultiplier * 100) / 100,
                                collectType: "AUTO",
                                gameId: '03'
                            }),
                        });
                        
                        if (response.ok) {
                            const cashoutAmount = Math.floor(currentMultiplier * parseFloat(inputValue1));
                            showCustomPopup(`Auto cashed out ${cashoutAmount} at ${currentMultiplier.toFixed(2)}x after refresh!`, 'success');
                            
                            // Refresh profile to update balance after auto cashout
                            if (onProfileRefresh) {

                                onProfileRefresh();
                            }
                        } else {
                            showCustomPopup('Cashout failed, bet cancelled', 'error');
                        }
                    } catch (e) {

                        showCustomPopup('Cashout failed, bet cancelled', 'error');
                    }
                } else {
                    // No active round, cancel the bet

                    // Don't show popup for bet cancellation
                }
                
                // Reset panel state
                setState1("placebet");
                setBetId1(null);
                setIsLocked1(false);
            }
            
            if (betId2 && state2 === "nextbet") {

                
                if (currentMultiplier > 1.00) {
                    // Round is active, cashout at current rate
                    try {
                        // Get stored token from localStorage
                        const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
                        
                        if (!storedToken) {

                            return;
                        }

                        const response = await fetch('https://casino.api.progames.bet/api/v1/aviator/cashOut', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${storedToken}`,
                            },
                            body: JSON.stringify({
                                betId: betId2,
                                roundId: roundId,
                                cashOutRate: Math.floor(currentMultiplier * 100) / 100,
                                collectType: "AUTO",
                                gameId: '03'
                            }),
                        });
                        
                        if (response.ok) {
                            const cashoutAmount = Math.floor(currentMultiplier * parseFloat(inputValue2));
                            showCustomPopup(`Auto cashed out ${cashoutAmount} at ${currentMultiplier.toFixed(2)}x after refresh!`, 'success');
                            
                            // Refresh profile to update balance after auto cashout
                            if (onProfileRefresh) {

                                onProfileRefresh();
                            }
                        } else {
                            showCustomPopup('Cashout failed, bet cancelled', 'error');
                        }
                    } catch (e) {

                        showCustomPopup('Cashout failed, bet cancelled', 'error');
                    }
                } else {
                    // No active round, cancel the bet

                    // Don't show popup for bet cancellation
                }
                
                // Reset panel state
                setState2("placebet");
                setBetId2(null);
                setIsLocked2(false);
            }
        };

        // Run after a delay to ensure WebSocket data is received
        const timer = setTimeout(handleCachedBets, 3000);
        return () => clearTimeout(timer);
    }, []); // Run only once on mount

    // Function moved to before WebSocket useEffect to fix initialization order

    // Save input values to localStorage
    useEffect(() => {
        localStorage.setItem('inputValue1', inputValue1);
    }, [inputValue1]);

    useEffect(() => {
        localStorage.setItem('inputValue2', inputValue2);
    }, [inputValue2]);

    // Save auto bet settings to localStorage
    useEffect(() => {
        localStorage.setItem('autoBet1', autoBet1.toString());
    }, [autoBet1]);

    useEffect(() => {
        localStorage.setItem('autoBet2', autoBet2.toString());
    }, [autoBet2]);

    // Save auto cashout settings to localStorage
    useEffect(() => {
        localStorage.setItem('autoCashout1', autoCashout1.toString());
    }, [autoCashout1]);

    useEffect(() => {
        localStorage.setItem('autoCashout2', autoCashout2.toString());
    }, [autoCashout2]);

    // Save auto cashout targets to localStorage
    useEffect(() => {
        localStorage.setItem('autoCashoutTarget1', autoCashoutTarget1);
    }, [autoCashoutTarget1]);

    useEffect(() => {
        localStorage.setItem('autoCashoutTarget2', autoCashoutTarget2);
    }, [autoCashoutTarget2]);

    // Save auto bet targets to localStorage
    useEffect(() => {
        localStorage.setItem('autoBetTarget1', autoBetTarget1);
    }, [autoBetTarget1]);

    useEffect(() => {
        localStorage.setItem('autoBetTarget2', autoBetTarget2);
    }, [autoBetTarget2]);

    // Save auto bet state to localStorage
    useEffect(() => {
        localStorage.setItem('autoBet1', autoBet1.toString());
    }, [autoBet1]);

    useEffect(() => {
        localStorage.setItem('autoBet2', autoBet2.toString());
    }, [autoBet2]);

    // Save live players to localStorage
    useEffect(() => {
        localStorage.setItem('livePlayers', JSON.stringify(livePlayers));
    }, [livePlayers]);

    // Save betting states to localStorage
    useEffect(() => {
        localStorage.setItem('state1', state1);
    }, [state1]);

    useEffect(() => {
        localStorage.setItem('state2', state2);
    }, [state2]);

    useEffect(() => {
        if (betId1) {
            localStorage.setItem('betId1', betId1);
        } else {
            localStorage.removeItem('betId1');
        }
    }, [betId1]);

    useEffect(() => {
        if (betId2) {
            localStorage.setItem('betId2', betId2);
        } else {
            localStorage.removeItem('betId2');
        }
    }, [betId2]);

    useEffect(() => {
        if (pendingBet1) {
            localStorage.setItem('pendingBet1', JSON.stringify(pendingBet1));
        } else {
            localStorage.removeItem('pendingBet1');
        }
    }, [pendingBet1]);

    useEffect(() => {
        if (pendingBet2) {
            localStorage.setItem('pendingBet2', JSON.stringify(pendingBet2));
        } else {
            localStorage.removeItem('pendingBet2');
        }
    }, [pendingBet2]);

    useEffect(() => {
        localStorage.setItem('isLocked1', isLocked1.toString());
    }, [isLocked1]);

    useEffect(() => {
        localStorage.setItem('isLocked2', isLocked2.toString());
    }, [isLocked2]);

    // Save bet history to localStorage
    useEffect(() => {
        localStorage.setItem('betHistory', JSON.stringify(betHistory));
    }, [betHistory]);

    // Set authentication token when user is authenticated
    useEffect(() => {
        if (isAuthenticated && user?.myToken) {
            localStorage.setItem('casinoAuthToken', user.myToken);
            localStorage.setItem('authToken', user.myToken);
            console.log('Authentication token set for API calls:', user.myToken);
        } else {
            // For testing purposes, set a mock token
            const mockToken = 'test-token-123';
            localStorage.setItem('casinoAuthToken', mockToken);
            localStorage.setItem('authToken', mockToken);
            console.log('Mock authentication token set for testing');
        }
    }, [isAuthenticated, user]);

    // Debug state changes
    useEffect(() => {

        
        // Log specific state transitions for debugging
        if (state1 === "nextbet" || state2 === "nextbet") {

        }
        if (!betAllowed) {

        }
    }, [state1, state2, betAllowed, gameEnded, currentMultiplier]);

    // Debug betId changes
    useEffect(() => {

    }, [betId1, betId2]);

    // Restore betId from localStorage on mount
    useEffect(() => {
        const storedBetId1 = localStorage.getItem('betId1');
        const storedBetId2 = localStorage.getItem('betId2');
        
        if (storedBetId1 && !betId1) {

            setBetId1(storedBetId1);
        }
        
        if (storedBetId2 && !betId2) {

            setBetId2(storedBetId2);
        }
    }, []); // Run only once on mount

    // Function to add bet history entry
    const addBetHistoryEntry = (username: string, betAmount: number, cashoutMultiplier: number | null, profit: number | null, roundId: string) => {
        const newEntry = {
            id: Date.now(),
            username: username,
            betAmount: betAmount,
            cashoutMultiplier: cashoutMultiplier,
            profit: profit,
            roundId: roundId,
            timestamp: new Date().toISOString()
        };
        
        setBetHistory((prev: BetHistoryEntry[]) => {
            const updated = [newEntry, ...prev.slice(0, 49)]; // Keep last 50 entries
            return updated;
        });
    };

    // Generate random players for live betting simulation
    const generateLivePlayers = () => {
        const names = ['rock', 'glit', 'serp', 'itch', 'real', 'heft', 'imme', 'sick', '91_9', 'bold', 'cool', 'fast', 'win', 'pro', 'ace'];
        const players = [];
        
        // Generate 8-15 random players
        const playerCount = Math.floor(Math.random() * 8) + 8;
        
        for (let i = 0; i < playerCount; i++) {
            const name = names[Math.floor(Math.random() * names.length)];
            const betAmount = Math.floor(Math.random() * 5000) + 10; // 10 to 5010
            // Cashout target should be realistic - between 1.1x and current max multiplier
            const cashoutTarget = (Math.random() * 2) + 1.1; // 1.1x to 3.1x (more realistic)
            
            players.push({
                id: Date.now() + i,
                username: `${name}***`,
                betAmount: betAmount,
                cashoutTarget: cashoutTarget,
                hasCrashed: false,
                cashoutMultiplier: null,
                profit: null,
                isMe: false,
                hasBet: true // All players have already bet at round start
            });
        }
        
        return players;
    };

    // Simulate live player cashouts during round
    const simulatePlayerCashouts = () => {
        setLivePlayers((prev: Player[]) => {
            return prev.map(player => {
                if (player.hasCrashed || !player.hasBet) return player;
                
                // Only cashout if current multiplier reaches their target
                if (currentMultiplier >= player.cashoutTarget) {
                    // 40% chance to cashout when target is reached
                    if (Math.random() < 0.4) {
                        const profit = Math.floor(currentMultiplier * player.betAmount) - player.betAmount;
                        return {
                            ...player,
                            hasCrashed: true,
                            cashoutMultiplier: currentMultiplier,
                            profit: profit,
                            hasBet: true
                        };
                    }
                }
                return player;
            });
        });
    };

    // Place bet function
    const placeBet = useCallback(async (panel: number, betType: string) => {

        
        if (!roundId) {

            showCustomPopup('No round available', 'error');
            return;
        }
        
        // Check if this is a manual bet or auto bet
        const isAutoBetEnabled = panel === 1 ? autoBet1 : autoBet2;
        const isManualBet = !isAutoBetEnabled;
        
        // Allow both manual and auto bets
        
        // Get the correct input value based on panel
        const currentInputValue = panel === 1 ? inputValue1 : inputValue2;
        
        // Validate minimum bet amount
        const betAmount = parseFloat(currentInputValue);
        if (isNaN(betAmount) || betAmount < 100) {
            showCustomPopup('Minimum Bet is 100', 'error');
            // Auto set amount to 100 after popup
            if (panel === 1) {
                setInputValue1('100');
            } else {
                setInputValue2('100');
            }
            return;
        }
        
        // Validate maximum bet amount (user's balance)
        const userBalance = parseFloat(localStorage.getItem('userBalance') || localStorage.getItem('balance') || '10000');
        if (betAmount > userBalance) {
            const formattedBalance = userBalance % 1 === 0 ? userBalance.toString() : userBalance.toFixed(2);
            showCustomPopup(`Maximum Bet is ${formattedBalance}`, 'error');
            // Auto set amount to user's balance after popup
            if (panel === 1) {
                setInputValue1(formattedBalance);
            } else {
                setInputValue2(formattedBalance);
            }
            return;
        }
        
        if (!betAllowed) {
            // Store as pending bet
            if (panel === 1) {
                setPendingBet1({amount: currentInputValue, betType});
                setState1('cancel');
            } else {
                setPendingBet2({amount: currentInputValue, betType});
                setState2('cancel');
            }
            return;
        }

        try {

            
            // Get stored token from localStorage
            const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
            
            if (!storedToken) {
                showCustomPopup('No authentication token found. Please login first.', 'error');
                return;
            }

            const apiAmount = Number(currentInputValue); // Send exact input value to API


            const response = await fetch('https://casino.api.progames.bet/api/v1/aviator/placeBet', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    roundId: roundId,
                    amount: apiAmount, // Send exact input value to API
                    betType: betType,
                    gameId: '03'
                }),
            });
            

            
            if (response.ok) {
                const data = await response.json();

                
                if (panel === 1) {

                    const newBetId = data.betId || data.id;
                    setBetId1(newBetId);
                    setState1('nextbet');
                    setIsLocked1(true); // Lock panel 1 after placing bet
                    setPendingBet1(null); // Clear pending bet on success


                    
                    // Keep roundStarted as false initially - it should only become true when WebSocket sends multiplier > 1.00

                    
                    // Store betId in localStorage for persistence
                    localStorage.setItem('betId1', newBetId);
                } else {

                    const newBetId = data.betId || data.id;
                    setBetId2(newBetId);
                    setState2('nextbet');
                    setIsLocked2(true); // Lock panel 2 after placing bet
                    setPendingBet2(null); // Clear pending bet on success


                    
                    // Keep roundStarted as false initially - it should only become true when WebSocket sends multiplier > 1.00

                    
                    // Store betId in localStorage for persistence
                    localStorage.setItem('betId2', newBetId);
                }
                showCustomPopup('Bet placed successfully!', 'success');
                

                
                // Refresh profile to update balance after placing bet
                if (onProfileRefresh) {

                    onProfileRefresh();
                }
            } else {
                const errorText = await response.text();

                showCustomPopup(`Failed to place bet: ${response.status}`, 'error');
            }
        } catch (e) {

            showCustomPopup('Error placing bet: ' + (e as Error).message, 'error');
        }
    }, [roundId, inputValue1, inputValue2, betAllowed, showCustomPopup, onProfileRefresh]);

    // Input validation function - only allow whole numbers
    const validateAndSetInput = (value: string, setInputValue: (value: string) => void) => {
        // Remove any non-numeric characters (no decimal points allowed)
        let cleanValue = value.replace(/[^0-9]/g, '');
        
        // Prevent leading zeros
        if (cleanValue.startsWith('0') && cleanValue.length > 1) {
            cleanValue = cleanValue.replace(/^0+/, '');
        }
        
        // If empty, set to empty string (don't force 100)
        if (cleanValue === '') {
            setInputValue('');
            return;
        }
        
        // Check maximum value (user's balance)
        const numValue = parseInt(cleanValue);
        const userBalance = parseFloat(localStorage.getItem('userBalance') || localStorage.getItem('balance') || '10000');
        if (numValue > userBalance) {
            const formattedBalance = userBalance % 1 === 0 ? userBalance.toString() : userBalance.toFixed(2);
            setInputValue(formattedBalance);
            return;
        }
        
        // Allow typing any number during input, only validate on blur
        setInputValue(cleanValue);
    };


    // Cancel pending bet
    const cancelBet = (panel: number) => {
        if (panel === 1) {
            setPendingBet1(null);
            setState1('placebet');

        } else {
            setPendingBet2(null);
            setState2('placebet');

        }
    };

    // Cashout function
    const cashOut = async (panel: number) => {
        const betId = panel === 1 ? betId1 : betId2;
        const currentInputValue = panel === 1 ? inputValue1 : inputValue2;
        
        // CRITICAL: Check if cashout is already processing to prevent double cashout
        if ((panel === 1 && isAutoCashoutProcessing1) || (panel === 2 && isAutoCashoutProcessing2)) {

            showCustomPopup('Cashout already in progress, please wait...', 'warning');
            return;
        }
        


        
        if (!betId || !roundId || !currentMultiplier) {

            showCustomPopup('Cannot cashout at this time', 'error');
            return;
        }

        // Determine if this is auto cashout or manual cashout
        const isAutoCashout = (panel === 1 && isAutoCashoutProcessing1) || (panel === 2 && isAutoCashoutProcessing2);
        const collectType = isAutoCashout ? "AUTO" : "MANUAL";
        
        // Set processing flag immediately to prevent double cashout
        if (panel === 1) {
            setIsAutoCashoutProcessing1(true);
        } else {
            setIsAutoCashoutProcessing2(true);
        }

        try {
            // Get stored token from localStorage
            const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
            
            if (!storedToken) {
                showCustomPopup('No authentication token found. Please login first.', 'error');
                return;
            }

            const response = await fetch('https://casino.api.progames.bet/api/v1/aviator/cashOut', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${storedToken}`,
                },
                body: JSON.stringify({
                    betId: betId,
                    roundId: roundId,
                    cashOutRate: parseFloat(currentMultiplier.toFixed(2)), // Exact 2 decimal precision
                    collectType: collectType,
                    gameId: '03'
                }),
            });
            
            if (response.ok) {
                const data = await response.json();

                
                // Calculate exact cashout amount with proper precision (fix floating point issues)
                const betAmount = parseFloat(currentInputValue);
                const multiplier = parseFloat(currentMultiplier.toFixed(2));
                const exactCashoutAmount = calculateExactAmount(multiplier, betAmount);
                const profit = exactCashoutAmount - betAmount;
                
                // Log exact calculations for debugging


                
                // Add to bet history
                addBetHistoryEntry(
                    myUsername, 
                    parseFloat(currentInputValue), 
                    currentMultiplier, 
                    profit, 
                    roundId
                );

                // Add to live players if not already there
                setLivePlayers(prev => {
                    const existingPlayer = prev.find(p => p.isMe);
                    if (!existingPlayer) {
                        return [...prev, {
                            id: Date.now(),
                            username: myUsername,
                            betAmount: parseFloat(currentInputValue),
                            cashoutTarget: currentMultiplier,
                            hasCrashed: true,
                            cashoutMultiplier: currentMultiplier,
                            profit: profit,
                            isMe: true,
                            hasBet: true
                        }];
                    }
                    return prev;
                });
                
                const successMessage = isAutoCashout 
                    ? `Auto cashout at ${currentMultiplier.toFixed(2)}x: ${exactCashoutAmount}`
                    : `Cashed out ${exactCashoutAmount}!`;
                showCustomPopup(successMessage, 'success');
                
                // Refresh profile to update balance after successful cashout
                if (onProfileRefresh) {

                    onProfileRefresh();
                }
                
                // Reset panel state immediately
                if (panel === 1) {
                    setState1('placebet');
                    setBetId1(null);
                    setIsLocked1(false);
                    setIsAutoCashoutProcessing1(false); // Reset auto cashout flag
                } else {
                    setState2('placebet');
                    setBetId2(null);
                    setIsLocked2(false);
                    setIsAutoCashoutProcessing2(false); // Reset auto cashout flag
                }
                setRoundStarted(false);
                

                

            } else {
                const errorData = await response.json().catch(() => ({}));
                const errorMessage = errorData.message || 'Cashout failed';
                showCustomPopup(`Cashout failed: ${errorMessage}`, 'error');
                
                // Reset auto cashout flags on error
                if (panel === 1) {
                    setIsAutoCashoutProcessing1(false);
                } else {
                    setIsAutoCashoutProcessing2(false);
                }
            }
        } catch (e) {
            showCustomPopup(`Cashout error: ${(e as Error).message}`, 'error');
            
            // Reset auto cashout flags on error
            if (panel === 1) {
                setIsAutoCashoutProcessing1(false);
            } else {
                setIsAutoCashoutProcessing2(false);
            }
        }
    };



    // Track if we've already tried to place pending bets to prevent multiple retries
    const pendingBetRetryRef = useRef({ panel1: false, panel2: false });
    
    // Retry pending bets when betAllowed becomes true (only once, no multiple retries)
    useEffect(() => {
        if (betAllowed && pendingBet1 && !pendingBetRetryRef.current.panel1) {
            pendingBetRetryRef.current.panel1 = true;
            placeBet(1, pendingBet1.betType);
            // Add 500ms delay before placing panel 2 bet to avoid API rate limiting
            setTimeout(() => {
                if (pendingBet2 && !pendingBetRetryRef.current.panel2) {
                    pendingBetRetryRef.current.panel2 = true;
                    placeBet(2, pendingBet2.betType);
                }
            }, 500);
        } else if (betAllowed && pendingBet2 && !pendingBetRetryRef.current.panel2 && !pendingBet1) {
            // Only panel 2 has pending bet
            pendingBetRetryRef.current.panel2 = true;
            placeBet(2, pendingBet2.betType);
        }
    }, [betAllowed, pendingBet1, pendingBet2, placeBet]);
    
    // Reset retry flags when betAllowed becomes false
    useEffect(() => {
        if (!betAllowed) {
            pendingBetRetryRef.current.panel1 = false;
            pendingBetRetryRef.current.panel2 = false;
        }
    }, [betAllowed]);

    // Clear any existing auto bet localStorage values on mount to ensure auto bet starts disabled
    useEffect(() => {
        localStorage.removeItem('autoBet1');
        localStorage.removeItem('autoBet2');
        localStorage.removeItem('pendingBet1');
        localStorage.removeItem('pendingBet2');

    }, []);

    // Auto bet functionality - automatically place bet when auto bet is enabled
    useEffect(() => {
        if (
            betAllowed && 
            autoBet1 && 
            !pendingBet1 && 
            state1 === "placebet"
        ) {

            placeBet(1, "FIRST");
        }
    }, [betAllowed, autoBet1, pendingBet1, state1, placeBet]);

    useEffect(() => {
        if (
            betAllowed && 
            autoBet2 && 
            !pendingBet2 && 
            state2 === "placebet"
        ) {

            placeBet(2, "SECOND");
        }
    }, [betAllowed, autoBet2, pendingBet2, state2, placeBet]);

    // Auto cashout functionality - automatically cashout when target multiplier is reached
    useEffect(() => {
        if (
            autoCashout1 && 
            state1 === "nextbet" && 
            betId1 && 
            currentMultiplier >= parseFloat(autoCashoutTarget1) &&
            !isAutoCashoutProcessing1 // Prevent multiple requests
        ) {

            // Execute auto cashout
            cashOut(1);
        }
    }, [autoCashout1, state1, betId1, currentMultiplier, autoCashoutTarget1, isAutoCashoutProcessing1, cashOut]);

    // Simulate live player cashouts during round
    useEffect(() => {
        if (currentMultiplier > 1.00 && livePlayers.length > 0) {
            const interval = setInterval(() => {
                simulatePlayerCashouts();
            }, 2000); // Update every 2 seconds

            return () => clearInterval(interval);
        }
    }, [currentMultiplier, livePlayers]);

    useEffect(() => {
        if (
            autoCashout2 && 
            state2 === "nextbet" && 
            betId2 && 
            currentMultiplier >= parseFloat(autoCashoutTarget2) &&
            !isAutoCashoutProcessing2 // Prevent multiple requests
        ) {

            // Execute auto cashout
            cashOut(2);
        }
    }, [autoCashout2, state2, betId2, currentMultiplier, autoCashoutTarget2, isAutoCashoutProcessing2, cashOut]);

    // Auto cashout height effects
    useEffect(() => {
        if (autoCashout1 && contentRef1.current) {
            setMaxHeight1(`${contentRef1.current.scrollHeight}px`);
        } else {
            setMaxHeight1("0px");
        }
    }, [autoCashout1]);

    useEffect(() => {
        if (autoCashout2 && contentRef2.current) {
            setMaxHeight2(`${contentRef2.current.scrollHeight}px`);
        } else {
            setMaxHeight2("0px");
        }
    }, [autoCashout2]);

    const handleTabSwitch = (tab: string) => {
        if (window.innerWidth < 1024) {
            setActiveTab(tab);
        }
    };

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024) {
                setActiveTab('dashboard');
            }
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Render bet panel
    const renderBetPanel = (state: string, panel: number, betType: string) => {

        const pendingBet = panel === 1 ? pendingBet1 : pendingBet2;
        const isAutoBet = panel === 1 ? autoBet1 : autoBet2;

        
        // Force render "cancel" button if pending bet exists, regardless of state
        const actualState = pendingBet ? "cancel" : state;
        
        // Debug button rendering logic
        
        return (
            <div className="w-full h-auto">
            <div className="bottom-2 sticky w-full mx:flex">
                <div className="flex flex-col items-center w-full gap-2" style={{ zIndex: 1000 }}>
                    <div className="w-full flex justify-center items-center flex-grow">
                        {actualState === "placebet" && !isAutoBet && (
                            <button
                                    className="next-bet-button relative z-30 w-full rounded-[16px] flex justify-center items-center flex-grow px-5 py-2.5 overflow-hidden group text-white transition-all ease-out duration-500 animate-button-refresh"
                                    onClick={() => placeBet(panel, betType)}
                            >
                                <span className="text-xs sm:text-lg font-semibold text-white">Place Bet</span>
                            </button>
                        )}

                        {actualState === "placebet" && isAutoBet && (
                            <div className="next-bet-button relative z-30 w-full rounded-[16px] flex justify-center items-center flex-grow px-5 py-2.5 overflow-hidden group text-white transition-all ease-out duration-500 animate-button-refresh"
                            >
                                <span className="text-xs sm:text-lg font-semibold text-white">Auto Betting...</span>
                            </div>
                        )}

                            {/* 1. Show "Bet Placed" button when bet is placed and betting is allowed */}
                            {actualState === "nextbet" && betAllowed && (
                                <div className="bet-placed-button relative z-30 w-full rounded-[16px] flex justify-center items-center flex-grow px-5 py-2.5 overflow-hidden group text-white transition-all ease-out duration-500 animate-button-refresh"
                                >
                                    <span className="text-xs sm:text-lg font-semibold text-white flex items-center gap-2">
                                        Bet Placed 
                                        <img src="/coin.png" alt="coin" width="20" height="20" />
                                        {parseFloat(panel === 1 ? inputValue1 : inputValue2).toFixed(2)}
                                    </span>
                                </div>
                            )}
                            
                            {/* 2. Show "Cashout" button when round is active (multiplier > 1.00) and game hasn't crashed */}
                            {(() => {
                                const betId = panel === 1 ? betId1 : betId2;
                                const isProcessing = panel === 1 ? isAutoCashoutProcessing1 : isAutoCashoutProcessing2;
                                // IMMEDIATE cashout: show if we have a bet and either multiplier is active OR betting is disabled (round started)
                                // BUT disable if auto-cashout is processing to prevent double cashout
                                const shouldShowCashout = actualState === "nextbet" && betId && (currentMultiplier > 1.00 || !betAllowed) && !isProcessing;


                                return shouldShowCashout;
                            })() && (
                            <button
                                    className="cashout-button relative z-30 w-full rounded-[16px] flex justify-center items-center flex-grow px-5 py-2.5 overflow-hidden group text-white transition-all ease-out duration-500 animate-button-refresh"
                                    onClick={() => cashOut(panel)}
                                >
                                    <span className="text-xs sm:text-lg font-semibold text-white flex items-center gap-2">
                                        Cashout 
                                        <img src="/coin.png" alt="coin" width="20" height="20" />
                                        {Math.floor(currentMultiplier * (panel === 1 ? parseFloat(inputValue1) : parseFloat(inputValue2))).toFixed(2)}
                                    </span>
                            </button>
                        )}
                        
                        {/* Show "Game Crashed" message when game has ended */}
                        {actualState === "nextbet" && gameEnded && (
                            <div className="game-crashed-button relative z-30 w-full rounded-[16px] flex justify-center items-center flex-grow px-5 py-2.5 overflow-hidden group text-white transition-all ease-out duration-500 animate-button-refresh"
                                style={{backgroundColor: '#dc2626'}} // Red background for crashed state
                            >
                                <span className="text-xs sm:text-lg font-semibold text-white flex items-center gap-2">
                                    Game Crashed 
                                    <img src="/coin.png" alt="coin" width="20" height="20" />
                                    {parseFloat(panel === 1 ? inputValue1 : inputValue2).toFixed(2)}
                                </span>
                            </div>
                        )}
                        

                        


                                {actualState === "cancel" && (
                            <button
                    className="cancel-bet-button relative z-30 w-full rounded-[16px] flex justify-center items-center flex-grow px-5 py-2.5 overflow-hidden group text-white transition-all ease-out duration-500 animate-button-refresh"
                    onClick={() => cancelBet(panel)}

                            >
                                <span className="text-xs sm:text-lg font-semibold text-white">Cancel Bet</span>
                            </button>
                        )}
                    </div>

                    {actualState === "cancel" && (
                                            <span className="w-full p-2 text-xs font-semibold text-center rounded-full sm:px-3 sm:text-sm bg-panel-bg text-white">
                        Waiting for next round
                    </span>
                    )}
                </div>
            </div>
        </div>
    );
    };

    const luckey1 = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='white' viewBox='0 0 16 16'%3E%3Cpath d='M9.828.722a.5.5 0 0 1 .354.146l4.95 4.95a.5.5 0 0 1 0 .707c-.48.48-1.072.588-1.503.588-.177 0-.335-.018-.46-.039l-3.134 3.134a5.927 5.927 0 0 1 .16 1.013c.046.702-.032 1.687-.72 2.375a.5.5 0 0 1-.707 0l-2.829-2.828-3.182 3.182c-.195.195-.42.301-.653.301-.232 0-.458-.106-.653-.301a.928.928 0 0 1 0-1.306l3.182-3.182L1.172 8.172a.5.5 0 0 1 0-.707c.688-.688 1.673-.766 2.375-.72a5.927 5.927 0 0 1 1.013.16l3.134-3.133c-.021-.126-.039-.284-.039-.461 0-.431.108-1.023.589-1.503a.5.5 0 0 1 .353-.146z'/%3E%3C/svg%3E";



    return (
        <>
        <div className="betting-dashboard-container flex w-full gap-2 mx-auto select-none drop-shadow-xl lg:flex-col lg:overflow-y-auto" style={{zIndex: 999}}>
            <div className="w-full">
                <div className="flex items-end gap-2">
                    <div
                        className={`dashboard-tab translate-y-[1.5px] transition-all ease-in-out duration-100 cursor-pointer flex items-center gap-1 p-2 border-[1px] rounded-t-lg ${
                            activeTab === 'dashboard' ? 'active border-b-0' : 'border-b-[1px]'
                        }`}
                        onClick={() => handleTabSwitch('dashboard')}
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M6.21 5.056C8.13 2.58867 11.13 1 14.5 1C14.6326 1 14.7598 1.05268 14.8536 1.14645C14.9473 1.24021 15 1.36739 15 1.5C15 4.87067 13.4113 7.87 10.944 9.79067C11.0466 10.4335 11.0085 11.0909 10.8324 11.7176C10.6563 12.3443 10.3463 12.9253 9.92377 13.4205C9.50129 13.9158 8.97639 14.3135 8.38529 14.5862C7.79419 14.8588 7.15097 15 6.5 15C6.36739 15 6.24022 14.9473 6.14645 14.8536C6.05268 14.7598 6 14.6326 6 14.5V11.746C5.35195 11.2342 4.76617 10.6482 4.25467 10H1.5C1.36739 10 1.24021 9.94732 1.14645 9.85355C1.05268 9.75979 1 9.63261 1 9.5C0.999947 8.84897 1.14116 8.20568 1.41388 7.61453C1.68661 7.02337 2.08435 6.49843 2.57967 6.07594C3.07499 5.65345 3.65608 5.34346 4.28285 5.16737C4.90961 4.99128 5.56712 4.95328 6.21 5.056ZM10 4.5C9.60218 4.5 9.22064 4.65804 8.93934 4.93934C8.65804 5.22064 8.5 5.60218 8.5 6C8.5 6.39782 8.65804 6.77936 8.93934 7.06066C9.22064 7.34196 9.60218 7.5 10 7.5C10.3978 7.5 10.7794 7.34196 11.0607 7.06066C11.342 6.77936 11.5 6.39782 11.5 6C11.5 5.60218 11.342 5.22064 11.0607 4.93934C10.7794 4.65804 10.3978 4.5 10 4.5Z" fill="#F7F9FB"></path><path d="M3.50669 11.4947C3.55935 11.4554 3.60376 11.4062 3.63739 11.3498C3.67101 11.2933 3.69319 11.2308 3.70267 11.1658C3.71214 11.1008 3.70871 11.0346 3.69259 10.9709C3.67646 10.9072 3.64796 10.8474 3.60869 10.7947C3.56943 10.742 3.52017 10.6976 3.46374 10.664C3.40732 10.6304 3.34482 10.6082 3.27982 10.5987C3.21481 10.5893 3.14858 10.5927 3.08491 10.6088C3.02123 10.6249 2.96135 10.6534 2.90869 10.6927C2.39728 11.0731 1.99963 11.5861 1.75875 12.1762C1.51786 12.7663 1.44292 13.4111 1.54202 14.0407C1.55814 14.1456 1.6072 14.2426 1.6821 14.3177C1.75701 14.3929 1.85387 14.4423 1.95869 14.4587C2.58838 14.5577 3.23316 14.4827 3.82327 14.2417C4.41338 14.0007 4.92636 13.6029 5.30669 13.0914C5.34722 13.0389 5.37689 12.9788 5.39398 12.9147C5.41107 12.8506 5.41523 12.7837 5.40622 12.718C5.39721 12.6523 5.37521 12.589 5.34151 12.5319C5.3078 12.4747 5.26306 12.4249 5.20989 12.3852C5.15673 12.3455 5.09619 12.3168 5.03182 12.3008C4.96745 12.2847 4.90053 12.2816 4.83496 12.2917C4.76939 12.3018 4.70648 12.3248 4.64989 12.3594C4.5933 12.394 4.54417 12.4396 4.50536 12.4934C4.27287 12.806 3.97041 13.0599 3.62219 13.2347C3.27397 13.4096 2.88966 13.5004 2.50002 13.5C2.50002 12.68 2.89469 11.9514 3.50669 11.4947Z" fill="#F7F9FB"></path></svg>
                        <h2 className="text-xs font-bold text-white">Dashboard</h2>
                    </div>
                    <div className={`dashboard-tab lg:hidden translate-y-[1px] transition-all ease-in-out duration-100 cursor-pointer flex items-center gap-1 p-2 border-[1px] rounded-t-lg ${
                            activeTab === 'lucky' ? 'active border-b-0' : 'border-b-[1px]'
                        }`}
                        onClick={() => handleTabSwitch('lucky')}
                    >
                        <img src={luckey1} alt="luckey1"/>
                        <h2 className="flex items-center gap-2 text-xs font-bold text-white">Lucky Players<span className="text-green" id="lucky-count">{luckyPlayersCount}</span></h2>
                    </div>
                    <span className="flex items-center justify-end flex-grow pb-1 pr-2 text-xs text-white">
                        {roundId ? `#${roundId.substring(0, 8)}` : (wsConnected ? 'Waiting for round...' : 'Connecting...')}
                        {!wsConnected && <div className="ml-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>}
                        {wsConnected && !roundId && <div className="ml-2 w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>}
                        {wsConnected && roundId && <div className="ml-2 w-2 h-2 bg-green-500 rounded-full"></div>}
                    </span>
                </div>

                {activeTab === 'dashboard' && (
                    <div className="dashboard-panel border-[1px] rounded-tl-none rounded-tr-none sm:rounded-tr-2xl rounded-2xl p-2 w-full flex flex-col gap-3">
                        <div className="flex flex-col items-center w-full gap-2">
                            <div className="relative flex items-start justify-between gap-2 w-full">
                                {/* First Panel */}
                                <div className="betting-panel flex flex-col items-center w-full h-full gap-2 md:gap-2 rounded-[14px] shadowDiv p-1">
                                    <div className="flex flex-col items-center justify-between w-full gap-1">
                                        <div className="relative w-full h-full">
                                            <div id="betAmount" className="bet-input-container items-center justify-between  gap-0 p-1 rounded-[16px] border-[1px] w-full h-9 sm:h-auto mb-1 flex relative">
                                                <button 
                                                    onClick={() => {
                                                        if (isLocked1) return; // Disable when locked
                                                        const currentValue = parseFloat(inputValue1) || 0;
                                                        const newValue = Math.max(100, currentValue - 10);
                                                        setInputValue1(newValue.toString());
                                                    }}
                                                    disabled={isLocked1}
                                                    className={isLocked1 ? 'opacity-50 cursor-not-allowed border-0 outline-none' : 'transition-all ease-in-out cursor-pointer active:translate-y-1 border-0 outline-none focus:outline-none focus:ring-0'}
                                                    style={{ border: 'none', outline: 'none' }}
                                                >
                                                    <svg width="28" height="40" viewBox="0 0 28 40" fill="none"
                                                         xmlns="http://www.w3.org/2000/svg"
                                                         className={isLocked1 ? 'opacity-50' : ''}>
                                                        <path fillRule="evenodd" clipRule="evenodd"
                                                              d="M5.75 20C5.75 19.8011 5.82902 19.6103 5.96967 19.4697C6.11032 19.329 6.30109 19.25 6.5 19.25H21.5C21.6989 19.25 21.8897 19.329 22.0303 19.4697C22.171 19.6103 22.25 19.8011 22.25 20C22.25 20.1989 22.171 20.3897 22.0303 20.5303C21.8897 20.671 21.6989 20.75 21.5 20.75H6.5C6.30109 20.75 6.11032 20.671 5.96967 20.5303C5.82902 20.3897 5.75 20.1989 5.75 20Z"
                                                              fill="#F7F9FB"></path>
                                                    </svg>
                                                </button>
                                                <input
                                                    className={`bet-input w-24 text-2xl font-semibold text-center bg-transparent no-arrows sm:w-40 min-w-xs focus:outline-none focus:border-primary-green ${isLocked1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                    type="text"
                                                    value={inputValue1}
                                                    onChange={e => {
                                                        if (!isLocked1) {
                                                            validateAndSetInput(e.target.value, setInputValue1);
                                                        }
                                                    }}
                                                    onBlur={e => {
                                                        if (!isLocked1) {
                                                            const value = e.target.value.trim();
                                                            if (value === '') {
                                                                setInputValue1('100');
                                                            } else {
                                                                const numValue = parseInt(value);
                                                                if (isNaN(numValue) || numValue < 100) {
                                                                    setInputValue1('100');
                                                                }
                                                            }
                                                        }
                                                    }}
                                                    disabled={isLocked1}
                                                />
                                                <button
                                                    onClick={() => {
                                                        if (isLocked1) return; // Disable when locked
                                                        const currentValue = parseFloat(inputValue1) || 0;
                                                        const newValue = currentValue + 10;
                                                        setInputValue1(newValue.toString());
                                                    }}
                                                    disabled={isLocked1}
                                                    className={isLocked1 ? 'opacity-50 cursor-not-allowed border-0 outline-none' : 'transition-all ease-in-out cursor-pointer active:translate-y-1 border-0 outline-none focus:outline-none focus:ring-0'}
                                                    style={{ border: 'none', outline: 'none' }}
                                                >
                                                    <svg width="28" height="40" viewBox="0 0 28 40" fill="none"
                                                         xmlns="http://www.w3.org/2000/svg"
                                                         className={isLocked1 ? 'opacity-50' : ''}>
                                                        <path fillRule="evenodd" clipRule="evenodd"
                                                              d="M14 11.75C14.1989 11.75 14.3897 11.829 14.5303 11.9697C14.671 12.1103 14.75 12.3011 14.75 12.5V19.25H21.5C21.6989 19.25 21.8897 19.329 22.0303 19.4697C22.171 19.6103 22.25 19.8011 22.25 20C22.25 20.1989 22.171 20.3897 22.0303 20.5303C21.8897 20.671 21.6989 20.75 21.5 20.75H14.75V27.5C14.75 27.6989 14.671 27.8897 14.5303 28.0303C14.3897 28.171 14.1989 28.25 14 28.25C13.8011 28.25 13.6103 28.171 13.4697 28.0303C13.329 27.8897 13.25 27.6989 13.25 27.5V20.75H6.5C6.30109 20.75 6.11032 20.671 5.96967 20.5303C5.82902 20.3897 5.75 20.1989 5.75 20C5.75 19.8011 5.82902 19.6103 5.96967 19.4697C6.11032 19.329 6.30109 19.25 6.5 19.25H13.25V12.5C13.25 12.3011 13.329 12.1103 13.4697 11.9697C13.6103 11.829 13.8011 11.75 14 11.75Z"
                                                              fill="#F7F9FB"></path>
                                                    </svg>
                                                </button>
                                            </div>
                                            
                                            {/* Lock overlay covering only input area, not bet button */}
                                            {isLocked1 && (
                                                <div className="lock-overlay absolute inset-0 flex items-center justify-center rounded-[16px] z-20" style={{top: '-4px', bottom: '0px'}}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginTop: '10px'}}>
                                                        <path d="M19 11H5C3.89543 11 3 11.8954 3 13V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V13C21 11.8954 20.1046 11 19 11Z" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                                        <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                                    </svg>
                                                </div>
                                            )}
                                            
                                            <AmountSelector inputValue={inputValue1} setInputValue={setInputValue1} isLocked={isLocked1}/>
                                        </div>
                                    </div>

                                    {renderBetPanel(state1, 1, "FIRST")}
                                    {renderAutoBetPanel("Auto Bet", autoBet1, setAutoBet1)}
                                    {renderPanel(autoCashout1, setAutoCashout1, contentRef1, maxHeight1, "Auto Cashout", autoCashoutTarget1, setAutoCashoutTarget1)}
                                </div>

                                {/* Second Panel */}
                                <div className="betting-panel flex flex-col items-center w-full h-full gap-2 md:gap-2 rounded-[14px] shadowDiv p-1">
                                    <div className="flex flex-col items-center justify-between w-full gap-1">
                                        <div className="relative w-full h-full">
                                            <div id="betAmount" className="bet-input-container items-center justify-between  gap-0 p-1 rounded-[16px] border-[1px] w-full h-9 sm:h-auto mb-1 flex relative">
                                                <button 
                                                    onClick={() => {
                                                        if (isLocked2) return; // Disable when locked
                                                        const currentValue = parseFloat(inputValue2) || 0;
                                                        const newValue = Math.max(100, currentValue - 10);
                                                        setInputValue2(newValue.toString());
                                                    }}
                                                    disabled={isLocked2}
                                                    className={isLocked2 ? 'opacity-50 cursor-not-allowed' : 'transition-all ease-in-out cursor-pointer active:translate-y-1'}
                                                >
                                                    <svg width="28" height="40" viewBox="0 0 28 40" fill="none"
                                                         xmlns="http://www.w3.org/2000/svg"
                                                         className={isLocked2 ? 'opacity-50' : ''}>
                                                        <path fillRule="evenodd" clipRule="evenodd"
                                                              d="M5.75 20C5.75 19.8011 5.82902 19.6103 5.96967 19.4697C6.11032 19.329 6.30109 19.25 6.5 19.25H21.5C21.6989 19.25 21.8897 19.329 22.0303 19.4697C22.171 19.6103 22.25 19.8011 22.25 20C22.25 20.1989 22.171 20.3897 22.0303 20.5303C21.8897 20.671 21.6989 20.75 21.5 20.75H6.5C6.30109 20.75 6.11032 20.671 5.96967 20.5303C5.82902 20.3897 5.75 20.1989 5.75 20Z"
                                                              fill="#F7F9FB"></path>
                                                    </svg>
                                                </button>
                                                <input
                                                    className={`bet-input w-24 text-2xl font-semibold text-center bg-transparent no-arrows sm:w-40 min-w-xs focus:outline-none focus:border-primary-green ${isLocked2 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                    type="text"
                                                    value={inputValue2}
                                                    onChange={e => {
                                                        if (!isLocked2) {
                                                            validateAndSetInput(e.target.value, setInputValue2);
                                                        }
                                                    }}
                                                    onBlur={e => {
                                                        if (!isLocked2) {
                                                            const value = e.target.value.trim();
                                                            if (value === '') {
                                                                setInputValue2('100');
                                                            } else {
                                                                const numValue = parseInt(value);
                                                                if (isNaN(numValue) || numValue < 100) {
                                                                    setInputValue2('100');
                                                                }
                                                            }
                                                        }
                                                    }}
                                                    disabled={isLocked2}
                                                />
                                                <button
                                                    onClick={() => {
                                                        if (isLocked2) return; // Disable when locked
                                                        const currentValue = parseFloat(inputValue2) || 0;
                                                        const newValue = currentValue + 10;
                                                        setInputValue2(newValue.toString());
                                                    }}
                                                    disabled={isLocked2}
                                                    className={isLocked2 ? 'opacity-50 cursor-not-allowed' : 'transition-all ease-in-out cursor-pointer active:translate-y-1'}
                                                >
                                                    <svg width="28" height="40" viewBox="0 0 28 40" fill="none"
                                                         xmlns="http://www.w3.org/2000/svg"
                                                         className={isLocked2 ? 'opacity-50' : ''}>
                                                        <path fillRule="evenodd" clipRule="evenodd"
                                                              d="M14 11.75C14.1989 11.75 14.3897 11.829 14.5303 11.9697C14.671 12.1103 14.75 12.3011 14.75 12.5V19.25H21.5C21.6989 19.25 21.8897 19.329 22.0303 19.4697C22.171 19.6103 22.25 19.8011 22.25 20C22.25 20.1989 22.171 20.3897 22.0303 20.5303C21.8897 20.671 21.6989 20.75 21.5 20.75H14.75V27.5C14.75 27.6989 14.671 27.8897 14.5303 28.0303C14.3897 28.171 14.1989 28.25 14 28.25C13.8011 28.25 13.6103 28.171 13.4697 28.0303C13.329 27.8897 13.25 27.6989 13.25 27.5V20.75H6.5C6.30109 20.75 6.11032 20.671 5.96967 20.5303C5.82902 20.3897 5.75 20.1989 5.75 20C5.75 19.8011 5.82902 19.6103 5.96967 19.4697C6.11032 19.329 6.30109 19.25 6.5 19.25H13.25V12.5C13.25 12.3011 13.329 12.1103 13.4697 11.9697C13.6103 11.829 13.8011 11.75 14 11.75Z"
                                                              fill="#F7F9FB"></path>
                                                    </svg>
                                                </button>
                                            </div>
                                            
                                            {/* Lock overlay covering only input area, not bet button */}
                                            {isLocked2 && (
                                                <div className="absolute inset-0 flex items-center justify-center rounded-[16px] z-20" style={{top: '-4px', bottom: '0px', backgroundColor: '#ffffff33'}}>
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginTop: '10px'}}>
                                                        <path d="M19 11H5C3.89543 11 3 11.8954 3 13V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V13C21 11.8954 20.1046 11 19 11Z" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                                        <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                                    </svg>
                                                </div>
                                            )}
                                            
                                            <AmountSelector inputValue={inputValue2} setInputValue={setInputValue2} isLocked={isLocked2}/>
                                        </div>
                                    </div>

                                    {renderBetPanel(state2, 2, "SECOND")}
                                    {renderAutoBetPanel("Auto Bet", autoBet2, setAutoBet2)}
                                    {renderPanel(autoCashout2, setAutoCashout2, contentRef2, maxHeight2, "Auto Cashout", autoCashoutTarget2, setAutoCashoutTarget2)}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'lucky' && (
                    <div className="lucky-players-container border-[1px] h-96 rounded-3xl rounded-tl-none overflow-hidden w-full flex flex-col gap-3">
                        <div className="relative flex flex-col w-full h-96">
                            <div className="pb-4 overflow-auto scrollbar-sm">
                                <table className="lucky-players-table w-full text-sm text-left">
                                    <thead className="sticky top-0 z-30 text-xs text-white uppercase bg-gray-200/20 backdrop-blur-md">
                                    <tr>
                                        <th scope="col" className="px-4 py-2">user</th>
                                        <th scope="col" className="px-4 py-2">
                        <span className="flex gap-1">
                          <span>bet</span>
                          <span className="font-semibold text-primary-green">{totalBetAmount.toLocaleString()}</span>
                        </span>
                                        </th>
                                        <th scope="col" className="px-4 py-2">X</th>
                                        <th scope="col" className="px-4 py-2">win</th>
                                    </tr>
                                    </thead>
                                    <LuckyPlayers onCountUpdate={setLuckyPlayersCount} onTotalBetUpdate={setTotalBetAmount}/>
                                </table>
                            </div>
                            <div className="lucky-players-gradient absolute bottom-0 left-0 w-full h-10 rounded-b-3xl"></div>
                        </div>
                    </div>
                )}
            </div>

            <div className="flex-col hidden w-1/2 h-full lg:w-full lg:flex">
                    <div className="lucky-players-header translate-y-[1.5px] mt-2 flex items-center gap-1 p-2 w-fit border-[1px] border-b-0 rounded-t-lg">
                    <img src={luckey1} alt="luckey1"/>
                        <h2 className="flex items-center gap-2 text-xs font-bold text-white">Lucky Players<span className="text-green" id="lucky-count-desktop">{luckyPlayersCount}</span></h2>
                    </div>
                <div className="lucky-players-container h-fit rounded-tl-none flex border-[1px] rounded-3xl overflow-hidden w-full flex-col gap-3">
                    <div className="relative flex flex-col w-full h-96">
                        <div className="pb-4 overflow-auto scrollbar-sm">
                            <table className="lucky-players-table w-full text-sm text-left">
                                <thead className="sticky top-0 z-30 text-xs text-white uppercase bg-gray-200/20 backdrop-blur-md">
                                <tr>
                                    <th scope="col" className="px-4 py-2">user</th>
                                    <th scope="col" className="px-4 py-2">
                                      <span className="flex gap-1">
                                        <span>bet</span>
                                        <span className="font-semibold text-primary-green">{totalBetAmount.toLocaleString()}</span>
                                      </span>
                                    </th>
                                    <th scope="col" className="px-4 py-2">X</th>
                                    <th scope="col" className="px-4 py-2">win</th>
                                </tr>
                                </thead>
                                <LuckyPlayers onCountUpdate={setLuckyPlayersCount} onTotalBetUpdate={setTotalBetAmount}/>
                            </table>
                </div>
                        <div className="lucky-players-gradient absolute bottom-0 left-0 w-full h-10 rounded-b-3xl"></div>
            </div>
                </div>
            </div>
        </div>
        
        {/* Custom Popup */}
        {/* The showCustomPopup function is now passed as a prop, so this component no longer manages its own popup state. */}
        </>
        );
    }