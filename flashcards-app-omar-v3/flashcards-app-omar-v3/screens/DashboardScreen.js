import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { getStudySets } from '../services/setsService';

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

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={styles.header}>
                    <Text style={[styles.title, { color: theme.text }]}>Dashboard</Text>
                    <Text style={[styles.subtitle, { color: theme.textLight }]}>
                        Hello, {user?.email?.split('@')[0] || 'Student'}
                    </Text>
                </View>

                <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>Stats</Text>
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.text }]}>{sets.length}</Text>
                            <Text style={[styles.statLabel, { color: theme.textLight }]}>Sets</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={[styles.statValue, { color: theme.text }]}>{cards?.length || 0}</Text>
                            <Text style={[styles.statLabel, { color: theme.textLight }]}>Cards</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Sets</Text>
                    {sets.length > 0 ? (
                        sets.map(set => (
                            <TouchableOpacity
                                key={set.id}
                                style={[styles.setListItem, { borderBottomColor: theme.border }]}
                                onPress={() => onStudySet(set)}
                            >
                                <Text style={{ color: theme.text }}>{set.name}</Text>
                                <Text style={{ color: theme.textLight, fontSize: 12 }}>{set.cardIds?.length || 0} terms</Text>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <Text style={{ color: theme.textLight }}>No sets yet.</Text>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { padding: 20 },
    header: { marginBottom: 20 },
    title: { fontSize: 24, fontWeight: 'bold' },
    subtitle: { fontSize: 16 },
    card: { padding: 16, borderRadius: 8, borderWidth: 1, marginBottom: 20 },
    cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-around' },
    statItem: { alignItems: 'center' },
    statValue: { fontSize: 20, fontWeight: 'bold' },
    statLabel: { fontSize: 12 },
    section: { marginTop: 10 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
    setListItem: { paddingVertical: 12, borderBottomWidth: 1 },
});
