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
 * @param {string|Object} item - Can be string or object with name and subItems
 * @returns {Promise<void>}
 */
export const addMetadataItem = async (metadataName, item) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];

            // Check if item already exists (handle both string and object types)
            const itemName = typeof item === 'string' ? item : item.name;
            const itemExists = currentList.some(existingItem => {
                const existingName = typeof existingItem === 'string' ? existingItem : existingItem.name;
                return existingName === itemName;
            });

            if (!itemExists) {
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
 * @param {string|Object} item - Can be string or object with name
 * @returns {Promise<void>}
 */
export const removeMetadataItem = async (metadataName, item) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];
            const itemName = typeof item === 'string' ? item : item.name;
            
            const updatedList = currentList.filter(listItem => {
                const listItemName = typeof listItem === 'string' ? listItem : listItem.name;
                return listItemName !== itemName;
            });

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
 * @param {string|Object} oldItem - Can be string or object with name
 * @param {string|Object} newItem - Can be string or object with name and subItems
 * @returns {Promise<void>}
 */
export const updateMetadataItem = async (metadataName, oldItem, newItem) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];

            const oldItemName = typeof oldItem === 'string' ? oldItem : oldItem.name;
            const newItemName = typeof newItem === 'string' ? newItem : newItem.name;

            // Check if new item already exists (and it's not the same as old item)
            if (newItemName !== oldItemName) {
                const itemExists = currentList.some(existingItem => {
                    const existingName = typeof existingItem === 'string' ? existingItem : existingItem.name;
                    return existingName === newItemName;
                });

                if (itemExists) {
                    throw new Error('New item name already exists in the list');
                }
            }

            const updatedList = currentList.map(item => {
                const itemName = typeof item === 'string' ? item : item.name;
                return itemName === oldItemName ? newItem : item;
            });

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

/**
 * Add sub-item to a metadata item
 * @param {string} metadataName
 * @param {string} parentItemName
 * @param {string} subItemName
 * @param {string} subItemValue
 * @returns {Promise<void>}
 */
export const addSubItem = async (metadataName, parentItemName, subItemName, subItemValue) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];

            const updatedList = currentList.map(item => {
                const itemName = typeof item === 'string' ? item : item.name;
                
                if (itemName === parentItemName) {
                    // Convert string item to object if needed
                    let itemObj = typeof item === 'string' ? { name: item, subItems: [] } : item;
                    
                    // Ensure subItems array exists
                    if (!itemObj.subItems) {
                        itemObj.subItems = [];
                    }

                    // Check if sub-item already exists
                    const subItemExists = itemObj.subItems.some(subItem => subItem.name === subItemName);
                    if (subItemExists) {
                        throw new Error('Sub-item already exists');
                    }

                    // Add new sub-item
                    itemObj.subItems.push({
                        name: subItemName,
                        value: subItemValue
                    });

                    return itemObj;
                }
                
                return item;
            });

            await updateDoc(doc(db, 'metadata', metadataName), {
                list: updatedList,
                updatedAt: new Date()
            });
        } else {
            throw new Error('Metadata collection not found');
        }
    } catch (error) {
        console.error(`Error adding sub-item to metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Update sub-item in a metadata item
 * @param {string} metadataName
 * @param {string} parentItemName
 * @param {string} oldSubItemName
 * @param {string} newSubItemName
 * @param {string} newSubItemValue
 * @returns {Promise<void>}
 */
export const updateSubItem = async (metadataName, parentItemName, oldSubItemName, newSubItemName, newSubItemValue) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];

            const updatedList = currentList.map(item => {
                const itemName = typeof item === 'string' ? item : item.name;
                
                if (itemName === parentItemName && typeof item === 'object' && item.subItems) {
                    // Check if new sub-item name already exists (and it's not the same as old name)
                    if (newSubItemName !== oldSubItemName) {
                        const subItemExists = item.subItems.some(subItem => subItem.name === newSubItemName);
                        if (subItemExists) {
                            throw new Error('New sub-item name already exists');
                        }
                    }

                    // Update the sub-item
                    const updatedSubItems = item.subItems.map(subItem => {
                        if (subItem.name === oldSubItemName) {
                            return {
                                name: newSubItemName,
                                value: newSubItemValue
                            };
                        }
                        return subItem;
                    });

                    return {
                        ...item,
                        subItems: updatedSubItems
                    };
                }
                
                return item;
            });

            await updateDoc(doc(db, 'metadata', metadataName), {
                list: updatedList,
                updatedAt: new Date()
            });
        } else {
            throw new Error('Metadata collection not found');
        }
    } catch (error) {
        console.error(`Error updating sub-item in metadata ${metadataName}:`, error);
        throw error;
    }
};

/**
 * Remove sub-item from a metadata item
 * @param {string} metadataName
 * @param {string} parentItemName
 * @param {string} subItemName
 * @returns {Promise<void>}
 */
export const removeSubItem = async (metadataName, parentItemName, subItemName) => {
    try {
        const metadataDoc = await getDoc(doc(db, 'metadata', metadataName));

        if (metadataDoc.exists()) {
            const data = metadataDoc.data();
            const currentList = data.list || [];

            const updatedList = currentList.map(item => {
                const itemName = typeof item === 'string' ? item : item.name;
                
                if (itemName === parentItemName && typeof item === 'object' && item.subItems) {
                    const updatedSubItems = item.subItems.filter(subItem => subItem.name !== subItemName);
                    
                    return {
                        ...item,
                        subItems: updatedSubItems
                    };
                }
                
                return item;
            });

            await updateDoc(doc(db, 'metadata', metadataName), {
                list: updatedList,
                updatedAt: new Date()
            });
        } else {
            throw new Error('Metadata collection not found');
        }
    } catch (error) {
        console.error(`Error removing sub-item from metadata ${metadataName}:`, error);
        throw error;
    }
};