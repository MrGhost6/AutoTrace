import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    primaryContainer: string;
    onPrimaryContainer: string;
    secondaryContainer: string;
    onSecondaryContainer: string;
    surfaceContainerLow: string;
    surfaceContainerHigh: string;
    outlineVariant: string;
  }
  interface PaletteOptions {
    primaryContainer?: string;
    onPrimaryContainer?: string;
    secondaryContainer?: string;
    onSecondaryContainer?: string;
    surfaceContainerLow?: string;
    surfaceContainerHigh?: string;
    outlineVariant?: string;
  }
}

const theme = createTheme({
  palette: {
    primary: { main: '#000000', contrastText: '#ffffff' },
    secondary: { main: '#515f74', contrastText: '#ffffff' },
    background: { default: '#fcf8fa', paper: '#ffffff' },
    success: { main: '#10B981', light: '#34D399', dark: '#059669' },
    warning: { main: '#F59E0B', light: '#FBBF24', dark: '#D97706' },
    error: { main: '#ba1a1a', light: '#ffdad6', dark: '#93000a' },
    divider: '#c6c6cd',
    text: { primary: '#1b1b1d', secondary: '#45464d', disabled: '#76777d' },
    primaryContainer: '#131b2e',
    onPrimaryContainer: '#7c839b',
    secondaryContainer: '#d5e3fd',
    onSecondaryContainer: '#57657b',
    surfaceContainerLow: '#f6f3f5',
    surfaceContainerHigh: '#eae7e9',
    outlineVariant: '#c6c6cd',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h3: { fontWeight: 700, fontSize: '2.25rem', lineHeight: 1.22, letterSpacing: '-0.02em' },
    h4: { fontWeight: 600, fontSize: '1.5rem', lineHeight: 1.33, letterSpacing: '-0.01em' },
    h5: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.4 },
    h6: { fontWeight: 600, fontSize: '1.125rem', lineHeight: 1.4 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.43 },
    caption: { fontSize: '0.8125rem', lineHeight: 1.38, fontWeight: 400 },
    overline: { fontSize: '0.75rem', lineHeight: 1.33, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' },
    button: { fontWeight: 600, letterSpacing: '0.01em', textTransform: 'none' },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollBehavior: 'smooth',
        },
        body: {
          transition: 'background-color 0.2s ease',
          backgroundColor: '#fcf8fa',
        },
        '*': {
          transition: 'background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
        },
        '@keyframes fadeInUp': {
          from: { opacity: 0, transform: 'translateY(12px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        '@keyframes fadeIn': {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        '@keyframes slideInRight': {
          from: { opacity: 0, transform: 'translateX(16px)' },
          to: { opacity: 1, transform: 'translateX(0)' },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animation: 'none !important',
            transition: 'none !important',
            scrollBehavior: 'auto !important',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 4,
          padding: '10px 24px',
          fontSize: '0.9375rem',
          transition: 'all 0.2s ease',
          '&:active': {
            transform: 'scale(0.97)',
          },
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.18)',
          },
        },
        containedPrimary: {
          backgroundColor: '#000000',
          color: '#ffffff',
          '&:hover': {
            backgroundColor: '#1b1b1d',
          },
        },
        outlined: {
          borderColor: '#c6c6cd',
          color: '#515f74',
          '&:hover': {
            backgroundColor: 'rgba(81,95,116,0.06)',
            borderColor: '#515f74',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          },
        },
        text: {
          color: '#515f74',
          '&:hover': {
            backgroundColor: 'rgba(81,95,116,0.06)',
          },
        },
        sizeSmall: {
          padding: '6px 16px',
          fontSize: '0.8125rem',
          borderRadius: 4,
        },
        sizeLarge: {
          padding: '14px 32px',
          fontSize: '1rem',
          borderRadius: 8,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          border: '1px solid #c6c6cd',
          transition: 'transform 0.2s ease, box-shadow 0.25s ease, border-color 0.25s ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          transition: 'box-shadow 0.25s ease',
          border: '1px solid #c6c6cd',
        },
        elevation1: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        },
        elevation2: {
          boxShadow: '0 4px 6px rgba(0,0,0,0.06)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 4,
            backgroundColor: '#ffffff',
            transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
            '&:hover': {
              boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
            },
            '&.Mui-focused': {
              boxShadow: '0 0 0 3px rgba(19,27,46,0.08)',
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: '#ffffff',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 9999,
          fontWeight: 500,
          fontSize: '0.8125rem',
          transition: 'all 0.2s ease',
        },
        filled: {
          '&:hover': {
            boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontWeight: 600,
            color: '#1b1b1d',
            backgroundColor: '#f6f3f5',
            borderBottom: '1px solid #c6c6cd',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color 0.15s ease',
          '&:hover': {
            backgroundColor: '#f6f3f5',
          },
          '&:last-child .MuiTableCell-body': {
            borderBottom: 'none',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '12px 16px',
          borderBottomColor: '#c6c6cd',
          fontSize: '0.875rem',
        },
        body: {
          color: '#1b1b1d',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#131b2e',
          borderRadius: 4,
          padding: '8px 12px',
          fontSize: '0.75rem',
          fontWeight: 500,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          background: '#ffffff',
          boxShadow: '0 20px 60px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.06)',
          border: '1px solid #c6c6cd',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 4,
          background: '#ffffff',
          boxShadow: '0 8px 32px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.04)',
          border: '1px solid #c6c6cd',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          fontSize: '1.125rem',
          padding: '24px 24px 8px',
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '16px 24px 24px',
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: '16px 24px',
          gap: 8,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          fontWeight: 500,
          border: '1px solid',
        },
        standardSuccess: {
          backgroundColor: '#F0FDF4',
          borderColor: '#BBF7D0',
          color: '#059669',
        },
        standardError: {
          backgroundColor: '#ffdad6',
          borderColor: '#f5b8b8',
          color: '#93000a',
        },
        standardWarning: {
          backgroundColor: '#FFFBEB',
          borderColor: '#FDE68A',
          color: '#D97706',
        },
        standardInfo: {
          backgroundColor: '#eae7e9',
          borderColor: '#c6c6cd',
          color: '#45464d',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: 'all 0.2s ease',
          color: '#45464d',
          '&:hover': {
            backgroundColor: 'rgba(81,95,116,0.08)',
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          '&.MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: '#c6c6cd',
            },
            '&:hover fieldset': {
              borderColor: '#515f74',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#000000',
              borderWidth: '1px',
            },
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          '&:hover': {
            backgroundColor: '#eae7e9',
          },
          '&.Mui-selected': {
            backgroundColor: '#d5e3fd',
            color: '#57657b',
            '&:hover': {
              backgroundColor: '#d5e3fd',
            },
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#000000',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          color: '#45464d',
          '&.Mui-selected': {
            color: '#000000',
          },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          color: '#c6c6cd',
        },
        track: {
          backgroundColor: '#e4e2e4',
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: '#c6c6cd',
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          color: '#c6c6cd',
        },
      },
    },
  },
});

export default theme;