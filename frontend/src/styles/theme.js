const theme = {
  colors: {
    primary: '#2874f0',
    primaryDark: '#1a5dc4',
    primaryLight: '#5b9df5',
    secondary: '#ffd814',
    secondaryDark: '#e6c200',
    success: '#388e3c',
    successLight: '#e8f5e9',
    danger: '#d32f2f',
    dangerLight: '#ffebee',
    warning: '#ff9f00',
    warningLight: '#fff3e0',
    info: '#0288d1',
    infoLight: '#e1f5fe',
    dark: '#212121',
    gray900: '#212121',
    gray800: '#424242',
    gray700: '#616161',
    gray600: '#757575',
    gray500: '#9e9e9e',
    gray400: '#bdbdbd',
    gray300: '#e0e0e0',
    gray200: '#eeeeee',
    gray100: '#f5f5f5',
    gray50: '#fafafa',
    white: '#ffffff',
    black: '#000000',
    overlay: 'rgba(0, 0, 0, 0.5)',
    
    // Status colors
    statusPending: '#ff9f00',
    statusConfirmed: '#0288d1',
    statusProcessing: '#7b1fa2',
    statusShipped: '#283593',
    statusDelivered: '#388e3c',
    statusCancelled: '#d32f2f',
    statusRefunded: '#00796b',
    
    // Payment status
    paymentCompleted: '#388e3c',
    paymentPending: '#ff9f00',
    paymentFailed: '#d32f2f',
    paymentRefunded: '#00796b'
  },

  fonts: {
    primary: "'Roboto', 'Helvetica', 'Arial', sans-serif",
    secondary: "'Poppins', sans-serif",
    mono: "'Roboto Mono', monospace",
    sizes: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
      '5xl': '3rem'      // 48px
    },
    weights: {
      light: 300,
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700
    }
  },

  spacing: {
    xs: '0.25rem',  // 4px
    sm: '0.5rem',   // 8px
    md: '1rem',     // 16px
    lg: '1.5rem',   // 24px
    xl: '2rem',     // 32px
    '2xl': '3rem',  // 48px
    '3xl': '4rem'   // 64px
  },

  borderRadius: {
    sm: '0.25rem',   // 4px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
    full: '9999px'
  },

  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    card: '0 2px 8px rgba(0, 0, 0, 0.1)',
    cardHover: '0 8px 24px rgba(0, 0, 0, 0.15)',
    button: '0 4px 12px rgba(40, 116, 240, 0.3)'
  },

  transitions: {
    fast: 'all 0.15s ease',
    normal: 'all 0.3s ease',
    slow: 'all 0.5s ease',
    spring: 'all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)'
  },

  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px'
  },

  zIndex: {
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modal: 1040,
    popover: 1050,
    tooltip: 1060,
    toast: 1070
  }
}

export default theme