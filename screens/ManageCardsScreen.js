import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import CardList from '../components/CardList';

export default function ManageCardsScreen({ cards, onDelete, onEdit, onAdd, onMarkAsDone }) {
    const { theme } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>Manage Cards</Text>
            </View>
            <CardList
                cards={cards}
                onDelete={onDelete}
                onEdit={onEdit}
                onAdd={onAdd}
                onMarkAsDone={onMarkAsDone}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold' },
});
