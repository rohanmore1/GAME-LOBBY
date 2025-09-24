import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import coins from '../../assets/svgs/header_coins.svg';
import './Header.css';
import './global.css';
import './fonts.css';

interface UserProfile {
    displayName?: string;
    balance?: string;
}

interface HeaderProps {
    showPopup: boolean;
    popupMessage: string;
    popupType: string;
    isFadingOut: boolean;
    closePopup: () => void;
}

interface HeaderRef {
    forceReAuth: () => void;
}

const HeaderComponent = forwardRef<HeaderRef, HeaderProps>(({ showPopup, popupMessage, popupType, isFadingOut, closePopup }, ref) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(false);
    
    const { isAuthenticated, user, error: authError } = useAuth();

    const fetchUserProfile = async () => {
        try {
            setIsLoadingProfile(true);
            
            const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
            
            if (!storedToken) {
                console.log('No authentication token found for profile API');
                setUserProfile(null);
                return;
            }

            console.log('Making profile/info API call with token:', storedToken.substring(0, 20) + '...');

            const response = await fetch('https://casino.api.progames.bet/api/v1/profile/info', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${storedToken}`,
                    'Content-Type': 'application/json',
                },
            });

            console.log('Profile API response status:', response.status);

            if (response.ok) {
                const profileData = await response.json();
                console.log('Profile API response data:', profileData);
                
                if (profileData.errorCode === 0) {
                    const balance = profileData.balance || 0;
                    setUserProfile({
                        displayName: profileData.displayName || 'Player',
                        balance: balance,
                    });
                    // Save balance to localStorage for BettingDashboard to use
                    localStorage.setItem('userBalance', balance.toString());
                    console.log('User profile updated:', { displayName: profileData.displayName, balance });
                } else {
                    console.error('Profile API error:', profileData.message);
                    setUserProfile(null);
                }
            } else {
                console.error('Profile API failed with status:', response.status);
                setUserProfile(null);
            }
        } catch (error) {
            console.error('Profile API error:', error);
            setUserProfile(null);
        } finally {
            setIsLoadingProfile(false);
        }
    };


    useEffect(() => {
        if (isAuthenticated) {
            console.log('User authenticated, fetching profile...');
            fetchUserProfile();
        }
    }, [isAuthenticated]);

    const refreshProfile = () => {
        if (isAuthenticated) {
            console.log('Manually refreshing profile...');
            fetchUserProfile();
        }
    };

    const forceReAuth = () => {
        // Force re-authentication logic
        localStorage.removeItem('casinoAuthToken');
        localStorage.removeItem('authToken');
        window.location.reload();
    };

    useImperativeHandle(ref, () => ({ refreshProfile, forceReAuth }));

    return (
        <>
            <div className="flex items-center justify-between w-full px-2 py-1 sm:px-4 sm:py-3 max-w-7xl mx-auto border-b-[1px]" style={{backgroundColor: 'transparent', borderBottomColor: '#373861'}}>
                <div className="flex items-center gap-2 text-lg font-black text-text-white width-full">
                    <span className="cursor-pointer">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-text-white">
                            <path d="M5 12l-2 0l9 -9l9 9l-2 0"></path>
                            <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7"></path>
                            <path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"></path>
                        </svg>
                    </span>
                    <span className="hidden sm:block">Blastoff</span>
                </div>

                {showPopup && (
                    <div className="absolute left-1/2 transform -translate-x-1/2 z-50">
                        <div 
                            data-testid="popup"
                            className={`text-white px-4 py-2 rounded-lg shadow-lg transform transition-all duration-300 ${isFadingOut ? 'animate-fade-out' : 'animate-fade-in'} max-w-sm mx-4 ${
                                popupType === 'error' ? 'bg-orange-500' : 'bg-green-500'
                            }`}>
                            <div className="flex items-center">
                                {popupType === 'error' ? (
                                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                ) : (
                                    <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                )}
                                <span className="font-semibold text-xs">{popupMessage}</span>
                                <button
                                    data-testid="close-popup"
                                    onClick={closePopup}
                                    className={`ml-2 transition-colors flex-shrink-0 ${
                                        popupType === 'error' ? 'text-white hover:text-orange-200' : 'text-green-200'
                                    }`}
                                >
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-2">
                    {authError && (
                        <div className="text-xs text-red-400 mr-2 flex items-center gap-2">
                            <span>❌ {authError}</span>
                            <button 
                                onClick={forceReAuth}
                                className="text-xs text-blue-400 hover:text-blue-300 px-2 py-1 border border-blue-400 rounded"
                                title="Re-authenticate"
                            >
                                🔄 Retry
                            </button>
                        </div>
                    )}
                    
                    <div className="flex items-center gap-2 px-2 py-1 border-[1px] rounded-lg" style={{borderColor: '#7d7d7d'}}>
                        <span className="text-xs font-semibold text-text-white">{userProfile?.displayName || 'Player'}</span>
                        <img src={coins} alt="coins" />
                        <span className="text-base font-bold text-primary-green">
                            {userProfile?.balance ? parseFloat(userProfile.balance).toFixed(2) : '0.00'}
                        </span>
                    </div>

                    <div className="relative z-[1000]">
                        <button onClick={() => setIsMenuOpen(prev => !prev)} className="p-1" type="button">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-6 h-6 text-text-white">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                            </svg>
                        </button>

                        {isMenuOpen && (
                            <>
                                <div className="fixed top-0 left-0 z-40 w-screen h-screen" onClick={() => setIsMenuOpen(false)}></div>
                                <ul className="z-50 absolute w-64 border-[1px] top-12 right-0 py-2 text-sm font-semibold text-text-white rounded-lg shadow backdrop-blur-lg bg-panel-bg" style={{borderColor: '#373861'}}>
                                    <li>
                                        <div className="block px-4 py-2 cursor-pointer hover:bg-gray-100/20">Provably Fair</div>
                                    </li>
                                    <li>
                                        <div className="block px-4 py-2 cursor-pointer hover:bg-gray-100/20">My Bets</div>
                                    </li>
                                </ul>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
});

export default HeaderComponent;
