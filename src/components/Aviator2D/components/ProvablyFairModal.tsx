import React, { useState } from 'react';
import { FaDesktop, FaServer, FaRegCopy, FaQuestionCircle } from 'react-icons/fa';
import './ProvablyFairModal.css';

interface ProvablyFairModalProps {
  open: boolean;
  onClose: () => void;
}

const ProvablyFairModal: React.FC<ProvablyFairModalProps> = ({ open, onClose }) => {
  const [selected, setSelected] = useState<'random' | 'manual'>('random');
  const isRandom = selected === 'random';
  const isManual = selected === 'manual';

  if (!open) return null;

  return (
    <>
      <div className="font-sans-aviator modal-overlay" onClick={onClose} />
      <div className="font-sans-aviator provably-modal">
        <div className="font-sans-aviator provably-header">
          <span className='font-sans-aviator'>PROVABLY FAIR SETTINGS</span>
          <a className="font-sans-aviator provably-link" href="#" tabIndex={-1} onClick={e => { e.preventDefault(); }}>
            <FaQuestionCircle className="font-sans-aviator provably-link-icon" /> What is Provably Fair
          </a>
          <button className="font-sans-aviator modal-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="font-sans-aviator provably-section provably-section-client">
          <div className="font-sans-aviator provably-label"><FaDesktop className="font-sans-aviator provably-icon" /> Client (your) seed:</div>
          <div className="font-sans-aviator provably-desc">Round result is determined form combination of server seed and first 3 bets of the round.</div>
          <div className="font-sans-aviator provably-seed-pills">
            <div
              className={`font-sans-aviator provably-seed-pill${isRandom ? ' selected' : ''}`}
              onClick={() => setSelected('random')}
              tabIndex={0}
              role="button"
              aria-pressed={isRandom}
            >
              <span className="provably-radio-green">{isRandom && <span className="provably-radio-dot" />}</span>
              <span>Random on every new game</span>
              <span className="provably-seed-box">
                Current: <span className="provably-seed-mono">fKQAskZJy4G6RlQVF6AI</span>
                <button className="provably-copy" tabIndex={isRandom ? 0 : -1} disabled={!isRandom}><FaRegCopy /></button>
              </span>
            </div>
            <div
              className={`provably-seed-pill${isManual ? ' selected' : ' disabled'}`}
              onClick={() => setSelected('manual')}
              tabIndex={0}
              role="button"
              aria-pressed={isManual}
            >
              <span className="provably-radio-green">{isManual && <span className="provably-radio-dot" />}</span>
              <span>Enter manually</span>
              <span className={`provably-seed-box${isManual ? '' : ' disabled'}`}>
                Current: <span className="provably-seed-mono">zz7YveWwNl6e3Qbm6GYz</span>
                <button className="provably-copy" tabIndex={isManual ? 0 : -1} disabled={!isManual}><FaRegCopy /></button>
                <button className="provably-change" disabled={!isManual}>CHANGE</button>
              </span>
            </div>
          </div>
        </div>
        <div className="provably-divider" />
        <div className="provably-section provably-section-server">
          <div className="provably-label"><FaServer className="provably-icon" /> Server seed SHA256:</div>
          <div className="provably-seed-box server"><span className="provably-seed-mono">515eb593a6f0c79d71b075acb4c0472a2ce47f6c7bcdb2b1abdc32a0aa34fc1</span> <button className="provably-copy"><FaRegCopy /></button></div>
        </div>
        <div className="provably-footer">You can check fairness of each bet from bets history</div>
      </div>
    </>
  );
};

export default ProvablyFairModal; 