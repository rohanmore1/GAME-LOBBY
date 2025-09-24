import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext';
import LoadingScreen from './Aviator2D/components/LoadingScreen';
import EnhancedErrorPage from './Aviator2D/components/EnhancedErrorPage';
import NetworkStatus from './Aviator2D/components/NetworkStatus';
import HeaderComponent from './Aviator2D/components/Header';
import SidebarMenu from './Aviator2D/components/sidebar/SidebarMenu';
import BackgroundMusic from './Aviator2D/components/BackgroundMusic';
import FreeBetsModal from './Aviator2D/components/FreeBetsModal';
import BetHistoryModal from './Aviator2D/components/BetHistoryModal';
import HowToPlayModal from './Aviator2D/components/HowToPlayModal';
import ProvablyFairModal from './Aviator2D/components/ProvablyFairModal';
import AllTabs from './Aviator2D/components/AllTabs';
import GamePanel from './Aviator2D/components/GamePanel';
import './Aviator2DGame.css'
import { useProfileManager } from './Aviator2D/hooks/useProfileManager';

const Aviator2DGame = () => {
    const { profileData, refreshProfile } = useProfileManager();

    const [isFreeBetsOpen, setIsFreeBetsOpen] = useState<boolean>(false);
    const [isBetHistoryOpen, setIsBetHistoryOpen] = useState<boolean>(false);
    const [isHowToPlayOpen, setIsHowToPlayOpen] = useState<boolean>(false);
    const [isProvablyFairOpen, setIsProvablyFairOpen] = useState<boolean>(false);
    const {
        user,
        loading,
        error
    } = useAuth();

    const [activeMain, setActiveMain] = useState<string>('all-bets');
    const [activeSecondary, setActiveSecondary] = useState<string>('x');
    const [activeTime, setActiveTime] = useState<string>('day');
    const [menuVisible, setMenuVisible] = useState<boolean>(false);
    const [animationEnabled, setAnimationEnabled] = useState(true);
    const [musicEnabled, setMusicEnabled] = useState(false);
    const [musicVolume, setMusicVolume] = useState(0.05);
    // Load animation and music preferences from local storage on mount
    useEffect(() => {
        try {
            const savedAnimationEnabled = localStorage.getItem('aviator_animation_enabled');
            if (savedAnimationEnabled !== null && savedAnimationEnabled !== 'undefined') {
                setAnimationEnabled(JSON.parse(savedAnimationEnabled));
            }

            const savedMusicEnabled = localStorage.getItem('aviator_music_enabled');
            if (savedMusicEnabled !== null && savedMusicEnabled !== 'undefined') {
                setMusicEnabled(JSON.parse(savedMusicEnabled));
            }

            const savedMusicVolume = localStorage.getItem('aviator_music_volume');
            if (savedMusicVolume !== null) {
                setMusicVolume(parseFloat(savedMusicVolume));
            }
        } catch (error) {
            console.error('Failed to load preferences:', error);
        }
    }, []);

    const handleAnimationToggle = (enabled: boolean) => {
        setAnimationEnabled(enabled);
        // Save animation preference to local storage
        localStorage.setItem('aviator_animation_enabled', JSON.stringify(enabled));
    };

    const handleMusicToggle = (enabled: boolean) => {
        setMusicEnabled(enabled);
        // Save music preference to local storage
        localStorage.setItem('aviator_music_enabled', JSON.stringify(enabled));
    };

    const handleMusicVolumeChange = (volume: number) => {
        setMusicVolume(volume);
        // Save music volume to local storage
        localStorage.setItem('aviator_music_volume', JSON.stringify(volume));
    };



    // Show loading screen while authenticating
    if (loading) {
        return <LoadingScreen message="Authenticating..." />;
    }

    // Show error page if authentication failed
    if (error && !user) {
        return (
            <EnhancedErrorPage
                errorType="login_error"
                errorMessage={error}
                onRetry={() => window.location.reload()}
                onExit={() => window.location.href = '/'}
                onRefresh={() => window.location.reload()}
                showRetry={true}
                showExit={true}
                showRefresh={true}
                showContactSupport={false}
            />
        );
    }

    // Show main app if authenticated
    if (user) {
        // Modal open/close based on route
        // const isFreeBetsOpen = location.pathname === '/free-bets';
        // const isHowToPlayOpen = location.pathname === '/how-to-play';
        // const isProvablyFairOpen = location.pathname === '/provably-fair';

        return (
            <NetworkStatus>
                <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: 'black', color: 'white' }}
                    className=" font-sans-aviator flex flex-col h-screen bg-black text-white ">
                    <HeaderComponent
                        toggleMenu={() => setMenuVisible((prev) => !prev)}
                        balance={profileData?.balance ?? user?.balance}
                        currency={profileData?.currency ?? 'INR'}
                    />
                    {menuVisible && (
                        <SidebarMenu
                            show={menuVisible}
                            toggleMenu={() => setMenuVisible((prev) => !prev)}
                            onFreeBetsClick={() => setIsFreeBetsOpen((prev) => !prev)}
                            onBetHistoryClick={() => setIsBetHistoryOpen((prev) => !prev)}
                            // onHowToPlayClick={() => navigate('/how-to-play')}
                            onHowToPlayClick={() => setIsHowToPlayOpen((prev) => !prev)}
                            onProvablyFairClick={() => setIsProvablyFairOpen((prev) => !prev)}
                            onAnimationToggle={handleAnimationToggle}
                            animationEnabled={animationEnabled}
                            onMusicToggle={handleMusicToggle}
                            musicEnabled={musicEnabled}
                            onMusicVolumeChange={handleMusicVolumeChange}
                            musicVolume={musicVolume}
                        />
                    )}
                    <BackgroundMusic enabled={musicEnabled} volume={musicVolume} />
                    <FreeBetsModal open={isFreeBetsOpen} onClose={() => setIsFreeBetsOpen((prev) => !prev)} />
                    <BetHistoryModal open={isBetHistoryOpen} onClose={() => setIsBetHistoryOpen((prev) => !prev)} />
                    <HowToPlayModal open={isHowToPlayOpen} onClose={() => setIsHowToPlayOpen((prev) => !prev)} />
                    <ProvablyFairModal open={isProvablyFairOpen} onClose={() => setIsProvablyFairOpen((prev) => !prev)} />
                    <div
                        style={{ display: 'flex', height: '100%', padding: '4px', gap: '4px' }}
                        className="font-sans-aviator convert-container">
                        <div className="font-sans-aviator left-panel">
                            <AllTabs
                                activeMain={activeMain}
                                setActiveMain={setActiveMain}
                                activeSecondary={activeSecondary}
                                setActiveSecondary={setActiveSecondary}
                                activeTime={activeTime}
                                setActiveTime={setActiveTime}
                            />
                        </div>
                        <GamePanel
                            animationEnabled={animationEnabled}
                            onProfileRefresh={refreshProfile}
                        />
                    </div>
                </div>
            </NetworkStatus>
        );
    }

    // Fallback (should not reach here)
    return <LoadingScreen message="Initializing..." />;
}

export default Aviator2DGame