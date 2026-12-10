import { createTheme } from '@mui/material/styles'

export const appTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: '#c6ff00' },
        background: { default: '#000000', paper: '#090909' },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", sans-serif',
    },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true, variant: 'outlined', size: 'small' },
            styleOverrides: {
                root: { borderRadius: 8, textTransform: 'none', fontWeight: 600 },
            },
        },
    },
})
