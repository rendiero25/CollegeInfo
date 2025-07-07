import {
    collection,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    deleteDoc,
    getDocs
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Get all metadata collections
 * @returns {Promise<Array>}
 */
export const getAllMetadata = async () => {
    try {
        const metadataRef = collection(db, 'metadata');
        const snapshot = await getDocs(metadataRef);

        const metadata = [];
        for (const docSnapshot of snapshot.docs) {
            const data = docSnapshot.data();
            metadata.push({
                id: docSnapshot.id,
                name: docSnapshot.id,
                ...data,
                itemCount: data.list ? data.list.length : 0
            });
        }

        return metadata;
    } catch (error) {
        console.error('Error fetching all metadata:', error);
        throw error;
    }
};

/**
 * Get specific metadata by name
 * @param {string} metadataName
 * @returns {Promise<Object>}
 */
export const getMetadata = async (metadataName) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            return {
                id: metadataDoc.id,
                name: metadataDoc.id,
                ...metadataDoc.data()
            };
        } else {
            return null;
        }
    } catch (error) {
        console.error(`Error fetching metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Create new metadata collection
 * @param {string} metadataName
 * @param {Object} data
 * @returns {Promise<void>}
 */
export const createMetadata = async (metadataName, data) => {
    try {
        const metadataData = {
            list: data.list || [],
            description: data.description || '',
            createdAt: new Date(),
            updatedAt: new Date()
        };

        await setDoc(doc(db, 'metadata', metadataName), metadataData);
    } catch (error) {
        console.error(`Error creating metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Update metadata collection
 * @param {string} metadataName
 * @param {Object} data
 * @returns {Promise<void>}
 */
export const updateMetadata = async (metadataName, data) => {
    try {
        const updateData = {
            ...data,
            updatedAt: new Date()
        };

        await updateDoc(doc(db, 'metadata', metadataName), updateData);
    } catch (error) {
        console.error(`Error updating metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Delete metadata collection
 * @param {string} metadataName
 * @returns {Promise<void>}
 */
export const deleteMetadata = async (metadataName) => {
    try {
        await deleteDoc(doc(db, 'metadata', metadataName));
    } catch (error) {
        console.error(`Error deleting metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Add item to metadata list
 * @param {string} metadataName
 * @param {string} item
 * @returns {Promise<void>}
 */
export const addMetadataItem = async (metadataName, item) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];

            if (!currentList.includes(item)) {
                const updatedList = [...currentList, item];
                await updateDoc(doc(db, 'metadata', metadataName), {
                    list: updatedList,
                    updatedAt: new Date()
                });
            } else {
                throw new Error('Item already exists in the list');
            }
        } else {
            throw new Error('Metadata collection not found');
        }
    } catch (error) {
        console.error(`Error adding item to metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Remove item from metadata list
 * @param {string} metadataName
 * @param {string} item
 * @returns {Promise<void>}
 */
export const removeMetadataItem = async (metadataName, item) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];
            const updatedList = currentList.filter(listItem => listItem !== item);

            await updateDoc(doc(db, 'metadata', metadataName), {
                list: updatedList,
                updatedAt: new Date()
            });
        } else {
            throw new Error('Metadata collection not found');
        }
    } catch (error) {
        console.error(`Error removing item from metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Update item in metadata list
 * @param {string} metadataName
 * @param {string} oldItem
 * @param {string} newItem
 * @returns {Promise<void>}
 */
export const updateMetadataItem = async (metadataName, oldItem, newItem) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];

            // Check if new item already exists (and it's not the same as old item)
            if (newItem !== oldItem && currentList.includes(newItem)) {
                throw new Error('New item name already exists in the list');
            }

            const updatedList = currentList.map(item =>
                item === oldItem ? newItem : item
            );

            await updateDoc(doc(db, 'metadata', metadataName), {
                list: updatedList,
                updatedAt: new Date()
            });
        } else {
            throw new Error('Metadata collection not found');
        }
    } catch (error) {
        console.error(`Error updating item in metadata ${metadataName}:`, error);
        throw error;
    }
};