import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  Dimensions,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';

export default function ManageCardsScreen({ cards, onDelete, onEdit, onAdd, onMarkAsDone, onRefreshData }) {
  const { theme } = useTheme();

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCard, setEditingCard] = useState(null); // null if adding, object if editing
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const handleDelete = (cardId) => {
    Alert.alert(
      "Delete Card",
      "Are you sure you want to delete this card?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => onDelete(cardId) }
      ]
    );
  };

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
      Alert.alert("Error", "Please fill in both fields");
      return;
    }

    if (editingCard) {
      // Editing: Pass id, question, answer
      onEdit(editingCard.id, question, answer);
    } else {
      // Adding: Pass question, answer
      onAdd(question, answer);
    }
    setModalVisible(false);
  };

  const renderCardItem = ({ item }) => (
    <View style={[styles.cardItem, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
      <View style={styles.cardContent}>
        <Text style={[styles.cardQuestion, { color: theme.text }]} numberOfLines={2}>{item.question}</Text>
        <Text style={[styles.cardAnswer, { color: theme.textLight }]} numberOfLines={2}>{item.answer}</Text>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.primary + '20' }]}
          onPress={() => openEditModal(item)}
        >
          <Text style={{ fontSize: 18 }}>✏️</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.error + '20' }]}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={{ fontSize: 18 }}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={theme.gradientBackground}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Manage Cards</Text>
        <Text style={[styles.subtitle, { color: theme.textLight }]}>
          {cards.length} cards in this set
        </Text>
      </View>

      <FlatList
        data={cards}
        keyExtractor={(item) => item.id}
        renderItem={renderCardItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
            <Text style={{ color: theme.textLight, textAlign: 'center' }}>
              No cards yet. Add some to start studying!
            </Text>
            <TouchableOpacity onPress={openAddModal}>
              <Text style={{ color: theme.primary, fontWeight: 'bold', marginTop: 10 }}>Create First Card</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
        onPress={openAddModal}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalContent, { backgroundColor: theme.surface, shadowColor: theme.cardShadow }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {editingCard ? 'Edit Card' : 'Add New Card'}
            </Text>

            <Text style={[styles.inputLabel, { color: theme.textLight }]}>Question</Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
              placeholder="Enter question or term"
              placeholderTextColor={theme.textLight}
              value={question}
              onChangeText={setQuestion}
              multiline
            />

            <Text style={[styles.inputLabel, { color: theme.textLight }]}>Answer</Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background, minHeight: 80 }]}
              placeholder="Enter answer or definition"
              placeholderTextColor={theme.textLight}
              value={answer}
              onChangeText={setAnswer}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { borderColor: theme.border, borderWidth: 1 }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ color: theme.text }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: theme.primary }]}
                onPress={handleSave}
              >
                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  listContent: {
    padding: 20,
    paddingBottom: 100, // Space for FAB
  },
  cardItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardContent: {
    flex: 1,
    marginRight: 12,
  },
  cardQuestion: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardAnswer: {
    fontSize: 14,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: -2,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center', // Center vertically
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderRadius: 20,
    padding: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    textAlignVertical: 'top', // For Android multiline
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
});
