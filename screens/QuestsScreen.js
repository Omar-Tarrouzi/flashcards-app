import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useXp } from '../contexts/XpContext';

export default function QuestsScreen() {
    const { theme } = useTheme();
    const { weeklyXp, currentRank, resetProgress } = useXp();

    return (
        <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>Quests</Text>
            </View>

            <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Rank: {currentRank.name}</Text>
                <Text style={{ color: theme.textLight }}>Weekly XP: {weeklyXp}</Text>
            </View>

            <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => Alert.alert("Reset", "Are you sure?", [{ text: "No" }, { text: "Yes", onPress: resetProgress }])}
            >
                <Text style={{ color: 'red' }}>Reset All Progress</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    header: { marginBottom: 20 },
    title: { fontSize: 24, fontWeight: 'bold' },
    section: { padding: 16, borderRadius: 8, borderWidth: 1, marginBottom: 20 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold' },
    resetBtn: { marginTop: 20, alignItems: 'center' },
});
