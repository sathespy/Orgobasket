export const COLORS = {
  // Primary Colors (Green theme for organic)
  primary: '#4CAF50',
  primaryDark: '#388E3C',
  primaryLight: '#81C784',
  
  // Secondary Colors
  secondary: '#FF9800',
  secondaryDark: '#F57C00',
  secondaryLight: '#FFB74D',
  
  // Background
  background: '#FFFFFF',
  backgroundGray: '#F5F5F5',
  
  // Text
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#9E9E9E',
  
  // Status Colors
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  info: '#2196F3',
  
  // UI Elements
  border: '#E0E0E0',
  divider: '#EEEEEE',
  white: '#FFFFFF',
  black: '#000000',
  
  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
};

export const FONTS = {
  // Font Families
  regular: 'System',
  medium: 'System',
  bold: 'System',
  light: 'System',
  
  // Font Sizes
  h1: 28,
  h2: 24,
  h3: 20,
  h4: 18,
  body: 16,
  small: 14,
  tiny: 12,
  mini: 10,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const SIZES = {
  // Screen padding
  padding: 16,
  
  // Border radius
  radiusSmall: 4,
  radius: 8,
  radiusMedium: 12,
  radiusLarge: 16,
  radiusXLarge: 24,
  
  // Icon sizes
  iconSmall: 16,
  icon: 24,
  iconLarge: 32,
  iconXLarge: 48,
  
  // Button heights
  buttonSmall: 36,
  button: 48,
  buttonLarge: 56,
  
  // Input heights
  input: 48,
  
  // Card
  cardElevation: 2,
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

export default {
  COLORS,
  FONTS,
  SPACING,
  SIZES,
  SHADOWS,
};