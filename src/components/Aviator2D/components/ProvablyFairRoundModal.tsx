import React from 'react';
import './ProvablyFairRoundModal.css';
import av1 from '../assets/av.png';
import av2 from '../assets/av-5.png';
import av3 from '../assets/av-20.png';
import serverIcon from '../assets/server.png';
import clientIcon from '../assets/client.png';
import hashIcon from '../assets/hash.png';

interface ProvablyFairRoundModalProps {
  open: boolean;
  onClose: () => void;
  roundData?: {
    roundNumber: string;
    multiplier: string;
    time: string;
    serverSeed: string;
    clientSeeds: Array<{
      player: string;
      avatar: string;
      seed: string;
    }>;
    hash: string;
    hex: string;
    decimal: string;
    result: string;
  };
}

const ProvablyFairRoundModal: React.FC<ProvablyFairRoundModalProps> = ({ open, onClose, roundData }) => {
  if (!open) return null;

  // Default data matching the exact image
  const defaultData = {
    roundNumber: '8674122',
    multiplier: '1.89x',
    time: '15:15:52',
    serverSeed: '1CoZ7IldhilhKVNzIDqYLWy8v18Ir8QupzgN2Ben',
    clientSeeds: [
      { player: 'd***5', avatar: av1, seed: 'SO2qP81YAsP91MeNDMDF' },
      { player: 'd***9', avatar: av2, seed: 'hTC5S0XE33LgcUuplKtp' },
      { player: 'd***7', avatar: av3, seed: '2v7goSZGxyf8uonhVBOP' }
    ],
    hash: '7cec715e9170f8b6c0e7f49ce4679bd6efa9014f7c8532c77ce124f9428ee54b7688a7747ac12c69e6',
    hex: '7cec715e9170f',
    decimal: '2197679298385679',
    result: '1.89'
  };

  const data = roundData || defaultData;

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="provably-round-modal">
        <div className="provably-round-header">
          <span>ROUND {data.roundNumber}</span>
          <span className="provably-round-multiplier">{data.multiplier}</span>
          <span className="provably-round-time">{data.time}</span>
        </div>
        <button className="modal-close-btn" onClick={onClose}>×</button>

        <div className="provably-round-content">
          {/* Server Seed Section */}
          <div className="provably-round-section">
            <div className="provably-round-section-header">
              <div className="provably-round-section-icon">
                <img src={serverIcon} alt="Server" />
              </div>
              <div className=''>
                <div className="provably-round-label">Server Seed:</div>
                <div className="provably-round-desc">Generated on our side</div>
              </div>
            </div>
            <div className="provably-round-seed-field">
              {data.serverSeed}
            </div>
          </div>

          {/* Client Seed Section */}
          <div className="provably-round-section">
            <div className="provably-round-section-header">
              <div className="provably-round-section-icon">
                <img src={clientIcon} alt="Client" />
              </div>
              <div>
                <div className="provably-round-label">Client Seed:</div>
                <div className="provably-round-desc">Generated on players side</div>
              </div>
            </div>
            {data.clientSeeds.map((client, index) => (
              <div key={index} className="provably-round-client-row">
                <div className="provably-round-player-info">
                  <div className="provably-round-player-label">Player N{index + 1}:</div>
                  <div className="provably-round-avatar">
                    <img src={client.avatar} alt={`Player ${index + 1}`} className="provably-round-avatar-img" />
                  </div>
                  <div className="provably-round-player">{client.player}</div>
                </div>
                <div className="provably-round-seed-info">
                  <div className="provably-round-seed-label">Seed:</div>
                  <div className="provably-round-seed-field small">
                    {client.seed}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Combined SHA512 Hash Section */}
          <div className="provably-round-section">
            <div className="provably-round-section-header">
              <div className="provably-round-section-icon">
                <img src={hashIcon} alt="Hash" />
              </div>
              <div>
                <div className="provably-round-label">Combined SHA512 Hash:</div>
                <div className="provably-round-desc">Above seeds combined and converted to SHA512 Hash. This is your game result</div>
              </div>
            </div>
            <div className="provably-round-hash-field">
              {data.hash}
            </div>
          </div>

          {/* Result Table */}
          <div className="provably-row">
            <div className="provably-result">
              <div >Hex:</div>
              <div >Decimal:</div>
              <div >Result:</div>
              
            </div>
            <div className="provably-bg">
            
              <div className='bg-data'>{data.hex}</div>
              <div className='bg-data' >{data.decimal}</div>
              <div className='bg-data'>{data.result}</div>
            </div>
          
          </div>

          {/* Footer */}
    
        </div>
        <div className="provably-round-footer">
            <div className="provably-round-footer-text">
              For instructions check <a href="#" className="provably-round-footer-link">What is Provably Fair</a>
            </div>
           
          </div>
      </div>
    </>
  );
};

export default ProvablyFairRoundModal;