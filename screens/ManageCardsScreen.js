import React from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import commonStyles from '../styles/common';
import CardList from '../components/CardList';

const screenWidth = Dimensions.get('window').width;
const isMobile = screenWidth < 768;

/**
 * ManageCardsScreen
 * Screen for managing individual flashcards with full CRUD operations
 * 
 * Features:
 * - Display all user's flashcards
 * - Add new cards via floating action button
 * - Edit existing cards
 * - Delete cards with confirmation
 * - Mark cards as mastered/not mastered
 * 
 * Props:
 * - cards: Array of card objects
 * - onDelete: Handler for deleting a card
 * - onEdit: Handler for editing a card
 * - onAdd: Handler for adding a new card
 * - onMarkAsDone: Handler for toggling mastery status
 */
export default function ManageCardsScreen({ cards, onDelete, onEdit, onAdd, onMarkAsDone }) {
    const { theme } = useTheme();

    return (
        <View style={[commonStyles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>Manage Cards</Text>
                <Text style={[styles.subtitle, { color: theme.textLight }]}>
                    Create, edit, and organize your flashcards
                </Text>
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
    header: {
        padding: isMobile ? 16 : 24,
        paddingTop: isMobile ? 60 : 24,
        paddingBottom: isMobile ? 12 : 16,
    },
    title: {
        fontSize: isMobile ? 24 : 32,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: isMobile ? 14 : 16,
    },
});
