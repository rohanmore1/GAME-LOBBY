import React, { useState, useEffect, useCallback, useMemo } from 'react';
import khelogamesLogo from '../assets/KHELOGAMES.png';
import './Header.css';

const Header = React.memo(() => {
    const [userBalance, setUserBalance] = useState('9,088.97');
    const [userName, setUserName] = useState('Player');

    const fetchUserInfo = useCallback(async () => {
        try {
            const storedToken = localStorage.getItem('casinoAuthToken') || localStorage.getItem('authToken');
            
            if (!storedToken) {
                return;
            }

            const response = await fetch('https://casino.api.progames.bet/api/v1/profile/info', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${storedToken}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const profileData = await response.json();
                
                if (profileData.errorCode === 0) {
                    const balance = profileData.balance || 0;
                    setUserBalance(balance.toLocaleString());
                    setUserName(profileData.displayName || 'Player');
                    
                } else {
                    console.error('Profile API error:', profileData.message);
                }
            } else {
                console.error('Profile API failed with status:', response.status);
            }
        } catch (error) {
            console.error('Profile API error:', error);
        }
    }, []);

    useEffect(() => {
        // Fetch user info immediately
        fetchUserInfo();

        // Set up interval to fetch user info every 5 seconds
        const interval = setInterval(fetchUserInfo, 5000);
        
        return () => clearInterval(interval);
    }, [fetchUserInfo]);

    // Memoize the navigation items to prevent unnecessary re-renders
    const navigationItems = useMemo(() => [
        {
            href: "#",
            className: "nav-item active",
            icon: (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9,22 9,12 15,12 15,22"/>
                </svg>
            ),
            text: "Home"
        },
        {
            href: "#",
            className: "nav-item",
            icon: (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
            ),
            text: "Casino"
        }
    ], []);

    return (
        <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <img src={khelogamesLogo} alt="KheloGames" className="logo-image" />
  
            <nav className="nav">
            <ul>
              {navigationItems.map((item, index) => (
                <li key={index}>
                  <a href={item.href} className={item.className}>
                    <span className="nav-icon">
                      {item.icon}
                    </span>
                    <span className="nav-text">{item.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          </div>
          
          <div className="user-section">
            <div className="live-users">
              <span className="user-count">{userName}</span>
            </div>
            
            <div className="rupees-section">
              <span className="rupees-icon">
                <i className="fa-solid fa-indian-rupee-sign"></i>
              </span>
              <span className="rupees-amount">
                {userBalance}
              </span>
            </div>
          </div>
        </div>
      </header>
    );
});

export default Header;
