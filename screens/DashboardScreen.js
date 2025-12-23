<<<<<<< HEAD
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';

export default function DashboardScreen() {
    const { theme } = useTheme();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.content}>
                <Text style={[styles.title, { color: theme.text }]}>Dashboard</Text>
                <Text style={[styles.subtitle, { color: theme.textLight }]}>
                    TO BE IMPLEMENTED - See README for instructions
                </Text>
            </View>
        </SafeAreaView>
=======
import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Dimensions,
    RefreshControl,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import commonStyles from '../styles/common';
import { useAuth } from '../contexts/AuthContext';
import { getStudySets } from '../services/setsService';

const screenWidth = Dimensions.get('window').width;

/**
 * DashboardScreen
 * Main dashboard showing user stats and recent study sets
 * 
 * Features:
 * - Personalized greeting with user email
 * - Search bar (UI only for now)
 * - Daily progress card (placeholder for future gamification)
 * - Recent study sets in horizontal scroll
 * - Pull-to-refresh functionality
 * - Empty state with call-to-action
 * 
 * Props:
 * - onNavigate: Function to navigate to other screens (files, manage, quests)
 * - onStudySet: Function to start studying a set
 * - cards: Array of all user's cards (for stats)
 */
export default function DashboardScreen({ onNavigate, onStudySet, cards }) {
    const { theme } = useTheme();
    const { user } = useAuth();
    const [sets, setSets] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        if (!user) return;
        try {
            const userSets = await getStudySets(user.uid);
            setSets(userSets);
        } catch (error) {
            console.error('Error loading sets:', error);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, []);

    const RecentSetCard = ({ set }) => (
        <TouchableOpacity
            style={[styles.recentCard, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}
            onPress={() => onStudySet(set)}
        >
            <Text style={[styles.recentCardTitle, { color: theme.text }]} numberOfLines={2}>
                {set.name}
            </Text>
            <View style={styles.recentCardFooter}>
                <Text style={[styles.recentCardCount, { color: theme.textLight }]}>
                    {set.cardIds?.length || 0} terms
                </Text>
                <View style={[styles.avatarPlaceholder, { backgroundColor: theme.primary }]}>
                    <Text style={styles.avatarText}>{user?.email?.[0].toUpperCase()}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={[commonStyles.container, { backgroundColor: theme.background }]}>
            <View style={[styles.header, { backgroundColor: theme.primary }]}>
                <View style={styles.headerTop}>
                    <Text style={styles.greeting}>Hello, {user?.email?.split('@')[0] || 'Student'}</Text>
                    <View style={styles.headerIcons}>
                    </View>
                </View>
                <View style={styles.searchContainer}>

                    <TextInput
                        placeholder="Search flashcards"
                        placeholderTextColor="#A0A0A0"
                        style={styles.searchInput}
                    />
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
            >
                {/* Daily Progress Section - Simplified without XP */}
                <View style={styles.section}>
                    <View style={[styles.progressCard, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
                        <View style={styles.progressHeader}>
                            <View>
                                <Text style={[styles.progressTitle, { color: theme.text }]}>Your Progress</Text>
                                <Text style={[styles.rankText, { color: theme.primary }]}>Keep Learning!</Text>
                            </View>
                            <View style={[styles.streakContainer, { backgroundColor: theme.secondary + '20' }]}>
                                <Text style={styles.streakEmoji}></Text>
                                <Text style={[styles.streakCount, { color: theme.secondary }]}>{sets.length}</Text>
                            </View>
                        </View>

                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: theme.text }]}>{sets.length}</Text>
                                <Text style={[styles.statLabel, { color: theme.textLight }]}>Sets</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: theme.text }]}>{cards?.length || 0}</Text>
                                <Text style={[styles.statLabel, { color: theme.textLight }]}>Cards</Text>
                            </View>
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, { color: theme.text }]}>
                                    {cards?.filter(c => c.mastered).length || 0}
                                </Text>
                                <Text style={[styles.statLabel, { color: theme.textLight }]}>Mastered</Text>
                            </View>
                        </View>

                        <TouchableOpacity onPress={() => onNavigate('files')} style={styles.viewAllBtn}>
                            <Text style={[styles.viewAllText, { color: theme.primary }]}>View All Sets →</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Recent Sets */}
                <View style={commonStyles.section}>
                    <View style={commonStyles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent</Text>
                        <TouchableOpacity onPress={() => onNavigate('files')}>
                            <Text style={[styles.seeAll, { color: theme.primary }]}>See all</Text>
                        </TouchableOpacity>
                    </View>

                    {sets.length > 0 ? (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                            {sets.map(set => <RecentSetCard key={set.id} set={set} />)}
                        </ScrollView>
                    ) : (
                        <View style={[commonStyles.emptyState, { backgroundColor: theme.surface }]}>
                            <Text style={{ color: theme.textLight }}>No sets found. Create one!</Text>
                            <TouchableOpacity onPress={() => onNavigate('manage')}>
                                <Text style={{ color: theme.primary, fontWeight: 'bold', marginTop: 8 }}>Create Set</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
>>>>>>> origin/rayane-v2
    );
}

const styles = StyleSheet.create({
<<<<<<< HEAD
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
    },
=======
    header: {
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    greeting: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    searchContainer: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 10,
        alignItems: 'center',
    },

    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#000',
    },
    scrollContent: {
        paddingTop: 20,
        paddingBottom: 80,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    seeAll: {
        fontWeight: '600',
    },
    horizontalScroll: {
        marginHorizontal: -20,
        paddingHorizontal: 20,
    },
    recentCard: {
        width: 160,
        height: 120,
        borderRadius: 0,
        padding: 16,
        marginRight: 12,
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#E3E5E8',
    },
    recentCardTitle: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    recentCardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    recentCardCount: {
        fontSize: 12,
        fontWeight: '600',
    },
    avatarPlaceholder: {
        width: 24,
        height: 24,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },

    progressCard: {
        padding: 20,
        borderRadius: 0,
        borderWidth: 1,
        borderColor: '#E3E5E8',
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    progressTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    rankText: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 4,
    },
    streakContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    streakEmoji: {
        fontSize: 18,
        marginRight: 6,
    },
    streakCount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 16,
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 12,
        marginTop: 4,
    },
    viewAllBtn: {
        marginTop: 12,
        alignSelf: 'flex-start',
    },
    viewAllText: {
        fontWeight: '600',
    },
    headerIcons: {},
>>>>>>> origin/rayane-v2
});
