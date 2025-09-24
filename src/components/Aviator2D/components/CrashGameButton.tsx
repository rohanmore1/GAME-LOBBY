import React, { useEffect, useState, useRef } from "react";
import Toast from "./Toast";
import { useEnhancedAuth } from '../contexts/EnhancedAuthContext';

interface GameData {
    multiplier: number;
    timer: number;
    betAllowed: boolean;
    roundId: string;
    isCrash: boolean;
    dateTime: string;
    checkTimer?: number;
}

interface WinResponse {
    msg: string;
    betId: string | null;
    winLoss: number;
    status: boolean;
}

interface CrashGameButtonProps {
    bet: number;
    onProfileRefresh?: (reason: string) => void;
    autoCashoutEnabled?: boolean;
    autoCashoutTarget?: number; // e.g., 1.10
    onBetPlaced?: (betId: string, roundId: string) => void;
    onBetReset?: () => void;
    shouldReset?: boolean;
    externalToastTrigger?: { rate: number; amount: number; type: "AUTO" | "MANUAL" } | null;
}

const CrashGameButton: React.FC<CrashGameButtonProps> = ({ bet, onProfileRefresh, autoCashoutEnabled = false, autoCashoutTarget, onBetPlaced, onBetReset, shouldReset, externalToastTrigger }) => {
    const { enhancedApiService, isAuthenticated, token: authToken } = useEnhancedAuth();
    const [betAllowed, setBetAllowed] = useState<boolean>(false);
    const [multiplier, setMultiplier] = useState<number>(1.0);
    const [userWaiting, setUserWaiting] = useState<boolean>(false);
    const [betPlaced, setBetPlaced] = useState<boolean>(false);
    const [buttonLabel, setButtonLabel] = useState<string>("Place Bet");
    const [userCanceled, setUserCanceled] = useState<boolean>(false);
    const [isPlacingBet, setIsPlacingBet] = useState<boolean>(false);

    const [roundId, setRoundId] = useState<string>("");
    const [betId, setBetId] = useState<string>("");

    const [showToast, setShowToast] = useState(false);

    const currentRoundId = useRef<string>("");
    const autoCashedRef = useRef<boolean>(false);

    const [winData, setWinData] = useState<WinResponse | null>(null);
    const [lastCashoutRate, setLastCashoutRate] = useState<number>(0);
    const [lastCollectType, setLastCollectType] = useState<"AUTO" | "MANUAL">("MANUAL");

    // Function to reset button to normal state
    const resetButtonState = () => {
        setBetPlaced(false);
        setUserWaiting(false);
        setButtonLabel("Place Bet");
        setUserCanceled(false);
        setIsPlacingBet(false);
        setShowToast(false);
        setBetId("");
        setRoundId("");
        autoCashedRef.current = false;
    };

    // Listen for shouldReset prop changes
    useEffect(() => {
        if (shouldReset) {
            resetButtonState();
        }
    }, [shouldReset]);

    // Listen for external toast trigger (from parent auto cashout)

    useEffect(() => {
        if (externalToastTrigger) {
            setLastCashoutRate(externalToastTrigger.rate);
            setLastCollectType(externalToastTrigger.type);
            setWinData({
                msg: externalToastTrigger.type === 'AUTO' ? 'Auto cash out' : 'Cash out',
                betId: betId || '',
                winLoss: externalToastTrigger.amount,
                status: true
            });
            setShowToast(true);
        }
    }, [externalToastTrigger]);

    useEffect(() => {
        const ws = new WebSocket("wss://casino.api.progames.bet/ws/crash");

        ws.onmessage = (event: MessageEvent) => {
            try {
                const data: GameData = JSON.parse(event.data);
                setBetAllowed(data.betAllowed);
                setMultiplier(data.multiplier);
                currentRoundId.current = data.roundId;

                // Don't process any betting logic if user has canceled
                if (userCanceled) {
                    return;
                }
                if (data.isCrash) {
                    setBetId("");
                    setRoundId("");
                    autoCashedRef.current = false; // reset on crash
                }

                if (data.timer === 2 && userWaiting && !betPlaced && !userCanceled && !isPlacingBet) {
                    placeBet(data.roundId, data.multiplier);
                }

                if (!data.betAllowed && !userWaiting) {
                    setBetPlaced(false);
                    setButtonLabel("Place Bet");
                    setUserCanceled(false);
                    setIsPlacingBet(false);
                    autoCashedRef.current = false; // reset between rounds
                }

                // Auto Cashout: if enabled, bet is placed, and multiplier >= target
                if (
                    autoCashoutEnabled &&
                    !autoCashedRef.current &&
                    betPlaced &&
                    betId && roundId &&
                    typeof autoCashoutTarget === 'number' && autoCashoutTarget > 1.0 &&
                    (Math.floor(data.multiplier * 100) / 100) >= (Math.floor(autoCashoutTarget * 100) / 100)
                ) {
                    autoCashedRef.current = true;
                    // Use AUTO collect type and round to 2 decimals like 3D
                    const rounded = Math.floor(data.multiplier * 100) / 100;
                    cashOutInternal("AUTO", rounded);
                }
            } catch (error) {
                console.error("Error parsing WebSocket data:", error);
            }
        };

        ws.onerror = (error) => {
            console.error("WebSocket error:", error);
        };

        return () => ws.close();
    }, [userWaiting, betPlaced, userCanceled, isPlacingBet, autoCashoutEnabled, autoCashoutTarget, betId, roundId]);

    const handleButtonClick = () => {

        if (betPlaced) {
            // Cancel placed bet (UI state only)
            setUserWaiting(false);
            setBetPlaced(false);
            setButtonLabel("Place Bet");
            setUserCanceled(false);
            setIsPlacingBet(false);
            autoCashedRef.current = false;
        } else if (userWaiting) {
            // Cancel waiting
            setUserWaiting(false);
            setUserCanceled(true); // Mark that user canceled
            setButtonLabel("Place Bet");
            setIsPlacingBet(false);

            // Add a small delay to prevent WebSocket interference
            setTimeout(() => {
                if (userCanceled) {
                    setButtonLabel("Place Bet");
                }
            }, 100);
        } else {
            // Always wait for next round (bet will be placed at last 1 second)
            setUserWaiting(true);
            setUserCanceled(false); // Reset cancel flag
            setButtonLabel("Cancel");
            autoCashedRef.current = false;
        }
    };

    const placeBet = async (roundId: string, multiplier: number) => {
        setMultiplier(multiplier);
        // Prevent double betting
        if (isPlacingBet || betPlaced) {
            return;
        }

        setIsPlacingBet(true);

        if (!isAuthenticated || !authToken) {
            setUserWaiting(false);
            setBetPlaced(false);
            setButtonLabel("Place Bet");
            setUserCanceled(false);
            setIsPlacingBet(false);
            return;
        }

        try {

            // Use enhanced API service with proper Bearer token
            const result = await enhancedApiService.placeBet(roundId, bet, "FIRST");

            if ((result.status === true || result.errorCode === 0) && result.betId) {
                setRoundId(roundId);
                setBetId(result.betId);
                setBetPlaced(true);
                setUserWaiting(false);
                setButtonLabel("Bet Placed");
                setUserCanceled(false);
                setIsPlacingBet(false);
                autoCashedRef.current = false;

                // Notify parent component about bet placement
                if (onBetPlaced) {
                    onBetPlaced(result.betId, roundId);
                }

                if (onProfileRefresh) {
                    onProfileRefresh('after_bet');
                } else {
                    console.log('❌ CrashGameButton: onProfileRefresh is not available');
                }
            } else {
                throw new Error(result.errorMessage || 'Failed to place bet');
            }
        } catch (error) {
            console.error("❌ Error placing bet:", error);
            setUserWaiting(false);
            setBetPlaced(false);
            setButtonLabel("Place Bet");
            setUserCanceled(false);
            setIsPlacingBet(false);
            autoCashedRef.current = false;
        }
    };
    const cashOutInternal = async (collectType: "AUTO" | "MANUAL", rateOverride?: number) => {
        setIsPlacingBet(true);
        if (!isAuthenticated || !authToken) {
            return;
        }

        try {
            const rate = typeof rateOverride === 'number' ? rateOverride : Math.floor(multiplier * 100) / 100;
            const result = await enhancedApiService.cashOut(betId, roundId, rate, collectType, '04');

            if (result.status === true || result.errorCode === 0) {
                setLastCashoutRate(rate);
                setLastCollectType(collectType);
                setShowToast(true);
                setRoundId("");
                setBetId("");
                setWinData({
                    msg: result.msg || "Success",
                    betId: result.betId || "",
                    winLoss: result.winLoss || 0,
                    status: result.status || true
                });

                // Notify parent component about bet reset
                if (onBetReset) {
                    onBetReset();
                }

                if (onProfileRefresh) {
                    onProfileRefresh('after_cashout');
                } else {
                    console.log('❌ CrashGameButton: onProfileRefresh is not available for cashout');
                }
            } else {
                throw new Error(result.errorMessage || 'Failed to cash out');
            }
        } catch (error) {
            console.error("❌ Error cashout bet:", error);
        }
    };

    const cashOutBet = async () => cashOutInternal("MANUAL");

    return (
        <>
            {betId && roundId ?
                <div className="bet-section-main2" onClick={cashOutBet}>
                    <button className='bet-button'
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2px", flexDirection: "column", backgroundColor: "#d07206" }}>
                        Cash Out
                        <span style={{ fontSize: "12px" }}>{(bet * multiplier).toFixed(2)} INR</span>
                    </button>
                </div> :
                <div className="bet-section-main2" onClick={handleButtonClick}>
                    <button
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', backgroundColor: userWaiting ? '#f3001e' : '#28a909', lineHeight: '30px', outline: 'none', border: 'none' }}
                        className={`bet-button ${userWaiting ? 'red hover:bg-[#f3001e]' : 'green'}`}>
                        {buttonLabel === "Cancel" ? <span>Cancel</span> : <span>Bet</span>}
                        {buttonLabel === "Cancel" ? betAllowed ? "" : <span style={{ fontSize: '12px' }}>Waiting for next round</span> : <span>{(bet).toFixed(2)} <span style={{ fontSize: '18px' }}>INR</span></span>}
                    </button>
                </div>
            }
            {showToast && (<Toast
                // message={lastCollectType === 'AUTO' ? `Auto cash out at ${lastCashoutRate.toFixed(2)}x` : `Cash out at ${lastCashoutRate.toFixed(2)}x`}
                message="You have cashed out!"
                multiplier={`${lastCashoutRate.toFixed(2)}x`}
                amount={winData?.winLoss !== undefined ? winData.winLoss.toFixed(2) : "0.00"}
                onClose={() => setShowToast(false)}
            />)}
        </>
    );
};

export default CrashGameButton;