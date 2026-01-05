import React, { useState, useEffect } from 'react';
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
  Image,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const screenWidth = Dimensions.get('window').width;
const isMobile = screenWidth < 768;

export default function CardList({ cards, sets, onDelete, onEdit, onAdd, onMarkAsDone, onAiGenerate, onCreateSet }) {
  const { theme } = useTheme();
  const [choiceModalVisible, setChoiceModalVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [aiModalVisible, setAiModalVisible] = useState(false);
  const [editingCard, setEditingCard] = useState(null);

  // Card Form State
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [selectedSetId, setSelectedSetId] = useState(null);
  const [isCreatingSet, setIsCreatingSet] = useState(false);
  const [newSetName, setNewSetName] = useState('');

  // AI Form State
  const [aiInputText, setAiInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const openChoiceModal = () => {
    setChoiceModalVisible(true);
  };

  const handleManualChoice = () => {
    setChoiceModalVisible(false);
    setEditingCard(null);
    setQuestion('');
    setAnswer('');
    setSelectedSetId(null);
    setIsCreatingSet(false);
    setNewSetName('');
    setModalVisible(true);
  };

  const handleAiChoice = () => {
    setChoiceModalVisible(false);
    setAiInputText('');
    setSelectedSetId(null);
    setIsCreatingSet(false);
    setNewSetName('');
    setAiModalVisible(true);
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
      // Pass setId and newSetName if creating new card
      // If isCreatingSet is true, we pass newSetName
      const finalNewSetName = isCreatingSet ? newSetName.trim() : null;
      if (isCreatingSet && !finalNewSetName) {
        Alert.alert('Error', 'Please enter a name for the new set');
        return;
      }
      onAdd(question.trim(), answer.trim(), selectedSetId, finalNewSetName);
    }
    setModalVisible(false);
    setQuestion('');
    setAnswer('');
  };

  const handleAiGenerate = async () => {
    if (!aiInputText.trim()) {
      Alert.alert('Error', 'Please enter some text to generate flashcards');
      return;
    }

    if (onAiGenerate) {
      // Validate set creation
      const finalNewSetName = isCreatingSet ? newSetName.trim() : null;
      if (isCreatingSet && !finalNewSetName) {
        Alert.alert('Error', 'Please enter a name for the new set');
        return;
      }

      setIsGenerating(true);
      try {
        // If creating new set for AI cards, we might need to create it first or pass name
        let targetSetId = selectedSetId;
        if (finalNewSetName && onCreateSet) {
          const newSet = await onCreateSet(finalNewSetName);
          targetSetId = newSet.id;
        }

        await onAiGenerate(aiInputText.trim(), targetSetId);
        setAiModalVisible(false);
        setAiInputText('');
      } catch (error) {
        Alert.alert('Error', 'Failed to generate flashcards: ' + error.message);
      } finally {
        setIsGenerating(false);
      }
    }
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

  // Helper to render set selector
  const renderSetSelector = () => (
    <View style={styles.setSelectorContainer}>
      <Text style={[styles.inputLabel, { color: theme.text, marginTop: 0 }]}>Assign to Set (Optional)</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.setsScroll}>
        <TouchableOpacity
          style={[
            styles.setChip,
            { borderColor: theme.primary, borderWidth: 1, borderStyle: 'dashed', backgroundColor: isCreatingSet ? theme.primary + '10' : 'transparent' }
          ]}
          onPress={() => {
            setIsCreatingSet(true);
            setSelectedSetId(null);
          }}
        >
          <Text style={{ color: theme.primary, fontWeight: '600' }}>+ New Set</Text>
        </TouchableOpacity>

        {sets && sets.map(set => (
          <TouchableOpacity
            key={set.id}
            style={[
              styles.setChip,
              { backgroundColor: theme.surface, borderColor: theme.border },
              selectedSetId === set.id && { backgroundColor: theme.primary, borderColor: theme.primary }
            ]}
            onPress={() => {
              setSelectedSetId(set.id);
              setIsCreatingSet(false);
            }}
          >
            <Text style={[
              styles.setChipText,
              { color: theme.text },
              selectedSetId === set.id && { color: '#FFF' }
            ]}>
              {set.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isCreatingSet && (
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
          value={newSetName}
          onChangeText={setNewSetName}
        />
      )}
    </View>
  );

  return (
    <View style={styles.container}>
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
            <View key={card.id} style={[styles.cardItem, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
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
                    {card.mastered ? '✓ Mastered' : '○ Mark Done'}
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

      <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.primary, shadowColor: theme.cardShadow }]} onPress={openChoiceModal}>
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      {/* Choice Modal - Manual vs AI */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={choiceModalVisible}
        onRequestClose={() => setChoiceModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.choiceModalContent, { backgroundColor: theme.surface }]}>
            <View style={styles.choiceModalHeader}>
              <Text style={[styles.choiceModalTitle, { color: theme.text }]}>Create Cards</Text>
              <TouchableOpacity onPress={() => setChoiceModalVisible(false)}>
                <Text style={{ fontSize: 28, color: theme.textLight }}>×</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.choiceModalSubtitle, { color: theme.textLight }]}>
              How would you like to add new flashcards?
            </Text>

            <View style={styles.choiceButtonsRow}>
              <TouchableOpacity
                style={[styles.choiceButton, { backgroundColor: '#FFF', borderColor: '#E0E0E0' }]}
                onPress={handleAiChoice}
                activeOpacity={0.8}
              >
                <Image
                  source={require('../assets/images/ai_wizard.jpg')}
                  style={styles.choiceImage}
                  resizeMode="cover"
                />
                <Text style={[styles.choiceTitle, { color: theme.text }]}>AI Wizard</Text>
                <Text style={[styles.choiceSubtitle, { color: theme.textLight }]}>Generate with AI</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.choiceButton, { backgroundColor: theme.primary, borderColor: 'rgba(0,0,0,0.1)' }]}
                onPress={handleManualChoice}
                activeOpacity={0.8}
              >
                <Image
                  source={require('../assets/images/new_deck.jpg')}
                  style={styles.choiceImage}
                  resizeMode="cover"
                />
                <Text style={[styles.choiceTitle, { color: '#FFF' }]}>Manual</Text>
                <Text style={[styles.choiceSubtitle, { color: 'rgba(255,255,255,0.8)' }]}>Write yourself</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Manual Add/Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {editingCard ? 'Edit Card' : 'Add New Card'}
            </Text>

            <Text style={[styles.inputLabel, { color: theme.text }]}>Question</Text>
            <TextInput
              style={[styles.input, {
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
              style={[styles.input, {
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

            {/* Show Set Selector only when Adding (not editing) */}
            {!editingCard && renderSetSelector()}

            <View style={styles.modalActions}>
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
                style={styles.aiHeaderImage}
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
              style={[styles.input, styles.aiInput, {
                backgroundColor: theme.background,
                borderColor: theme.border,
                color: theme.text,
              }]}
              placeholder="Paste your lecture notes, article, or topic here..."
              placeholderTextColor={theme.textLight}
              value={aiInputText}
              onChangeText={setAiInputText}
              multiline
            />

            {/* Set Selector for AI */}
            {renderSetSelector()}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelButton, { marginRight: 15 }]}
                onPress={() => setAiModalVisible(false)}
                disabled={isGenerating}
              >
                <Text style={{ color: theme.textLight, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.aiGenerateButton, { backgroundColor: theme.secondary }]}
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
    borderRadius: isMobile ? 10 : 12,
    padding: isMobile ? 12 : 16,
    marginHorizontal: 16,
    marginBottom: isMobile ? 10 : 12,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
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
    borderRadius: isMobile ? 6 : 8,
  },
  editButtonText: {
    color: '#fff',
    fontSize: isMobile ? 12 : 14,
    fontWeight: '600',
  },
  deleteButton: {
    paddingHorizontal: isMobile ? 12 : 16,
    paddingVertical: isMobile ? 6 : 8,
    borderRadius: isMobile ? 6 : 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: isMobile ? 12 : 14,
    fontWeight: '600',
  },
  masteryButton: {
    paddingHorizontal: isMobile ? 10 : 12,
    paddingVertical: isMobile ? 6 : 8,
    borderRadius: isMobile ? 6 : 8,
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
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '300',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  // Choice Modal Styles
  choiceModalContent: {
    borderRadius: 28,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  choiceModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  choiceModalTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  choiceModalSubtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  choiceButtonsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  choiceButton: {
    flex: 1,
    padding: 16,
    borderRadius: 24,
    minHeight: 140,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 0,
    elevation: 6,
    borderBottomWidth: 6,
    borderWidth: 1,
  },
  choiceImage: {
    width: 60,
    height: 60,
    borderRadius: 16,
    marginBottom: 12,
  },
  choiceTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  choiceSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  // Standard Modal
  modalContent: {
    borderRadius: 20,
    padding: 25,
    width: '100%',
    maxWidth: 400,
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
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    minHeight: 50,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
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
  // AI Modal Styles
  aiModalContent: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  aiHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  aiHeaderImage: {
    width: 80,
    height: 80,
    borderRadius: 20,
    marginBottom: 16,
  },
  aiInput: {
    fontSize: 16,
    minHeight: 140,
    borderWidth: 2,
    borderRadius: 16,
    padding: 16,
  },
  aiGenerateButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 0,
    elevation: 4,
    borderBottomWidth: 4,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  // Set Selector
  setSelectorContainer: {
    marginTop: 16,
    marginBottom: 8,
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
