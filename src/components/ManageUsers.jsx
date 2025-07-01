
import { useState, useEffect } from 'react';
import {
    collection,
    getDocs,
    updateDoc,
    deleteDoc,
    doc
} from 'firebase/firestore';
import { db } from '../firebase/config';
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
    FaMapMarkerAlt
} from 'react-icons/fa';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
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

    useEffect(() => {
        loadUsers();
    }, []);

    useEffect(() => {
        filterUsers();
    }, [users, searchTerm, roleFilter, statusFilter, countryFilter, provinceFilter, cityFilter]);

    const loadUsers = async () => {
        setLoading(true);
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
        } catch (err) {
            console.error('Error loading users:', err);
            setError('Failed to load users. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const filterUsers = () => {
        let filtered = [...users];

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

        setFilteredUsers(filtered);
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
            await deleteDoc(doc(db, 'users', userId));
            await loadUsers();
            setDeleteConfirm(null);
        } catch (err) {
            console.error('Error deleting user:', err);
            setError('Failed to delete user. Please try again.');
            setDeleteConfirm(null);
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
                            <FaUsers className="text-black" />
                            Manage Users
                        </h2>
                        <p className="text-gray mt-1">
                            View, edit, and manage user accounts
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                User
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Role
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Location
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Applications
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Signup Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                        {filteredUsers.map((user) => (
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