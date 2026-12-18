import { createTheme, responsiveFontSizes } from '@mui/material/styles';

const FONT_STACK = ['Inconsolata', 'Space Mono', 'Courier New'];

const baseTheme = createTheme({
  palette: {
    primary: {
      main: '#18090e',
      light: '#271018',
      lightcontrast: '#3a1723',
    },
    secondary: {
      main: '#e09f24',
      light: '#f0b94b',
      dark: '#7c1a2f',
    },
    background: {
      default: '#16060b',
      paper: '#18090e',
    },
    text: {
      primary: '#f6f1f2',
      secondary: '#d4bfc4',
    },
    divider: 'rgba(240, 194, 204, 0.14)',
  },
  spacing: 4,
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#16060b',
        },
      },
    },
    MuiTimelineConnector: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(240, 194, 204, 0.28)',
        },
      },
    },
  },
  typography: {
    fontFamily: FONT_STACK.join(','),
    h3: {
      fontFamily: FONT_STACK.slice(1).join(','),
    },
  },
});

const siteTheme = responsiveFontSizes(baseTheme);

export default siteTheme;
