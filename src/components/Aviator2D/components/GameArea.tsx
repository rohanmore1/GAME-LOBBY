import React from 'react';
import './GameArea.css';
import AnimatedBurstBackground from "./AnimatedBurstBackground";
import { useSVGAssets } from "../utils/svgAssetManager";
import OptimizedImage from "./OptimizedImage";
import av1 from "../assets/av.png";
import LoaderBar from './LoaderBar';
import PlaneTrail from './PlaneTrail';

interface GameAreaProps {
  showCenter: boolean;
  setShowCenter: (show: boolean) => void;
  progress: number;
  multiplier: number;
  crashed: boolean;
  showMoreMultipliers: boolean;
  setShowMoreMultipliers: (show: boolean) => void;
  setRoundModalData: (data: any) => void;
  setShowRoundModal: (show: boolean) => void;
  bet1: number;
  setBet1: React.Dispatch<React.SetStateAction<number>>;
  bet2: number;
  setBet2: React.Dispatch<React.SetStateAction<number>>;
  betMode1: 'bet' | 'auto';
  setBetMode1: (mode: 'bet' | 'auto') => void;
  betMode2: 'bet' | 'auto';
  setBetMode2: (mode: 'bet' | 'auto') => void;
  setPresetValue: (value: number | null) => void;
  setShowPresetModal: (show: boolean) => void;
  handleBetChange: (setter: React.Dispatch<React.SetStateAction<number>>) => (e: React.ChangeEvent<HTMLInputElement>) => void;
  incrementBet: (setter: React.Dispatch<React.SetStateAction<number>>, value: number) => () => void;
}

const multipliers = [
  '2.46x', '1.21x', '2.14x', '1.99x', '3.57x', '13.58x', '5.98x', '1.86x', '1.10x', '1.24x', '2.28x', '2.17x', '1.47x', '1.19x'
];

