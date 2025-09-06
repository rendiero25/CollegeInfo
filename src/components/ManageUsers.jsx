import { useState, useEffect } from 'react';
import {
    collection,
    getDocs,
    updateDoc,
    deleteDoc,
    doc
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions, auth } from '../firebase/config';
import UserModal from './UserModal';
import {
    FaUser,
    FaEdit,
    FaTrash,
    FaEye,
    FaSearch,
    FaUsers,
    FaGlobe,
    FaFileAlt,
    FaCalendar,
    FaUserTag,
    FaToggleOn,
    FaToggleOff,
    FaMapMarkerAlt,
    FaChevronLeft,
    FaChevronRight,
    FaSort,
    FaSortUp,
    FaSortDown
} from 'react-icons/fa';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [displayedUsers, setDisplayedUsers] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [_loading, _setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [countryFilter, setCountryFilter] = useState('');
    const [provinceFilter, setProvinceFilter] = useState('');
    const [cityFilter, setCityFilter] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Sorting states
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: 'asc'
    });

    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        loadUsers();
    }, []);

    useEffect(() => {
        filterAndSortUsers();
    }, [users, searchTerm, roleFilter, statusFilter, countryFilter, provinceFilter, cityFilter, sortConfig]);

    useEffect(() => {
        updateDisplayedUsers();
    }, [filteredUsers, currentPage]);

    const updateDisplayedUsers = () => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        setDisplayedUsers(filteredUsers.slice(startIndex, endIndex));
    };

    const loadUsers = async () => {
        // Removed loading state for smoother experience
        setError('');

        try {
            const usersCollection = collection(db, 'users');
            const snapshot = await getDocs(usersCollection);

            const usersList = snapshot.docs.map(doc => {
                const data = doc.data();

                // Extract address information
                const address = data.address || {};

                return {
                    id: doc.id,
                    ...data,
                    // Ensure all required fields have default values
                    name: data.name || '',
                    email: data.email || '',
                    role: data.role || 'student',
                    status: data.status || 'active',

                    // Address fields extracted from nested address object
                    address: address,
                    country: address.country || '',
                    province: address.province || '',
                    city: address.city || '',
                    district: address.district || '',

                    applicationStatus: data.applicationStatus || {},
                    preferences: data.preferences || [],
                    activityLogs: data.activityLogs || [],
                    createdAt: data.createdAt || data.signupDate || null,
                    signupDate: data.signupDate || data.createdAt || null
                };
            });

            setUsers(usersList);
            setCurrentPage(1); // Reset to first page when data is loaded
        } catch (err) {
            console.error('Error loading users:', err);
            setError('Failed to load users. Please try again.');
        }
    };

    const sortData = (data, config) => {
        if (!config.key) return data;

        return [...data].sort((a, b) => {
            let aValue = a[config.key];
            let bValue = b[config.key];

            // Handle special cases for different field types
            switch (config.key) {
                case 'name':
                case 'email':
                case 'role':
                case 'status':
                case 'country':
                case 'province':
                case 'city':
                    aValue = (aValue || '').toString().toLowerCase();
                    bValue = (bValue || '').toString().toLowerCase();
                    break;
                case 'location':
                    aValue = formatLocation(a).toLowerCase();
                    bValue = formatLocation(b).toLowerCase();
                    break;
                case 'applications':
                    aValue = getApplicationCount(a.applicationStatus);
                    bValue = getApplicationCount(b.applicationStatus);
                    break;
                case 'signupDate':
                    aValue = a.signupDate || a.createdAt;
                    bValue = b.signupDate || b.createdAt;

                    // Convert to timestamp for comparison
                    if (aValue && aValue.toDate) aValue = aValue.toDate().getTime();
                    else if (aValue) aValue = new Date(aValue).getTime();
                    else aValue = 0;

                    if (bValue && bValue.toDate) bValue = bValue.toDate().getTime();
                    else if (bValue) bValue = new Date(bValue).getTime();
                    else bValue = 0;
                    break;
                default:
                    aValue = aValue || '';
                    bValue = bValue || '';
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

    const filterAndSortUsers = () => {
        let filtered = [...users];

        // Filter out admin users first
        filtered = filtered.filter(user => user.role !== 'admin');

        // Apply filters first
        // Search by name, email, or location
        if (searchTerm) {
            filtered = filtered.filter(user =>
                (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.country || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.province || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.city || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.district || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by role
        if (roleFilter) {
            filtered = filtered.filter(user => user.role === roleFilter);
        }

        // Filter by status
        if (statusFilter) {
            filtered = filtered.filter(user => user.status === statusFilter);
        }

        // Filter by country
        if (countryFilter) {
            filtered = filtered.filter(user => user.country === countryFilter);
        }

        // Filter by province
        if (provinceFilter) {
            filtered = filtered.filter(user => user.province === provinceFilter);
        }

        // Filter by city
        if (cityFilter) {
            filtered = filtered.filter(user => user.city === cityFilter);
        }

        // Apply sorting
        const sorted = sortData(filtered, sortConfig);

        setFilteredUsers(sorted);
        setCurrentPage(1); // Reset to first page when filters or sorting change
    };

    const handleSort = (key) => {
        let direction = 'asc';

        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }

        setSortConfig({ key, direction });
    };

    const getSortIcon = (columnKey) => {
        if (sortConfig.key !== columnKey) {
            return <FaSort className="text-gray-400" />;
        }

        return sortConfig.direction === 'asc'
            ? <FaSortUp className="text-blue-500" />
            : <FaSortDown className="text-blue-500" />;
    };

    const handleUpdateUser = async (userId, updateData) => {
        setError('');

        try {
            const userDoc = doc(db, 'users', userId);
            await updateDoc(userDoc, {
                ...updateData,
                updatedAt: new Date()
            });

            // Reload users
            await loadUsers();
        } catch (err) {
            console.error('Error updating user:', err);
            setError('Failed to update user. Please try again.');
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        const newStatus = currentStatus === 'active' ? 'banned' : 'active';
        await handleUpdateUser(userId, { status: newStatus });
    };

    const handleChangeRole = async (userId, currentRole) => {
        const newRole = currentRole === 'student' ? 'parent' : 'student';
        await handleUpdateUser(userId, { role: newRole });
    };

    const handleViewUser = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleDeleteUser = async (userId) => {
        // Jika belum dikonfirmasi atau ID berbeda, set konfirmasi
        if (!deleteConfirm || deleteConfirm !== userId) {
            setDeleteConfirm(userId);
            // Auto reset konfirmasi setelah 5 detik
            setTimeout(() => {
                setDeleteConfirm(null);
            }, 5000);
            return;
        }

        // Jika sudah dikonfirmasi, lakukan delete
        setError('');

        try {
            console.log('🔍 Starting user deletion process...');
            console.log('User ID to delete:', userId);
            console.log('Current auth user:', auth.currentUser?.uid);
            
            // Create callable function
            const deleteUserFunction = httpsCallable(functions, 'deleteUser');
            
            console.log('📞 Calling Cloud Function...');
            
            // Call Cloud Function to delete user from both Auth and Firestore
            const result = await deleteUserFunction({ userId });
            
            console.log('📥 Cloud Function response:', result.data);
            
            if (result.data.success) {
                await loadUsers();
                setDeleteConfirm(null);
                alert(`✅ ${result.data.message}`);
            } else {
                throw new Error(result.data.message || 'Unknown error occurred');
            }
            
        } catch (err) {
            console.error('❌ Error details:', err);
            console.error('Error code:', err.code);
            console.error('Error message:', err.message);
            
            // Check specific error types
            if (err.code === 'functions/not-found') {
                setError('Cloud Function not found. Please deploy functions first.');
                alert('⚠️ Cloud Function not deployed.\n\nPlease run: firebase deploy --only functions\n\nUsing fallback deletion...');
            } else if (err.code === 'functions/unauthenticated') {
                setError('Authentication required. Please login again.');
                alert('🔐 Please login again as admin.');
            } else if (err.code === 'functions/permission-denied') {
                setError('Permission denied. Admin role required.');
                alert('🚫 Only admin users can delete other users.\n\nPlease ensure your account has admin role.');
            } else if (err.code === 'functions/internal') {
                setError('Internal function error. Check deployment.');
                alert(`⚠️ Cloud Function Error\n\nThe delete function isn't working properly. This usually means:\n\n1. Functions not deployed yet\n2. Admin role missing in database\n\n🚀 QUICK FIX:\nRun these commands:\n\nfirebase login\nfirebase use college-info-943a6\nfirebase deploy --only functions\n\nThen try deleting again.\n\nUsing fallback deletion for now...`);
            } else {
                setError(`Function error: ${err.message}`);
                alert(`❌ Function Error: ${err.message}\n\nUsing fallback deletion...`);
            }
            
            // Fallback to Firestore-only deletion
            try {
                console.log('🔄 Attempting fallback deletion...');
                await deleteDoc(doc(db, 'users', userId));
                await loadUsers();
                setDeleteConfirm(null);
                alert('✅ User deleted from database.\n\n⚠️ Note: Please manually delete from Firebase Console:\nAuthentication > Users > Find user > Delete');
            } catch (fallbackErr) {
                console.error('💥 Fallback deletion failed:', fallbackErr);
                setError('Failed to delete user completely. Please try again.');
                setDeleteConfirm(null);
            }
        }
    };

    const getUniqueCountries = () => {
        const countries = [...new Set(users.map(user => user.country).filter(Boolean))];
        return countries.sort();
    };

    const getUniqueProvinces = () => {
        const provinces = [...new Set(users.map(user => user.province).filter(Boolean))];
        return provinces.sort();
    };

    const getUniqueCities = () => {
        const cities = [...new Set(users.map(user => user.city).filter(Boolean))];
        return cities.sort();
    };

    const formatDate = (date) => {
        if (!date) return 'Unknown';

        try {
            const dateObj = date.toDate ? date.toDate() : new Date(date);
            return dateObj.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return 'Invalid Date';
        }
    };

    const getApplicationCount = (applicationStatus) => {
        if (!applicationStatus || typeof applicationStatus !== 'object') return 0;
        return Object.keys(applicationStatus).length;
    };

    const formatLocation = (user) => {
        const locationParts = [user.city, user.province, user.country].filter(Boolean);
        return locationParts.length > 0 ? locationParts.join(', ') : 'Unknown Location';
    };

    // Pagination functions
    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

    const handlePageChange = (newPage) => {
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

    return (
        <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-black flex items-center gap-2">
                            <FaUsers className="text-black" />
                            Manage Users
                        </h2>
                        <p className="text-gray mt-1">
                            View, edit, and manage user accounts
                            {filteredUsers.length > 0 && (
                                <span className="ml-2">({filteredUsers.length} total users)</span>
                            )}
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
                    <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Roles</option>
                        <option value="student">Student</option>
                        <option value="parent">Parent</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="banned">Banned</option>
                    </select>

                    <select
                        value={countryFilter}
                        onChange={(e) => setCountryFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Countries</option>
                        {getUniqueCountries().map(country => (
                            <option key={country} value={country}>{country}</option>
                        ))}
                    </select>

                    <select
                        value={provinceFilter}
                        onChange={(e) => setProvinceFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Provinces</option>
                        {getUniqueProvinces().map(province => (
                            <option key={province} value={province}>{province}</option>
                        ))}
                    </select>

                    <select
                        value={cityFilter}
                        onChange={(e) => setCityFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Cities</option>
                        {getUniqueCities().map(city => (
                            <option key={city} value={city}>{city}</option>
                        ))}
                    </select>
                </div>

                {/* Sorting Info */}
                {sortConfig.key && (
                    <div className="text-sm text-gray-500 mb-2">
                        Sorted by: <span className="font-medium capitalize">
                            {sortConfig.key === 'signupDate' ? 'Signup Date' : sortConfig.key}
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
                {filteredUsers.length > ITEMS_PER_PAGE && (
                    <div className="text-sm text-gray-500">
                        Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredUsers.length)} of {filteredUsers.length} users
                    </div>
                )}
            </div>

            {/* Error Message */}
            {error && (
                <div className="mx-6 mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    {error}
                </div>
            )}

            {/* Users Table */}
            <div className="overflow-x-auto">
                {filteredUsers.length === 0 ? (
                    <div className="text-center py-12">
                        <FaUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-500 mb-2">
                            {users.length === 0 ? 'No users found' : 'No users match your filters'}
                        </h3>
                        <p className="text-gray-400">
                            {users.length === 0
                                ? 'Users will appear here when they register'
                                : 'Try adjusting your search or filter criteria'
                            }
                        </p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-gray-50">
                        <tr>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('name')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>User</span>
                                    {getSortIcon('name')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('role')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Role</span>
                                    {getSortIcon('role')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('status')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Status</span>
                                    {getSortIcon('status')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('location')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Location</span>
                                    {getSortIcon('location')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('applications')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Applications</span>
                                    {getSortIcon('applications')}
                                </div>
                            </th>
                            <th
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none"
                                onClick={() => handleSort('signupDate')}
                            >
                                <div className="flex items-center justify-between">
                                    <span>Signup Date</span>
                                    {getSortIcon('signupDate')}
                                </div>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                        {displayedUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10">
                                            <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                                                <FaUser className="text-white text-sm" />
                                            </div>
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">
                                                {user.name || 'No Name'}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {user.email}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <button
                                        onClick={() => handleChangeRole(user.id, user.role)}
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                                            user.role === 'student'
                                                ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                                                : 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                                        }`}
                                        title="Click to change role"
                                    >
                                        <FaUserTag className="mr-1" />
                                        {user.role === 'student' ? 'Student' : 'Parent'}
                                    </button>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <button
                                        onClick={() => handleToggleStatus(user.id, user.status)}
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                                            user.status === 'active'
                                                ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                : 'bg-red-100 text-red-800 hover:bg-red-200'
                                        }`}
                                        title="Click to toggle status"
                                    >
                                        {user.status === 'active' ? <FaToggleOn className="mr-1" /> : <FaToggleOff className="mr-1" />}
                                        {user.status === 'active' ? 'Active' : 'Banned'}
                                    </button>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <FaMapMarkerAlt className="text-gray-400 mr-2 flex-shrink-0" />
                                        <div className="truncate max-w-[200px]" title={formatLocation(user)}>
                                            {formatLocation(user)}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <FaFileAlt className="text-blue-500 mr-2" />
                                        {getApplicationCount(user.applicationStatus)}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <FaCalendar className="text-gray-400 mr-2" />
                                        {formatDate(user.signupDate || user.createdAt)}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleViewUser(user)}
                                            className="text-blue-600 hover:text-blue-900 p-1 rounded"
                                            title="View Details"
                                        >
                                            <FaEye />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteUser(user.id)}
                                            className={`p-2 rounded transition-colors ${
                                                deleteConfirm === user.id
                                                    ? 'text-white bg-red-600 hover:bg-red-700'
                                                    : 'text-red-600 hover:text-red-900 hover:bg-red-50'
                                            }`}
                                            title={deleteConfirm === user.id ? 'Click again to confirm deletion' : 'Delete user'}
                                        >
                                            <FaTrash />
                                            {deleteConfirm === user.id && (
                                                <span className="ml-1 text-xs">Confirm?</span>
                                            )}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {filteredUsers.length > ITEMS_PER_PAGE && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-500">
                        Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex items-center space-x-2">
                        {/* Previous Button */}
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`px-3 py-2 rounded-lg border ${
                                currentPage === 1
                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <FaChevronLeft className="text-sm" />
                        </button>

                        {/* Page Numbers */}
                        {getPageNumbers().map((pageNum) => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`px-3 py-2 rounded-lg border text-sm ${
                                    currentPage === pageNum
                                        ? 'border-blue-500 bg-blue-500 text-white'
                                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}

                        {/* Next Button */}
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`px-3 py-2 rounded-lg border ${
                                currentPage === totalPages
                                    ? 'border-gray-200 text-gray-400 cursor-not-allowed'
                                    : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <FaChevronRight className="text-sm" />
                        </button>
                    </div>
                </div>
            )}

            {/* User Detail Modal */}
            <UserModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedUser(null);
                }}
                user={selectedUser}
            />
        </div>
    );
};

export default ManageUsers;