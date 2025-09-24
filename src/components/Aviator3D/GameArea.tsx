import React, { memo, useState, useEffect } from 'react';
import './GameArea.css';
import './global.css';
import './fonts.css';

const GameArea: React.FC = memo(() => {
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.data.type === 'UNITY_LOADED') {
                if (event.data.status === 'success') {
                    console.log('Unity game loaded successfully');
                } else {
                    console.error('Unity game failed to load:', event.data.message);
                    setErrorMessage(event.data.message || 'Unity game failed to load');
                }
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    if (errorMessage) {
        return (
            <div className="game-area-container">
                <div className="unity-error">
                    <h3>Unity Game Error</h3>
                    <p>{errorMessage}</p>
                    <button onClick={() => window.location.reload()}>Retry</button>
                </div>
            </div>
        );
    }

    return (
        <div className="game-area-container">
            <iframe 
                src="/Aviator3D/unity-game.html"
                className="game-area-iframe"
                title="Unity WebGL Game"
                frameBorder="0"
                allowFullScreen
                loading="eager"
                key="unity-game-iframe"
                style={{
                    imageRendering: 'pixelated'
                }}
                onLoad={() => console.log('Unity game iframe loaded')}
                onError={() => {
                    console.log('Unity game iframe failed to load');
                    setErrorMessage('Failed to load Unity game iframe');
                }}
            />
        </div>
    );
});

GameArea.displayName = 'GameArea';

export default GameArea;