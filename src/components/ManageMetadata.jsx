import { useState, useEffect } from 'react';
import {
    FaDatabase,
    FaPlus,
    FaEdit,
    FaTrash,
    FaEye,
    FaSearch,
    FaSave,
    FaTimes,
    FaSpinner,
    FaExclamationTriangle,
    FaList,
    FaInfo
} from 'react-icons/fa';
import {
    getAllMetadata,
    getMetadata,
    createMetadata,
    updateMetadata,
    deleteMetadata,
    addMetadataItem,
    removeMetadataItem,
    updateMetadataItem
} from '../services/MetadataService.js';

const ManageMetadata = () => {
    const [metadataCollections, setMetadataCollections] = useState([]);
    const [selectedMetadata, setSelectedMetadata] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal states
    const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [editingCollection, setEditingCollection] = useState(null);
    const [editingItem, setEditingItem] = useState(null);

    // Form states
    const [collectionForm, setCollectionForm] = useState({
        name: '',
        description: '',
        list: []
    });
    const [itemForm, setItemForm] = useState('');

    // Confirm delete states
    const [deleteConfirm, setDeleteConfirm] = useState({
        type: null, // 'collection' or 'item'
        target: null,
        collectionName: null
    });

    useEffect(() => {
        loadMetadataCollections();
    }, []);

    const loadMetadataCollections = async () => {
        setLoading(true);
        setError('');

        try {
            const collections = await getAllMetadata();
            setMetadataCollections(collections);
        } catch (err) {
            console.error('Error loading metadata collections:', err);
            setError('Failed to load metadata collections. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const loadMetadataDetails = async (metadataName) => {
        try {
            const metadata = await getMetadata(metadataName);
            setSelectedMetadata(metadata);
        } catch (err) {
            console.error('Error loading metadata details:', err);
            setError(`Failed to load ${metadataName} details.`);
        }
    };

    const filteredCollections = metadataCollections.filter(collection =>
        collection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (collection.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleCreateCollection = () => {
        setEditingCollection(null);
        setCollectionForm({
            name: '',
            description: '',
            list: []
        });
        setIsCollectionModalOpen(true);
    };

    const handleEditCollection = (collection) => {
        setEditingCollection(collection);
        setCollectionForm({
            name: collection.name,
            description: collection.description || '',
            list: collection.list || []
        });
        setIsCollectionModalOpen(true);
    };

    const handleSaveCollection = async () => {
        if (!collectionForm.name.trim()) {
            setError('Collection name is required');
            return;
        }

        try {
            if (editingCollection) {
                // Update existing collection
                await updateMetadata(editingCollection.name, {
                    description: collectionForm.description,
                    list: collectionForm.list
                });
            } else {
                // Create new collection
                await createMetadata(collectionForm.name, {
                    description: collectionForm.description,
                    list: collectionForm.list
                });
            }

            setIsCollectionModalOpen(false);
            await loadMetadataCollections();

            // If we were viewing this collection, reload its details
            if (selectedMetadata && selectedMetadata.name === collectionForm.name) {
                await loadMetadataDetails(collectionForm.name);
            }
        } catch (err) {
            console.error('Error saving collection:', err);
            setError(err.message || 'Failed to save collection');
        }
    };

    const handleDeleteCollection = async (collectionName) => {
        if (deleteConfirm.type !== 'collection' || deleteConfirm.target !== collectionName) {
            setDeleteConfirm({
                type: 'collection',
                target: collectionName,
                collectionName: null
            });
            setTimeout(() => {
                setDeleteConfirm({ type: null, target: null, collectionName: null });
            }, 5000);
            return;
        }

        try {
            await deleteMetadata(collectionName);
            await loadMetadataCollections();

            // If we were viewing this collection, clear the selection
            if (selectedMetadata && selectedMetadata.name === collectionName) {
                setSelectedMetadata(null);
            }

            setDeleteConfirm({ type: null, target: null, collectionName: null });
        } catch (err) {
            console.error('Error deleting collection:', err);
            setError('Failed to delete collection');
        }
    };

    const handleAddItem = () => {
        setEditingItem(null);
        setItemForm('');
        setIsItemModalOpen(true);
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        setItemForm(item);
        setIsItemModalOpen(true);
    };

    const handleSaveItem = async () => {
        if (!itemForm.trim()) {
            setError('Item value is required');
            return;
        }

        if (!selectedMetadata) {
            setError('No metadata collection selected');
            return;
        }

        try {
            if (editingItem) {
                // Update existing item
                await updateMetadataItem(selectedMetadata.name, editingItem, itemForm.trim());
            } else {
                // Add new item
                await addMetadataItem(selectedMetadata.name, itemForm.trim());
            }

            setIsItemModalOpen(false);
            await loadMetadataDetails(selectedMetadata.name);
            await loadMetadataCollections(); // Refresh to update item counts
        } catch (err) {
            console.error('Error saving item:', err);
            setError(err.message || 'Failed to save item');
        }
    };

    const handleDeleteItem = async (item) => {
        if (deleteConfirm.type !== 'item' || deleteConfirm.target !== item) {
            setDeleteConfirm({
                type: 'item',
                target: item,
                collectionName: selectedMetadata.name
            });
            setTimeout(() => {
                setDeleteConfirm({ type: null, target: null, collectionName: null });
            }, 5000);
            return;
        }

        try {
            await removeMetadataItem(selectedMetadata.name, item);
            await loadMetadataDetails(selectedMetadata.name);
            await loadMetadataCollections(); // Refresh to update item counts
            setDeleteConfirm({ type: null, target: null, collectionName: null });
        } catch (err) {
            console.error('Error deleting item:', err);
            setError('Failed to delete item');
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Unknown';

        try {
            const dateObj = date.toDate ? date.toDate() : new Date(date);
            return dateObj.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    };

    if (loading) {
        return (
            <div className="bg-white p-6 rounded-3xl border border-gray-200">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-black flex items-center gap-2">
                            <FaDatabase className="text-black" />
                            Metadata Management
                        </h2>
                        <p className="text-gray-600 mt-1">
                            Manage system metadata collections and their data
                        </p>
                    </div>
                    <button
                        onClick={handleCreateCollection}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        <FaPlus />
                        New Collection
                    </button>
                </div>

                {/* Search */}
                <div className="relative max-w-md">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search collections..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mx-6 mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-center">
                    <FaExclamationTriangle className="mr-2" />
                    {error}
                    <button
                        onClick={() => setError('')}
                        className="ml-auto text-red-500 hover:text-red-700"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}

            <div className="flex">
                {/* Collections List */}
                <div className="w-1/3 border-r border-gray-200">
                    <div className="p-4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                            Collections ({filteredCollections.length})
                        </h3>

                        {filteredCollections.length === 0 ? (
                            <div className="text-center py-8">
                                <FaDatabase className="text-4xl text-gray-300 mx-auto mb-4" />
                                <p className="text-gray-500">
                                    {metadataCollections.length === 0
                                        ? 'No metadata collections found'
                                        : 'No collections match your search'
                                    }
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {filteredCollections.map((collection) => (
                                    <div
                                        key={collection.id}
                                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                                            selectedMetadata?.name === collection.name
                                                ? 'bg-blue-50 border-blue-300'
                                                : 'hover:bg-gray-50'
                                        }`}
                                        onClick={() => loadMetadataDetails(collection.name)}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-900">
                                                    {collection.name}
                                                </h4>
                                                {collection.description && (
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        {collection.description}
                                                    </p>
                                                )}
                                                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                                    <span className="flex items-center gap-1">
                                                        <FaList />
                                                        {collection.itemCount} items
                                                    </span>
                                                    {collection.updatedAt && (
                                                        <span>
                                                            Updated: {formatDate(collection.updatedAt)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 ml-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditCollection(collection);
                                                    }}
                                                    className="p-1 text-gray-400 hover:text-blue-500"
                                                    title="Edit collection"
                                                >
                                                    <FaEdit className="text-sm" />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteCollection(collection.name);
                                                    }}
                                                    className={`p-1 transition-colors ${
                                                        deleteConfirm.type === 'collection' && deleteConfirm.target === collection.name
                                                            ? 'text-red-600 bg-red-100'
                                                            : 'text-gray-400 hover:text-red-500'
                                                    }`}
                                                    title={
                                                        deleteConfirm.type === 'collection' && deleteConfirm.target === collection.name
                                                            ? 'Click again to confirm'
                                                            : 'Delete collection'
                                                    }
                                                >
                                                    <FaTrash className="text-sm" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Collection Details */}
                <div className="flex-1">
                    {selectedMetadata ? (
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900">
                                        {selectedMetadata.name}
                                    </h3>
                                    {selectedMetadata.description && (
                                        <p className="text-gray-600 mt-1">
                                            {selectedMetadata.description}
                                        </p>
                                    )}
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span>{selectedMetadata.list?.length || 0} items</span>
                                        {selectedMetadata.createdAt && (
                                            <span>Created: {formatDate(selectedMetadata.createdAt)}</span>
                                        )}
                                        {selectedMetadata.updatedAt && (
                                            <span>Updated: {formatDate(selectedMetadata.updatedAt)}</span>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={handleAddItem}
                                    className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                                >
                                    <FaPlus />
                                    Add Item
                                </button>
                            </div>

                            {/* Items List */}
                            {selectedMetadata.list && selectedMetadata.list.length > 0 ? (
                                <div className="space-y-2">
                                    {selectedMetadata.list.map((item, index) => (
                                        <div
                                            key={index}
                                            className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                                        >
                                            <span className="font-medium text-gray-900">{item}</span>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleEditItem(item)}
                                                    className="p-1 text-gray-400 hover:text-blue-500"
                                                    title="Edit item"
                                                >
                                                    <FaEdit className="text-sm" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteItem(item)}
                                                    className={`p-1 transition-colors ${
                                                        deleteConfirm.type === 'item' && deleteConfirm.target === item
                                                            ? 'text-red-600 bg-red-100 px-2 py-1 rounded'
                                                            : 'text-gray-400 hover:text-red-500'
                                                    }`}
                                                    title={
                                                        deleteConfirm.type === 'item' && deleteConfirm.target === item
                                                            ? 'Click again to confirm'
                                                            : 'Delete item'
                                                    }
                                                >
                                                    <FaTrash className="text-sm" />
                                                    {deleteConfirm.type === 'item' && deleteConfirm.target === item && (
                                                        <span className="ml-1 text-xs">Confirm?</span>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <FaList className="text-4xl text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500 text-lg font-medium mb-2">No Items Found</p>
                                    <p className="text-gray-400">
                                        This collection is empty. Add some items to get started.
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                                <FaEye className="text-6xl text-gray-300 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-500 mb-2">
                                    Select a Collection
                                </h3>
                                <p className="text-gray-400">
                                    Choose a metadata collection from the list to view and manage its items
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Collection Modal */}
            {isCollectionModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white max-w-md w-full rounded-xl">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {editingCollection ? 'Edit Collection' : 'New Collection'}
                            </h3>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Collection Name *
                                </label>
                                <input
                                    type="text"
                                    value={collectionForm.name}
                                    onChange={(e) => setCollectionForm(prev => ({
                                        ...prev,
                                        name: e.target.value
                                    }))}
                                    disabled={!!editingCollection}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                    placeholder="e.g., majors, countries, programs"
                                />
                                {editingCollection && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Collection name cannot be changed
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={collectionForm.description}
                                    onChange={(e) => setCollectionForm(prev => ({
                                        ...prev,
                                        description: e.target.value
                                    }))}
                                    rows="3"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Describe what this collection contains..."
                                />
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                            <button
                                onClick={() => setIsCollectionModalOpen(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveCollection}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
                            >
                                <FaSave />
                                {editingCollection ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Item Modal */}
            {isItemModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white max-w-md w-full rounded-xl">
                        <div className="p-6 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {editingItem ? 'Edit Item' : 'Add New Item'}
                            </h3>
                            <p className="text-sm text-gray-600 mt-1">
                                Collection: {selectedMetadata?.name}
                            </p>
                        </div>

                        <div className="p-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Item Value *
                            </label>
                            <input
                                type="text"
                                value={itemForm}
                                onChange={(e) => setItemForm(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder={`Enter ${selectedMetadata?.name} item...`}
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        handleSaveItem();
                                    }
                                }}
                                autoFocus
                            />
                        </div>

                        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
                            <button
                                onClick={() => setIsItemModalOpen(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveItem}
                                disabled={!itemForm.trim()}
                                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 flex items-center gap-2"
                            >
                                <FaSave />
                                {editingItem ? 'Update' : 'Add'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageMetadata;