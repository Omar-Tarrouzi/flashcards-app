import React, { useState, useEffect, useCallback } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Modal,
    TextInput,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import {
    getStudySets,
    createStudySet,
    deleteStudySet,
} from '../services/setsService';
import { getCards, addCard } from '../services/cardsService';
import { generateFlashcards } from '../services/aiService';

export default function FilesScreen({ onNavigate, onStudySet, onRefreshData }) {
    const { theme } = useTheme();
    const { user } = useAuth();
    const [sets, setSets] = useState([]);
    const [allCards, setAllCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [aiModalVisible, setAiModalVisible] = useState(false);
    const [aiText, setAiText] = useState('');
    const [generating, setGenerating] = useState(false);

    const loadData = useCallback(async () => {
        if (!user) return;
        try {
            setLoading(true);
            const [setsData, cardsData] = await Promise.all([
                getStudySets(user.uid),
                getCards(user.uid),
            ]);
            setSets(setsData);
            setAllCards(cardsData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (user) loadData();
    }, [user, loadData]);

    const handleGenerateCards = async () => {
        if (!aiText.trim()) return;
        setGenerating(true);
        try {
            const aiCards = await generateFlashcards(aiText);
            // Save each AI-generated card to Firestore
            for (const card of aiCards) {
                await addCard(user.uid, card.question, card.answer);
            }
            Alert.alert('Success', `Generated and saved ${aiCards.length} cards!`);
            setAiModalVisible(false);
            setAiText('');
            loadData();
            if (onRefreshData) onRefreshData();
        } catch (error) {
            Alert.alert('Error', error.message);
        } finally {
            setGenerating(false);
        }
    };

    const handleStudyAllCards = () => {
        if (allCards.length === 0) {
            Alert.alert('No Cards', 'Add some cards first!');
            return;
        }
        onStudySet({ name: 'All Cards', cards: allCards });
    };

    if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: theme.text }]}>Library</Text>
            </View>

            <View style={styles.actionsRow}>
                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.primary }]}
                    onPress={() => setAiModalVisible(true)}
                >
                    <Text style={styles.actionBtnText}>AI Generate</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.success || '#4CAF50' }]}
                    onPress={handleStudyAllCards}
                >
                    <Text style={styles.actionBtnText}>Study All ({allCards.length})</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={[styles.sectionTitle, { color: theme.textLight }]}>Your Cards ({allCards.length})</Text>
                {allCards.length === 0 ? (
                    <Text style={{ color: theme.textLight }}>No cards yet. Use AI Generate or Create tab!</Text>
                ) : (
                    allCards.slice(0, 10).map(card => (
                        <View key={card.id} style={[styles.cardPreview, { borderColor: theme.border }]}>
                            <Text style={[styles.cardQ, { color: theme.text }]} numberOfLines={1}>{card.question}</Text>
                            <Text style={[styles.cardA, { color: theme.textLight }]} numberOfLines={1}>{card.answer}</Text>
                        </View>
                    ))
                )}
                {allCards.length > 10 && (
                    <Text style={{ color: theme.textLight, marginTop: 10 }}>...and {allCards.length - 10} more</Text>
                )}
            </ScrollView>

            <Modal visible={aiModalVisible} animationType="slide">
                <View style={[styles.modal, { backgroundColor: theme.background }]}>
                    <Text style={[styles.modalTitle, { color: theme.text }]}>AI Card Generator</Text>
                    <TextInput
                        multiline
                        placeholder="Paste your study notes here..."
                        placeholderTextColor={theme.textLight}
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        value={aiText}
                        onChangeText={setAiText}
                    />
                    <View style={styles.modalButtons}>
                        <TouchableOpacity onPress={() => setAiModalVisible(false)}>
                            <Text style={{ color: 'red' }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleGenerateCards} disabled={generating}>
                            {generating ? <ActivityIndicator /> : <Text style={{ color: theme.primary }}>Generate</Text>}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold' },
    actionsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
    actionBtn: { flex: 1, padding: 14, borderRadius: 8, alignItems: 'center' },
    actionBtnText: { color: '#FFF', fontWeight: 'bold' },
    content: { padding: 20 },
    sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10 },
    cardPreview: { padding: 12, borderWidth: 1, borderRadius: 8, marginBottom: 8 },
    cardQ: { fontWeight: '600' },
    cardA: { fontSize: 12, marginTop: 4 },
    modal: { flex: 1, padding: 40, justifyContent: 'center' },
    modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
    input: { height: 200, borderWidth: 1, padding: 10, borderRadius: 8, textAlignVertical: 'top' },
    modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
});
