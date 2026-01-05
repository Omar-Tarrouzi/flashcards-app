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
  Dimensions,
  Image,
} from 'react-native';
// Removed DocumentPicker and FileSystem
import { useTheme } from '../contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient'; // Added Gradient
import { useAuth } from '../contexts/AuthContext';
import StudySetCard from '../components/StudySetCard';
import {
  getStudySets,
  createStudySet,
  updateStudySet,
  deleteStudySet,
} from '../services/setsService';
import { getCards, batchCreateCards } from '../services/cardsService';
import { generateFlashcards } from '../services/aiService';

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

  // AI Generation State
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [aiInputText, setAiInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // AI Set Selection State
  const [aiSelectedSetId, setAiSelectedSetId] = useState(null);
  const [aiIsCreatingSet, setAiIsCreatingSet] = useState(false);
  const [aiNewSetName, setAiNewSetName] = useState('');

  const loadData = useCallback(async () => {
    // ...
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

  // ... (rest of useEffect and modal handlers)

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
    // ... (keep logic)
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

  const handleSetAssignment = async (newCardIds) => {
    // Logic to assign cards to set
    if (aiIsCreatingSet && aiNewSetName.trim()) {
      // Create new set
      await createStudySet(user.uid, {
        name: aiNewSetName.trim(),
        cardIds: newCardIds
      });
    } else if (aiSelectedSetId) {
      // Add to existing
      const targetSet = sets.find(s => s.id === aiSelectedSetId);
      if (targetSet) {
        await updateStudySet(aiSelectedSetId, {
          cardIds: [...(targetSet.cardIds || []), ...newCardIds]
        });
      }
    }

    // Reset state
    setAiSelectedSetId(null);
    setAiIsCreatingSet(false);
    setAiNewSetName('');
  };

  const handleFileUpload = async () => {
    // Validate set creation if active
    if (aiIsCreatingSet && !aiNewSetName.trim()) {
      alert('Please enter a name for the new set');
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'text/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setIsGenerating(true);

      const base64 = await FileSystem.readAsStringAsync(file.uri, {
        encoding: 'base64',
      });

      const mimeType = file.mimeType || 'application/pdf';
      const generatedData = await generateFlashcardsFromImage(base64, mimeType);

      const cardsToCreate = generatedData.map(card => ({
        userId: user.uid,
        question: card.question,
        answer: card.answer
      }));

      const createdCards = await batchCreateCards(cardsToCreate);

      // Assign to set if selected
      await handleSetAssignment(createdCards.map(c => c.id));

      alert(`✨ Generated ${cardsToCreate.length} flashcards from your file!`);
      setAiModalVisible(false);
      setAiInputText('');
      loadData();
      if (onRefreshData) onRefreshData();

    } catch (error) {
      console.error('File Upload Error:', error);
      alert('Failed to process file. ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAiGenerate = async () => {
    if (!aiInputText.trim()) return;

    // Validate set creation
    if (aiIsCreatingSet && !aiNewSetName.trim()) {
      alert('Please enter a name for the new set');
      return;
    }

    setIsGenerating(true);
    try {
      const generatedData = await generateFlashcards(aiInputText);
      const cardsToCreate = generatedData.map(card => ({
        userId: user.uid,
        question: card.question,
        answer: card.answer
      }));
      const createdCards = await batchCreateCards(cardsToCreate);

      // Assign to set if selected
      await handleSetAssignment(createdCards.map(c => c.id));

      alert(`✨ Generated ${cardsToCreate.length} flashcards!`);
      setAiModalVisible(false);
      setAiInputText('');
      loadData();
      if (onRefreshData) onRefreshData();
    } catch (error) {
      console.error('AI Generation Error:', error);
      alert('Generation Failed: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={theme.gradientBackground}
        style={styles.container}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Modern Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: theme.text, textShadowColor: 'rgba(0,0,0,0.1)', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 }]}>Library</Text>
              <Text style={[styles.subtitle, { color: theme.textLight }]}>
                {sets.length} Study Sets
              </Text>
            </View>
          </View>

          {/* Quick Actions Row */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.heroButton, { backgroundColor: '#FFF', borderColor: '#E0E0E0' }]}
              onPress={() => setAiModalVisible(true)}
              activeOpacity={0.8}
            >
              <Image
                source={require('../assets/images/ai_wizard.jpg')}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <View>
                <Text style={[styles.heroTitle, { color: theme.text }]}>AI Wizard</Text>
                <Text style={[styles.heroSubtitle, { color: theme.textLight }]}>Generate cards</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.heroButton, { backgroundColor: theme.primary, borderColor: 'rgba(0,0,0,0.1)' }]}
              onPress={openCreateModal}
              activeOpacity={0.8}
            >
              <Image
                source={require('../assets/images/new_deck.jpg')}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <View>
                <Text style={[styles.heroTitle, { color: '#FFF' }]}>New Set</Text>
                <Text style={[styles.heroSubtitle, { color: 'rgba(255,255,255,0.8)' }]}>Manual entry</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* content */}
          {
            sets.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: 'rgba(255,255,255,0.8)' }]}>
                <Text style={styles.emptyStateIcon}>📚</Text>
                <Text style={[styles.emptyStateTitle, { color: theme.text }]}>Start Learning</Text>
                <Text style={[styles.emptyStateText, { color: theme.textLight }]}>
                  Create your first flashcard set manually or use our AI Wizard to generate one instantly!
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
        </ScrollView >

        {/* Creation Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
              {/* Insert Image for New Set */}
              {!editingSet && (
                <Image
                  source={require('../assets/images/new_deck.jpg')}
                  style={styles.modalHeroImage}
                  resizeMode="cover"
                />
              )}

              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {editingSet ? 'Edit Set' : 'New Study Set'}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text style={{ fontSize: 24, color: theme.textLight }}>×</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.inputLabel, { color: theme.text }]}>NAME</Text>
              <TextInput
                style={[styles.input, {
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
                style={[styles.input, styles.textArea, {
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
                SELECT CARDS
              </Text>
              <ScrollView style={styles.cardsList} nestedScrollEnabled={true}>
                {cards.map((card) => {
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
                        {isSelected && <Text style={{ color: '#fff', fontSize: 10 }}>✓</Text>}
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
                })}
              </ScrollView>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalMainButton, { backgroundColor: theme.primary }]}
                  onPress={handleSave}
                >
                  <Text style={styles.saveButtonText}>Save Set</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* AI Generation Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={aiModalVisible}
          onRequestClose={() => setAiModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, styles.aiModalContent, { backgroundColor: theme.surface }]}>

              <View style={styles.aiHeader}>
                <Image
                  source={require('../assets/images/ai_wizard.jpg')}
                  style={styles.modalHeroImage}
                  resizeMode="cover"
                />
                <Text style={[styles.modalTitle, { color: theme.text, marginBottom: 4 }]}>
                  AI Wizard
                </Text>
                <Text style={{ color: theme.textLight, textAlign: 'center' }}>
                  Paste your notes and let magic happen.
                </Text>
              </View>

              <TextInput
                style={[styles.input, styles.textArea, styles.aiInput, {
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                  color: theme.text,
                }]}
                placeholder="Enter a subject (e.g., 'Calculus', 'French Revolution') or paste your notes..."
                placeholderTextColor={theme.textLight}
                value={aiInputText}
                onChangeText={setAiInputText}
                multiline
              />

              {/* Set Selector for AI */}
              <View style={styles.setSelectorContainer}>
                <Text style={[styles.inputLabel, { color: theme.text }]}>Assign to Set (Optional)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.setsScroll}>
                  <TouchableOpacity
                    style={[
                      styles.setChip,
                      { borderColor: theme.primary, borderWidth: 1, borderStyle: 'dashed', backgroundColor: aiIsCreatingSet ? theme.primary + '10' : 'transparent' }
                    ]}
                    onPress={() => {
                      setAiSelectedSetId(null);
                      setAiIsCreatingSet(true);
                    }}
                  >
                    <Text style={{ color: theme.primary, fontWeight: '600' }}>+ New Set</Text>
                  </TouchableOpacity>

                  {sets.map(set => (
                    <TouchableOpacity
                      key={set.id}
                      style={[
                        styles.setChip,
                        { backgroundColor: theme.surface, borderColor: theme.border },
                        aiSelectedSetId === set.id && { backgroundColor: theme.primary, borderColor: theme.primary }
                      ]}
                      onPress={() => {
                        setAiSelectedSetId(set.id);
                        setAiIsCreatingSet(false);
                      }}
                    >
                      <Text style={[
                        styles.setChipText,
                        { color: theme.text },
                        aiSelectedSetId === set.id && { color: '#FFF' }
                      ]}>
                        {set.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {aiIsCreatingSet && (
                  <TextInput
                    style={[styles.input, {
                      marginTop: 8,
                      backgroundColor: theme.background,
                      borderColor: theme.primary,
                      color: theme.text,
                      minHeight: 40,
                      paddingVertical: 8
                    }]}
                    placeholder="Enter new set name"
                    placeholderTextColor={theme.textLight}
                    value={aiNewSetName}
                    onChangeText={setAiNewSetName}
                  />
                )}
              </View>

              {/* Removed File Upload Section */}
              <View style={{ marginBottom: 20 }} />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.cancelButton, { marginRight: 15 }]}
                  onPress={() => setAiModalVisible(false)}
                  disabled={isGenerating}
                >
                  <Text style={{ color: theme.textLight, fontWeight: '600' }}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalMainButton, { backgroundColor: theme.secondary, flex: 1, shadowColor: theme.secondary }]}
                  onPress={handleAiGenerate}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <ActivityIndicator color="#000" size="small" />
                  ) : (
                    <Text style={[styles.saveButtonText, { color: '#000' }]}>✨ Generate Magic</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </LinearGradient >
    </View >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  // Quick Actions
  actionsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  heroButton: {
    flex: 1,
    padding: 16,
    borderRadius: 24, // Bubblier
    minHeight: 110,
    justifyContent: 'center',
    alignItems: 'center', // Center content
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 0, // Solid shadow
    elevation: 6,
    borderBottomWidth: 6, // 3D effect
  },
  heroImage: {
    width: 60,
    height: 60,
    borderRadius: 16,
    marginBottom: 10,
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

  // Grid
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

  // Empty State
  emptyState: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 32,
    marginTop: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    borderStyle: 'dashed',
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

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 32,
    padding: 24,
    width: '100%',
    maxWidth: 500,
    maxHeight: '85%',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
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
  input: {
    borderWidth: 2,
    borderRadius: 20,
    padding: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },

  // AI Specific
  aiModalContent: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    top: -20,
  },
  aiHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalHeroImage: {
    width: 80,
    height: 80,
    borderRadius: 20,
    marginBottom: 16,
    alignSelf: 'center',
  },
  aiInput: {
    fontSize: 18,
    minHeight: 140,
    borderWidth: 0,
    padding: 0,
    backgroundColor: 'transparent',
  },
  uploadContainer: {
    marginTop: 16,
    marginBottom: 24,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
  },


  // Checkbox List
  cardsList: {
    maxHeight: 250,
    marginTop: 8,
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 8,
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

  // Actions
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 32,
  },
  modalMainButton: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 0,
    elevation: 4,
    borderBottomWidth: 4,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    padding: 10,
  },
  // Set Selector
  setSelectorContainer: {
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 0,
  },
  setsScroll: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 8,
  },
  setChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
  },
  setChipText: {
    fontSize: 12,
    fontWeight: '500',
  }
});
