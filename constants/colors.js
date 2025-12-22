// Quizlet-inspired color scheme available in Light and Dark modes

const sharedColors = {
    primary: '#000000', // Black
    primaryDark: '#000000',
    primaryLight: '#555555',
    secondary: '#888888',
    success: '#000000',
    error: '#000000',
    warning: '#000000',
};

export const lightTheme = {
    ...sharedColors,
    background: '#FFFFFF', // Pure White
    surface: '#FFFFFF',
    text: '#000000', // Black text
    textLight: '#666666', // Grey
    border: '#000000',
    cardShadow: 'transparent',
    statusBarStyle: 'dark',
};

export const darkTheme = {
    ...sharedColors,
    background: '#000000', // Pure Black
    surface: '#000000',
    text: '#FFFFFF',
    textLight: '#AAAAAA',
    border: '#FFFFFF',
    cardShadow: 'transparent',
    statusBarStyle: 'light',
};

export const colors = lightTheme;
