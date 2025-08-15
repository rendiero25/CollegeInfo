import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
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
    FaInfo,
    FaChevronLeft,
    FaChevronRight,
    FaChevronDown,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaUpload
} from 'react-icons/fa';
import {
    getAllMetadata,
    getMetadata,
    createMetadata,
    updateMetadata,
    deleteMetadata,
    addMetadataItem,
    removeMetadataItem,
    updateMetadataItem,
    addSubItem,
    updateSubItem,
    removeSubItem
} from '../services/MetadataService';
import CSVUploader from './CSVUploader';

const ManageMetadata = () => {
    const [metadataCollections, setMetadataCollections] = useState([]);
    const [filteredCollections, setFilteredCollections] = useState([]);
    const [displayedCollections, setDisplayedCollections] = useState([]);
    const [selectedMetadata, setSelectedMetadata] = useState(null);
    const [filteredItems, setFilteredItems] = useState([]);
    const [displayedItems, setDisplayedItems] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [currentItemPage, setCurrentItemPage] = useState(1);
    const [_loading, _setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [itemSearchTerm, setItemSearchTerm] = useState('');

    // Modal states
    const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [isSubItemModalOpen, setIsSubItemModalOpen] = useState(false);
    const [isCSVModalOpen, setIsCSVModalOpen] = useState(false);
    const [csvTargetCollection, setCsvTargetCollection] = useState(null);
    const [editingCollection, setEditingCollection] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [editingSubItem, setEditingSubItem] = useState(null);
    const [selectedParentItem, setSelectedParentItem] = useState(null);
    const [expandedItems, setExpandedItems] = useState(new Set());

    // Form states
    const [collectionForm, setCollectionForm] = useState({
        name: '',
        description: '',
        list: []
    });
    const [itemForm, setItemForm] = useState('');
    const [subItemForm, setSubItemForm] = useState({
        name: ''
    });

    // Sorting states
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: 'asc'
    });
    const [itemSortConfig, setItemSortConfig] = useState({
        key: null,
        direction: 'asc'
    });

    // Confirm delete states
    const [deleteConfirm, setDeleteConfirm] = useState({
        type: null, // 'collection' or 'item'
        target: null,
        collectionName: null
    });

    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        loadMetadataCollections();
    }, []);

    useEffect(() => {
        filterAndSortCollections();
        setCurrentPage(1);
    }, [metadataCollections, searchTerm, sortConfig]);

    useEffect(() => {
        updateDisplayedCollections();
    }, [filteredCollections, currentPage]);

    const updateDisplayedCollections = () => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        setDisplayedCollections(filteredCollections.slice(startIndex, endIndex));
    };

    // Define filterAndSortItems first
    const filterAndSortItems = useCallback(() => {
        if (!selectedMetadata || !selectedMetadata.list) {
            setFilteredItems([]);
            return;
        }

        let filtered = [...selectedMetadata.list];

        // Apply search filter
        if (itemSearchTerm) {
            filtered = filtered.filter(item => {
                const itemName = typeof item === 'string' ? item : item.name;
                const nameMatch = itemName.toLowerCase().includes(itemSearchTerm.toLowerCase());
                
                // Also search in sub-items if item has subItems
                if (typeof item === 'object' && item.subItems) {
                    const subItemMatch = item.subItems.some(subItem => 
                        subItem.name.toLowerCase().includes(itemSearchTerm.toLowerCase())
                    );
                    return nameMatch || subItemMatch;
                }
                
                return nameMatch;
            });
        }

        // Apply sorting
        const sorted = sortData(filtered, itemSortConfig, true);

        setFilteredItems(sorted);
        setCurrentItemPage(1);
    }, [selectedMetadata, itemSearchTerm, itemSortConfig]);

    const updateDisplayedItems = useCallback(() => {
        if (!filteredItems || filteredItems.length === 0) {
            setDisplayedItems([]);
            return;
        }

        const startIndex = (currentItemPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        setDisplayedItems(filteredItems.slice(startIndex, endIndex));
    }, [filteredItems, currentItemPage]);

    // useEffect for filtering items when metadata, search term, or sort changes
    useEffect(() => {
        if (selectedMetadata) {
            filterAndSortItems();
        }
    }, [selectedMetadata, filterAndSortItems]);

    // useEffect for updating displayed items when filtered items or page changes
    useEffect(() => {
        updateDisplayedItems();
    }, [updateDisplayedItems]);

    const loadMetadataCollections = async () => {
        // Silently remove loading states for smoother experience
        setError('');

        try {
            const collections = await getAllMetadata();
            setMetadataCollections(collections);
            setCurrentPage(1);
        } catch (err) {
            console.error('Error loading metadata collections:', err);
            setError('Failed to load metadata collections. Please try again.');
        }
    };

    const loadMetadataDetails = async (metadataName) => {
        try {
            const metadata = await getMetadata(metadataName);
            setSelectedMetadata(metadata);
            setFilteredItems(metadata?.list || []);
            setCurrentItemPage(1);
        } catch (err) {
            console.error('Error loading metadata details:', err);
            setError(`Failed to load ${metadataName} details.`);
        }
    };

    const sortData = (data, config, isItems = false) => {
        if (!config.key) return data;

        return [...data].sort((a, b) => {
            let aValue, bValue;

            if (isItems) {
                // For items, handle both string and object types
                if (typeof a === 'string' && typeof b === 'string') {
                    aValue = a.toLowerCase();
                    bValue = b.toLowerCase();
                } else {
                    aValue = (typeof a === 'string' ? a : a.name || '').toLowerCase();
                    bValue = (typeof b === 'string' ? b : b.name || '').toLowerCase();
                }
            } else {
                // For collections
                switch (config.key) {
                    case 'name':
                    case 'description':
                        aValue = (a[config.key] || '').toString().toLowerCase();
                        bValue = (b[config.key] || '').toString().toLowerCase();
                        break;
                    case 'itemCount':
                        aValue = a.itemCount || 0;
                        bValue = b.itemCount || 0;
                        break;
                    case 'updatedAt':
                    case 'createdAt':
                        aValue = a[config.key];
                        bValue = b[config.key];

                        // Convert to timestamp for comparison
                        if (aValue && aValue.toDate) aValue = aValue.toDate().getTime();
                        else if (aValue) aValue = new Date(aValue).getTime();
                        else aValue = 0;

                        if (bValue && bValue.toDate) bValue = bValue.toDate().getTime();
                        else if (bValue) bValue = new Date(bValue).getTime();
                        else bValue = 0;
                        break;
                    default:
                        aValue = a[config.key] || '';
                        bValue = b[config.key] || '';
                }
            }

            if (aValue < bValue) {
                return config.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return config.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    };

    const filterAndSortCollections = () => {
        let filtered = [...metadataCollections];

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(collection =>
                (collection.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (collection.description || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply sorting
        const sorted = sortData(filtered, sortConfig);

        setFilteredCollections(sorted);
        // setCurrentPage(1); // Reset to first page when filters or sorting change
    };

    const handleSort = (key) => {
        let direction = 'asc';

        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }

        setSortConfig({ key, direction });
    };

    const handleItemSort = (key) => {
        let direction = 'asc';

        if (itemSortConfig.key === key && itemSortConfig.direction === 'asc') {
            direction = 'desc';
        }

        setItemSortConfig({ key, direction });
    };

    const getSortIcon = (columnKey, isItems = false) => {
        const config = isItems ? itemSortConfig : sortConfig;

        if (config.key !== columnKey) {
            return <FaSort className="text-gray-400" />;
        }

        return config.direction === 'asc'
            ? <FaSortUp className="text-blue-500" />
            : <FaSortDown className="text-blue-500" />;
    };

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
        console.log('Delete collection clicked for:', collectionName);
        console.log('Current deleteConfirm state:', deleteConfirm);

        if (deleteConfirm.type !== 'collection' || deleteConfirm.target !== collectionName) {
            console.log('Setting delete confirmation for collection:', collectionName);
            setDeleteConfirm({
                type: 'collection',
                target: collectionName,
                collectionName: null
            });
            setTimeout(() => {
                console.log('Auto resetting delete confirmation');
                setDeleteConfirm({ type: null, target: null, collectionName: null });
            }, 5000);
            return;
        }

        console.log('Proceeding with collection delete for:', collectionName);

        try {
            await deleteMetadata(collectionName);
            await loadMetadataCollections();

            // If we were viewing this collection, clear the selection
            if (selectedMetadata && selectedMetadata.name === collectionName) {
                setSelectedMetadata(null);
            }

            setDeleteConfirm({ type: null, target: null, collectionName: null });
            console.log('Collection deleted successfully');
        } catch (err) {
            console.error('Error deleting collection:', err);
            setError(`Failed to delete collection: ${err.message || 'Unknown error'}`);
        }
    };

    const handleAddItem = () => {
        setEditingItem(null);
        setItemForm('');
        setIsItemModalOpen(true);
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        // Handle both string items and object items (from CSV)
        let itemValue = '';
        if (typeof item === 'string') {
            itemValue = item;
        } else if (typeof item === 'object' && item !== null) {
            // For CSV-imported objects, try different property names
            itemValue = item.value || item.name || item.title || '';
        }
        setItemForm(itemValue);
        setIsItemModalOpen(true);
    };

    const handleSaveItem = async () => {
        // Ensure itemForm is a string and has content
        const itemValue = typeof itemForm === 'string' ? itemForm.trim() : String(itemForm || '').trim();
        
        if (!itemValue) {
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
                await updateMetadataItem(selectedMetadata.name, editingItem, itemValue);
            } else {
                // Add new item
                await addMetadataItem(selectedMetadata.name, itemValue);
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
        console.log('Delete item clicked for:', item);
        console.log('Current deleteConfirm state:', deleteConfirm);

        if (deleteConfirm.type !== 'item' || deleteConfirm.target !== item) {
            console.log('Setting delete confirmation for item:', item);
            setDeleteConfirm({
                type: 'item',
                target: item,
                collectionName: selectedMetadata.name
            });
            setTimeout(() => {
                console.log('Auto resetting delete confirmation');
                setDeleteConfirm({ type: null, target: null, collectionName: null });
            }, 5000);
            return;
        }

        console.log('Proceeding with item delete for:', item);

        try {
            await removeMetadataItem(selectedMetadata.name, item);
            await loadMetadataDetails(selectedMetadata.name);
            await loadMetadataCollections(); // Refresh to update item counts
            setDeleteConfirm({ type: null, target: null, collectionName: null });
            console.log('Item deleted successfully');
        } catch (err) {
            console.error('Error deleting item:', err);
            setError(`Failed to delete item: ${err.message || 'Unknown error'}`);
        }
    };

    // Sub-item handlers
    const handleAddSubItem = (parentItem) => {
        setSelectedParentItem(parentItem);
        setEditingSubItem(null);
        setSubItemForm({ name: '' });
        setIsSubItemModalOpen(true);
    };

    const handleEditSubItem = (parentItem, subItem) => {
        setSelectedParentItem(parentItem);
        setEditingSubItem(subItem);
        setSubItemForm({ name: subItem.name });
        setIsSubItemModalOpen(true);
    };

    const handleSaveSubItem = async () => {
        if (!subItemForm.name.trim()) {
            setError('Sub-item name is required');
            return;
        }

        if (!selectedParentItem) {
            setError('No parent item selected');
            return;
        }

        try {
            const parentItemName = typeof selectedParentItem === 'string' ? selectedParentItem : selectedParentItem.name;

            if (editingSubItem) {
                // Update existing sub-item
                await updateSubItem(
                    selectedMetadata.name,
                    parentItemName,
                    editingSubItem.name,
                    subItemForm.name.trim()
                );
            } else {
                // Add new sub-item
                await addSubItem(
                    selectedMetadata.name,
                    parentItemName,
                    subItemForm.name.trim()
                );
            }

            setIsSubItemModalOpen(false);
            await loadMetadataDetails(selectedMetadata.name);
            await loadMetadataCollections(); // Refresh to update item counts
        } catch (err) {
            console.error('Error saving sub-item:', err);
            setError(err.message || 'Failed to save sub-item');
        }
    };

    const handleDeleteSubItem = async (parentItem, subItem) => {
        const parentItemName = typeof parentItem === 'string' ? parentItem : parentItem.name;
        const deleteKey = `${parentItemName}_${subItem.name}`;

        if (deleteConfirm.type !== 'subitem' || deleteConfirm.target !== deleteKey) {
            setDeleteConfirm({
                type: 'subitem',
                target: deleteKey,
                collectionName: selectedMetadata.name
            });
            setTimeout(() => {
                setDeleteConfirm({ type: null, target: null, collectionName: null });
            }, 5000);
            return;
        }

        try {
            await removeSubItem(selectedMetadata.name, parentItemName, subItem.name);
            await loadMetadataDetails(selectedMetadata.name);
            await loadMetadataCollections(); // Refresh to update item counts
            setDeleteConfirm({ type: null, target: null, collectionName: null });
        } catch (err) {
            console.error('Error deleting sub-item:', err);
            setError(`Failed to delete sub-item: ${err.message || 'Unknown error'}`);
        }
    };

    const toggleItemExpansion = (itemName) => {
        const newExpanded = new Set(expandedItems);
        if (newExpanded.has(itemName)) {
            newExpanded.delete(itemName);
        } else {
            newExpanded.add(itemName);
        }
        setExpandedItems(newExpanded);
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
            console.error('Date formatting error:', error);
            return 'Invalid Date';
        }
    };

    // CSV handler functions
    const handleCSVUploadComplete = () => {
        setIsCSVModalOpen(false);
        const targetCollection = csvTargetCollection;
        setCsvTargetCollection(null);
        // Reload the collections list
        loadMetadataCollections();
        // If we were viewing the target collection, reload its details
        if (targetCollection && selectedMetadata?.name === targetCollection.name) {
            loadMetadataDetails(targetCollection.name);
        }
    };

    // Pagination functions for collections
    const totalPages = Math.ceil(filteredCollections.length / ITEMS_PER_PAGE);

    const handlePageChange = (newPage) => {
        console.log('handlePageChange called:', newPage); // Debug log
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            let start = Math.max(1, currentPage - 2);
            let end = Math.min(totalPages, start + maxVisiblePages - 1);

            if (end - start < maxVisiblePages - 1) {
                start = Math.max(1, end - maxVisiblePages + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }

        return pages;
    };

    // Pagination functions for items
    const totalItemPages = filteredItems ? Math.ceil(filteredItems.length / ITEMS_PER_PAGE) : 0;

    const handleItemPageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalItemPages) {
            setCurrentItemPage(newPage);
        }
    };

    const getItemPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;

        if (totalItemPages <= maxVisiblePages) {
            for (let i = 1; i <= totalItemPages; i++) {
                pages.push(i);
            }
        } else {
            let start = Math.max(1, currentItemPage - 2);
            let end = Math.min(totalItemPages, start + maxVisiblePages - 1);

            if (end - start < maxVisiblePages - 1) {
                start = Math.max(1, end - maxVisiblePages + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }
        }

        return pages;
    };

    return (
        <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                    <div className="w-full lg:w-auto">
                        <h2 className="text-lg sm:text-xl font-bold text-black flex items-center gap-2">
                            <FaDatabase className="text-black" />
                            Metadata Management
                        </h2>
                        <p className="text-sm sm:text-base text-gray-600 mt-1">
                            Manage system metadata collections and their data
                            {filteredCollections.length > 0 && (
                                <span className="block sm:inline sm:ml-2 mt-1 sm:mt-0">({filteredCollections.length} total collections)</span>
                            )}
                        </p>
                    </div>
                    <div className="flex gap-2 w-full lg:w-auto">
                        <button
                            onClick={handleCreateCollection}
                            className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm sm:text-base w-full lg:w-auto"
                        >
                            <FaPlus />
                            <span className="hidden sm:inline">New Collection</span>
                            <span className="sm:hidden">New</span>
                        </button>
                    </div>
                </div>

                {/* Search and Sorting Info */}
                <div className="space-y-4">
                    <div className="relative w-full sm:max-w-md">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search collections..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Sorting Info */}
                    {sortConfig.key && (
                        <div className="text-sm text-gray-500">
                            Sorted by: <span className="font-medium capitalize">
                                {sortConfig.key === 'itemCount' ? 'Item Count' :
                                    sortConfig.key === 'updatedAt' ? 'Updated Date' :
                                        sortConfig.key === 'createdAt' ? 'Created Date' :
                                            sortConfig.key}
                            </span>
                            <span className="ml-1">({sortConfig.direction === 'asc' ? 'A-Z / Low-High / Oldest-Newest' : 'Z-A / High-Low / Newest-Oldest'})</span>
                            <button
                                onClick={() => setSortConfig({ key: null, direction: 'asc' })}
                                className="ml-2 text-blue-500 hover:text-blue-700 underline"
                            >
                                Clear sorting
                            </button>
                        </div>
                    )}

                    {/* Pagination Info */}
                    {filteredCollections.length > ITEMS_PER_PAGE && (
                        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between border-t pt-4 gap-2">
                            <div className="text-xs text-gray-500 order-2 sm:order-1">
                                Page {currentPage} of {totalPages}
                            </div>
                            <div className="flex items-center space-x-1 order-1 sm:order-2">
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className={`px-2 py-1 rounded border text-xs transition-colors ${
                                        currentPage === 1
                                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer'
                                    }`}
                                    style={{ pointerEvents: currentPage === 1 ? 'none' : 'auto' }}
                                >
                                    <FaChevronLeft />
                                </button>

                                {getPageNumbers().map((pageNum) => (
                                    <button
                                        key={pageNum}
                                        onClick={() => handlePageChange(pageNum)}
                                        className={`px-2 py-1 rounded border text-xs transition-colors ${
                                            currentPage === pageNum
                                                ? 'border-blue-500 bg-blue-500 text-white'
                                                : 'border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer'
                                        }`}
                                        style={{ pointerEvents: 'auto' }}
                                    >
                                        {pageNum}
                                    </button>
                                ))}

                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className={`px-2 py-1 rounded border text-xs transition-colors ${
                                        currentPage === totalPages
                                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer'
                                    }`}
                                    style={{ pointerEvents: currentPage === totalPages ? 'none' : 'auto' }}
                                >
                                    <FaChevronRight />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mx-4 sm:mx-6 mt-4 p-3 sm:p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg flex items-start sm:items-center">
                    <FaExclamationTriangle className="mr-2 mt-0.5 sm:mt-0 flex-shrink-0" />
                    <span className="flex-1 text-sm sm:text-base">{error}</span>
                    <button
                        onClick={() => setError('')}
                        className="ml-2 text-red-500 hover:text-red-700 flex-shrink-0"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}

            <div className="flex flex-col lg:flex-row">
                {/* Collections List */}
                <div className="w-full lg:w-1/3 lg:border-r border-gray-200 border-b lg:border-b-0">
                    <div className="p-4">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-4">
                            Collections ({filteredCollections.length})
                        </h3>

                        {filteredCollections.length === 0 ? (
                            <div className="text-center py-6 sm:py-8">
                                <FaDatabase className="text-3xl sm:text-4xl text-gray-300 mx-auto mb-4" />
                                <p className="text-sm sm:text-base text-gray-500">
                                    {metadataCollections.length === 0
                                        ? 'No metadata collections found'
                                        : 'No collections match your search'
                                    }
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Collections Table */}
                                <div className="space-y-2">
                                    {/* Table Header */}
                                    <div className="bg-gray-50 p-2 rounded-lg">
                                        <div className="flex items-center justify-between text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            <button
                                                onClick={() => handleSort('name')}
                                                className="flex items-center gap-1 hover:text-gray-700"
                                            >
                                                Name {getSortIcon('name')}
                                            </button>
                                            <button
                                                onClick={() => handleSort('itemCount')}
                                                className="flex items-center gap-1 hover:text-gray-700"
                                            >
                                                Items {getSortIcon('itemCount')}
                                            </button>
                                        </div>
                                    </div>

                                    {displayedCollections.map((collection) => (
                                        <div
                                            key={collection.id}
                                            className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                                                selectedMetadata?.name === collection.name
                                                    ? 'bg-blue-50 border-blue-300'
                                                    : 'hover:bg-gray-50'
                                            }`}
                                            onClick={() => loadMetadataDetails(collection.name)}
                                        >
                                            <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-0">
                                                <div className="flex-1 w-full sm:w-auto">
                                                    <h4 className="font-medium text-gray-900 text-sm sm:text-base">
                                                        {collection.name}
                                                    </h4>
                                                    {collection.description && (
                                                        <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2 sm:truncate">
                                                            {collection.description}
                                                        </p>
                                                    )}
                                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <FaList />
                                                            {collection.itemCount} items
                                                        </span>
                                                        {collection.updatedAt && (
                                                            <span className="truncate">
                                                                Updated: {formatDate(collection.updatedAt)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 self-end sm:self-start sm:ml-2">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleEditCollection(collection);
                                                        }}
                                                        className="p-1.5 sm:p-1 text-gray-400 hover:text-blue-500"
                                                        title="Edit collection"
                                                    >
                                                        <FaEdit className="text-sm" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeleteCollection(collection.name);
                                                        }}
                                                        className={`p-1.5 sm:p-1 transition-colors text-xs sm:text-sm ${
                                                            deleteConfirm.type === 'collection' && deleteConfirm.target === collection.name
                                                                ? 'text-white bg-red-600 px-2 py-1 rounded'
                                                                : 'text-gray-400 hover:text-red-500'
                                                        }`}
                                                        title={
                                                            deleteConfirm.type === 'collection' && deleteConfirm.target === collection.name
                                                                ? 'Click again to confirm'
                                                                : 'Delete collection'
                                                        }
                                                    >
                                                        <FaTrash className="text-sm" />
                                                        {deleteConfirm.type === 'collection' && deleteConfirm.target === collection.name && (
                                                            <span className="ml-1 text-xs">Confirm?</span>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Collections Pagination */}
                                {filteredCollections.length > ITEMS_PER_PAGE && (
                                    <div className="mt-4 flex flex-col sm:flex-row items-center justify-between border-t pt-4 gap-2">
                                        <div className="text-xs text-gray-500 order-2 sm:order-1">
                                            Page {currentPage} of {totalPages}
                                        </div>
                                        <div className="flex items-center space-x-1 order-1 sm:order-2">
                                            <button
                                                onClick={() => handlePageChange(currentPage - 1)}
                                                disabled={currentPage === 1}
                                                className={`px-2 py-1 rounded border text-xs ${
                                                    currentPage === 1
                                                        ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                }`}
                                            >
                                                <FaChevronLeft />
                                            </button>

                                            {getPageNumbers().map((pageNum) => (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => handlePageChange(pageNum)}
                                                    className={`px-2 py-1 rounded border text-xs ${
                                                        currentPage === pageNum
                                                            ? 'border-blue-500 bg-blue-500 text-white'
                                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            ))}

                                            <button
                                                onClick={() => handlePageChange(currentPage + 1)}
                                                disabled={currentPage === totalPages}
                                                className={`px-2 py-1 rounded border text-xs ${
                                                    currentPage === totalPages
                                                        ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                }`}
                                            >
                                                <FaChevronRight />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>

                {/* Collection Details */}
                <div className="flex-1 w-full">
                    {selectedMetadata ? (
                        <div className="p-4 sm:p-6">
                            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                                <div className="w-full lg:w-auto">
                                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                                        {selectedMetadata.name}
                                    </h3>
                                    {selectedMetadata.description && (
                                        <p className="text-sm sm:text-base text-gray-600 mt-1">
                                            {selectedMetadata.description}
                                        </p>
                                    )}
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-xs sm:text-sm text-gray-500">
                                        <span>{filteredItems?.length || 0} items shown</span>
                                        <span>({selectedMetadata.list?.length || 0} total items)</span>
                                        {selectedMetadata.createdAt && (
                                            <span className="truncate">Created: {formatDate(selectedMetadata.createdAt)}</span>
                                        )}
                                        {selectedMetadata.updatedAt && (
                                            <span className="truncate">Updated: {formatDate(selectedMetadata.updatedAt)}</span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto">
                                    <button
                                        onClick={() => {
                                            setCsvTargetCollection(selectedMetadata);
                                            setIsCSVModalOpen(true);
                                        }}
                                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                                    >
                                        <FaUpload />
                                        <span className="hidden sm:inline">Add with CSV</span>
                                        <span className="sm:hidden">CSV</span>
                                    </button>
                                    <button
                                        onClick={handleAddItem}
                                        className="flex items-center justify-center gap-2 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                                    >
                                        <FaPlus />
                                        <span className="hidden sm:inline">Add Item</span>
                                        <span className="sm:hidden">Add</span>
                                    </button>
                                </div>
                            </div>

                            {/* Item Search and Sorting */}
                            <div className="mb-4 space-y-2">
                                <div className="relative w-full sm:max-w-md">
                                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search items..."
                                        value={itemSearchTerm}
                                        onChange={(e) => setItemSearchTerm(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                {/* Item Sorting Info */}
                                {itemSortConfig.key && (
                                    <div className="text-sm text-gray-500">
                                        Items sorted: <span className="font-medium">
                                            {itemSortConfig.direction === 'asc' ? 'A-Z' : 'Z-A'}
                                        </span>
                                        <button
                                            onClick={() => setItemSortConfig({ key: null, direction: 'asc' })}
                                            className="ml-2 text-blue-500 hover:text-blue-700 underline"
                                        >
                                            Clear sorting
                                        </button>
                                    </div>
                                )}

                                {/* Item Pagination Info */}
                                {filteredItems && filteredItems.length > ITEMS_PER_PAGE && (
                                    <div className="text-sm text-gray-500">
                                        Showing {((currentItemPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentItemPage * ITEMS_PER_PAGE, filteredItems.length)} of {filteredItems.length} items
                                    </div>
                                )}
                            </div>

                            {/* Items List */}
                            {filteredItems && filteredItems.length > 0 ? (
                                <>
                                    {/* Items Table Header */}
                                    <div className="bg-gray-50 p-3 rounded-lg mb-2">
                                        <div className="flex items-center justify-between">
                                            <button
                                                onClick={() => handleItemSort('item')}
                                                className="flex items-center gap-2 text-xs font-medium text-gray-500 uppercase tracking-wider hover:text-gray-700"
                                            >
                                                Item Value {getSortIcon('item', true)}
                                            </button>
                                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </span>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="space-y-2">
                                        {displayedItems.map((item, index) => {
                                            const itemName = typeof item === 'string' ? item : item.name;
                                            const hasSubItems = typeof item === 'object' && item.subItems && item.subItems.length > 0;
                                            const isExpanded = expandedItems.has(itemName);
                                            
                                            return (
                                                <div key={index} className="border rounded-lg bg-gray-50">
                                                    {/* Main Item */}
                                                    <div className="flex justify-between items-center p-3 hover:bg-gray-100 transition-colors">
                                                        <div className="flex items-center gap-2">
                                                            {hasSubItems && (
                                                                <button
                                                                    onClick={() => toggleItemExpansion(itemName)}
                                                                    className="p-1 text-gray-400 hover:text-gray-600"
                                                                    title={isExpanded ? 'Collapse' : 'Expand'}
                                                                >
                                                                    {isExpanded ? <FaChevronDown /> : <FaChevronRight />}
                                                                </button>
                                                            )}
                                                            <span className="font-medium text-gray-900">{itemName}</span>
                                                            {hasSubItems && (
                                                                <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                                                                    {item.subItems.length} sub-items
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => handleAddSubItem(item)}
                                                                className="p-1 text-gray-400 hover:text-green-500 cursor-pointer"
                                                                title="Add sub-item"
                                                            >
                                                                <FaPlus className="text-sm" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleEditItem(item)}
                                                                className="p-1 text-gray-400 hover:text-blue-500 cursor-pointer"
                                                                title="Edit item"
                                                            >
                                                                <FaEdit className="text-sm" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteItem(item)}
                                                                className={`p-1 transition-colors cursor-pointer ${
                                                                    deleteConfirm.type === 'item' && deleteConfirm.target === item
                                                                        ? 'text-white bg-red-600 px-2 py-1 rounded'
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

                                                    {/* Sub-items */}
                                                    {hasSubItems && isExpanded && (
                                                        <div className="pl-8 pr-3 pb-3">
                                                            <div className="space-y-2">
                                                                {item.subItems.map((subItem, subIndex) => (
                                                                    <div
                                                                        key={subIndex}
                                                                        className="flex justify-between items-center p-2 bg-white rounded border hover:bg-gray-50 transition-colors"
                                                                    >
                                                                        <div className="flex-1">
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="font-medium text-sm text-gray-700">{subItem.name}</span>
                                                                            </div>
                                                                        </div>
                                                                        <div className="flex items-center gap-1">
                                                                            <button
                                                                                onClick={() => handleEditSubItem(item, subItem)}
                                                                                className="p-1 text-gray-400 hover:text-blue-500 cursor-pointer"
                                                                                title="Edit sub-item"
                                                                            >
                                                                                <FaEdit className="text-xs" />
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleDeleteSubItem(item, subItem)}
                                                                                className={`p-1 transition-colors cursor-pointer ${
                                                                                    deleteConfirm.type === 'subitem' && deleteConfirm.target === `${itemName}_${subItem.name}`
                                                                                        ? 'text-white bg-red-600 px-2 py-1 rounded'
                                                                                        : 'text-gray-400 hover:text-red-500'
                                                                                }`}
                                                                                title={
                                                                                    deleteConfirm.type === 'subitem' && deleteConfirm.target === `${itemName}_${subItem.name}`
                                                                                        ? 'Click again to confirm'
                                                                                        : 'Delete sub-item'
                                                                                }
                                                                            >
                                                                                <FaTrash className="text-xs" />
                                                                                {deleteConfirm.type === 'subitem' && deleteConfirm.target === `${itemName}_${subItem.name}` && (
                                                                                    <span className="ml-1 text-xs">Confirm?</span>
                                                                                )}
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Items Pagination */}
                                    {filteredItems && filteredItems.length > ITEMS_PER_PAGE && (
                                        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between border-t pt-4 gap-2">
                                            <div className="text-xs sm:text-sm text-gray-500 order-2 sm:order-1">
                                                Page {currentItemPage} of {totalItemPages}
                                            </div>
                                            <div className="flex items-center space-x-1 sm:space-x-2 order-1 sm:order-2">
                                                <button
                                                    onClick={() => handleItemPageChange(currentItemPage - 1)}
                                                    disabled={currentItemPage === 1}
                                                    className={`px-2 sm:px-3 py-1 sm:py-2 rounded-lg border transition-colors relative z-80 ${
                                                        currentItemPage === 1
                                                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer'
                                                    }`}
                                                >
                                                    <FaChevronLeft className="text-xs sm:text-sm" />
                                                </button>

                                                {getItemPageNumbers().map((pageNum) => (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => handleItemPageChange(pageNum)}
                                                        className={`px-2 sm:px-3 py-1 sm:py-2 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer ${
                                                            currentItemPage === pageNum
                                                                ? 'border-blue-500 bg-blue-500 text-white'
                                                                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                                        }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                ))}

                                                <button
                                                    onClick={() => handleItemPageChange(currentItemPage + 1)}
                                                    disabled={currentItemPage === totalItemPages}
                                                    className={`px-2 sm:px-3 py-1 sm:py-2 rounded-lg border transition-colors relative z-80 ${
                                                        currentItemPage === totalItemPages
                                                            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                                            : 'border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer'
                                                    }`}
                                                >
                                                    <FaChevronRight className="text-xs sm:text-sm" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="text-center py-12">
                                    <FaList className="text-4xl text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500 text-lg font-medium mb-2">
                                        {selectedMetadata.list && selectedMetadata.list.length > 0 ? 'No items match your search' : 'No Items Found'}
                                    </p>
                                    <p className="text-gray-400">
                                        {selectedMetadata.list && selectedMetadata.list.length > 0
                                            ? 'Try adjusting your search criteria'
                                            : 'This collection is empty. Add some items to get started.'
                                        }
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full min-h-[400px] p-4">
                            <div className="text-center">
                                <FaEye className="text-4xl sm:text-6xl text-gray-300 mx-auto mb-4" />
                                <h3 className="text-base sm:text-lg font-medium text-gray-500 mb-2">
                                    Select a Collection
                                </h3>
                                <p className="text-sm sm:text-base text-gray-400 max-w-sm mx-auto">
                                    Choose a metadata collection from the list to view and manage its items
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Collection Modal */}
            {isCollectionModalOpen && createPortal(
                <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white max-w-md w-full mx-4 rounded-xl max-h-[90vh] overflow-y-auto">
                        <div className="p-4 sm:p-6 border-b border-gray-200">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                                {editingCollection ? 'Edit Collection' : 'New Collection'}
                            </h3>
                        </div>

                        <div className="p-4 sm:p-6 space-y-4">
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

                        <div className="p-4 sm:p-6 border-t border-gray-200 flex flex-col sm:flex-row justify-end gap-3">
                            <button
                                onClick={() => setIsCollectionModalOpen(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 order-2 sm:order-1"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveCollection}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2 order-1 sm:order-2"
                            >
                                <FaSave />
                                {editingCollection ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Item Modal */}
            {isItemModalOpen && createPortal(
                <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white max-w-md w-full mx-4 rounded-xl max-h-[90vh] overflow-y-auto">
                        <div className="p-4 sm:p-6 border-b border-gray-200">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                                {editingItem ? 'Edit Item' : 'Add New Item'}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1">
                                Collection: {selectedMetadata?.name}
                            </p>
                        </div>

                        <div className="p-4 sm:p-6">
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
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

                        <div className="p-4 sm:p-6 border-t border-gray-200 flex flex-col sm:flex-row justify-end gap-3">
                            <button
                                onClick={() => setIsItemModalOpen(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 order-2 sm:order-1"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveItem}
                                disabled={!itemForm.trim()}
                                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 flex items-center justify-center gap-2 order-1 sm:order-2"
                            >
                                <FaSave />
                                {editingItem ? 'Update' : 'Add'}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Sub-Item Modal */}
            {isSubItemModalOpen && createPortal(
                <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white max-w-md w-full mx-4 rounded-xl max-h-[90vh] overflow-y-auto">
                        <div className="p-4 sm:p-6 border-b border-gray-200">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                                {editingSubItem ? 'Edit Sub-Item' : 'Add New Sub-Item'}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 mt-1">
                                Parent: {typeof selectedParentItem === 'string' ? selectedParentItem : selectedParentItem?.name}
                            </p>
                        </div>

                        <div className="p-4 sm:p-6 space-y-4">
                            <div>
                                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                                    Sub-Item Name *
                                </label>
                                <input
                                    type="text"
                                    value={subItemForm.name}
                                    onChange={(e) => setSubItemForm({...subItemForm, name: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Enter sub-item name..."
                                    autoFocus
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                            handleSaveSubItem();
                                        }
                                    }}
                                />
                            </div>
                        </div>

                        <div className="p-4 sm:p-6 border-t border-gray-200 flex flex-col sm:flex-row justify-end gap-3">
                            <button
                                onClick={() => setIsSubItemModalOpen(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 order-2 sm:order-1"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveSubItem}
                                disabled={!subItemForm.name.trim()}
                                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 flex items-center justify-center gap-2 order-1 sm:order-2"
                            >
                                <FaSave />
                                {editingSubItem ? 'Update' : 'Add'}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* CSV Upload Modal */}
            <CSVUploader
                isOpen={isCSVModalOpen}
                onClose={() => {
                    setIsCSVModalOpen(false);
                    setCsvTargetCollection(null);
                }}
                collectionName="metadata"
                specificCollection={csvTargetCollection?.name}
                title={csvTargetCollection ? `Upload CSV to ${csvTargetCollection.name}` : "Upload Metadata CSV"}
                expectedFields={['name']}
                onUploadComplete={handleCSVUploadComplete}
            />
        </div>
    );
};

export default ManageMetadata;