import React, { useEffect, useState } from 'react';
import './AllTabs.css';
import av5 from '../assets/av-5.png';
import av20 from '../assets/av-20.png';
import av69 from '../assets/av-69.png';
import { useEnhancedAuth } from '../contexts/EnhancedAuthContext';


interface AllTabsProps {
  activeMain: string;
  setActiveMain: (key: string) => void;
  activeSecondary: string;
  setActiveSecondary: (key: string) => void;
  activeTime: string;
  setActiveTime: (key: string) => void;
}

type TabRow = { player: string; amount: number; win: number };

type TabData = {
  [key: string]: {
    totalWin: string;
    totalBets: string;
    roundResult: string;
    rows: TabRow[];
  };
};
const mainTabs = [
  { key: 'all-bets', label: 'All Bets' },
  { key: 'previous', label: 'Previous' },
  { key: 'top', label: 'Top' },
];
const secondaryTabs = [
  { key: 'x', label: 'X' },
  { key: 'win', label: 'Win' },
  { key: 'rounds', label: 'Rounds' },
];
const timeTabs = [
  { key: 'day', label: 'Day' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
];


const AllTabs: React.FC<AllTabsProps> = ({ activeMain, setActiveMain, activeSecondary, setActiveSecondary, activeTime, setActiveTime }) => {
  const { enhancedApiService } = useEnhancedAuth();
  const [allBetsData, setAllBetsData] = useState<TabRow[]>([]);

  const fetchAllBets = async () => {
    const result = await enhancedApiService.getAllBets();
    // Map API data to TabRow[]
    const mapped = Array.isArray(result)
      ? result.map(item => ({
        player: item.userName || 'Unknown',
        amount: item.amount || 0,
        win: item.winLoss || 0,
      }))
      : [];
    setAllBetsData(mapped);
  }
  useEffect(() => {
    fetchAllBets();

    const intervalId = setInterval(() => {
      fetchAllBets();
    }, 2000);

    return () => clearInterval(intervalId);
  }, []);

  const formattedTotal = allBetsData.reduce((sum, bet) => sum + bet.amount, 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const tabData: TabData = {
    'all-bets': {
      totalWin: formattedTotal,
      totalBets: allBetsData.length.toString(),
      roundResult: '1.02',
      rows: allBetsData
    },
    'previous': {
      totalWin: '890.12',
      totalBets: '300/740',
      roundResult: '1.89',
      rows: [
        { player: 'p***3', amount: 50.00, win: 94.50 },
        { player: 'p***4', amount: 75.00, win: 157.50 },
        { player: 'p***5', amount: 120.00, win: 210.00 },
        { player: 'p***6', amount: 90.00, win: 0.00 },
        { player: 'p***7', amount: 200.00, win: 380.00 },
        { player: 'p***8', amount: 150.00, win: 0.00 },
        { player: 'p***9', amount: 80.00, win: 152.00 },
        { player: 'p***1', amount: 300.00, win: 570.00 },
        { player: 'p***2', amount: 110.00, win: 0.00 },
        { player: 'p***3', amount: 95.00, win: 180.50 },
        { player: 'p***4', amount: 180.00, win: 342.00 },
        { player: 'p***5', amount: 70.00, win: 0.00 },
        { player: 'p***6', amount: 250.00, win: 475.00 }
      ]
    },
    'top': {
      totalWin: '3,492.79',
      totalBets: '682/900',
      roundResult: '5.23',
      rows: [
        { player: 't***4', amount: 250.00, win: 800.00 },
        { player: 't***5', amount: 180.00, win: 600.00 },
        { player: 't***6', amount: 90.00, win: 300.00 },
        { player: 't***7', amount: 120.00, win: 450.00 },
        { player: 't***8', amount: 210.00, win: 700.00 },
        { player: 't***9', amount: 75.00, win: 250.00 },
        { player: 't***1', amount: 200.00, win: 1046.00 },
        { player: 't***2', amount: 150.00, win: 733.50 },
        { player: 't***3', amount: 300.00, win: 945.00 },
        { player: 't***4', amount: 175.00, win: 525.00 },
        { player: 't***5', amount: 220.00, win: 660.00 },
        { player: 't***6', amount: 95.00, win: 285.00 },
        { player: 't***7', amount: 160.00, win: 480.00 }
      ]
    }
  };
  const current = tabData[activeMain];

  return (
    <div className="font-sans-aviator all-tabs-container">
      {/* <div className="main-tabs">
        {mainTabs.map(tab => (
          <button
            key={tab.key}
            className={`tab-btn main ${activeMain === tab.key ? 'active' : ''}`}
            onClick={() => setActiveMain(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div> */}
      <div className="font-sans-aviator main-tabs">
        {mainTabs.map(tab => (
          <button
            key={tab.key}
            className={`font-sans-aviator tab-btn main ${activeMain === tab.key ? 'active' : ''}`}
            onClick={() => tab.key === 'all-bets' && setActiveMain(tab.key)}
            disabled={tab.key !== 'all-bets'}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeMain === 'all-bets' ? (
        <div className="font-sans-aviator allbets-tab-content">
          <div className='font-sans-aviator allbets-header-row'>
            <div className="font-sans-aviator allbets-stats-row">
              <div className='font-sans-aviator allbets-header'>
                <div className="font-sans-aviator allbets-avatars">
                  {[av5, av20, av69].map((a, i) => (
                    <img src={a} alt="avatar" className="font-sans-aviator allbets-avatar" key={i} />
                  ))}
                </div>
                <div className="font-sans-aviator allbets-bets-count">
                  <span style={{ color: '#ccc', fontSize: '12px' }} className="font-sans-aviator allbets-bets">{current.totalBets}/100
                    <span className='font-sans-aviator' style={{ fontSize: '12px', color: '#7b7b7b', marginLeft: '4px' }}>Bets</span>
                  </span>
                </div>
              </div>
              <div className="font-sans-aviator allbets-totalwin">
                <span className="font-sans-aviator allbets-totalwin-value">{current.totalWin}</span>
                <span className="font-sans-aviator allbets-totalwin-label">Total win INR</span>
              </div>
            </div>
            {/* <div className="allbets-progress-bar">
              <div className="allbets-progress" style={{ width: '70%' }} />
            </div> */}
            <div className="font-sans-aviator allbets-progress-bar">
              <div
                className="font-sans-aviator allbets-progress"
                style={{ width: `${(Number(current.totalBets) / 100) * 100}%` }}
              />
            </div>
          </div>

          <div className="font-sans-aviator allbets-table-header previous-table-header">
            <span className='font-sans-aviator'>Player</span>
            <span className='font-sans-aviator'>Bet INR</span>
            <span className='font-sans-aviator'>X</span>
            <span className='font-sans-aviator'>Win INR</span>
          </div>
          <div className="font-sans-aviator allbets-table-body">
            {current.rows.map((row: TabRow, idx: number) => (
              <div className={`font-sans-aviator allbets-table-row previous-table-row${row.win > 0 ? ' win-row' : ''}${idx % 2 === 1 ? ' alt-row' : ''}`} key={idx}>
                <span className="font-sans-aviator previous-avatar-cell">
                  <img src={[av5, av20, av69][idx % 3]} alt="avatar" className="font-sans-aviator previous-avatar" />
                  {row.player.length >= 2
                    ? `${row.player[0]}***${row.player[row.player.length - 1]}`
                    : row.player}
                </span>
                <span className='font-sans-aviator' style={{ minWidth: '60px', textAlign: 'left' }}>{row.amount.toFixed(2)}</span>
                <span style={{ minWidth: '60px' }} className={`font-sans-aviator previous-x-cell${row.win > 0 ? ' blue-x' : ''}`}>{row.win > 0 ? (row.win / row.amount).toFixed(2) + 'x' : ''}</span>
                <span className='font-sans-aviator'>{row.win > 0 ? row.win.toFixed(2) : '0.00'}</span>
              </div>
            ))}
          </div>
          <div className="footer-text font-sans-aviator">
            <p className='font-sans-aviator'>Provably Fair Game</p>
            <p className='font-sans-aviator'>Powered by SPRIBE</p>
          </div>
        </div>
      ) : activeMain === 'previous' ? (
        <div className="previous-tab-content font-sans-aviator">
          <div className='previous-tab-header font-sans-aviator'>
            <div className="previous-round-result-label font-sans-aviator">Round Result</div>
            <div className="font-sans-aviator previous-round-result-value">{current.roundResult}<span className="previous-x">x</span></div>
          </div>
          <div className="font-sans-aviator previous-table-header">
            <span className='font-sans-aviator'>Player</span>
            <span className='font-sans-aviator'>Bet INR</span>
            <span className='font-sans-aviator'>X</span>
            <span className='font-sans-aviator'>Win INR</span>
          </div>
          <div className="font-sans-aviator previous-table-body">
            {current.rows.map((row: TabRow, idx: number) => (
              <div className={`font-sans-aviator previous-table-row${row.win > 0 ? ' win-row' : ''}${idx % 2 === 1 ? ' alt-row' : ''}`} key={idx}>
                <span className="font-sans-aviator previous-avatar-cell">
                  <img src={[av5, av20, av69][idx % 3]} alt="avatar" className="previous-avatar" /> {row.player}
                </span>
                <span className='font-sans-aviator'>{row.amount.toFixed(2)}</span>
                <span className={`font-sans-aviator previous-x-cell${row.win > 0 ? ' blue-x' : ''}`}>{row.win > 0 ? (row.win / row.amount).toFixed(2) + 'x' : ''}</span>
                <span>{row.win > 0 ? row.win.toFixed(2) : '0.00'}</span>
              </div>
            ))}
          </div>
          <div className="footer-text">
            <p>Provably Fair Game</p>
            <p>Powered by SPRIBE</p>
          </div>
        </div>
      ) : (
        <div className="tab-grid-2rows">
          <div className="filter-buttons-wrapper">
            <div className="tab-row">
              {secondaryTabs.map(tab => (
                <button
                  key={tab.key}
                  className={`tab-btn grid ${activeSecondary === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveSecondary(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="tab-row">
              {timeTabs.map(tab => (
                <button
                  key={tab.key}
                  className={`tab-btn grid ${activeTime === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTime(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Top tab content with bet list */}
          <div className="bet-list">
            {current.rows.map((row: TabRow, idx: number) => (
              <div key={idx} className="bet-item">
                <div className="bet-main">
                  <div className='flex-2'>
                    <div className='flex-1'>
                      <div className="bet-avatar">
                        <img src={[av5, av20, av69][idx % 3]} alt="avatar" />
                      </div>
                      <div className="bet-user-row">
                        <span className="bet-player">{row.player}</span>
                        <span className="bet-date">09.07.25</span>
                      </div>
                    </div>
                    <div className="bet-icons">
                      <button className="bet-icon chat"><i className="icon-chat" /></button>
                      <button className="bet-icon shield"><i className="icon-shield" /></button>
                    </div>
                  </div>
                  <div className="bet-info-row">
                    <div className="bet-info-col">
                      <span className="bet-label">Bet INR</span>
                      <span className="bet-label">Win INR</span>
                    </div>
                    <div className='middle-values'>
                      <div className="bet-info-col">
                        <span className="bet-value">{row.amount.toFixed(2)}</span>
                        <span className="bet-value win">{row.win ? row.win.toFixed(2) : '0.00'}</span>
                      </div>
                      <div className="bet-info-col">
                        <span className="bet-result-label">Result</span>
                        <span className="bet-round-label">Round max.</span>
                      </div>
                    </div>
                    <div className="bet-info-col">
                      <span className="bet-result-value">{row.win > 0 ? (row.win / row.amount).toFixed(2) + 'x' : '0.00x'}</span>
                      <span className="bet-round-value">955.93x</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="footer-text">
            <p>Provably Fair Game</p>
            <p>Powered by SPRIBE</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllTabs; 