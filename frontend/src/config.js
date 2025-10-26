/**
 * Configuration for API URL
 * In production, this will use environment variables
 */

// Check if running in production build
const isProduction = import.meta.env.MODE === 'production';

// Get API URL from environment variable or fallback
export const API_BASE_URL = import.meta.env.VITE_API_URL || (
  isProduction ? 'https://your-backend.herokuapp.com/api' : 'http://localhost:5000/api'
);

