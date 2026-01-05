import {
    collection,
    query,
    where,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    Timestamp,
    writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Fetches all flashcards for a specific user from Firestore
 * Cards are sorted by creation date (newest first)
 * @param {string} userId - The user's unique ID
 * @returns {Promise<Array>} Array of card objects with id and data
 */
export const getCards = async (userId) => {
    try {
        const cardsRef = collection(db, 'cards');
        const q = query(cardsRef, where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        const cards = [];
        querySnapshot.forEach((doc) => {
            cards.push({ id: doc.id, ...doc.data() });
        });
        // Sort by createdAt in JavaScript to avoid needing a Firestore index
        cards.sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() || 0;
            const bTime = b.createdAt?.toMillis?.() || 0;
            return bTime - aTime;
        });
        return cards;
    } catch (error) {
        console.error('Error getting cards:', error);
        throw error;
    }
};

/**
 * Adds a new flashcard to Firestore
 * @param {string} userId - The user's unique ID
 * @param {string} question - The question/front of the card
 * @param {string} answer - The answer/back of the card
 * @returns {Promise<Object>} The created card with its new ID
 */
export const addCard = async (userId, question, answer) => {
    try {
        const cardsRef = collection(db, 'cards');
        const newCard = {
            userId,
            question,
            answer,
            mastered: false,
            timesStudied: 0,
            createdAt: Timestamp.now(),
        };
        const docRef = await addDoc(cardsRef, newCard);
        return { id: docRef.id, ...newCard };
    } catch (error) {
        console.error('Error adding card:', error);
        throw error;
    }
};

/**
 * Updates an existing flashcard in Firestore
 * @param {string} cardId - The card's document ID
 * @param {string} question - The updated question
 * @param {string} answer - The updated answer
 * @returns {Promise<void>}
 */
export const updateCard = async (cardId, question, answer) => {
    try {
        const cardRef = doc(db, 'cards', cardId);
        await updateDoc(cardRef, {
            question,
            answer,
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        console.error('Error updating card:', error);
        throw error;
    }
};

/**
 * Marks a flashcard as mastered and increments study count
 * @param {string} cardId - The card's document ID
 * @param {number} currentTimesStudied - Current study count (default: 0)
 * @returns {Promise<void>}
 */
export const markCardAsDone = async (cardId, currentTimesStudied = 0) => {
    try {
        const cardRef = doc(db, 'cards', cardId);
        await updateDoc(cardRef, {
            mastered: true,
            lastStudied: Timestamp.now(),
            timesStudied: currentTimesStudied + 1,
        });
    } catch (error) {
        console.error('Error marking card as done:', error);
        throw error;
    }
};

/**
 * Marks a flashcard as not mastered
 * @param {string} cardId - The card's document ID
 * @returns {Promise<void>}
 */
export const markCardAsNotDone = async (cardId) => {
    try {
        const cardRef = doc(db, 'cards', cardId);
        await updateDoc(cardRef, {
            mastered: false,
        });
    } catch (error) {
        console.error('Error marking card as not done:', error);
        throw error;
    }
};

/**
 * Deletes a flashcard from Firestore
 * @param {string} cardId - The card's document ID
 * @returns {Promise<void>}
 */
export const deleteCard = async (cardId) => {
    try {
        const cardRef = doc(db, 'cards', cardId);
        await deleteDoc(cardRef);
    } catch (error) {
        console.error('Error deleting card:', error);
        throw error;
    }
};

/**
 * Creates multiple flashcards in a single batch operation
 * More efficient than creating cards one by one
 * @param {Array<Object>} cards - Array of card objects with userId, question, answer
 * @returns {Promise<boolean>} True if successful
 */
export const batchCreateCards = async (cards) => {
    try {
        const batch = writeBatch(db);
        const cardsRef = collection(db, 'cards');

        cards.forEach(card => {
            const newCardRef = doc(cardsRef);
            batch.set(newCardRef, {
                ...card,
                createdAt: Timestamp.now(),
                mastered: false,
                timesStudied: 0,
            });
        });

        await batch.commit();
        return true;
    } catch (error) {
        console.error('Error batch creating cards:', error);
        throw error;
    }
};
