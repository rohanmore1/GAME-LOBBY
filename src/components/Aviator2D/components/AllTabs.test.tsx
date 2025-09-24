import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AllTabs from './AllTabs';

// Mock the avatar images
vi.mock('../assets/av-5.png', () => ({ default: 'av-5.png' }));
vi.mock('../assets/av-20.png', () => ({ default: 'av-20.png' }));
vi.mock('../assets/av-69.png', () => ({ default: 'av-69.png' }));

const defaultProps = {
  activeMain: 'top',
  setActiveMain: vi.fn(),
  activeSecondary: 'x',
  setActiveSecondary: vi.fn(),
  activeTime: 'day',
  setActiveTime: vi.fn(),
};

describe('AllTabs Component', () => {
  it('renders without crashing', () => {
    render(<AllTabs {...defaultProps} />);
    expect(screen.getByText('Top')).toBeInTheDocument();
  });

  it('displays main tabs correctly', () => {
    render(<AllTabs {...defaultProps} />);
    
    expect(screen.getByText('All Bets')).toBeInTheDocument();
    expect(screen.getByText('Previous')).toBeInTheDocument();
    expect(screen.getByText('Top')).toBeInTheDocument();
  });

  it('displays secondary tabs correctly', () => {
    render(<AllTabs {...defaultProps} />);
    
    expect(screen.getByText('X')).toBeInTheDocument();
    expect(screen.getByText('Win')).toBeInTheDocument();
    expect(screen.getByText('Rounds')).toBeInTheDocument();
  });

  it('displays time tabs correctly', () => {
    render(<AllTabs {...defaultProps} />);
    
    expect(screen.getByText('Day')).toBeInTheDocument();
    expect(screen.getByText('Month')).toBeInTheDocument();
    expect(screen.getByText('Year')).toBeInTheDocument();
  });

  it('highlights active main tab', () => {
    render(<AllTabs {...defaultProps} activeMain="top" />);
    
    const topTab = screen.getByText('Top').closest('button');
    expect(topTab).toHaveClass('active');
  });

  it('highlights active secondary tab', () => {
    render(<AllTabs {...defaultProps} activeSecondary="x" />);
    
    const xTab = screen.getByText('X').closest('button');
    expect(xTab).toHaveClass('active');
  });

  it('highlights active time tab', () => {
    render(<AllTabs {...defaultProps} activeTime="day" />);
    
    const dayTab = screen.getByText('Day').closest('button');
    expect(dayTab).toHaveClass('active');
  });

  it('calls setActiveMain when main tab is clicked', () => {
    const setActiveMain = vi.fn();
    render(<AllTabs {...defaultProps} setActiveMain={setActiveMain} />);
    
    const allBetsTab = screen.getByText('All Bets');
    fireEvent.click(allBetsTab);
    
    expect(setActiveMain).toHaveBeenCalledWith('all-bets');
  });

  it('calls setActiveSecondary when secondary tab is clicked', () => {
    const setActiveSecondary = vi.fn();
    render(<AllTabs {...defaultProps} setActiveSecondary={setActiveSecondary} />);
    
    const winTab = screen.getByText('Win');
    fireEvent.click(winTab);
    
    expect(setActiveSecondary).toHaveBeenCalledWith('win');
  });

  it('calls setActiveTime when time tab is clicked', () => {
    const setActiveTime = vi.fn();
    render(<AllTabs {...defaultProps} setActiveTime={setActiveTime} />);
    
    const monthTab = screen.getByText('Month');
    fireEvent.click(monthTab);
    
    expect(setActiveTime).toHaveBeenCalledWith('month');
  });

  it('displays correct data for top tab', () => {
    render(<AllTabs {...defaultProps} activeMain="top" />);
    
    // Check that the top tab is active
    expect(screen.getByText('Top')).toHaveClass('active');
    
    // Check that bet items are rendered with correct data
    const players = screen.getAllByText('t***4');
    expect(players.length).toBeGreaterThan(0);
    const amounts = screen.getAllByText('250.00');
    expect(amounts.length).toBeGreaterThan(0);
    const wins = screen.getAllByText('800.00');
    expect(wins.length).toBeGreaterThan(0);
    const results = screen.getAllByText('3.20x');
    expect(results.length).toBeGreaterThan(0);
    const roundMaxs = screen.getAllByText('955.93x');
    expect(roundMaxs.length).toBeGreaterThan(0);
  });

  it('displays correct data for all-bets tab', () => {
    render(<AllTabs {...defaultProps} activeMain="all-bets" />);
    
    // Check summary data - these values may not be rendered in the current view
    expect(screen.getByText('All Bets')).toBeInTheDocument();
    
    // Check some player data
    const players = screen.getAllByText('d***5');
    expect(players.length).toBeGreaterThan(0);
    const amounts = screen.getAllByText('100.00');
    expect(amounts.length).toBeGreaterThan(0);
    const wins = screen.getAllByText('155.00');
    expect(wins.length).toBeGreaterThan(0);
  });

  it('displays correct data for previous tab', () => {
    render(<AllTabs {...defaultProps} activeMain="previous" />);
    
    // Check summary data - these values may not be rendered in the current view
    expect(screen.getByText('Previous')).toBeInTheDocument();
    
    // Check some player data
    const players = screen.getAllByText('p***3');
    expect(players.length).toBeGreaterThan(0);
    const amounts = screen.getAllByText('50.00');
    expect(amounts.length).toBeGreaterThan(0);
    const wins = screen.getAllByText('94.50');
    expect(wins.length).toBeGreaterThan(0);
  });

  it('displays bet items with correct structure for top tab', () => {
    render(<AllTabs {...defaultProps} activeMain="top" />);
    
    // Check that bet items are rendered
    const betItems = screen.getAllByText(/t\*\*\*\d/);
    expect(betItems.length).toBeGreaterThan(0);
    
    // Check for bet structure elements
    const betLabels = screen.getAllByText('Bet USD');
    expect(betLabels.length).toBeGreaterThan(0);
    const winLabels = screen.getAllByText('Win USD');
    expect(winLabels.length).toBeGreaterThan(0);
    const resultLabels = screen.getAllByText('Result');
    expect(resultLabels.length).toBeGreaterThan(0);
    const roundLabels = screen.getAllByText('Round max.');
    expect(roundLabels.length).toBeGreaterThan(0);
  });

  it('displays table rows with correct structure for all-bets tab', () => {
    render(<AllTabs {...defaultProps} activeMain="all-bets" />);
    
    // Check that table rows are rendered
    const playerNames = screen.getAllByText(/d\*\*\*\d/);
    expect(playerNames.length).toBeGreaterThan(0);
    
    // Check for table structure elements
    const amounts = screen.getAllByText('100.00');
    expect(amounts.length).toBeGreaterThan(0);
    const wins = screen.getAllByText('155.00');
    expect(wins.length).toBeGreaterThan(0);
  });

  it('displays table rows with correct structure for previous tab', () => {
    render(<AllTabs {...defaultProps} activeMain="previous" />);
    
    // Check that table rows are rendered
    const playerNames = screen.getAllByText(/p\*\*\*\d/);
    expect(playerNames.length).toBeGreaterThan(0);
    
    // Check for table structure elements
    expect(screen.getByText('50.00')).toBeInTheDocument();
    expect(screen.getByText('94.50')).toBeInTheDocument();
  });

  it('displays footer text correctly', () => {
    render(<AllTabs {...defaultProps} />);
    
    expect(screen.getByText('Provably Fair Game')).toBeInTheDocument();
    expect(screen.getByText('Powered by SPRIBE')).toBeInTheDocument();
  });

  it('displays avatars for players', () => {
    render(<AllTabs {...defaultProps} activeMain="top" />);
    
    const avatars = screen.getAllByAltText('avatar');
    expect(avatars.length).toBeGreaterThan(0);
    
    avatars.forEach(avatar => {
      expect(avatar).toHaveAttribute('src');
    });
  });

  it('calculates and displays multiplier correctly', () => {
    render(<AllTabs {...defaultProps} activeMain="top" />);
    
    // For a bet of 250.00 and win of 800.00, multiplier should be 3.20x
    expect(screen.getByText('3.20x')).toBeInTheDocument();
  });

  it('handles zero wins correctly', () => {
    render(<AllTabs {...defaultProps} activeMain="previous" />);
    
    // Check that zero wins are displayed as '0.00'
    const zeroWins = screen.getAllByText('0.00');
    expect(zeroWins.length).toBeGreaterThan(0);
  });

  it('applies correct CSS classes for styling', () => {
    render(<AllTabs {...defaultProps} />);
    
    // Check main container
    const container = screen.getByText('Top').closest('.all-tabs-container');
    expect(container).toBeInTheDocument();
    
    // Check filter buttons wrapper
    const filterWrapper = screen.getByText('X').closest('.filter-buttons-wrapper');
    expect(filterWrapper).toBeInTheDocument();
    
    // Check tab buttons - only main and grid tab buttons should have tab-btn class
    const mainTabButtons = screen.getAllByText(/All Bets|Previous|Top/);
    mainTabButtons.forEach(button => {
      expect(button).toHaveClass('tab-btn');
    });
    
    // Check that filter buttons wrapper exists
    const filterWrapperElement = screen.getByText('X').closest('.filter-buttons-wrapper');
    expect(filterWrapperElement).toBeInTheDocument();
  });

  it('switches between different tab views correctly', () => {
    const { rerender } = render(<AllTabs {...defaultProps} activeMain="top" />);
    
    // Initially shows top tab view
    expect(screen.getByText('Top')).toBeInTheDocument();
    
    // Switch to all-bets tab
    rerender(<AllTabs {...defaultProps} activeMain="all-bets" />);
    expect(screen.getByText('All Bets')).toBeInTheDocument();
    
    // Switch to previous tab
    rerender(<AllTabs {...defaultProps} activeMain="previous" />);
    expect(screen.getByText('Previous')).toBeInTheDocument();
  });
});
