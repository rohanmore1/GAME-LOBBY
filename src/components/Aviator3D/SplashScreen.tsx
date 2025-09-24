import React, { useEffect, useState } from 'react';
import './SplashScreen.css';
import aviator3dLogo from '../../assets/aviator3d.webp';
import './global.css';
import './fonts.css';

interface SplashScreenProps {
    onSplashComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onSplashComplete }) => {
    const [isVisible, setIsVisible] = useState(true);
    const [apiLoaded, setApiLoaded] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState(0);

    useEffect(() => {
        // Loading progress animation
        const progressInterval = setInterval(() => {
            setLoadingProgress(prev => {
                if (prev >= 100) {
                    clearInterval(progressInterval);
                    return 100;
                }
                return prev + 0.4; // 100% / 250 intervals = 0.4% per interval
            });
        }, 10); // 10ms intervals for 2.5 seconds total

        return () => clearInterval(progressInterval);
    }, []);

    useEffect(() => {
        // Check if allBets API is loaded
        const checkAllBetsAPI = async () => {
            try {
                const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');

                if (!storedToken) {
                    // No token, proceed after 2 seconds
                    setTimeout(() => {
                        setApiLoaded(true);
                    }, 2000);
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
                    setApiLoaded(true);
                } else {
                    // API failed, proceed after 2 seconds
                    setTimeout(() => {
                        setApiLoaded(true);
                    }, 2000);
                }
            } catch (error) {
                // API error, proceed after 2 seconds
                setTimeout(() => {
                    setApiLoaded(true);
                }, 2000);
            }
        };

        // Start checking API
        checkAllBetsAPI();

        // Fallback timer - maximum 5 seconds
        const fallbackTimer = setTimeout(() => {
            setApiLoaded(true);
        }, 5000);

        return () => {
            clearTimeout(fallbackTimer);
        };
    }, []);

    useEffect(() => {
        // Hide splash screen when API is loaded
        if (apiLoaded) {
            const timer = setTimeout(() => {
                setIsVisible(false);
                setTimeout(() => {
                    onSplashComplete();
                }, 300);
            }, 1000); // 1 second delay after API loads

            return () => {
                clearTimeout(timer);
            };
        }
    }, [apiLoaded, onSplashComplete]);

    if (!isVisible) {
        return null;
    }

    return (
        <div className='splash-screen-container'>
            <div className="splash-screen">
                <div className="splash-content">
                    {/* Central Logo Section */}
                    <div className="logo-section">
                        <div className="logo-background">
                            <div className="helix-logo">
                                <img
                                    src={aviator3dLogo}
                                    alt="Aviator3D Logo"
                                    className="app-logo"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Loading Bar */}
                    <div className="loading-bar-container">
                        <div
                            className="loading-bar"
                            style={{ width: `${loadingProgress}%` }}
                        ></div>
                    </div>

                    {/* Version Number */}
                    <div className="version-text">version 1.0.0</div>
                </div>
            </div>
        </div>
    );
};

export default SplashScreen;
