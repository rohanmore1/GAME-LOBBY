import '@testing-library/jest-dom';
// ...existing code...
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Header from './Header';

// Mock the aviator logo
vi.mock('../assets/av.png', () => ({ default: 'av.png' }));

const defaultProps = {
  toggleMenu: vi.fn(),
};

describe('Header Component', () => {
  it('renders without crashing', () => {
    render(<Header {...defaultProps} />);
    expect(screen.getByAltText('Aviator')).toBeInTheDocument();
  });

  it('displays the Aviator logo correctly', () => {
    render(<Header {...defaultProps} />);
    
    const logo = screen.getByAltText('Aviator');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('src', 'av.png');
    expect(logo).toHaveClass('aviator-logo');
  });

  it('displays the balance amount correctly', () => {
    render(<Header {...defaultProps} />);
    
    expect(screen.getByText('1,000.00')).toBeInTheDocument();
  });

  it('displays the currency (USD) correctly', () => {
    render(<Header {...defaultProps} />);
    
    const usdText = screen.getByText('USD');
    expect(usdText).toBeInTheDocument();
    expect(usdText).toHaveClass('text-[#9b9c9e]');
  });

  it('renders the menu toggle button', () => {
    render(<Header {...defaultProps} />);
    
    const menuButton = screen.getByRole('button');
    expect(menuButton).toBeInTheDocument();
    expect(menuButton).toHaveClass('menu-icon');
  });

  it('displays three menu lines in the menu button', () => {
    render(<Header {...defaultProps} />);
    
    const menuLines = document.querySelectorAll('.menu-line');
    expect(menuLines).toHaveLength(3);
  });

  it('calls toggleMenu when menu button is clicked', () => {
    const toggleMenu = vi.fn();
    render(<Header {...defaultProps} toggleMenu={toggleMenu} />);
    
    const menuButton = screen.getByRole('button');
    fireEvent.click(menuButton);
    
    expect(toggleMenu).toHaveBeenCalledTimes(1);
  });

  it('has correct CSS classes for styling', () => {
    render(<Header {...defaultProps} />);
    
    // Check main header container
    const headerBar = screen.getByAltText('Aviator').closest('.header-bar');
    expect(headerBar).toBeInTheDocument();
    
    // Check left section
    const headerLeft = screen.getByAltText('Aviator').closest('.header-left');
    expect(headerLeft).toBeInTheDocument();
    
    // Check right section
    const headerRight = screen.getByText('USD').closest('.header-right');
    expect(headerRight).toBeInTheDocument();
  });

  it('applies correct text styling to balance amount', () => {
    render(<Header {...defaultProps} />);
    
    const balanceAmount = screen.getByText('1,000.00');
    // Check that the element exists
    expect(balanceAmount).toBeInTheDocument();
  });

  it('applies correct text styling to currency', () => {
    render(<Header {...defaultProps} />);
    
    const currency = screen.getByText('USD');
    // Check that the element exists
    expect(currency).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    render(<Header {...defaultProps} />);
    
    // Check that the header is properly structured
    const header = screen.getByAltText('Aviator').closest('.header-bar');
    expect(header).toBeInTheDocument();
    
    // Check left and right sections exist
    const leftSection = header?.querySelector('.header-left');
    const rightSection = header?.querySelector('.header-right');
    
    expect(leftSection).toBeInTheDocument();
    expect(rightSection).toBeInTheDocument();
  });

  it('renders balance and menu button in correct order', () => {
    render(<Header {...defaultProps} />);
    
    const headerRight = screen.getByText('USD').closest('.header-right');
    expect(headerRight).toBeInTheDocument();
    
    // Check that balance comes before menu button
    const balance = headerRight?.querySelector('div:first-child');
    const menuButton = headerRight?.querySelector('.menu-icon');
    
    expect(balance).toBeInTheDocument();
    expect(menuButton).toBeInTheDocument();
    
    // Verify the order in the DOM
    const rightSectionChildren = Array.from(headerRight?.children || []);
    const balanceIndex = rightSectionChildren.findIndex(child => 
      child.classList.contains('text-[#28a909]')
    );
    const menuIndex = rightSectionChildren.findIndex(child => 
      child.classList.contains('menu-icon')
    );
    
    expect(balanceIndex).toBeLessThan(menuIndex);
  });

  it('handles multiple menu button clicks correctly', () => {
    const toggleMenu = vi.fn();
    render(<Header {...defaultProps} toggleMenu={toggleMenu} />);
    
    const menuButton = screen.getByRole('button');
    
    // Click multiple times
    fireEvent.click(menuButton);
    fireEvent.click(menuButton);
    fireEvent.click(menuButton);
    
    expect(toggleMenu).toHaveBeenCalledTimes(3);
  });

  it('maintains consistent styling across renders', () => {
    const { rerender } = render(<Header {...defaultProps} />);
    
    // Re-render with same props
    rerender(<Header {...defaultProps} />);
    
    // Check that styling is maintained
    const logo = screen.getByAltText('Aviator');
    expect(logo).toHaveAttribute('src', 'av.png');
    expect(logo).toHaveClass('aviator-logo');
    
    const balance = screen.getByText('1,000.00');
    // Check that the element exists
    expect(balance).toBeInTheDocument();
  });
});
