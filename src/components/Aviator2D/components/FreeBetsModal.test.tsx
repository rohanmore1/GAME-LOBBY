import '@testing-library/jest-dom';
// ...existing code...
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FreeBetsModal from './FreeBetsModal';

const defaultProps = {
  open: false,
  onClose: vi.fn(),
};

describe('FreeBetsModal Component', () => {
  it('renders nothing when open is false', () => {
    render(<FreeBetsModal {...defaultProps} />);
    
    // Modal should not be in the document when closed
    expect(screen.queryByText('FREE BETS MANAGEMENT')).not.toBeInTheDocument();
    expect(screen.queryByText('Play with cash')).not.toBeInTheDocument();
  });

  it('renders modal when open is true', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    expect(screen.getByText('FREE BETS MANAGEMENT')).toBeInTheDocument();
    expect(screen.getByText('Play with cash')).toBeInTheDocument();
  });

  it('displays correct modal title', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    expect(screen.getByText('FREE BETS MANAGEMENT')).toBeInTheDocument();
  });

  it('renders close button', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    const closeButton = screen.getByText('×');
    expect(closeButton).toBeInTheDocument();
    expect(closeButton).toHaveClass('modal-close-btn');
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<FreeBetsModal {...defaultProps} open={true} onClose={onClose} />);
    
    const closeButton = screen.getByText('×');
    fireEvent.click(closeButton);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when overlay is clicked', () => {
    const onClose = vi.fn();
    render(<FreeBetsModal {...defaultProps} open={true} onClose={onClose} />);
    
    const overlay = screen.getByTestId('modal-overlay');
    fireEvent.click(overlay);
    
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('displays radio option for "Play with cash"', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    const radioOption = screen.getByText('Play with cash');
    expect(radioOption).toBeInTheDocument();
    
    const radioInput = document.querySelector('input[type="radio"]');
    expect(radioInput).toBeInTheDocument();
    expect(radioInput).toBeChecked();
    expect(radioInput).toHaveAttribute('readonly');
  });

  it('displays "ACTIVE FREE BETS" section title', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    expect(screen.getByText('ACTIVE FREE BETS')).toBeInTheDocument();
  });

  it('renders archive button', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    const archiveButton = screen.getByText('Archive');
    expect(archiveButton).toBeInTheDocument();
    expect(archiveButton).toHaveClass('modal-archive-btn');
  });

  it('displays empty state message', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    expect(screen.getByText('No Active Free Bets. Yet!')).toBeInTheDocument();
  });

  it('renders empty state SVG icon', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    const svg = document.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('width', '80');
    expect(svg).toHaveAttribute('height', '56');
  });

  it('has correct CSS classes for styling', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    // Check main modal container
    const modal = screen.getByText('FREE BETS MANAGEMENT').closest('.freebets-modal');
    expect(modal).toBeInTheDocument();
    
    // Check modal header
    const header = screen.getByText('FREE BETS MANAGEMENT').closest('.modal-header');
    expect(header).toBeInTheDocument();
    
    // Check modal sections
    const sections = document.querySelectorAll('.modal-section');
    expect(sections.length).toBeGreaterThan(0);
    
    // Check empty state
    const emptyState = screen.getByText('No Active Free Bets. Yet!').closest('.modal-empty-state');
    expect(emptyState).toBeInTheDocument();
  });

  it('has proper modal structure', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    // Check that modal has proper structure
    const modal = screen.getByText('FREE BETS MANAGEMENT').closest('.freebets-modal');
    expect(modal).toBeInTheDocument();
    
    // Check for overlay
    const overlay = screen.getByTestId('modal-overlay');
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass('modal-overlay');
  });

  it('handles multiple close button clicks', () => {
    const onClose = vi.fn();
    render(<FreeBetsModal {...defaultProps} open={true} onClose={onClose} />);
    
    const closeButton = screen.getByText('×');
    
    // Click multiple times
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('handles multiple overlay clicks', () => {
    const onClose = vi.fn();
    render(<FreeBetsModal {...defaultProps} open={true} onClose={onClose} />);
    
    const overlay = screen.getByTestId('modal-overlay');
    
    // Click multiple times
    fireEvent.click(overlay);
    fireEvent.click(overlay);
    fireEvent.click(overlay);
    
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('maintains state when re-rendering with same props', () => {
    const { rerender } = render(<FreeBetsModal {...defaultProps} open={true} />);
    
    // Re-render with same props
    rerender(<FreeBetsModal {...defaultProps} open={true} />);
    
    // Check that content is still displayed
    expect(screen.getByText('FREE BETS MANAGEMENT')).toBeInTheDocument();
    expect(screen.getByText('Play with cash')).toBeInTheDocument();
    expect(screen.getByText('No Active Free Bets. Yet!')).toBeInTheDocument();
  });

  it('switches between open and closed states correctly', () => {
    const { rerender } = render(<FreeBetsModal {...defaultProps} open={false} />);
    
    // Initially closed
    expect(screen.queryByText('FREE BETS MANAGEMENT')).not.toBeInTheDocument();
    
    // Open modal
    rerender(<FreeBetsModal {...defaultProps} open={true} />);
    expect(screen.getByText('FREE BETS MANAGEMENT')).toBeInTheDocument();
    
    // Close modal
    rerender(<FreeBetsModal {...defaultProps} open={false} />);
    expect(screen.queryByText('FREE BETS MANAGEMENT')).not.toBeInTheDocument();
  });

  it('has accessible elements', () => {
    render(<FreeBetsModal {...defaultProps} open={true} />);
    
    // Check that radio input is accessible
    const radioInput = document.querySelector('input[type="radio"]');
    expect(radioInput).toBeInTheDocument();
    
    // Check that buttons are accessible
    const closeButton = screen.getByRole('button', { name: '×' });
    const archiveButton = screen.getByRole('button', { name: 'Archive' });
    
    expect(closeButton).toBeInTheDocument();
    expect(archiveButton).toBeInTheDocument();
  });
});
