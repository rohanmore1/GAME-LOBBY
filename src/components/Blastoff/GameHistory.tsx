import React, { useState, useEffect } from 'react';
import timer from "../../assets/svgs/history_timer.svg";
import king from "../../assets/svgs/king.svg";
import './GameHistory.css';
import './global.css';
import './fonts.css';

interface HistoryItem {
    value: number;
    type: string;
}

interface GameHistoryProps {
  recentCrashes?: any[];
}

const GameHistory: React.FC<GameHistoryProps> = ({ recentCrashes = [] }) => {
    const [displayData, setDisplayData] = useState<HistoryItem[]>([]);
    const [fetchError, setFetchError] = useState<string | null>(null);

    // Consolidated data processing function
    const processCrashData = (data: any) => {
        if (!data || typeof data !== 'object') {
            return [];
        }

        let crashes = [];
        
        if (Array.isArray(data)) {
            // If it's an array, extract result from each item
            crashes = data
                .map(item => {
                    // First try to get result directly
                    if (item?.result !== undefined && item?.result !== null) {
                        return item.result;
                    }
                    
                    // If no result field, calculate from decimal (websocket case)
                    if (item?.decimal !== undefined && item?.decimal !== null) {
                        const decimalValue = parseFloat(item.decimal);
                        if (!isNaN(decimalValue) && decimalValue > 0) {
                            // Convert decimal to crash multiplier
                            // This is a simplified conversion - adjust as needed
                            const result = 1 + (decimalValue % 100) / 100;
                            return result;
                        }
                    }
                    
                    return null;
                })
                .filter(result => result !== undefined && result !== null && !isNaN(result));
        } else {
            // If it's an object with numbered keys, extract from those
            crashes = Object.keys(data)
                .filter(key => !isNaN(Number(key))) // Only numeric keys
                .sort((a, b) => parseInt(b) - parseInt(a)) // Sort newest first
                .map(key => {
                    const crashData = data[key];
                    
                    // First try to get result directly
                    if (crashData?.result !== undefined && crashData?.result !== null) {
                        return crashData.result;
                    }
                    
                    // If no result field, calculate from decimal (websocket case)
                    if (crashData?.decimal !== undefined && crashData?.decimal !== null) {
                        const decimalValue = parseFloat(crashData.decimal);
                        if (!isNaN(decimalValue) && decimalValue > 0) {
                            const result = 1 + (decimalValue % 100) / 100;
                            return result;
                        }
                    }
                    
                    return null;
                })
                .filter(result => result !== undefined && result !== null && !isNaN(result));
        }
        
        // Process the extracted crash values
        const formattedData = crashes.map(crash => {
            const value = parseFloat(crash);
            
            // Validate the value
            if (isNaN(value) || value <= 0) {
                return null;
            }
            
            return {
                value,
                type: value >= 10 ? "golden" : value >= 2 ? "green" : "orange"
            };
        }).filter(item => item !== null);
        
        return formattedData;
    };

    const fetchRecentCrashes = async () => {
        try {
            setFetchError(null);
            const token = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
            
            if (!token) {
                setFetchError('Authentication required');
                return;
            }

            const response = await fetch('https://casino.api.progames.bet/api/v1/aviator/recentCrash', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
            });
            
            if (response.ok) {
                const data = await response.json();
                const formattedData = processCrashData(data);
                setDisplayData(formattedData);
            } else {
                setFetchError(`Failed to fetch data (${response.status})`);
            }
        } catch (error) {

            setFetchError('Network error');
        }
    };

    useEffect(() => {
        // Only fetch on initial load, then rely on websocket events
        fetchRecentCrashes();
    }, []);

    useEffect(() => {
        // Handle websocket updates - use the same processing logic
        if (recentCrashes && recentCrashes.length > 0) {
            const formattedData = processCrashData(recentCrashes);
            setDisplayData(formattedData);
        }
    }, [recentCrashes]);

    const renderHistoryItem = (item: HistoryItem, index: number) => {
        // Safety check to prevent NaN values
        if (!item || isNaN(item.value) || item.value === undefined || item.value === null) {
            return (
                <div key={index} className="px-3 py-1 text-sm flex gap-1 items-center justify-center drop-shadow-sm font-bold relative rounded-lg text-text-white border border-gray-500">
                    --
                </div>
            );
        }

        const isGolden = item.type === "golden";
        const className = `px-3 py-1 text-sm flex gap-1 items-center justify-center drop-shadow-sm font-bold relative rounded-lg ${
            isGolden ? "text-text-white golden-card goldShimmer col-span-2" :
            item.type === "green" ? "text-text-white border border-primary-green" :
            "text-text-white border"
        }`;

        return (
            <div key={index} className={className} style={
                item.type === "orange" ? { borderColor: '#E65100' } : 
                item.type === "green" ? { borderColor: '#4CAF50' } : {}
            }>
                {isGolden && <img src={king} alt="king" className="w-3 h-3" />}
                {item.value < 1 ? '1.00' : (Math.floor(item.value * 100) / 100).toFixed(2)}
            </div>
        );
    };

    return (
        <>
            <div id="step-gameHistory" className="relative flex items-center w-screen gap-2 px-3 py-1 mx-auto sm:py-2 max-w-7xl">
                <div
                    className="flex items-center justify-center gap-1 px-2 py-[6px] text-xs font-bold rounded-lg cursor-pointer text-text-white"
                    style={{backgroundColor: '#2A2A4A'}}
                    onClick={() => (document.getElementById("my_modal_3") as HTMLDialogElement)?.showModal()}
                >
                    <img src={timer} alt="timer" />
                    <span className="hidden sm:flex">History</span>
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="w-4 h-4 text-text-white" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                </div>
                
                
                <div className="flex items-center flex-grow gap-2 overflow-y-auto scrollbar-none">
                    {displayData.length > 0 ? (
                        displayData.map(renderHistoryItem)
                    ) : (
                        <div className="text-xs text-gray-400 px-2">
                            No data available (API might be loading...)
                        </div>
                    )}
                </div>
                
                <span className="absolute right-0 w-24 h-full -translate-x-3" style={{background: 'linear-gradient(to left, #0a0928, transparent)'}}></span>
                
                <dialog id="my_modal_3" className="border-2 rounded-lg shadow-md modal" style={{backgroundColor: '#2A2A4A', borderColor: '#373861'}}>
                    <form method="dialog" className="modal-box">
                        <button className="absolute p-2 px-3 text-text-white rounded-full btn btn-sm btn-circle right-2 top-2" style={{backgroundColor: '#3A3A5A'}}>✕</button>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-text-white">Last 50 Rounds</h3>
                        </div>
                        <div className="grid grid-cols-5 gap-2 mt-2 sm:grid-cols-10">
                            {displayData.slice(0, 50).map((item, index) => <div key={index}>{renderHistoryItem(item, index)}</div>)}
                        </div>
                    </form>
                </dialog>
            </div>
        </>
    );
};

export default GameHistory;
