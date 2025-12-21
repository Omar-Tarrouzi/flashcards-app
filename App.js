import React from 'react';
import {
    StyleSheet,
    View,
    ActivityIndicator,
    Text,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import LoginScreen from './screens/LoginScreen';

function MainApp() {
    const { user, loading } = useAuth();
    const { theme } = useTheme();

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: '#F6F7FB' }]}>
                <ActivityIndicator size="large" color="#4255FF" />
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    if (!user) {
        return <LoginScreen />;
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar style={theme.statusBarStyle} />
            <View style={styles.content}>
                <Text style={[styles.text, { color: theme.text }]}>Welcome to FlashCards-Phase1!</Text>
                <Text style={[styles.subText, { color: theme.textLight }]}>Logged in as: {user.email}</Text>
                <ToggleThemeButton />
            </View>
        </SafeAreaView>


    );
}

// Simple Toggle Theme Component for demo
function ToggleThemeButton() {
    const { theme, toggleTheme } = useTheme();
    const { signOut } = useAuth();
    return (
        <View style={{ marginTop: 20, gap: 10 }}>
            <Text style={{ color: theme.text }}>Theme is {theme.statusBarStyle === 'light' ? 'Dark' : 'Light'}</Text>
            <TouchableOpacity onPress={toggleTheme} style={{ padding: 10, backgroundColor: theme.primary, borderRadius: 10 }}>
                <Text style={{ color: '#FFF' }}>Toggle Theme</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={signOut} style={{ padding: 10, backgroundColor: theme.error, borderRadius: 10 }}>
                <Text style={{ color: '#FFF' }}>Sign Out</Text>
            </TouchableOpacity>
        </View>
    );
}

// Helper from React Native for Touchables
import { TouchableOpacity } from 'react-native';

export default function App() {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <AuthProvider>
                    <MainApp />
                </AuthProvider>
            </ThemeProvider>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        padding: 20,
    },
    text: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subText: {
        fontSize: 16,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#586380',
    },
});
