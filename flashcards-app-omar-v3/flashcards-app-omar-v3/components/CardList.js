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
    ActivityIndicator,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { generateFlashcards } from '../services/aiService';
import { addCard } from '../services/cardsService';

/**
 * CardList Component
 * Displays a list of flashcards with full CRUD functionality + AI option
 */
export default function CardList({ cards, onDelete, onEdit, onAdd, onMarkAsDone }) {
    const { theme } = useTheme();
    const { user } = useAuth();
    const [choiceModalVisible, setChoiceModalVisible] = useState(false);
    const [manualModalVisible, setManualModalVisible] = useState(false);
    const [aiModalVisible, setAiModalVisible] = useState(false);
    const [editingCard, setEditingCard] = useState(null);
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [aiText, setAiText] = useState('');
    const [generating, setGenerating] = useState(false);

    const openChoiceModal = () => {
        setEditingCard(null);
        setChoiceModalVisible(true);
    };

    const openManualModal = () => {
        setChoiceModalVisible(false);
        setQuestion('');
        setAnswer('');
        setManualModalVisible(true);
    };

    const openAiModal = () => {
        setChoiceModalVisible(false);
        setAiText('');
        setAiModalVisible(true);
    };

    const openEditModal = (card) => {
        setEditingCard(card);
        setQuestion(card.question);
        setAnswer(card.answer);
        setManualModalVisible(true);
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
        setManualModalVisible(false);
    };

    const handleAiGenerate = async () => {
        if (!aiText.trim()) return;
        setGenerating(true);
        try {
            const aiCards = await generateFlashcards(aiText);
            for (const card of aiCards) {
                await addCard(user.uid, card.question, card.answer);
            }
            Alert.alert('Success', `Generated ${aiCards.length} cards!`);
            setAiModalVisible(false);
            setAiText('');
            // Trigger refresh if onAdd parent supports it
            if (onAdd) onAdd('__REFRESH__', '');
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setGenerating(false);
        }
    };

    const handleDelete = (card) => {
        Alert.alert('Delete Card', 'Delete this card?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => onDelete(card.id) },
        ]);
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView}>
                {cards.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={[styles.emptyText, { color: theme.textLight }]}>No flashcards yet</Text>
                        <Text style={[styles.emptySubtext, { color: theme.textLight }]}>Tap ADD to create your first card</Text>
                    </View>
                ) : (
                    cards.map((card) => (
                        <View key={card.id} style={[styles.cardItem, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                            <View style={styles.cardContent}>
                                <Text style={[styles.cardQ, { color: theme.text }]} numberOfLines={2}>{card.question}</Text>
                                <Text style={[styles.cardA, { color: theme.textLight }]} numberOfLines={1}>{card.answer}</Text>
                            </View>
                            <View style={styles.cardActions}>
                                <TouchableOpacity
                                    style={[styles.actionBtn, { backgroundColor: card.mastered ? (theme.success + '30') : theme.border }]}
                                    onPress={() => onMarkAsDone && onMarkAsDone(card.id, !card.mastered)}
                                >
                                    <Text style={{ color: card.mastered ? theme.success : theme.text, fontSize: 12 }}>
                                        {card.mastered ? '✓ Done' : 'Mark'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.primary }]} onPress={() => openEditModal(card)}>
                                    <Text style={{ color: '#FFF', fontSize: 12 }}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: theme.error || 'red' }]} onPress={() => handleDelete(card)}>
                                    <Text style={{ color: '#FFF', fontSize: 12 }}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>

            <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.primary }]} onPress={openChoiceModal}>
                <Text style={styles.addButtonText}>ADD</Text>
            </TouchableOpacity>

            {/* Choice Modal: Manual or AI */}
            <Modal visible={choiceModalVisible} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.choiceModal, { backgroundColor: theme.surface }]}>
                        <Text style={[styles.choiceTitle, { color: theme.text }]}>Add Cards</Text>
                        <TouchableOpacity style={[styles.choiceBtn, { backgroundColor: theme.primary }]} onPress={openManualModal}>
                            <Text style={styles.choiceBtnText}>✏️ Manual Entry</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.choiceBtn, { backgroundColor: theme.secondary || '#FFD60A' }]} onPress={openAiModal}>
                            <Text style={[styles.choiceBtnText, { color: '#000' }]}>✨ AI Generate</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setChoiceModalVisible(false)}>
                            <Text style={{ color: theme.textLight, marginTop: 20 }}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Manual Modal */}
            <Modal visible={manualModalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={[styles.formModal, { backgroundColor: theme.surface }]}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>{editingCard ? 'Edit Card' : 'New Card'}</Text>
                        <TextInput
                            style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                            placeholder="Question"
                            placeholderTextColor={theme.textLight}
                            value={question}
                            onChangeText={setQuestion}
                            multiline
                        />
                        <TextInput
                            style={[styles.input, { borderColor: theme.border, color: theme.text }]}
                            placeholder="Answer"
                            placeholderTextColor={theme.textLight}
                            value={answer}
                            onChangeText={setAnswer}
                            multiline
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setManualModalVisible(false)}>
                                <Text style={{ color: 'red' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleSave}>
                                <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* AI Modal */}
            <Modal visible={aiModalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={[styles.formModal, { backgroundColor: theme.surface }]}>
                        <Text style={[styles.modalTitle, { color: theme.text }]}>AI Card Generator</Text>
                        <TextInput
                            style={[styles.input, { borderColor: theme.border, color: theme.text, height: 150 }]}
                            placeholder="Paste your notes here..."
                            placeholderTextColor={theme.textLight}
                            value={aiText}
                            onChangeText={setAiText}
                            multiline
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setAiModalVisible(false)}>
                                <Text style={{ color: 'red' }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleAiGenerate} disabled={generating}>
                                {generating ? <ActivityIndicator /> : <Text style={{ color: theme.primary, fontWeight: 'bold' }}>Generate</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollView: { flex: 1, padding: 16 },
    emptyState: { alignItems: 'center', marginTop: 60 },
    emptyText: { fontSize: 18, fontWeight: '600' },
    emptySubtext: { fontSize: 14, marginTop: 8 },
    cardItem: { padding: 14, borderRadius: 8, borderWidth: 1, marginBottom: 12 },
    cardContent: { marginBottom: 10 },
    cardQ: { fontWeight: '600', fontSize: 15 },
    cardA: { fontSize: 13, marginTop: 4 },
    cardActions: { flexDirection: 'row', gap: 8 },
    actionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
    addButton: { position: 'absolute', right: 20, bottom: 20, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' },
    addButtonText: { color: '#FFF', fontWeight: 'bold' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    choiceModal: { width: '80%', padding: 30, borderRadius: 16, alignItems: 'center' },
    choiceTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
    choiceBtn: { width: '100%', padding: 16, borderRadius: 10, alignItems: 'center', marginBottom: 12 },
    choiceBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    formModal: { width: '90%', padding: 24, borderRadius: 16 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
    input: { borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
    modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
});
