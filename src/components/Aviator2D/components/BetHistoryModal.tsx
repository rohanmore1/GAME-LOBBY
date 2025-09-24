import React, { useEffect } from 'react';
import './BetHistoryModal.css';
import messageIcon from '../assets/message.png';
import { useEnhancedAuth } from '../contexts/EnhancedAuthContext';

interface BetHistoryModalProps {
  open: boolean;
  onClose: () => void;
}

interface BetHistoryEntry {
  id: string;
  time: string;
  date: string;
  betAmount: number;
  multiplier: number;
  cashOutAmount: number | null;
  isWin: boolean;
}

const BetHistoryModal: React.FC<BetHistoryModalProps> = ({ open, onClose }) => {
  const [myBetsData, setMyBetsData] = React.useState<BetHistoryEntry[]>([]);
  const { enhancedApiService } = useEnhancedAuth();

  // Sample bet history data matching the image exactly
  const betHistoryData: BetHistoryEntry[] = [
    { id: '1', time: '11:46', date: '02-09-25', betAmount: 7.73, multiplier: 1.21, cashOutAmount: null, isWin: false },
    { id: '2', time: '11:46', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '3', time: '11:46', date: '02-09-25', betAmount: 3.86, multiplier: 1.29, cashOutAmount: null, isWin: false },
    { id: '4', time: '11:45', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '5', time: '11:45', date: '02-09-25', betAmount: 3.86, multiplier: 2.33, cashOutAmount: null, isWin: false },
    { id: '6', time: '11:45', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '7', time: '11:45', date: '02-09-25', betAmount: 3.86, multiplier: 3.70, cashOutAmount: null, isWin: false },
    { id: '8', time: '11:45', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '9', time: '11:45', date: '02-09-25', betAmount: 3.86, multiplier: 3.04, cashOutAmount: null, isWin: false },
    { id: '10', time: '11:45', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '11', time: '11:45', date: '02-09-25', betAmount: 3.86, multiplier: 1.74, cashOutAmount: null, isWin: false },
    { id: '12', time: '11:45', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '13', time: '11:45', date: '02-09-25', betAmount: 3.86, multiplier: 2.04, cashOutAmount: null, isWin: false },
    { id: '14', time: '11:45', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '15', time: '11:45', date: '02-09-25', betAmount: 3.86, multiplier: 2.83, cashOutAmount: null, isWin: false },
    { id: '16', time: '11:44', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '17', time: '11:44', date: '02-09-25', betAmount: 3.86, multiplier: 1.42, cashOutAmount: null, isWin: false },
    { id: '18', time: '11:44', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '19', time: '11:44', date: '02-09-25', betAmount: 3.86, multiplier: 2.15, cashOutAmount: null, isWin: false },
    { id: '20', time: '11:44', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '21', time: '11:44', date: '02-09-25', betAmount: 3.86, multiplier: 1.33, cashOutAmount: null, isWin: false },
    { id: '22', time: '11:44', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '23', time: '11:44', date: '02-09-25', betAmount: 3.86, multiplier: 2.67, cashOutAmount: null, isWin: false },
    { id: '24', time: '11:44', date: '02-09-25', betAmount: 7.73, multiplier: 1.50, cashOutAmount: 11.59, isWin: true },
    { id: '25', time: '11:43', date: '02-09-25', betAmount: 3.86, multiplier: 1.18, cashOutAmount: null, isWin: false },
  ];

  const fetchMyBets = async () => {
    const result = await enhancedApiService.getMyBets();
    // Map API data to BetHistoryEntry[]
    const mapped = Array.isArray(result)
      ? result.map(item => ({
        id: item.id,
        time: item.dateTime ? new Date(item.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        date: item.dateTime ? new Date(item.dateTime).toLocaleDateString('en-GB').replace(/\//g, '-') : '',
        betAmount: item.amount ?? 0,
        multiplier: item.cashRate ?? 0,
        cashOutAmount: item.collectRate ?? null,
        isWin: !!item.isCollected,
      }))
      : [];
    setMyBetsData(mapped);
  }

  useEffect(() => {
    if (open) {
      fetchMyBets();
    } else {
      setMyBetsData([]);
    }
  }, [open]);
  if (!open) return null;

  return (
    <>
      <div className="font-sans-aviator modal-overlay" onClick={onClose} />
      <div className="font-sans-aviator bethistory-modal">
        <div className="font-sans-aviator modal-header">
          <span className='font-sans-aviator'>MY BET HISTORY</span>
          <button className="font-sans-aviator modal-close-btn" onClick={onClose}>×</button>
        </div>

        <div className="font-sans-aviator bethistory-table-header">
          <span className='font-sans-aviator'>Date</span>
          <span className='font-sans-aviator'>Bet USD X</span>
          <span className='font-sans-aviator'>Cash out USD</span>
        </div>

        <div className="font-sans-aviator bethistory-table-body">
          {myBetsData.slice().reverse().map((entry) => (
            <div key={entry.id} className={`font-sans-aviator bethistory-row ${entry.isWin ? 'win-row' : 'loss-row'}`}>
              <div className="font-sans-aviator bethistory-date">
                <div className="font-sans-aviator bethistory-time">{entry.time}</div>
                <div className="font-sans-aviator bethistory-date-text">{entry.date}</div>
              </div>
              <div className="font-sans-aviator bethistory-bet">
                <span className="font-sans-aviator bethistory-amount">{entry.betAmount.toFixed(2)}</span>
                <span className={`font-sans-aviator bethistory-multiplier ${entry.isWin
                  ? 'multiplier-win'
                  : entry.multiplier >= 2.0
                    ? 'multiplier-purple'
                    : 'multiplier-blue'
                  }`}>
                  {entry.multiplier.toFixed(2)}x
                </span>
              </div>
              <div className="font-sans-aviator bethistory-cashout">
                <span className='font-sans-aviator'>{entry.cashOutAmount ? (entry.cashOutAmount * entry.betAmount).toFixed(2) : '-'}</span>
                <div className={`font-sans-aviator bethistory-icon shield-icon ${entry.isWin ? 'icon-win' : 'icon-loss'}`}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L3 7V12C3 16.55 6.84 20.74 12 22C17.16 20.74 21 16.55 21 12V7L12 2Z"
                      stroke="#00ff00"
                      strokeWidth="1.5"
                      fill="none" />
                    <path d="M9 12L11 14L15 10"
                      stroke="#00ff00"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round" />
                  </svg>
                </div>
                <div className={`font-sans-aviator bethistory-icon chat-icon ${entry.isWin ? 'icon-win' : 'icon-loss'}`}>
                  <img src={messageIcon} alt="Message" width="14" height="14" />
                </div>
              </div>
            </div>
          ))}

          <div className="font-sans-aviator load-more-container">
            <button className="font-sans-aviator load-more-btn" onClick={() => console.log('Load more clicked')}>
              Load More
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default BetHistoryModal; 