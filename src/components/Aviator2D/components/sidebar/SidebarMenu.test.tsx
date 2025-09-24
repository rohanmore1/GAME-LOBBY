import '@testing-library/jest-dom';
// ...existing code...
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SidebarMenu from './SidebarMenu';

// Mock the EnhancedAuthContext
vi.mock('../../contexts/EnhancedAuthContext', () => ({
  useEnhancedAuth: () => ({
    displayName: 'Player'
  })
}));

// Mock the ChangeRoomModal component
vi.mock('./ChangeRoomModal', () => ({
  default: ({ open, onClose, onChangeRoom }: any) => (
    open ? (
      <div data-testid="change-room-modal">
        <h3>Change Room Modal</h3>
        <button onClick={onClose}>Cancel</button>
        <button onClick={onChangeRoom}>Change Room</button>
      </div>
    ) : null
  ),
}));

const defaultProps = {
  show: false,
  toggleMenu: vi.fn(),
  onFreeBetsClick: vi.fn(),
  onBetHistoryClick: vi.fn(),
  onHowToPlayClick: vi.fn(),
  onProvablyFairClick: vi.fn(),
  onAnimationToggle: vi.fn(),
  animationEnabled: false,
  onMusicToggle: vi.fn(),
  musicEnabled: false,
  onMusicVolumeChange: vi.fn(),
  musicVolume: 0.05,
};

