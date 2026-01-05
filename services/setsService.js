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

const SETS_COLLECTION = 'studySets';

/**
 * Get all study sets for a specific user
 */
export const getStudySets = async (userId) => {
    try {
        const setsRef = collection(db, SETS_COLLECTION);
        const q = query(
            setsRef,
            where('userId', '==', userId)
        );
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
    } catch (error) {
        console.error('Error getting study sets:', error);
        throw error;
    }
};

/**
 * Create a new study set
 */
export const createStudySet = async (userId, setData) => {
    try {
        const setsRef = collection(db, SETS_COLLECTION);
        const newSet = {
            userId,
            name: setData.name,
            description: setData.description || '',
            cardIds: setData.cardIds || [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        const docRef = await addDoc(setsRef, newSet);

        return {
            id: docRef.id,
            ...newSet,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
    } catch (error) {
        console.error('Error creating study set:', error);
        throw error;
    }
};

/**
 * Update an existing study set
 */
export const updateStudySet = async (setId, updates) => {
    try {
        const setRef = doc(db, SETS_COLLECTION, setId);
        await updateDoc(setRef, {
            ...updates,
            updatedAt: serverTimestamp(),
        });
    } catch (error) {
        console.error('Error updating study set:', error);
        throw error;
    }
};

/**
 * Delete a study set
 */
export const deleteStudySet = async (setId) => {
    try {
        const setRef = doc(db, SETS_COLLECTION, setId);
        await deleteDoc(setRef);
    } catch (error) {
        console.error('Error deleting study set:', error);
        throw error;
    }
};
