import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useEnhancedAuth } from '../contexts/EnhancedAuthContext';
import { useProfileManager } from '../hooks/useProfileManager';
import './Header.css';
import aviatorLogo from '../assets/av.png';

const EnhancedHeaderComponent = forwardRef(({ toggleMenu }, ref) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSoundOn, setIsSoundOn] = useState(true);
    
    const { isAuthenticated, enhancedApiService, error: authError, forceReAuth, displayName, updateDisplayName } = useEnhancedAuth();
    const { 
        profileData, 
        isLoading: isProfileLoading, 
        error: profileError, 
        refreshProfile, 
        forceRefreshProfile 
    } = useProfileManager(updateDisplayName);

    // Expose refresh methods to parent component
    useImperativeHandle(ref, () => ({ 
        refreshProfile: (reason) => {
            console.log('🔄 EnhancedHeader: Profile refresh requested via ref:', reason);
            refreshProfile(reason);
        },
        forceRefreshProfile 
    }), [refreshProfile, forceRefreshProfile]);

    // Handle profile errors
    useEffect(() => {
        if (profileError) {
            console.log('❌ EnhancedHeader: Profile error detected:', profileError);
            
            // If it's a token error, try to re-authenticate
            if (profileError.includes('token') || profileError.includes('unauthorized')) {
                console.log('🔄 EnhancedHeader: Token error, attempting re-authentication');
                enhancedApiService?.clearStoredTokens();
                forceReAuth();
            }
        }
    }, [profileError, enhancedApiService, forceReAuth]);

    // Auto-refresh profile when authenticated
    useEffect(() => {
        if (isAuthenticated && enhancedApiService) {
            // Initial fetch is handled by useProfileManager
            console.log('✅ EnhancedHeader: User authenticated, profile manager active');
        }
    }, [isAuthenticated, enhancedApiService]);

    const toggleSound = () => {
        const newSoundState = !isSoundOn;
        document.querySelectorAll('.audio-element').forEach(audio => {
            audio.muted = !newSoundState;
        });
        setIsSoundOn(newSoundState);
    };

    // Manual refresh button
    const handleManualRefresh = () => {
        console.log('🔄 EnhancedHeader: Manual refresh requested');
        forceRefreshProfile();
    };

    return (
        <>
            <div className="header-bar">
                <div className="header-left">
                    <img src={aviatorLogo} alt="Aviator" className="aviator-logo" />
                </div>
                <div className="header-right">
                    {/* Auth Error Display */}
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
                    
                    {/* Profile Display - Balance Only */}
                    <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#28a909]">
                            {profileData?.balance ? profileData.balance.toFixed(2) : '0.00'}
                        </span>
                        
                        <span className="text-[#9b9c9e] font-medium text-sm">
                            {profileData?.currency || 'USD'}
                        </span>
                    </div>

                    {/* Profile Error Display */}
                    {profileError && (
                        <div className="text-xs text-orange-400 mr-2 flex items-center gap-2">
                            <span>⚠️ Profile Error</span>
                            <button 
                                onClick={handleManualRefresh}
                                className="text-xs text-orange-400 hover:text-orange-300 px-2 py-1 border border-orange-400 rounded"
                                title="Retry Profile Fetch"
                            >
                                🔄 Retry
                            </button>
                        </div>
                    )}

                    {/* Menu Button */}
                    <button className="menu-icon" onClick={toggleMenu}>
                        <div className="menu-line"></div>
                        <div className="menu-line"></div>
                        <div className="menu-line"></div>
                    </button>
                </div>
            </div>
        </>
    );
});

export default EnhancedHeaderComponent;
