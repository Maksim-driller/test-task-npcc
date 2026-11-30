import { createTheme } from '@mui/material/styles'
import { ruRU } from '@mui/material/locale'
import { ruRU as pickersRuRU } from '@mui/x-date-pickers/locales'

export const theme = createTheme(
  {
    palette: {
      primary: { main: '#3b5bdb', light: '#e8edff', dark: '#2f4ac0' },
      secondary: { main: '#7c4dff', light: '#efe9ff' },
      success: { main: '#2f9e44', light: '#e6f6ea' },
      warning: { main: '#f08c00', light: '#fff4e0' },
      error: { main: '#e03131', light: '#ffe9e9' },
      info: { main: '#1c7ed6', light: '#e4f1fd' },
      background: { default: '#f1f4f9', paper: '#ffffff' },
      text: { primary: '#1a2233', secondary: '#5f6b7d' },
      divider: '#e6eaf0',
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: 'Inter, Roboto, Arial, sans-serif',
      h4: { fontWeight: 700, fontSize: '1.6rem' },
      h5: { fontWeight: 700, fontSize: '1.3rem' },
      h6: { fontWeight: 600, fontSize: '1.05rem' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: { border: '1px solid #e6eaf0', borderRadius: 14 },
        },
      },
      MuiPaper: {
        styleOverrides: { rounded: { borderRadius: 14 } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
      },
      MuiTextField: {
        defaultProps: { size: 'small', fullWidth: true },
      },
      MuiFormControl: {
        defaultProps: { size: 'small' },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 500 } },
      },
      MuiTab: {
        styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
      },
    },
  },
  ruRU,
  pickersRuRU,
)
