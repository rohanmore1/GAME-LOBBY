import React, { useState } from 'react';
import './ChangeRoomModal.css';

interface ChangeRoomModalProps {
  open: boolean;
  onClose: () => void;
  onChangeRoom: (room: string) => void;
}

const ChangeRoomModal: React.FC<ChangeRoomModalProps> = ({ open, onClose, onChangeRoom }) => {
  const [selected, setSelected] = useState('Room #1');

  if (!open) return null;
  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="change-room-modal">
        <div className="change-room-header">
          <span>CHANGE ROOM</span>
          <button className="modal-close-btn" onClick={onClose}>×</button>
        </div>
        <div className="change-room-subtitle">
          Changing the room will restart the game. Do you wish to continue?
        </div>
        <div className="change-room-options">
          {['Room #1', 'Room #2'].map(room => (
            <div
              key={room}
              className={`change-room-option${selected === room ? ' selected' : ''}`}
              onClick={() => setSelected(room)}
            >
              <span className={`change-room-radio${selected === room ? ' active' : ''}`}></span>
              <span className="change-room-label">{room}</span>
            </div>
          ))}
        </div>
        <button
          className={`change-room-btn${selected ? ' active' : ''}`}
          onClick={() => onChangeRoom(selected)}
        >
          CHANGE
        </button>
      </div>
    </>
  );
};

export default ChangeRoomModal; 