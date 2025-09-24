import React, { useState } from 'react';
import { FaVolumeUp, FaMusic, FaFilm, FaHistory, FaGamepad, FaQuestionCircle, FaBook, FaShieldAlt, FaHome, FaRegStar } from 'react-icons/fa';
import ChangeRoomModal from './ChangeRoomModal';
import { useEnhancedAuth } from '../../contexts/EnhancedAuthContext';
import './SidebarMenu.css';

export interface SidebarMenuProps {
  show: boolean;
  toggleMenu: () => void;
  onFreeBetsClick: () => void;
  onBetHistoryClick: () => void;
  onHowToPlayClick: () => void;
  onProvablyFairClick: () => void;
  onAnimationToggle: (enabled: boolean) => void;
  animationEnabled: boolean;
  onMusicToggle: (enabled: boolean) => void;
  musicEnabled: boolean;
  onMusicVolumeChange?: (volume: number) => void;
  musicVolume?: number;
}

const SidebarMenu: React.FC<SidebarMenuProps> = ({ show, toggleMenu, onFreeBetsClick, onBetHistoryClick, onHowToPlayClick, onProvablyFairClick, onAnimationToggle, animationEnabled, onMusicToggle, musicEnabled, onMusicVolumeChange, musicVolume = 0.05 }) => {
  const [sound, setSound] = useState(false);
  const [changeRoomModalOpen, setChangeRoomModalOpen] = useState(false);
  const { displayName } = useEnhancedAuth();

  return (
    <>
      <div className={`font-sans-aviator sidebar-menu ${show ? 'show' : ''}`} data-testid="sidebar-menu">
        <div className="font-sans-aviator sidebar-header">
          <div className="font-sans-aviator avatar"></div>
          <div className="font-sans-aviator username">{displayName || 'Player'}</div>
          <button className="font-sans-aviator close-btn" onClick={toggleMenu}>×</button>
        </div>
        <ul className="font-sans-aviator menu-options">
          <li>
            <FaVolumeUp className="font-sans-aviator sidebar-icon-outline" /> Sound
            <span className="font-sans-aviator sidebar-toggle-wrap">
              <span className={`font-sans-aviator sidebar-toggle${sound ? ' active' : ''}`} onClick={() => setSound(v => !v)}>
                <span className="font-sans-aviator sidebar-toggle-knob" />
              </span>
            </span>
          </li>
          <li>
            <FaMusic className="font-sans-aviator sidebar-icon-outline" /> Music
            <span className="font-sans-aviator sidebar-toggle-wrap">
              <span className={`font-sans-aviator sidebar-toggle${musicEnabled ? ' active' : ''}`} onClick={() => onMusicToggle(!musicEnabled)}>
                <span className="font-sans-aviator sidebar-toggle-knob" />
              </span>
            </span>
          </li>
          <li>
            <FaFilm className="font-sans-aviator sidebar-icon-outline" /> Animation
            <span className="font-sans-aviator sidebar-toggle-wrap">
              <span className={`font-sans-aviator sidebar-toggle${animationEnabled ? ' active' : ''}`} onClick={() => onAnimationToggle(!animationEnabled)}>
                <span className="font-sans-aviator sidebar-toggle-knob" />
              </span>
            </span>
          </li>
          <div className="font-sans-aviatorv sidebar-divider" />
          <li  style={{ cursor: 'pointer' }}><FaRegStar className="font-sans-aviator sidebar-icon-outline" /> Free Bets</li>
          {/* onClick={onFreeBetsClick} */}
          <li onClick={onBetHistoryClick} style={{ cursor: 'pointer' }}><FaHistory className="font-sans-aviator sidebar-icon-outline" /> My Bet History</li>
          <li><FaGamepad className="sidebar-icon-outline" /> Game Limits</li>
          <li onClick={onHowToPlayClick} style={{ cursor: 'pointer' }}><FaQuestionCircle className="font-sans-aviator sidebar-icon-outline" /> How To Play</li>
          <li><FaBook className="sidebar-icon-outline" /> Game Rules</li>
          <li onClick={onProvablyFairClick} style={{ cursor: 'pointer' }}><FaShieldAlt className="font-sans-aviator sidebar-icon-outline" /> Provably Fair Settings</li>
          <li onClick={() => setChangeRoomModalOpen(true)} style={{ cursor: 'pointer' }}><FaHome className="font-sans-aviator sidebar-icon-outline" /> Game Room: Room #1</li>
        </ul>
      </div>
      <ChangeRoomModal
        open={changeRoomModalOpen}
        onClose={() => setChangeRoomModalOpen(false)}
        onChangeRoom={() => setChangeRoomModalOpen(false)}
      />
    </>
  );
};

export default SidebarMenu; 