/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Main background colors from the image
        'main-bg': '#1a1a1a', // Dark background
        'panel-bg': '#2d2d2d', // Dark brown panel background from image
        'input-bg': '#e0e0e0', // Light grey input field background from image
        'header-bg': '#1a1a1a', // Header background
        
        // Button colors from image
        'primary-green': '#4CAF50', // Green "Max" button from image
        'secondary-orange': '#E65100', // Orange "Reset" button from image
        'toggle-red': '#F44336', // Red outline for toggle switches when off
        'cashout-green': '#22c55e', // Bright green for "Next Bet" and cashout buttons
        
        // Text colors
        'text-white': '#FFFFFF', // White text
        'text-gray': '#78909C', // Light gray for secondary text
        
        // Border colors from image
        'border-light': '#a78bfa', // Light purple border around panels from image
        'border-dark': '#373861', // Dark border for other elements
        
        // Legacy support
        brandBorder: "#373861",
      },
    },
  },
  plugins: [],
}