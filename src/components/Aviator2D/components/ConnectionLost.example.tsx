import React, { useState } from 'react';
import ConnectionLost from './ConnectionLost';

// Example usage of the ConnectionLost component
const ConnectionLostExample: React.FC = () => {
  const [showConnectionLost, setShowConnectionLost] = useState(false);

  const handleExit = () => {
    setShowConnectionLost(false);
  };

  const handlePlayHere = () => {
    setShowConnectionLost(false);
  };

  return (
    <div>
      <button 
        onClick={() => setShowConnectionLost(true)}
        style={{
          padding: '12px 24px',
          backgroundColor: '#2196f3',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '16px'
        }}
      >
        Show Connection Lost Modal
      </button>

      {showConnectionLost && (
        <ConnectionLost
          onExit={handleExit}
          onPlayHere={handlePlayHere}
        />
      )}
    </div>
  );
};

export default ConnectionLostExample; 