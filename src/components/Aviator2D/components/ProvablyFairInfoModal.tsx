import React from 'react';
import { MdShield } from 'react-icons/md';
import { FaServer } from 'react-icons/fa';
import './ProvablyFairInfoModal.css';

interface ProvablyFairInfoModalProps {
  open: boolean;
  onClose: () => void;
}

const ProvablyFairInfoModal: React.FC<ProvablyFairInfoModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div className="provably-info-modal-overlay">
      <div className="provably-info-modal">
        <div className="provably-info-modal-header">
          <span>WHAT IS PROVABLY FAIR?</span>
          <button className="modal-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="provably-info-modal-content">
          <div className="provably-info-modal-shield"><MdShield /></div>
          <div className="provably-info-modal-title">Provably Fair - 100% FAIR GAME</div>
          <div className="provably-info-modal-desc">
            "Aviator" is based on cryptographic technology called "Provably Fair". This technology guarantees 100% fairness of game result. With this technology, it's impossible for any third party to interfere in game process.
          </div>
          <div className="provably-info-modal-section">
            <div className="provably-info-modal-how">HOW IT WORKS</div>
            <div className="provably-info-modal-quick"><b>Quick explanation:</b></div>
            <div className="provably-info-modal-quickdesc">
              Result of each round (Game's "Fly away" multiplier) is not generated on our servers. It's generated with help of round players and is fully transparent. This way, it's impossible for anyone to manipulate game output. Also, anyone can check and confirm game fairness
            </div>
            <div className="provably-info-modal-more"><b>More information:</b></div>
            <div className="provably-info-modal-moredetail">
              Round result is generated from four independent participants of the round: game operator and first 3 betters of the round. Operator is generating server seed (random 16 symbols). Hashed version of this server seed is available publicly before round starts (In user menu, check "Provably Fair Settings" and then "Next server seed SHA256"). Client seed is generated on the side of each player and when round starts first 3 betters are participating in generating round result.<br/><br/>
              When round starts, game merges server seed with three client seeds. From merged symbols is generated SHA512 hash, and from this hash - game result.
            </div>
            <div className="provably-info-modal-diagram">
              <div className="provably-info-modal-diagram-row">
                <div className="provably-info-modal-diagram-block"><FaServer /><div>AB</div></div>
                <div className="provably-info-modal-diagram-block"><img src="/user1.svg" alt="user" /><div>CD</div></div>
                <div className="provably-info-modal-diagram-block"><img src="/user2.svg" alt="user" /><div>EF</div></div>
                <div className="provably-info-modal-diagram-block"><img src="/user3.svg" alt="user" /><div>GH</div></div>
              </div>
              <div className="provably-info-modal-diagram-plus">+&nbsp;&nbsp;&nbsp;&nbsp;+&nbsp;&nbsp;&nbsp;&nbsp;+</div>
              <div className="provably-info-modal-diagram-merge">ABCDEFGH</div>
              <div className="provably-info-modal-diagram-arrow">↓</div>
              <div className="provably-info-modal-diagram-sha">SHA512</div>
              <div className="provably-info-modal-diagram-hash">8b66b893918da3149f763a6c420b4cad75a2663682bb317da79106facfb08e5f8<br/>12adbc33f71b3085fc778355590dfcad5a7dc8953ee761522318ef98495730495730</div>
              <div className="provably-info-modal-diagram-arrow">↓</div>
              <div className="provably-info-modal-diagram-result">2.17</div>
            </div>
            <div className="provably-info-modal-howcheck">HOW TO CHECK</div>
            <div className="provably-info-modal-checklist">
              <div>- You can check fairness of each round from game history, by clicking on green icon.</div>
              <div>- In opened window, you will see server seed, 3 pair of players seeds, combined hash and round result.</div>
              <div>- Hashed version of next rounds server seed is available publicly in settings window (In user menu, check "Provably Fair Settings" and then "Next server seed SHA256"). You can also change your client seed here.</div>
              <div>- If you want to participate in round result generation, make sure you are between first 3 players who make bet in that round.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProvablyFairInfoModal; 