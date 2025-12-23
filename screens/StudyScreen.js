import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const { width } = Dimensions.get('window');

/**
 * StudyScreen - Simple flip-card study mode
 * Props:
 * - cards: Array of card objects {id, question, answer}
 * - onBack: Function to go back to previous screen
 */
export default function StudyScreen({ cards, onBack }) {
    const { theme } = useTheme();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);

    if (!cards || cards.length === 0) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <Text style={[styles.emptyText, { color: theme.textLight }]}>No cards to study.</Text>
                <TouchableOpacity onPress={onBack} style={[styles.backBtn, { borderColor: theme.border }]}>
                    <Text style={{ color: theme.primary }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const currentCard = cards[currentIndex];

    const handleFlip = () => setFlipped(!flipped);

    const handleNext = () => {
        if (currentIndex < cards.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setFlipped(false);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            setFlipped(false);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack}>
                    <Text style={{ color: theme.primary, fontWeight: 'bold' }}>← Back</Text>
                </TouchableOpacity>
                <Text style={[styles.counter, { color: theme.textLight }]}>
                    {currentIndex + 1} / {cards.length}
                </Text>
            </View>

            <TouchableOpacity
                style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
                onPress={handleFlip}
                activeOpacity={0.9}
            >
                <Text style={[styles.cardLabel, { color: theme.textLight }]}>
                    {flipped ? 'ANSWER' : 'QUESTION'}
                </Text>
                <Text style={[styles.cardText, { color: theme.text }]}>
                    {flipped ? currentCard.answer : currentCard.question}
                </Text>
                <Text style={[styles.tapHint, { color: theme.textLight }]}>Tap to flip</Text>
            </TouchableOpacity>

            <View style={styles.navRow}>
                <TouchableOpacity
                    style={[styles.navBtn, { backgroundColor: theme.border }]}
                    onPress={handlePrev}
                    disabled={currentIndex === 0}
                >
                    <Text style={{ color: currentIndex === 0 ? theme.textLight : theme.text }}>Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.navBtn, { backgroundColor: theme.primary }]}
                    onPress={handleNext}
                    disabled={currentIndex === cards.length - 1}
                >
                    <Text style={{ color: '#FFF' }}>Next</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    counter: { fontSize: 16, fontWeight: '600' },
    card: {
        flex: 1,
        maxHeight: 400,
        borderRadius: 12,
        borderWidth: 1,
        padding: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    cardLabel: { fontSize: 12, fontWeight: '700', marginBottom: 20, letterSpacing: 1 },
    cardText: { fontSize: 22, fontWeight: '600', textAlign: 'center' },
    tapHint: { position: 'absolute', bottom: 20, fontSize: 12 },
    navRow: { flexDirection: 'row', justifyContent: 'space-between' },
    navBtn: { flex: 1, padding: 16, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
    emptyText: { fontSize: 18, textAlign: 'center', marginTop: 100 },
    backBtn: { marginTop: 20, padding: 14, borderRadius: 8, borderWidth: 1, alignSelf: 'center' },
});
