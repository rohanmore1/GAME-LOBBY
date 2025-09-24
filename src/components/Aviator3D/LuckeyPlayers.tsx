import React, { useEffect, useState } from 'react';
import lucky_coin from "../../assets/svgs/lucky_coin.svg";
import './LuckyPlayers.css';
import './global.css';
import './fonts.css';

interface LuckyPlayer {
    id: number;
    userName: string;
    amount: number;
    collectRate: number;
    winLoss: number;
}

interface LuckyPlayersProps {
  onCountUpdate: (count: number) => void;
  onTotalBetUpdate: (total: number) => void;
}

const LuckyPlayers: React.FC<LuckyPlayersProps> = ({ onCountUpdate, onTotalBetUpdate }) => {
    const [luckyPlayers, setLuckyPlayers] = useState<LuckyPlayer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

    useEffect(() => {
        const fetchLuckyPlayers = async () => {
            try {
                setLoading(true);
                // Get stored token from localStorage
                const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
                
                if (!storedToken) {
                    setError('No authentication token found');
                    setLoading(false);
                    return;
                }

                const response = await fetch('https://casino.api.progames.bet/api/v1/aviator/allBets', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${storedToken}`,
                    },
                });
                
                if (response.ok) {
                    const data = await response.json();

                    
                    // Show all players
                    const filteredPlayers = data;
                    

                    
                    setLuckyPlayers(filteredPlayers);
                    
                    // Update count in parent component
                    if (onCountUpdate) {
                        onCountUpdate(filteredPlayers.length);
                    }
                    
                    // Update total bet amount in parent component
                    if (onTotalBetUpdate) {
                        const totalBet = filteredPlayers.reduce((sum: number, player: LuckyPlayer) => sum + player.amount, 0);
                        onTotalBetUpdate(totalBet);
                    }
                    
                    // Mark as loaded once and clear loading state
                    if (!hasLoadedOnce) {
                        setHasLoadedOnce(true);
                        setLoading(false);
                    }
                } else {
                    setError('Failed to fetch lucky players');
                    if (!hasLoadedOnce) {
                        setLoading(false);
                    }
                }
            } catch (err) {
                setError('Error fetching lucky players');

                if (!hasLoadedOnce) {
                    setLoading(false);
                }
            }
        };

        fetchLuckyPlayers();

        // Refresh data every 2 seconds
        const interval = setInterval(fetchLuckyPlayers, 2000);
        return () => clearInterval(interval);
    }, [onCountUpdate, onTotalBetUpdate]);

    if (loading && !hasLoadedOnce) {
        return (
            <tbody>
                <tr className="lucky-player-row font-semibold text-text-white/60">
                    <td className="w-2 px-4 py-2 text-center" colSpan={4}>
                        Loading lucky players...
                    </td>
                </tr>
            </tbody>
        );
    }

    if (error) {
        return (
            <tbody>
                <tr className="lucky-player-row font-semibold text-text-white/60">
                    <td className="w-2 px-4 py-2 text-center" colSpan={4}>
                        {error}
                    </td>
                </tr>
            </tbody>
        );
    }

    if (luckyPlayers.length === 0) {
        return (
            <tbody>
                <tr className="lucky-player-row font-semibold text-text-white/60">
                    <td className="w-2 px-4 py-2 text-center" colSpan={4}>
                        No lucky players yet
                    </td>
                </tr>
            </tbody>
        );
    }

    return (
        <>
            <style>
                {`
                    .lucky-player-row {
                        transition: background-color 0.2s ease;
                    }
                    .lucky-player-row:nth-child(even) {
                        background-color: #1a1a1a;
                    }
                    .lucky-player-row:nth-child(odd) {
                        background-color: #2a2a2a;
                    }
                    .lucky-player-row:hover {
                        background-color: #4a4a4a !important;
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(5px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .lucky-player-row {
                        animation: fadeIn 0.3s ease-in-out;
                    }
                `}
            </style>
            
            <tbody>

                {luckyPlayers.map((player, index) => {

                    
                    // Get current user's username from localStorage
                    const currentUsername = localStorage.getItem('myUsername') || 'Player1';
                    
                    // Format username: show "You" if it's current user, otherwise show first 3 letters + ***
                    const displayUsername = player.userName === currentUsername 
                        ? 'You' 
                        : player.userName.length > 3 
                            ? player.userName.substring(0, 3) + '***'
                            : player.userName + '***';
                    
                    return (
                        <tr key={player.id || index} className="lucky-player-row font-semibold text-text-white/60">
                            <td className="px-4 py-2">
                                <div className="flex items-center gap-2">
                                    <img src={lucky_coin} alt="lucky coin" className="w-4 h-4" />
                                    <span className="text-white">{displayUsername}</span>
                                </div>
                            </td>
                            <td className="px-4 py-2 text-center">
                                <span className="text-primary-green font-bold">
                                    {player.amount.toLocaleString()}
                                </span>
                            </td>
                            <td className="px-4 py-2 text-center">
                                {player.collectRate > 0 ? (
                                    <span className="text-white font-bold">
                                        {player.collectRate.toFixed(2)}x
                                    </span>
                                ) : (
                                    <span className="text-gray-400">-</span>
                                )}
                            </td>
                            <td className="px-4 py-2 text-center">
                                {player.winLoss !== 0 ? (
                                    <span className="text-green font-bold">
                                        {player.winLoss > 0 ? `+${player.winLoss.toLocaleString()}` : player.winLoss.toLocaleString()}
                                    </span>
                                ) : (
                                    <span className="text-gray-400">-</span>
                                )}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </>
    );
};

export default LuckyPlayers;