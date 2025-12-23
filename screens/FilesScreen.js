<<<<<<< HEAD
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';

export default function FilesScreen() {
    const { theme } = useTheme();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.content}>
                <Text style={[styles.title, { color: theme.text }]}>Files</Text>
                <Text style={[styles.subtitle, { color: theme.textLight }]}>
                    TO BE IMPLEMENTED - See README for instructions
                </Text>
            </View>
        </SafeAreaView>
=======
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
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import StudySetCard from '../components/StudySetCard';
import commonStyles from '../styles/common';
import {
    getStudySets,
    createStudySet,
    updateStudySet,
    deleteStudySet,
} from '../services/setsService';
import { getCards } from '../services/cardsService';

/**
 * FilesScreen
 * Main screen for managing flashcard sets (collections of cards)
 * 
 * Features:
 * - Display all user's study sets
 * - Create new sets with name, description, and card selection
 * - Edit existing sets
 * - Delete sets with confirmation
 * - Navigate to study modes (placeholder)
 * - Modern gradient UI design
 * 
 * Props:
 * - onNavigate: Function to navigate to other screens
 * - onStudySet: Function to start studying a set
 * - onRefreshData: Callback to refresh data in parent component
 */
export default function FilesScreen({ onNavigate, onStudySet, onRefreshData }) {
    const { theme } = useTheme();
    const { user } = useAuth();
    const [sets, setSets] = useState([]);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingSet, setEditingSet] = useState(null);
    const [setName, setSetName] = useState('');
    const [setDescription, setSetDescription] = useState('');
    const [selectedCards, setSelectedCards] = useState([]);

    const loadData = useCallback(async () => {
        if (!user) return;
        try {
            setLoading(true);
            const [setsData, cardsData] = await Promise.all([
                getStudySets(user.uid),
                getCards(user.uid),
            ]);
            setSets(setsData);
            setCards(cardsData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            loadData();
        }
    }, [user, loadData]);

    const openCreateModal = () => {
        setEditingSet(null);
        setSetName('');
        setSetDescription('');
        setSelectedCards([]);
        setModalVisible(true);
    };

    const openEditModal = (set) => {
        setEditingSet(set);
        setSetName(set.name);
        setSetDescription(set.description || '');
        setSelectedCards(set.cardIds || []);
        setModalVisible(true);
    };

    const handleSave = async () => {
        if (!setName.trim()) {
            alert('Please enter a set name');
            return;
        }

        try {
            if (editingSet) {
                await updateStudySet(editingSet.id, {
                    name: setName.trim(),
                    description: setDescription.trim(),
                    cardIds: selectedCards,
                });
            } else {
                await createStudySet(user.uid, {
                    name: setName.trim(),
                    description: setDescription.trim(),
                    cardIds: selectedCards,
                });
            }
            setModalVisible(false);
            setTimeout(() => {
                loadData();
                if (onRefreshData) onRefreshData();
            }, 0);
        } catch (error) {
            console.error('Error saving set:', error);
            alert('Failed to save study set');
        }
    };

    const handleDelete = async (setId) => {
        try {
            await deleteStudySet(setId);
            setTimeout(() => loadData(), 0);
        } catch (error) {
            console.error('Error deleting set:', error);
        }
    };

    const toggleCardSelection = (cardId) => {
        setSelectedCards((prev) => {
            const current = prev || [];
            return current.includes(cardId)
                ? current.filter((id) => id !== cardId)
                : [...current, cardId];
        });
    };

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
                <ActivityIndicator size="large" color={theme.primary} />
            </View>
        );
    }

    return (
        <View style={[commonStyles.container, { backgroundColor: theme.background }]}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* Modern Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={[styles.title, { color: theme.text }]}>Library</Text>
                        <Text style={[styles.subtitle, { color: theme.textLight }]}>
                            {sets.length} Study Sets
                        </Text>
                    </View>
                </View>

                {/* Quick Actions Row */}
                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        style={[styles.heroButton, { backgroundColor: theme.primary }]}
                        onPress={openCreateModal}
                        activeOpacity={0.8}
                    >

                        <View>
                            <Text style={[styles.heroTitle, { color: '#FFF' }]}>New Set</Text>
                            <Text style={[styles.heroSubtitle, { color: 'rgba(255,255,255,0.8)' }]}>Manual entry</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.heroButton, { backgroundColor: '#FFF', borderColor: '#E0E0E0', borderWidth: 2 }]}
                        onPress={() => onNavigate('manage')}
                        activeOpacity={0.8}
                    >

                        <View>
                            <Text style={[styles.heroTitle, { color: theme.text }]}>Manage Cards</Text>
                            <Text style={[styles.heroSubtitle, { color: theme.textLight }]}>Edit flashcards</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Content */}
                {
                    sets.length === 0 ? (
                        <View style={[styles.emptyState, { backgroundColor: 'rgba(255,255,255,0.8)', borderColor: theme.border }]}>

                            <Text style={[styles.emptyStateTitle, { color: theme.text }]}>Start Learning</Text>
                            <Text style={[styles.emptyStateText, { color: theme.textLight }]}>
                                Create your first flashcard set to begin your learning journey!
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.setsGrid}>
                            <Text style={[styles.sectionTitle, { color: theme.textLight }]}>Recent Sets</Text>
                            {sets.map((set) => {
                                const setCards = cards.filter((c) =>
                                    (set.cardIds || []).includes(c.id)
                                );
                                return (
                                    <StudySetCard
                                        key={set.id}
                                        set={{
                                            ...set,
                                            cardCount: setCards.length,
                                        }}
                                        onPress={() => { }}
                                        onEdit={() => openEditModal(set)}
                                        onDelete={() => handleDelete(set.id)}
                                        onStudy={() => onStudySet(set)}
                                    />
                                );
                            })}
                        </View>
                    )
                }
            </ScrollView>

            {/* Creation/Edit Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={commonStyles.modalOverlay}>
                    <View style={[commonStyles.modalContent, { backgroundColor: theme.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: theme.text }]}>
                                {editingSet ? 'Edit Set' : 'New Study Set'}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Text style={{ fontSize: 18, color: theme.textLight }}>CLOSE</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.inputLabel, { color: theme.text }]}>NAME</Text>
                        <TextInput
                            style={[commonStyles.input, {
                                backgroundColor: theme.background,
                                borderColor: theme.border,
                                color: theme.text
                            }]}
                            placeholder="e.g., Biology 101"
                            placeholderTextColor={theme.textLight}
                            value={setName}
                            onChangeText={setSetName}
                        />

                        <Text style={[styles.inputLabel, { color: theme.text }]}>DESCRIPTION</Text>
                        <TextInput
                            style={[commonStyles.input, styles.textArea, {
                                backgroundColor: theme.background,
                                borderColor: theme.border,
                                color: theme.text
                            }]}
                            placeholder="What is this set about?"
                            placeholderTextColor={theme.textLight}
                            value={setDescription}
                            onChangeText={setSetDescription}
                            multiline
                        />

                        <Text style={[styles.inputLabel, { color: theme.text }]}>
                            SELECT CARDS ({selectedCards.length} selected)
                        </Text>
                        <ScrollView style={styles.cardsList} nestedScrollEnabled={true}>
                            {cards.length === 0 ? (
                                <Text style={[styles.noCardsText, { color: theme.textLight }]}>
                                    No cards available. Create some cards first!
                                </Text>
                            ) : (
                                cards.map((card) => {
                                    const isSelected = selectedCards.includes(card.id);
                                    return (
                                        <TouchableOpacity
                                            key={card.id}
                                            style={[
                                                styles.cardItem,
                                                { backgroundColor: theme.background, borderColor: theme.border },
                                                isSelected && { borderColor: theme.primary, backgroundColor: theme.primary + '10' },
                                            ]}
                                            onPress={() => toggleCardSelection(card.id)}
                                        >
                                            <View style={[styles.checkbox, isSelected && { backgroundColor: theme.primary, borderColor: theme.primary }]}>
                                                {isSelected && <Text style={{ color: '#fff', fontSize: 10 }}>[X]</Text>}
                                            </View>
                                            <View style={styles.cardContent}>
                                                <Text style={[styles.cardQuestion, { color: theme.text }]} numberOfLines={1}>
                                                    {card.question}
                                                </Text>
                                                <Text style={[styles.cardAnswer, { color: theme.textLight }]} numberOfLines={1}>
                                                    {card.answer}
                                                </Text>
                                            </View>
                                        </TouchableOpacity>
                                    );
                                })
                            )}
                        </ScrollView>

                        <View style={commonStyles.modalActions}>
                            <TouchableOpacity
                                style={[styles.cancelButton, { marginRight: 15 }]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={{ color: theme.textLight, fontWeight: '600' }}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[commonStyles.modalMainButton, { backgroundColor: theme.primary }]}
                                onPress={handleSave}
                            >
                                <Text style={styles.saveButtonText}>Save Set</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
>>>>>>> origin/rayane-v2
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
<<<<<<< HEAD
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
=======
    scrollView: {
        flex: 1,
    },
    content: {
        padding: 24,
        paddingTop: 60,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 16,
        marginTop: 4,
        fontWeight: '500',
        opacity: 0.8,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 32,
    },
    heroButton: {
        flex: 1,
        padding: 16,
        borderRadius: 0,
        minHeight: 110,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E3E5E8',
    },

    heroTitle: {
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 2,
    },
    heroSubtitle: {
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
        opacity: 0.8,
    },
    setsGrid: {
        gap: 0,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 16,
        opacity: 0.7,
    },
    emptyState: {
        alignItems: 'center',
        padding: 40,
        borderRadius: 0,
        marginTop: 20,
        borderWidth: 1,
        borderColor: '#E3E5E8',
    },
    emptyStateIcon: {
        fontSize: 64,
        marginBottom: 16,
        opacity: 0.8,
    },
    emptyStateTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    emptyStateText: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 0,
        lineHeight: 24,
        opacity: 0.7,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    inputLabel: {
        fontSize: 12,
        fontWeight: '700',
        marginBottom: 8,
        marginTop: 16,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        opacity: 0.7,
    },
    textArea: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    cardsList: {
        maxHeight: 250,
        marginTop: 8,
    },
    noCardsText: {
        textAlign: 'center',
        padding: 20,
        fontSize: 14,
    },
    cardItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 0,
        marginBottom: 8,
        borderWidth: 1,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 0,
        borderWidth: 2,
        borderColor: '#ccc',
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardContent: {
        flex: 1,
    },
    cardQuestion: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 4,
    },
    cardAnswer: {
        fontSize: 13,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        marginTop: 32,
    },

    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    cancelButton: {
        padding: 10,
>>>>>>> origin/rayane-v2
    },
});
