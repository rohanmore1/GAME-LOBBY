import React, { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import aviator2Image from '../assets/aviator2.avif';
import blastoffImage from '../assets/Blastoff.avif';
import aviator600Image from '../assets/aviator_600x600.png';
import heliImage from '../assets/Heli.jpg';
import pushparaniImage from '../assets/pushparani.png';
import limboImage from '../assets/limbo.jpg';

const GamingPlatform: React.FC = React.memo(() => {
  const navigate = useNavigate();
  
  // Memoize the games data to prevent unnecessary re-renders
  const crashGames = useMemo(() => [
    { id: 1, name: 'Avitior 3D', players: 26, isNew: true, icon: '💣', betRange: '₹100-₹2,00,000', image: aviator2Image, route: '/02' },
    { id: 2, name: 'BlastOff', players: 27, isNew: true, icon: '🚀', betRange: '₹100-₹2,00,000', route: '/03' },
    { id: 3, name: 'Aviator', players: 22, isNew: false, icon: '🏗️', betRange: '₹100-₹2,00,000', route: '/04' },
    { id: 4, name: 'HeliX', players: 31, isNew: false, icon: '🎰', betRange: '₹100-₹2,00,000', route: '/01' },
    // { id: 5, name: 'Pushpa', players: 28, isNew: false, icon: '🎲', betRange: '₹100-₹2,00,000', route: '/05' },
    // { id: 6, name: 'Limbo', players: 25, isNew: true, icon: '🎱', betRange: '₹100-₹2,00,000', route: '/limbo' }
  ], []);

  // Memoize the game click handler
  const handleGameClick = useCallback((game: any) => {
    if (game.route) {
      // Append the game route to the current pathname
      const newPath = `${location.pathname.replace(/\/$/, '')}${game.route}`;
      navigate(newPath);
    }
  }, [navigate, location.pathname]);

  return (
    <div className="gaming-platform">
      {/* Crash Games Section */}
      <section className="game-section">
        <div className="section-header">
          <div className="section-title">
            <span className="icon">⚡</span>
            <h2>Crash Games</h2>
          </div>
        
        </div>
        <div className="games-grid">
          {/* First game - Full image cover */}
          <div className="game-card full-image-card" onClick={() => handleGameClick(crashGames[0])}>
            <img src={aviator2Image} alt="Avitior 3D" className="full-cover-image" />
          </div>
          
          {/* Second game - Full image cover */}
          <div className="game-card full-image-card" onClick={() => handleGameClick(crashGames[1])}>
            <img src={blastoffImage} alt="BlastOff" className="full-cover-image" />
          </div>
          
          {/* Third game - Full image cover */}
          <div className="game-card full-image-card" onClick={() => handleGameClick(crashGames[2])}>
            <img src={aviator600Image} alt="Avitior" className="full-cover-image" />
          </div>
          
          {/* Fourth game - Full image cover */}
          <div className="game-card full-image-card" onClick={() => handleGameClick(crashGames[3])}>
            <img src={heliImage} alt="HeliX" className="full-cover-image" />
          </div>
          
          {/* Fifth game - Full image cover */}
          <div className="game-card full-image-card" onClick={() => handleGameClick(crashGames[4])}>
            <img src={pushparaniImage} alt="Pushpa" className="full-cover-image" />
          </div>
          
          {/* Sixth game - Full image cover */}
          <div className="game-card full-image-card" onClick={() => handleGameClick(crashGames[5])}>
            <span className="coming-soon-overlay">COMING SOON</span>
            <img src={limboImage} alt="Limbo" className="full-cover-image" />
          </div>
        </div>
      </section>
    </div>
  );
});

export default GamingPlatform;
