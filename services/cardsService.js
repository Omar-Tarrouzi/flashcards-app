import {
    collection,
    doc,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const CARDS_COLLECTION = 'cards';

/**
 * Get all cards for a specific user
 */
export const getCards = async (userId) => {
    try {
        const cardsRef = collection(db, CARDS_COLLECTION);
        const q = query(
            cardsRef,
            where('userId', '==', userId)
        );
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
    } catch (error) {
        console.error('Error getting cards:', error);
        throw error;
    }
};

/**
 * Add a new card for a user
 */
export const addCard = async (userId, question, answer) => {
    try {
        const cardsRef = collection(db, CARDS_COLLECTION);
        const newCard = {
            userId,
            question,
            answer,
            mastered: false,
            timesStudied: 0,
            lastStudied: null,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        const docRef = await addDoc(cardsRef, newCard);

        return {
            id: docRef.id,
            ...newCard,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
    } catch (error) {
        console.error('Error adding card:', error);
        throw error;
    }
};

/**
 * Update an existing card
 */
export const updateCard = async (cardId, question, answer) => {
    try {
        const cardRef = doc(db, CARDS_COLLECTION, cardId);
        await updateDoc(cardRef, {
            question,
            answer,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error updating card:', error);
        throw error;
    }
};

/**
 * Delete a card
 */
export const deleteCard = async (cardId) => {
    try {
        const cardRef = doc(db, CARDS_COLLECTION, cardId);
        await deleteDoc(cardRef);
    } catch (error) {
        console.error('Error deleting card:', error);
        throw error;
    }
};

/**
 * Mark a card as done/mastered
 */
export const markCardAsDone = async (cardId, currentTimesStudied = 0) => {
    try {
        const cardRef = doc(db, CARDS_COLLECTION, cardId);
        await updateDoc(cardRef, {
            mastered: true,
            lastStudied: serverTimestamp(),
            timesStudied: currentTimesStudied + 1,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error marking card as done:', error);
        throw error;
    }
};

/**
 * Mark a card as not done/not mastered
 */
export const markCardAsNotDone = async (cardId) => {
    try {
        const cardRef = doc(db, CARDS_COLLECTION, cardId);
        await updateDoc(cardRef, {
            mastered: false,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error marking card as not done:', error);
        throw error;
    }
};

/**
 * Batch create multiple cards at once
 */
export const batchCreateCards = async (cardsData) => {
    try {
        const cardsRef = collection(db, CARDS_COLLECTION);
        const createdCards = [];

        for (const cardData of cardsData) {
            const newCard = {
                userId: cardData.userId,
                question: cardData.question,
                answer: cardData.answer,
                mastered: false,
                timesStudied: 0,
                lastStudied: null,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            };

            const docRef = await addDoc(cardsRef, newCard);
            createdCards.push({
                id: docRef.id,
                ...newCard,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
        }

        return createdCards;
    } catch (error) {
        console.error('Error batch creating cards:', error);
        throw error;
    }
};
