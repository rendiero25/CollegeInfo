import { useState, useEffect, useRef } from 'react';
import { FaBell, FaEye, FaTimes, FaUser, FaUniversity, FaGraduationCap, FaCheck, FaExternalLinkAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { 
    getUserNotifications, 
    markNotificationAsRead, 
    getUnreadNotificationCount,
    sendParentConnectionResponse 
} from '../services/NotificationService';
import { doc, updateDoc, arrayUnion, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useNavigate } from 'react-router-dom';

const NotificationDropdown = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch notifications when user is available
    useEffect(() => {
        const fetchNotificationsData = async () => {
            if (!currentUser) return;
            
            try {
                const userNotifications = await getUserNotifications(currentUser.uid, 10);
                setNotifications(userNotifications);
            } catch (error) {
                console.error('Error fetching notifications:', error);
            }
        };

        const fetchUnreadCountData = async () => {
            if (!currentUser) return;
            
            try {
                const count = await getUnreadNotificationCount(currentUser.uid);
                setUnreadCount(count);
            } catch (error) {
                console.error('Error fetching unread count:', error);
            }
        };

        if (currentUser) {
            fetchNotificationsData();
            fetchUnreadCountData();
            
            // Set up polling for new notifications every 30 seconds
            const interval = setInterval(() => {
                fetchNotificationsData();
                fetchUnreadCountData();
            }, 30000);

            return () => clearInterval(interval);
        }
    }, [currentUser]);

    const fetchNotifications = async () => {
        if (!currentUser) return;
        
        try {
            const userNotifications = await getUserNotifications(currentUser.uid, 10);
            setNotifications(userNotifications);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const fetchUnreadCount = async () => {
        if (!currentUser) return;
        
        try {
            const count = await getUnreadNotificationCount(currentUser.uid);
            setUnreadCount(count);
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const handleNotificationClick = async (notification) => {
        try {
            // Mark as read if not already read
            if (!notification.read) {
                await markNotificationAsRead(notification.id);
                setUnreadCount(prev => Math.max(0, prev - 1));
                
                // Update the notification in local state
                setNotifications(prev => 
                    prev.map(n => 
                        n.id === notification.id 
                            ? { ...n, read: true }
                            : n
                    )
                );
            }

            // Handle different notification types
            handleNotificationAction(notification);
        } catch (error) {
            console.error('Error handling notification click:', error);
        }
    };

    const handleNotificationAction = (notification) => {
        const { type, data } = notification;
        
        switch (type) {
            case 'share_university':
                if (data.universityId) {
                    setIsOpen(false);
                    navigate(`/university/${data.universityId}`);
                }
                break;
                
            case 'share_scholarship':
                if (data.scholarshipId) {
                    setIsOpen(false);
                    navigate(`/scholarship/${data.scholarshipId}`);
                }
                break;
                
            case 'parent_response':
                setIsOpen(false);
                navigate('/dashboard-parent');
                break;
                
            case 'parent_request':
                // This is handled by accept/reject buttons, not by clicking the notification
                break;
                
            default:
                console.log('Unknown notification type:', type);
        }
    };

    const handleParentRequestResponse = async (notification, accepted) => {
        try {
            setLoading(true);
            const { parentId, parentName, connectionId } = notification.data;
            
            if (accepted) {
                // Method 1: Update student's user document (existing system)
                const studentDocRef = doc(db, 'users', currentUser.uid);
                await updateDoc(studentDocRef, {
                    connectedParents: arrayUnion({
                        parentId,
                        parentName,
                        connectedAt: new Date(),
                        status: 'active'
                    }),
                    updatedAt: new Date()
                });

                // Method 2: Update connection record in parentchildconnection collection (UNIFIED SYSTEM)
                try {
                    if (connectionId) {
                        // Update existing connection record
                        const connectionRef = doc(db, 'parentchildconnection', connectionId);
                        await updateDoc(connectionRef, {
                            status: 'accept',
                            isActive: true,
                            studentName: currentUser.displayName || currentUser.email || 'Student',
                            updatedAt: serverTimestamp(),
                            acceptedAt: serverTimestamp()
                        });
                        console.log('✅ Connection updated in parentchildconnection collection');
                    } else {
                        // Create new connection record if no connectionId provided (fallback)
                        await addDoc(collection(db, 'parentchildconnection'), {
                            parentId: parentId,
                            parentName: parentName,
                            studentId: currentUser.uid,
                            studentName: currentUser.displayName || currentUser.email || 'Student',
                            status: 'accept',
                            isActive: true,
                            connectionType: 'parent_student',
                            requestMessage: `Connection accepted by ${currentUser.displayName || 'Student'}`,
                            createdAt: serverTimestamp(),
                            updatedAt: serverTimestamp(),
                            acceptedAt: serverTimestamp()
                        });
                        console.log('✅ New connection record created in parentchildconnection');
                    }
                } catch (collectionError) {
                    console.error('❌ Failed to update parentchildconnection:', collectionError);
                    // Keep legacy fallback for compatibility
                    await addDoc(collection(db, 'parent_student_connections'), {
                        parentId: parentId,
                        parentName: parentName,
                        studentId: currentUser.uid,
                        studentName: currentUser.displayName || currentUser.email || 'Student',
                        status: 'approved',
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp()
                    });
                    console.log('✅ Fallback: Connection record created in parent_student_connections');
                }
            } else {
                // Handle rejection - update connection status if exists
                if (connectionId) {
                    try {
                        const connectionRef = doc(db, 'parentchildconnection', connectionId);
                        await updateDoc(connectionRef, {
                            status: 'reject',
                            isActive: false,
                            updatedAt: serverTimestamp(),
                            rejectedAt: serverTimestamp()
                        });
                        console.log('✅ Connection rejected in parentchildconnection collection');
                    } catch (connectionError) {
                        console.error('❌ Failed to update rejection status:', connectionError);
                    }
                }
            }

            // Send response notification to parent
            await sendParentConnectionResponse(
                currentUser.uid, 
                parentId, 
                currentUser.displayName || 'Student', 
                accepted
            );

            // Mark the original notification as read and handled
            await markNotificationAsRead(notification.id);
            
            // Refresh notifications
            await fetchNotifications();
            await fetchUnreadCount();
            
            console.log(`✅ Parent request ${accepted ? 'accepted' : 'rejected'}`);
        } catch (error) {
            console.error('Error handling parent request response:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatTimeAgo = (timestamp) => {
        if (!timestamp) return 'Recently';
        
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        const now = new Date();
        const diffInMinutes = Math.floor((now - date) / (1000 * 60));
        
        if (diffInMinutes < 1) return 'Just now';
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays}d ago`;
        
        return date.toLocaleDateString();
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'parent_request':
            case 'parent_response':
                return <FaUser className="text-purple-500" />;
            case 'share_university':
                return <FaUniversity className="text-blue-500" />;
            case 'share_scholarship':
                return <FaGraduationCap className="text-green-500" />;
            default:
                return <FaBell className="text-gray-500" />;
        }
    };

    if (!currentUser) return null;

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Notification Bell */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
                <FaBell className="w-6 h-6" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-800">Notifications</h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <FaTimes />
                            </button>
                        </div>
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="px-4 py-8 text-center text-gray-500">
                                <FaBell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                <p>No notifications yet</p>
                            </div>
                        ) : (
                            notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                                        !notification.read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 mt-1">
                                            {getNotificationIcon(notification.type)}
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-gray-800 truncate">
                                                {notification.title}
                                            </h4>
                                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {formatTimeAgo(notification.createdAt)}
                                            </p>

                                            {/* Parent Request Actions */}
                                            {notification.type === 'parent_request' && !notification.read && (
                                                <div className="flex gap-2 mt-2">
                                                    <button
                                                        onClick={() => handleParentRequestResponse(notification, true)}
                                                        disabled={loading}
                                                        className="flex items-center gap-1 px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors disabled:opacity-50"
                                                    >
                                                        <FaCheck className="w-3 h-3" />
                                                        Accept
                                                    </button>
                                                    <button
                                                        onClick={() => handleParentRequestResponse(notification, false)}
                                                        disabled={loading}
                                                        className="flex items-center gap-1 px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors disabled:opacity-50"
                                                    >
                                                        <FaTimes className="w-3 h-3" />
                                                        Decline
                                                    </button>
                                                </div>
                                            )}

                                            {/* Action buttons for other types */}
                                            {(notification.type === 'share_university' || notification.type === 'share_scholarship') && (
                                                <button
                                                    onClick={() => handleNotificationClick(notification)}
                                                    className="flex items-center gap-1 text-blue-500 hover:text-blue-700 text-xs mt-1"
                                                >
                                                    <FaExternalLinkAlt className="w-3 h-3" />
                                                    View
                                                </button>
                                            )}
                                        </div>

                                        {!notification.read && (
                                            <div className="flex-shrink-0">
                                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    {notifications.length > 0 && (
                        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    // Navigate to notifications page if needed
                                }}
                                className="w-full text-center text-sm text-blue-500 hover:text-blue-700"
                            >
                                View all notifications
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
