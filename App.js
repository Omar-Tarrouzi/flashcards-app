import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    ActivityIndicator,
    Text,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import commonStyles from './styles/common';
import FilesScreen from './screens/FilesScreen';
import ManageCardsScreen from './screens/ManageCardsScreen';
import { getCards } from './services/cardsService';
import { addCard, updateCard, deleteCard, markCardAsDone, markCardAsNotDone } from './services/cardsService';

/**
 * MainApp Component
 * Main application component that handles navigation and data management
 * 
 * Features:
 * - Simple tab-based navigation (Dashboard, Files, Manage Cards)
 * - Centralized data loading for cards
 * - CRUD handlers for flashcards
 * - Theme and auth integration
 */
function MainApp() {
    const { user, loading: authLoading } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [currentScreen, setCurrentScreen] = useState('dashboard');
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);

    console.log('MainApp rendering. Auth loading:', authLoading, 'User:', user ? user.email : 'null', 'Theme:', theme.background);

    // Load all cards for the user
    const loadCards = async () => {
        if (!user) return;
        try {
            setLoading(true);
            const userCards = await getCards(user.uid);
            setCards(userCards);
        } catch (error) {
            console.error('Error loading cards:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            loadCards();
        }
    }, [user]);

    // Navigation handler
    const handleNavigate = (screen) => {
        setCurrentScreen(screen);
    };

    // Card CRUD handlers
    const handleAddCard = async (question, answer) => {
        try {
            await addCard(user.uid, question, answer);
            await loadCards();
        } catch (error) {
            console.error('Error adding card:', error);
            alert('Failed to add card');
        }
    };

    const handleEditCard = async (cardId, question, answer) => {
        try {
            await updateCard(cardId, question, answer);
            await loadCards();
        } catch (error) {
            console.error('Error updating card:', error);
            alert('Failed to update card');
        }
    };

    const handleDeleteCard = async (cardId) => {
        try {
            await deleteCard(cardId);
            await loadCards();
        } catch (error) {
            console.error('Error deleting card:', error);
            alert('Failed to delete card');
        }
    };

    const handleMarkAsDone = async (cardId, mastered) => {
        try {
            const card = cards.find(c => c.id === cardId);
            if (mastered) {
                await markCardAsDone(cardId, card?.timesStudied || 0);
            } else {
                await markCardAsNotDone(cardId);
            }
            await loadCards();
        } catch (error) {
            console.error('Error updating card mastery:', error);
        }
    };

    // Study set handler (placeholder for now)
    const handleStudySet = (set) => {
        alert(`Study mode for "${set.name}" coming soon!`);
    };

    if (authLoading) {
        return (
            <View style={[commonStyles.container, commonStyles.center, { backgroundColor: '#F6F7FB' }]}>
                <ActivityIndicator size="large" color="#4255FF" />
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    if (!user) {
        return <LoginScreen />;
    }

    if (loading) {
        return (
            <View style={[commonStyles.container, commonStyles.center, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={[styles.loadingText, { color: theme.text }]}>Loading your flashcards...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={[commonStyles.container, { backgroundColor: theme.background }]}>
            <StatusBar style={theme.statusBarStyle} />

            {/* Screen Content */}
            <View style={styles.screenContainer}>
                {currentScreen === 'dashboard' && (
                    <DashboardScreen
                        onNavigate={handleNavigate}
                        onStudySet={handleStudySet}
                        cards={cards}
                    />
                )}
                {currentScreen === 'files' && (
                    <FilesScreen
                        onNavigate={handleNavigate}
                        onStudySet={handleStudySet}
                        onRefreshData={loadCards}
                    />
                )}
                {currentScreen === 'manage' && (
                    <ManageCardsScreen
                        cards={cards}
                        onAdd={handleAddCard}
                        onEdit={handleEditCard}
                        onDelete={handleDeleteCard}
                        onMarkAsDone={handleMarkAsDone}
                    />
                )}
            </View>

            {/* Bottom Tab Bar */}
            <View style={[styles.tabBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => handleNavigate('dashboard')}
                >
                    <Text style={[styles.tabIcon, currentScreen === 'dashboard' && { color: theme.primary }]}>
                        [D]
                    </Text>
                    <Text style={[
                        styles.tabLabel,
                        { color: theme.textLight },
                        currentScreen === 'dashboard' && { color: theme.primary, fontWeight: 'bold' }
                    ]}>
                        Dashboard
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => handleNavigate('files')}
                >
                    <Text style={[styles.tabIcon, currentScreen === 'files' && { color: theme.primary }]}>
                        [L]
                    </Text>
                    <Text style={[
                        styles.tabLabel,
                        { color: theme.textLight },
                        currentScreen === 'files' && { color: theme.primary, fontWeight: 'bold' }
                    ]}>
                        Library
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => handleNavigate('manage')}
                >
                    <Text style={[styles.tabIcon, currentScreen === 'manage' && { color: theme.primary }]}>
                        [C]
                    </Text>
                    <Text style={[
                        styles.tabLabel,
                        { color: theme.textLight },
                        currentScreen === 'manage' && { color: theme.primary, fontWeight: 'bold' }
                    ]}>
                        Cards
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={toggleTheme}
                >
                    <Text style={styles.tabIcon}>
                        [T]
                    </Text>
                    <Text style={[styles.tabLabel, { color: theme.textLight }]}>
                        Theme
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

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
    screenContainer: {
        flex: 1,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#586380',
    },
    tabBar: {
        flexDirection: 'row',
        borderTopWidth: 1,
        paddingBottom: 10,
        paddingTop: 10,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    tabIcon: {
        fontSize: 24,
        marginBottom: 4,
    },
    tabLabel: {
        fontSize: 12,
        fontWeight: '500',
    },
});
