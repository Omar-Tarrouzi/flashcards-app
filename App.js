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
import { XpProvider } from './contexts/XpContext';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import FilesScreen from './screens/FilesScreen';
import ManageCardsScreen from './screens/ManageCardsScreen';
import QuestsScreen from './screens/QuestsScreen';
import StudyScreen from './screens/StudyScreen';
import { getCards, addCard, updateCard, deleteCard, markCardAsDone, markCardAsNotDone } from './services/cardsService';

/**
 * MainApp Component
 * Handles navigation and centralized data management for flashcards.
 */
function MainApp() {
    const { user, loading: authLoading, signOut } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [currentScreen, setCurrentScreen] = useState('dashboard');
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [studyCards, setStudyCards] = useState(null);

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
        }
    };

    const handleEditCard = async (cardId, question, answer) => {
        try {
            await updateCard(cardId, question, answer);
            await loadCards();
        } catch (error) {
            console.error('Error updating card:', error);
        }
    };

    const handleDeleteCard = async (cardId) => {
        try {
            await deleteCard(cardId);
            await loadCards();
        } catch (error) {
            console.error('Error deleting card:', error);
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

    const handleStudySet = (set) => {
        // set.cards contains the cards to study
        setStudyCards(set.cards || cards);
        setCurrentScreen('study');
    };

    const handleBackFromStudy = () => {
        setStudyCards(null);
        setCurrentScreen('files');
    };

    if (authLoading) {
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

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={[styles.loadingText, { color: theme.text }]}>Loading your flashcards...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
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
                {currentScreen === 'quests' && (
                    <QuestsScreen />
                )}
                {currentScreen === 'study' && studyCards && (
                    <StudyScreen cards={studyCards} onBack={handleBackFromStudy} />
                )}
            </View>

            {/* Bottom Tab Bar */}
            <View style={[styles.tabBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => handleNavigate('dashboard')}
                >
                    <Text style={[styles.tabIcon, currentScreen === 'dashboard' && { color: theme.primary }]}>🏠</Text>
                    <Text style={[
                        styles.tabLabel,
                        { color: theme.textLight },
                        currentScreen === 'dashboard' && { color: theme.primary, fontWeight: 'bold' }
                    ]}>Home</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => handleNavigate('files')}
                >
                    <Text style={[styles.tabIcon, currentScreen === 'files' && { color: theme.primary }]}>📚</Text>
                    <Text style={[
                        styles.tabLabel,
                        { color: theme.textLight },
                        currentScreen === 'files' && { color: theme.primary, fontWeight: 'bold' }
                    ]}>Library</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => handleNavigate('manage')}
                >
                    <Text style={[styles.tabIcon, currentScreen === 'manage' && { color: theme.primary }]}>➕</Text>
                    <Text style={[
                        styles.tabLabel,
                        { color: theme.textLight },
                        currentScreen === 'manage' && { color: theme.primary, fontWeight: 'bold' }
                    ]}>Create</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={() => handleNavigate('quests')}
                >
                    <Text style={[styles.tabIcon, currentScreen === 'quests' && { color: theme.primary }]}>🏆</Text>
                    <Text style={[
                        styles.tabLabel,
                        { color: theme.textLight },
                        currentScreen === 'quests' && { color: theme.primary, fontWeight: 'bold' }
                    ]}>Quests</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={toggleTheme}
                >
                    <Text style={styles.tabIcon}>{theme.statusBarStyle === 'light' ? '🌙' : '☀️'}</Text>
                    <Text style={[styles.tabLabel, { color: theme.textLight }]}>Theme</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabItem}
                    onPress={signOut}
                >
                    <Text style={styles.tabIcon}>🚪</Text>
                    <Text style={[styles.tabLabel, { color: theme.textLight }]}>Logout</Text>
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
                    <XpProvider>
                        <MainApp />
                    </XpProvider>
                </AuthProvider>
            </ThemeProvider>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    screenContainer: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
    },
    tabBar: {
        flexDirection: 'row',
        borderTopWidth: 1,
        height: 60,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabIcon: {
        fontSize: 18,
    },
    tabLabel: {
        fontSize: 10,
    },
});
