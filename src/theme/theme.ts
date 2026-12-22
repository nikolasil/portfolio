import { createTheme, ThemeOptions } from '@mui/material/styles';

const commonSettings: ThemeOptions = {
  typography: {
    fontFamily: 'var(--font-fira-code), monospace',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
    },
    body1: {
      fontSize: '1rem',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: (theme) => ({
        '.skip-link': {
          position: 'fixed',
          top: 8,
          left: 8,
          zIndex: theme.zIndex.tooltip + 1,
          padding: '8px 16px',
          borderRadius: 6,
          backgroundColor: theme.palette.background.paper,
          color: theme.palette.primary.main,
          border: `2px solid ${theme.palette.primary.main}`,
          transform: 'translateY(-200%)',
        },
        '.skip-link:focus': {
          transform: 'none',
        },
        '#main:focus': {
          outline: 'none',
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
            scrollBehavior: 'auto !important',
          },
        },
      }),
    },
    MuiButtonBase: {
      styleOverrides: {
        root: ({ theme }) => ({
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
      },
    },
    MuiButton: {
      defaultProps: {
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          borderRadius: 6,
          textTransform: 'none',
        },
      },
    },
  },
};

export const getTheme = (mode: 'light' | 'dark') =>
  createTheme({
    palette: {
      mode,
      ...(mode === 'light'
        ? {
            primary: {
              main: '#006978',
            },
            secondary: {
              main: '#1b5e20',
            },
            background: {
              default: '#f0f0f0',
              paper: '#ffffff',
            },
            text: {
              primary: '#111',
              secondary: '#333',
            },
          }
        : {
            primary: {
              main: '#00e5ff',
            },
            secondary: {
              main: '#76ff03',
            },
            background: {
              default: '#0d0d0d',
              paper: '#1a1a1a',
            },
            text: {
              primary: '#ffffff',
              secondary: '#aaaaaa',
            },
          }),
    },
    ...commonSettings,
  });