describe('SidebarMenu Component', () => {
  it('renders without crashing', () => {
    render(<SidebarMenu {...defaultProps} />);
    expect(screen.getByText('Player')).toBeInTheDocument();
  });

  it('shows sidebar when show prop is true', () => {
    render(<SidebarMenu {...defaultProps} show={true} />);
    const sidebar = screen.getByTestId('sidebar-menu');
    expect(sidebar).toHaveClass('show');
  });

  it('hides sidebar when show prop is false', () => {
    render(<SidebarMenu {...defaultProps} show={false} />);
    const sidebar = screen.getByTestId('sidebar-menu');
    expect(sidebar).not.toHaveClass('show');
  });

  it('displays correct username', () => {
    render(<SidebarMenu {...defaultProps} />);
    expect(screen.getByText('Player')).toBeInTheDocument();
  });

  it('calls toggleMenu when close button is clicked', () => {
    const toggleMenu = vi.fn();
    render(<SidebarMenu {...defaultProps} toggleMenu={toggleMenu} />);
    
    const closeButton = screen.getByText('×');
    fireEvent.click(closeButton);
    
    expect(toggleMenu).toHaveBeenCalledTimes(1);
  });

  it('toggles sound setting when sound toggle is clicked', () => {
    render(<SidebarMenu {...defaultProps} />);
    
    const soundToggle = document.querySelector('.sidebar-toggle');
    expect(soundToggle).toBeInTheDocument();
    
    if (soundToggle) {
      fireEvent.click(soundToggle);
      expect(soundToggle).toHaveClass('active');
      
      fireEvent.click(soundToggle);
      expect(soundToggle).not.toHaveClass('active');
    }
  });

  it('toggles music setting when music toggle is clicked', () => {
    const onMusicToggle = vi.fn();
    const { rerender } = render(<SidebarMenu {...defaultProps} onMusicToggle={onMusicToggle} musicEnabled={false} />);
    
    const musicToggle = document.querySelectorAll('.sidebar-toggle')[1];
    expect(musicToggle).toBeInTheDocument();
    
    if (musicToggle) {
      // Initially should not be active
      expect(musicToggle).not.toHaveClass('active');
      
      // Click to enable
      fireEvent.click(musicToggle);
      expect(onMusicToggle).toHaveBeenCalledWith(true);
      
      // Re-render with enabled state
      rerender(<SidebarMenu {...defaultProps} onMusicToggle={onMusicToggle} musicEnabled={true} />);
      const updatedMusicToggle = document.querySelectorAll('.sidebar-toggle')[1];
      expect(updatedMusicToggle).toHaveClass('active');
    }
  });

  it('toggles animation setting when animation toggle is clicked', () => {
    const onAnimationToggle = vi.fn();
    const { rerender } = render(<SidebarMenu {...defaultProps} onAnimationToggle={onAnimationToggle} animationEnabled={false} />);
    
    const animationToggle = document.querySelectorAll('.sidebar-toggle')[2];
    expect(animationToggle).toBeInTheDocument();
    
    if (animationToggle) {
      // Initially should not be active
      expect(animationToggle).not.toHaveClass('active');
      
      // Click to enable
      fireEvent.click(animationToggle);
      expect(onAnimationToggle).toHaveBeenCalledWith(true);
      
      // Re-render with enabled state
      rerender(<SidebarMenu {...defaultProps} onAnimationToggle={onAnimationToggle} animationEnabled={true} />);
      const updatedAnimationToggle = document.querySelectorAll('.sidebar-toggle')[2];
      expect(updatedAnimationToggle).toHaveClass('active');
    }
  });

  it('calls onFreeBetsClick when Free Bets is clicked', () => {
    const onFreeBetsClick = vi.fn();
    render(<SidebarMenu {...defaultProps} onFreeBetsClick={onFreeBetsClick} />);
    
    const freeBetsButton = screen.getByText('Free Bets');
    fireEvent.click(freeBetsButton);
    
    expect(onFreeBetsClick).toHaveBeenCalledTimes(1);
  });

  it('calls onBetHistoryClick when My Bet History is clicked', () => {
    const onBetHistoryClick = vi.fn();
    render(<SidebarMenu {...defaultProps} onBetHistoryClick={onBetHistoryClick} />);
    
    const betHistoryButton = screen.getByText('My Bet History');
    fireEvent.click(betHistoryButton);
    
    expect(onBetHistoryClick).toHaveBeenCalledTimes(1);
  });

  it('calls onHowToPlayClick when How To Play is clicked', () => {
    const onHowToPlayClick = vi.fn();
    render(<SidebarMenu {...defaultProps} onHowToPlayClick={onHowToPlayClick} />);
    
    const howToPlayButton = screen.getByText('How To Play');
    fireEvent.click(howToPlayButton);
    
    expect(onHowToPlayClick).toHaveBeenCalledTimes(1);
  });

  it('calls onProvablyFairClick when Provably Fair Settings is clicked', () => {
    const onProvablyFairClick = vi.fn();
    render(<SidebarMenu {...defaultProps} onProvablyFairClick={onProvablyFairClick} />);
    
    const provablyFairButton = screen.getByText('Provably Fair Settings');
    fireEvent.click(provablyFairButton);
    
    expect(onProvablyFairClick).toHaveBeenCalledTimes(1);
  });

  it('opens ChangeRoomModal when Game Room is clicked', () => {
    render(<SidebarMenu {...defaultProps} />);
    
    const gameRoomButton = screen.getByText('Game Room: Room #1');
    fireEvent.click(gameRoomButton);
    
    expect(screen.getByTestId('change-room-modal')).toBeInTheDocument();
  });

  it('closes ChangeRoomModal when Cancel is clicked', () => {
    render(<SidebarMenu {...defaultProps} />);
    
    // Open modal
    const gameRoomButton = screen.getByText('Game Room: Room #1');
    fireEvent.click(gameRoomButton);
    
    expect(screen.getByTestId('change-room-modal')).toBeInTheDocument();
    
    // Close modal
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    
    expect(screen.queryByTestId('change-room-modal')).not.toBeInTheDocument();
  });

  it('closes ChangeRoomModal when Change Room is clicked', () => {
    render(<SidebarMenu {...defaultProps} />);
    
    // Open modal
    const gameRoomButton = screen.getByText('Game Room: Room #1');
    fireEvent.click(gameRoomButton);
    
    expect(screen.getByTestId('change-room-modal')).toBeInTheDocument();
    
    // Change room
    const changeRoomButton = screen.getByText('Change Room');
    fireEvent.click(changeRoomButton);
    
    expect(screen.queryByTestId('change-room-modal')).not.toBeInTheDocument();
  });

  it('renders all menu items with correct icons', () => {
    render(<SidebarMenu {...defaultProps} />);
    
    // Check that all expected menu items are present
    expect(screen.getByText('Sound')).toBeInTheDocument();
    expect(screen.getByText('Music')).toBeInTheDocument();
    expect(screen.getByText('Animation')).toBeInTheDocument();
    expect(screen.getByText('Free Bets')).toBeInTheDocument();
    expect(screen.getByText('My Bet History')).toBeInTheDocument();
    expect(screen.getByText('Game Limits')).toBeInTheDocument();
    expect(screen.getByText('How To Play')).toBeInTheDocument();
    expect(screen.getByText('Game Rules')).toBeInTheDocument();
    expect(screen.getByText('Provably Fair Settings')).toBeInTheDocument();
    expect(screen.getByText('Game Room: Room #1')).toBeInTheDocument();
  });

  it('has correct CSS classes for styling', () => {
    render(<SidebarMenu {...defaultProps} />);
    
    const sidebar = screen.getByTestId('sidebar-menu');
    expect(sidebar).toHaveClass('sidebar-menu');
    
    const header = screen.getByText('Player').closest('.sidebar-header');
    expect(header).toBeInTheDocument();
    
    const menuOptions = screen.getByText('Sound').closest('.menu-options');
    expect(menuOptions).toBeInTheDocument();
  });
});
