import React, { useState } from 'react';
import './GameInstructions.css';
import './global.css';
import './fonts.css';

const GameInstructions: React.FC = () => {
    const [activeTab, setActiveTab] = useState('howToPlay');

    const tabList = [
        { name: 'howToPlay', label: 'How to Play' },
        { name: 'description', label: 'Description' },
    ];

    const howToPlayList = [
        "Make your bet before takeoff.",
        "Users can not cancel their bets after takeoff.",
        "Any bets placed after takeoff will be placed in the next round.",
        "Cashouts can only be done for active bets while the flight is still in air.",
        "The maximum multiplier is 100x, while the minimum is 1x. The cashout multiplier ranges from 1.01x to 99.99x.",
        "If the cashout multiplier matches the crash multiplier, the player will lose the bet.",
        "Auto-play is available, allowing users to set both an auto-play and an auto-cashout limit.",
    ];

    const descriptionList = [
        { label: "Thrilling Timing:", text: "Test your instincts by placing bets before the number crashes, aiming to cash out at the perfect moment for maximum rewards." },
        { label: "Risk and Reward:", text: "Decide whether to cash out early for guaranteed winnings or stay in the game and risk losing it all for a chance at bigger prizes." },
        { label: "Customizable Bets:", text: "With minimum and maximum bet limits, tailor your wagers to suit your comfort level and playing style." },
        { label: "Continuous Action:", text: "Experience the excitement of non-stop rounds, with each new round offering fresh opportunities to test your luck and strategy." },
        { text: "A player can win up to a maximum of 99.99x." },
        { text: "Session token expires after 45 minutes - you'll need to refresh to continue playing" },
        { label: "Return to Player (RTP):", text: "95%" },
    ];

    return (
        <div className="w-full">
            <div className="block">
                <div className="flex flex-col justify-center gap-2 mx-auto text-text-white max-w-7xl">
                    {/* Tabs */}
                    <div className="flex gap-2">
                        {tabList.map((tab) => (
                            <h1
                                key={tab.name}
                                className={`text-lg font-bold py-1 px-2 rounded-lg cursor-pointer text-text-white ${
                                    activeTab === tab.name ? 'bg-text-white/10 hover:bg-text-white/10' : ''
                                } transition-colors`}
                                onClick={() => setActiveTab(tab.name)}
                            >
                                {tab.label}
                            </h1>
                        ))}
                    </div>

                    {/* Content */}
                    {activeTab === 'howToPlay' ? (
                        <ol className="space-y-2 text-sm font-semibold list-decimal list-inside shadow-lg text-text-white">
                            {howToPlayList.map((item, index) => (
                                <li key={index} className="p-2 border-[1px] rounded-lg" style={{borderColor: '#373861'}}>
                                    {item}
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <div className="w-full p-4 text-text-white">
                            <div className="mb-6">
                                <ul className="ml-4 list-disc space-y-3">
                                    {descriptionList.map((item, idx) => (
                                        <li key={idx}>
                                            {item.label && <strong>{item.label}</strong>} {item.text}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GameInstructions;
