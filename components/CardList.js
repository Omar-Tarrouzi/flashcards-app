import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Modal,
    TextInput,
    Alert,
    Dimensions,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import commonStyles from '../styles/common';

const screenWidth = Dimensions.get('window').width;
const isMobile = screenWidth < 768;

/**
 * CardList Component
 * Displays a list of flashcards with full CRUD functionality
 * 
 * Features:
 * - Display all cards in a scrollable list
 * - Add new cards via floating action button
 * - Edit existing cards with pre-filled modal
 * - Delete cards with confirmation
 * - Toggle mastery status
 * - Empty state when no cards exist
 * 
 * @param {Array} cards - Array of card objects {id, question, answer, mastered, timesStudied}
 * @param {Function} onDelete - Handler for deleting a card (cardId)
 * @param {Function} onEdit - Handler for editing a card (cardId, question, answer)
 * @param {Function} onAdd - Handler for adding a new card (question, answer)
 * @param {Function} onMarkAsDone - Handler for toggling mastery (cardId, mastered)
 */
export default function CardList({ cards, onDelete, onEdit, onAdd, onMarkAsDone }) {
    const { theme } = useTheme();
    const [modalVisible, setModalVisible] = useState(false);
    const [editingCard, setEditingCard] = useState(null);
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');

    const openAddModal = () => {
        setEditingCard(null);
        setQuestion('');
        setAnswer('');
        setModalVisible(true);
    };

    const openEditModal = (card) => {
        setEditingCard(card);
        setQuestion(card.question);
        setAnswer(card.answer);
        setModalVisible(true);
    };

    const handleSave = () => {
        if (!question.trim() || !answer.trim()) {
            Alert.alert('Error', 'Please fill in both question and answer');
            return;
        }

        if (editingCard) {
            onEdit(editingCard.id, question.trim(), answer.trim());
        } else {
            onAdd(question.trim(), answer.trim());
        }
        setModalVisible(false);
        setQuestion('');
        setAnswer('');
    };

    const handleDelete = (card) => {
        Alert.alert(
            'Delete Card',
            'Are you sure you want to delete this card?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => onDelete(card.id),
                },
            ]
        );
    };

    return (
        <View style={commonStyles.container}>
            <ScrollView style={styles.scrollView}>
                {cards.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={[styles.emptyStateText, { color: theme.textLight }]}>No flashcards yet</Text>
                        <Text style={[styles.emptyStateSubtext, { color: theme.textLight }]}>
                            Tap the + button to add your first card
                        </Text>
                    </View>
                ) : (
                    cards.map((card) => (
                        <View key={card.id} style={[styles.cardItem, { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border }]}>
                            <View style={styles.cardContent}>
                                <Text style={[styles.cardQuestion, { color: theme.text }]} numberOfLines={2}>
                                    {card.question}
                                </Text>
                                <Text style={[styles.cardAnswer, { color: theme.textLight }]} numberOfLines={1}>
                                    {card.answer}
                                </Text>
                            </View>
                            <View style={styles.cardActions}>
                                <TouchableOpacity
                                    style={[
                                        styles.masteryButton,
                                        { backgroundColor: theme.border },
                                        card.mastered && { backgroundColor: theme.success + '20' },
                                        { marginRight: 10 },
                                    ]}
                                    onPress={() => onMarkAsDone && onMarkAsDone(card.id, !card.mastered)}
                                >
                                    <Text
                                        style={[
                                            styles.masteryButtonText,
                                            { color: theme.text },
                                            card.mastered && { color: theme.success },
                                        ]}
                                    >
                                        {card.mastered ? '[X] Done' : '( ) Mark'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.editButton, { backgroundColor: theme.primary, marginRight: 10 }]}
                                    onPress={() => openEditModal(card)}
                                >
                                    <Text style={styles.editButtonText}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.deleteButton, { backgroundColor: theme.error }]}
                                    onPress={() => handleDelete(card)}
                                >
                                    <Text style={styles.deleteButtonText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.primary }]} onPress={openAddModal}>
                <Text style={styles.addButtonText}>ADD</Text>
            </TouchableOpacity>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={commonStyles.modalOverlay}>
                    <View style={[commonStyles.modalContent, { backgroundColor: theme.surface }]}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>
                            {editingCard ? 'Edit Card' : 'Add New Card'}
                        </Text>

                        <Text style={[styles.inputLabel, { color: theme.text }]}>Question</Text>
                        <TextInput
                            style={[commonStyles.input, {
                                backgroundColor: theme.surface === '#FFFFFF' ? '#fff' : theme.background,
                                borderColor: theme.border,
                                color: theme.text
                            }]}
                            placeholder="Enter question"
                            placeholderTextColor={theme.textLight}
                            value={question}
                            onChangeText={setQuestion}
                            multiline
                        />

                        <Text style={[styles.inputLabel, { color: theme.text }]}>Answer</Text>
                        <TextInput
                            style={[commonStyles.input, {
                                backgroundColor: theme.surface === '#FFFFFF' ? '#fff' : theme.background,
                                borderColor: theme.border,
                                color: theme.text
                            }]}
                            placeholder="Enter answer"
                            placeholderTextColor={theme.textLight}
                            value={answer}
                            onChangeText={setAnswer}
                            multiline
                        />

                        <View style={commonStyles.modalActions}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton, { backgroundColor: theme.border, marginRight: 12 }]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.saveButton, { backgroundColor: theme.primary }]}
                                onPress={handleSave}
                            >
                                <Text style={styles.saveButtonText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyStateText: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 10,
    },
    emptyStateSubtext: {
        fontSize: 14,
        textAlign: 'center',
    },
    cardItem: {
        borderRadius: 0,
        padding: isMobile ? 12 : 16,
        marginBottom: isMobile ? 10 : 12,
        borderWidth: 1,
        borderColor: '#E3E5E8',
    },
    cardContent: {
        marginBottom: isMobile ? 10 : 12,
    },
    cardQuestion: {
        fontSize: isMobile ? 14 : 16,
        fontWeight: '600',
        marginBottom: 6,
    },
    cardAnswer: {
        fontSize: isMobile ? 12 : 14,
    },
    cardActions: {
        flexDirection: 'row',
    },
    editButton: {
        paddingHorizontal: isMobile ? 12 : 16,
        paddingVertical: isMobile ? 6 : 8,
        borderRadius: 0,
    },
    editButtonText: {
        color: '#fff',
        fontSize: isMobile ? 12 : 14,
        fontWeight: '600',
    },
    deleteButton: {
        paddingHorizontal: isMobile ? 12 : 16,
        paddingVertical: isMobile ? 6 : 8,
        borderRadius: 0,
    },
    deleteButtonText: {
        color: '#fff',
        fontSize: isMobile ? 12 : 14,
        fontWeight: '600',
    },
    masteryButton: {
        paddingHorizontal: isMobile ? 10 : 12,
        paddingVertical: isMobile ? 6 : 8,
        borderRadius: 0,
    },
    masteryButtonText: {
        fontSize: isMobile ? 11 : 12,
        fontWeight: '600',
    },
    addButton: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 60,
        height: 60,
        borderRadius: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginTop: 12,
    },
    modalButton: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 10,
    },
    cancelButton: {},
    cancelButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    saveButton: {},
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