const GameArea: React.FC<GameAreaProps> = ({
  showCenter,
  setShowCenter,
  progress,
  multiplier,
  crashed,
  showMoreMultipliers,
  setShowMoreMultipliers,
  setRoundModalData,
  setShowRoundModal,
  bet1,
  setBet1,
  bet2,
  setBet2,
  betMode1,
  setBetMode1,
  betMode2,
  setBetMode2,
  setPresetValue,
  setShowPresetModal,
  handleBetChange,
  incrementBet
}) => {
  const svgAssets = useSVGAssets();
  return (
    <div className="center-panel">
      <div className="multiplier-bar-wrapper">
        <div className="multiplier-bar">
          {multipliers.map((m, idx) => {
            // Extract numeric value
            const value = parseFloat(m);
            let colorClass = "mult-blue";
            if (value >= 10) colorClass = "mult-pink";
            else if (value >= 2) colorClass = "mult-purple";
            return (
              <span
                key={idx}
                className={colorClass}
                onClick={() => {
                  // This will be handled by GamePanel with real API data
                  console.log('🔍 GameArea: Multiplier clicked:', m);
                }}
                style={{ cursor: 'pointer' }}
              >
                {m}
              </span>
            );
          })}
          <button className="multiplier-more-btn" onClick={() => setShowMoreMultipliers(!showMoreMultipliers)} aria-label="Show more multipliers">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="12" fill="rgba(255,255,255,0.08)"/>
              <circle cx="6" cy="12" r="2" fill="#888"/>
              <circle cx="12" cy="12" r="2" fill="#888"/>
              <circle cx="18" cy="12" r="2" fill="#888"/>
            </svg>
          </button>
        </div>
        {showMoreMultipliers && (
          <div className="multiplier-history-modal">
            <div className="multiplier-history-header">
              Round History
              <button className="multiplier-history-close" onClick={() => setShowMoreMultipliers(false)} aria-label="Close">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="9" cy="9" r="9" fill="rgba(0,0,0,0.18)"/>
                  <path d="M5 5L13 13M13 5L5 13" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <div className="multiplier-history-list">
              {/* Example: repeat multipliers for demo, replace with real history if available */}
              {[...multipliers, ...multipliers, ...multipliers].map((m, idx) => {
                const value = parseFloat(m);
                let colorClass = "mult-blue";
                if (value >= 10) colorClass = "mult-pink";
                else if (value >= 2) colorClass = "mult-purple";
                return (
                  <span key={idx} className={colorClass}>{m}</span>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <div className="game-area">
        {/* Sunburst background */}
        <div className="burst-bg" />
        <div className="burst-glow" />
        <div className="burst-overlay" />
        <AnimatedBurstBackground animate={true} />
        {/* Centered multiplier number */}
        {!showCenter && (
          <div className="multiplier-center-text">
            <span className="multiplier-main">
              {multiplier.toFixed(2)}
              <span className="multiplier-x">x</span>
            </span>
            {crashed && <div className="crash-indicator">CRASHED</div>}
          </div>
        )}
        {showCenter && (
          <div className="centered-content">
            <OptimizedImage src={svgAssets.partnersLogoAlt} alt="UFC Aviator Partners" className="partners-logo" />
            <LoaderBar duration={2000} onComplete={() => setShowCenter(false)} />
            <OptimizedImage src={svgAssets.officialBadgeAlt} alt="Official Game" className="official-badge" />
          </div>
        )}
        {!showCenter && (
          <PlaneTrail
            progress={progress}
            renderPlane={(x, y) => {
              // Plane bobs up and down while moving, and at end if counter is still running
              let bobY = y;
              if (!crashed) {
                const t = Date.now() / 400 + progress * 2 * Math.PI;
                bobY = y + Math.sin(t) * 18;
              } else if (crashed && progress >= 1) {
                // Keep bobbing at end after crash if counter is still running
                const t = Date.now() / 600;
                bobY = y + Math.sin(t) * 18;
              }
              return (
                <image
                  href={svgAssets.plane1Alt}
                  x={x - 60}
                  y={bobY - 45}
                  width={120}
                  height={90}
                  style={{ pointerEvents: "none" }}
                />
              );
            }}
          />
        )}
        <div className="bottom-right-avatars">
          <img src={av1} alt="avatar" />
          <img src={av1} alt="avatar" />
          <span className="avatar-count">199</span>
        </div>
      </div>
      <div className="bet-controls">
        {[{ value: bet1, setter: setBet1, mode: betMode1, setMode: setBetMode1 }, { value: bet2, setter: setBet2, mode: betMode2, setMode: setBetMode2 }].map((bet, index) => (
          <div key={index} className="bet-section">
            <div className="mode-buttons">
              <button
                className={`mode-btn${bet.mode === 'bet' ? ' active' : ''}`}
                onClick={() => bet.setMode('bet')}
                type="button"
              >
                Bet
              </button>
              <button
                className={`mode-btn${bet.mode === 'auto' ? ' active' : ''}`}
                onClick={() => bet.setMode('auto')}
                type="button"
              >
                Auto
              </button>
            </div>
            <div className="best-class">
              <div className="bet-section-main">
                <div className="increment">
                  <button onClick={incrementBet(bet.setter, -1)}>-</button>
                  <input
                    type="number"
                    value={bet.value}
                    onChange={handleBetChange(bet.setter)}
                    step="0.01"
                  />
                  <button onClick={incrementBet(bet.setter, 1)}>+</button>
                </div>
                <div className="preset-buttons">
                  {[1, 2, 5, 10].map((val) => (
                    <button key={val} onClick={() => { bet.setter(val); setPresetValue(val); setShowPresetModal(true); }}>{val}</button>
                  ))}
                </div>
              </div>
              <div className="bet-section-main2">
                <button className="bet-button green">
                  Bet<br />
                  {bet.value.toFixed(2)} <span className="inr">INR</span>
                </button>
              </div>
            </div>
            {bet.mode === 'auto' && (
              <div className="auto-bet-extra">
                <button className="auto-play-btn">Auto Play</button>
                <span className="auto-cashout-label">Auto Cash Out</span>
                <label className="switch auto-cashout-switch">
                  <input type="checkbox" />
                  <span className="slider" />
                </label>
                <input type="number" value={1.10} min={1.01} step={0.01} className="auto-cashout-input" readOnly />
                <button className="auto-cashout-close">×</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GameArea; 