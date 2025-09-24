import React from 'react';
import './Header.css';
import aviatorLogo from '../assets/av.png';

interface HeaderProps {
  toggleMenu: () => void;
  balance?: number | null;
  currency?: string | null;
}

const Header: React.FC<HeaderProps> = ({ toggleMenu, balance, currency }) => {
  return (
    <div className="font-sans-aviator header-bar">
      <div className="font-sans-aviator header-left">
        <img src={aviatorLogo} alt="Aviator" className="font-sans-aviator aviator-logo" />
      </div>
      <div className="font-sans-aviator header-right">
        <div className='font-sans-aviator'
          style={{ color: '#28a909', fontWeight: 'semibold', fontSize: '14px' }}>
          {balance !== null && balance !== undefined ? (
            <>
              <span className='font-sans-aviator' style={{ fontWeight: '600' }}>{balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className='font-sans-aviator'
                style={{ color: '#9b9c9e', fontWeight: '500', paddingLeft: '4px' }}>
                {currency || 'USD'}
              </span>
            </>
          ) : (
            <>
              <span>Loading...</span>
              <span
                style={{ color: '#9b9c9e', fontWeight: 'medium', fontSize: '12px', paddingLeft: '4px' }}
                className="font-sans-aviator text-[#9b9c9e] font-medium text-sm pl-1">INR</span>
            </>
          )}
        </div>
        <button className="font-sans-aviator menu-icon" onClick={toggleMenu}>
          <div className="font-sans-aviator menu-line"></div>
          <div className="font-sans-aviator menu-line"></div>
          <div className="font-sans-aviator menu-line"></div>
        </button>
      </div>
    </div>
  );
};

export default Header; 