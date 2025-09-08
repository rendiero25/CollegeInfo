import { useState, useEffect, useRef } from 'react';
import { FaBell, FaEye, FaTimes, FaUser, FaUniversity, FaGraduationCap, FaCheck, FaExternalLinkAlt, FaComments } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { 
    getUserNotifications, 
    markNotificationAsRead, 
    getUnreadNotificationCount,
    sendParentConnectionResponse 
} from '../services/NotificationService';
import { doc, updateDoc, arrayUnion, addDoc, collection, serverTimestamp, deleteDoc, onSnapshot, query, where, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useNavigate } from 'react-router-dom';

const NotificationDropdown = ({ onOpenChat }) => {
    const { currentUser, userRole } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [chatNotifications, setChatNotifications] = useState([]);
    const [dismissedChatNotifications, setDismissedChatNotifications] = useState(new Set());
    const [dismissedNotifications, setDismissedNotifications] = useState(new Set());
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);
    
    // Refs to track listeners and prevent duplicates
    const chatListenerRef = useRef(null);
    const notificationIntervalRef = useRef(null);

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

    // Load dismissed notifications from localStorage on component mount
    useEffect(() => {
        if (!currentUser) return;
        
        // Load dismissed chat notifications
        const chatStorageKey = `dismissedChatNotifications_${currentUser.uid}`;
        const savedChat = localStorage.getItem(chatStorageKey);
        if (savedChat) {
            try {
                const dismissedArray = JSON.parse(savedChat);
                setDismissedChatNotifications(new Set(dismissedArray));
            } catch (error) {
                console.error('Error loading dismissed chat notifications:', error);
            }
        }
        
        // Load dismissed regular notifications
        const regularStorageKey = `dismissedNotifications_${currentUser.uid}`;
        const savedRegular = localStorage.getItem(regularStorageKey);
        if (savedRegular) {
            try {
                const dismissedArray = JSON.parse(savedRegular);
                setDismissedNotifications(new Set(dismissedArray));
            } catch (error) {
                console.error('Error loading dismissed regular notifications:', error);
            }
        }
    }, [currentUser]);

    // Save dismissed chat notifications to localStorage whenever it changes
    useEffect(() => {
        if (!currentUser || dismissedChatNotifications.size === 0) return;
        
        const storageKey = `dismissedChatNotifications_${currentUser.uid}`;
        const dismissedArray = Array.from(dismissedChatNotifications);
        
        // Clean up old notifications (older than 7 days) to prevent localStorage bloat
        const now = new Date();
        const sevenDaysAgo = now.getTime() - (7 * 24 * 60 * 60 * 1000);
        
        const recentNotifications = dismissedArray.filter(id => {
            // Extract timestamp from messageKey format: chat_chatId_timestamp
            const parts = id.split('_');
            if (parts.length >= 3) {
                const timestamp = parseInt(parts[parts.length - 1]);
                return timestamp > sevenDaysAgo;
            }
            return true; // Keep if we can't parse timestamp
        });
        
        localStorage.setItem(storageKey, JSON.stringify(recentNotifications));
        
        // Update state if we cleaned up any old notifications
        if (recentNotifications.length !== dismissedArray.length) {
            setDismissedChatNotifications(new Set(recentNotifications));
            console.log(`🧹 Cleaned up ${dismissedArray.length - recentNotifications.length} old dismissed chat notifications`);
        }
    }, [currentUser, dismissedChatNotifications]);

    // Save dismissed regular notifications to localStorage whenever it changes
    useEffect(() => {
        if (!currentUser || dismissedNotifications.size === 0) return;
        
        const storageKey = `dismissedNotifications_${currentUser.uid}`;
        const dismissedArray = Array.from(dismissedNotifications);
        localStorage.setItem(storageKey, JSON.stringify(dismissedArray));
    }, [currentUser, dismissedNotifications]);

    // Filter notifications whenever dismissed state changes
    useEffect(() => {
        if (!currentUser) return;
        
        const fetchAndFilterNotifications = async () => {
            try {
                const userNotifications = await getUserNotifications(currentUser.uid, 10);
                const filteredNotifications = userNotifications.filter(
                    notification => !dismissedNotifications.has(notification.id)
                );
                setNotifications(filteredNotifications);
            } catch (error) {
                console.error('Error fetching notifications:', error);
            }
        };

        fetchAndFilterNotifications();
    }, [currentUser, dismissedNotifications]);

    // Chat listener management - ONLY depends on currentUser and userRole
    useEffect(() => {
        if (!currentUser || !userRole) return;

        console.log('🔔 NotificationDropdown: Setting up CHAT listener for user:', currentUser.uid, 'role:', userRole);

        // Clear any existing chat listener first
        if (chatListenerRef.current) {
            console.log('🔔 NotificationDropdown: Clearing existing chat listener');
            chatListenerRef.current();
            chatListenerRef.current = null;
        }

        // Set up real-time chat notifications listener
        const chatsRef = collection(db, 'chats');
        let chatsQuery;

        if (userRole === 'admin') {
            chatsQuery = query(
                chatsRef,
                where('participants', 'array-contains', currentUser.uid),
                limit(20)
            );
        } else {
            chatsQuery = query(
                chatsRef,
                where('participants', 'array-contains', currentUser.uid),
                limit(20)
            );
        }

        chatListenerRef.current = onSnapshot(chatsQuery, (snapshot) => {
            console.log('🔔 NotificationDropdown: Chat listener triggered, total chats:', snapshot.size);
            const chatNotifs = [];
            
            // Convert to array and sort by timestamp in memory
            const chatsArray = [];
            snapshot.forEach((doc) => {
                chatsArray.push({ id: doc.id, ...doc.data() });
            });
            
            // Sort by lastTimestamp in descending order (newest first)
            chatsArray.sort((a, b) => {
                const timeA = a.lastTimestamp?.toDate?.() || new Date(0);
                const timeB = b.lastTimestamp?.toDate?.() || new Date(0);
                return timeB - timeA;
            });
            
            chatsArray.forEach((chatData) => {
                // For admin users, only process chats that are assigned to them OR where assignedAdmin doesn't exist
                if (userRole === 'admin') {
                    const isAssignedToAdmin = chatData.assignedAdmin === currentUser.uid;
                    const hasNoAssignment = !chatData.assignedAdmin;
                    const adminIsParticipant = chatData.participants?.includes(currentUser.uid);
                    const hasAdminRole = chatData.participantRoles?.includes('admin');
                    
                    const shouldShowForAdmin = isAssignedToAdmin || (hasNoAssignment && adminIsParticipant && hasAdminRole);
                    
                    if (!shouldShowForAdmin) {
                        return;
                    }
                }
                
                const lastMessage = chatData.lastMessage;
                
                // Handle both old and new lastMessage formats
                let messageSenderId, messageText, messageTimestamp;
                
                if (typeof lastMessage === 'object' && lastMessage !== null) {
                    messageSenderId = lastMessage.senderId;
                    messageText = lastMessage.text || lastMessage.content;
                    messageTimestamp = lastMessage.timestamp || chatData.lastTimestamp;
                } else if (typeof lastMessage === 'string') {
                    messageText = lastMessage;
                    messageTimestamp = chatData.lastTimestamp;
                    
                    const participants = chatData.participants || [];
                    const otherParticipant = participants.find(id => id !== currentUser.uid);
                    
                    if (otherParticipant) {
                        messageSenderId = otherParticipant;
                    } else {
                        return;
                    }
                } else {
                    return;
                }
                
                // Only show as notification if message is not from current user and is recent
                if (messageText && 
                    messageSenderId !== currentUser.uid && 
                    messageTimestamp) {
                    
                    const messageTime = messageTimestamp?.toDate?.() || new Date(messageTimestamp);
                    const messageKey = `chat_${chatData.id}_${messageTime.getTime()}`;
                    
                    // Get current dismissed state when processing (snapshot closure)
                    const isDismissed = dismissedChatNotifications.has(messageKey);
                    
                    // Only show if message is within 24 hours and not dismissed
                    const now = new Date();
                    const timeDiff = now - messageTime;
                    const isRecent = timeDiff < 24 * 60 * 60 * 1000; // 24 hours
                    
                    if (!isDismissed && isRecent) {
                        // Get sender name with fallbacks
                        let senderName = 'User';
                        
                        if (lastMessage?.senderName && lastMessage.senderName.trim() !== '') {
                            senderName = lastMessage.senderName;
                        } else if (lastMessage?.senderDisplayName && lastMessage.senderDisplayName.trim() !== '') {
                            senderName = lastMessage.senderDisplayName;
                        } else {
                            // Role-based fallback
                            if (userRole === 'admin') {
                                if (lastMessage?.senderRole === 'student') {
                                    senderName = 'Student';
                                } else if (lastMessage?.senderRole === 'parent') {
                                    senderName = 'Parent';
                                }
                            } else {
                                senderName = 'Admin';
                            }
                        }
                        
                        chatNotifs.push({
                            id: messageKey,
                            type: 'chat_message',
                            title: `New message from ${senderName}`,
                            message: messageText.length > 50 ? messageText.substring(0, 50) + '...' : messageText,
                            createdAt: messageTimestamp,
                            read: false,
                            data: {
                                chatId: chatData.id,
                                senderId: messageSenderId,
                                messageId: lastMessage?.id
                            }
                        });
                    }
                }
            });
            
            console.log('🔔 NotificationDropdown: Final chat notifications:', chatNotifs.length);
            setChatNotifications(chatNotifs);
        }, (error) => {
            console.error('🚨 NotificationDropdown: Chat listener error:', error);
            if (error.code === 'failed-precondition') {
                console.warn('⚠️ Firebase index required for chat query. Using fallback approach...');
            }
            setChatNotifications([]);
        });

        return () => {
            // Clear chat listener
            if (chatListenerRef.current) {
                console.log('🔔 NotificationDropdown: Cleaning up chat listener');
                chatListenerRef.current();
                chatListenerRef.current = null;
            }
        };
    }, [currentUser, userRole]); // ONLY depends on currentUser and userRole

    // Regular notifications polling - separate from chat listener
    useEffect(() => {
        if (!currentUser) return;

        console.log('🔔 NotificationDropdown: Setting up notification polling for user:', currentUser.uid);

        const fetchUnreadCountData = async () => {
            try {
                const count = await getUnreadNotificationCount(currentUser.uid);
                setUnreadCount(count);
            } catch (error) {
                console.error('Error fetching unread count:', error);
            }
        };

        // Initial fetch
        fetchUnreadCountData();

        // Set up optimized polling for unread count (every 2 minutes)
        if (notificationIntervalRef.current) {
            clearInterval(notificationIntervalRef.current);
        }
        
        notificationIntervalRef.current = setInterval(() => {
            fetchUnreadCountData();
        }, 120000); // 2 minutes

        return () => {
            // Clear regular notification polling
            if (notificationIntervalRef.current) {
                clearInterval(notificationIntervalRef.current);
                notificationIntervalRef.current = null;
            }
        };
    }, [currentUser]); // Only depends on currentUser

    // Get filtered unread count based on user role (including chat notifications)
    const getFilteredUnreadCount = () => {
        if (!userRole) return unreadCount;
        
        const regularNotifications = notifications.filter(notification => 
            !notification.read && 
            shouldShowNotification(notification) &&
            !dismissedNotifications.has(notification.id)
        );
        
        const chatUnreadCount = chatNotifications.length;
        
        return regularNotifications.length + chatUnreadCount;
    };

    const handleNotificationClick = async (notification) => {
        try {
            console.log('🔔 NotificationDropdown: Handling notification click:', notification.id, notification.type);
            
            // Handle chat notifications differently (they're not stored in DB)
            if (notification.type === 'chat_message') {
                // Mark as dismissed to prevent showing again
                setDismissedChatNotifications(prev => {
                    const newSet = new Set([...prev, notification.id]);
                    console.log('✅ Chat notification dismissed:', notification.id);
                    return newSet;
                });
                
                // Remove from local chat notifications immediately
                setChatNotifications(prev => {
                    const updated = prev.filter(n => n.id !== notification.id);
                    console.log('🔄 Chat notifications updated, remaining:', updated.length);
                    return updated;
                });
                
                handleNotificationAction(notification);
                return;
            }

            // For regular notifications, mark as dismissed when clicked
            setDismissedNotifications(prev => new Set([...prev, notification.id]));
            
            // Remove from local notifications immediately
            setNotifications(prev => prev.filter(n => n.id !== notification.id));

            // Mark regular notifications as read if not already read
            if (!notification.read) {
                await markNotificationAsRead(notification.id);
                setUnreadCount(prev => Math.max(0, prev - 1));
            }

            // Handle different notification types
            handleNotificationAction(notification);
        } catch (error) {
            console.error('❌ Error handling notification click:', error);
        }
    };

    const handleNotificationAction = (notification) => {
        const { type, data } = notification;
        
        switch (type) {
            case 'chat_message':
                // Handle chat notification click
                if (onOpenChat && data.chatId) {
                    setIsOpen(false);
                    onOpenChat(data.chatId);
                } else {
                    // Fallback - navigate to appropriate dashboard
                    setIsOpen(false);
                    if (userRole === 'admin') {
                        navigate('/dashboard-admin');
                    } else {
                        navigate('/dashboard-student');
                    }
                }
                break;
                
            case 'share_university':
                if (data.universityId) {
                    setIsOpen(false);
                    navigate(`/university/${data.universityId}`);
                } else {
                    // Fallback to explore colleges page
                    setIsOpen(false);
                    navigate('/explore-colleges');
                }
                break;
                
            case 'share_scholarship':
                if (data.scholarshipId) {
                    setIsOpen(false);
                    navigate(`/scholarship/${data.scholarshipId}`);
                } else {
                    // Fallback to explore scholarships page
                    setIsOpen(false);
                    navigate('/explore-scholarships');
                }
                break;
                
            case 'parent_response':
                setIsOpen(false);
                // Navigate based on current user role
                if (userRole === 'parent') {
                    navigate('/dashboard-parent');
                } else {
                    navigate('/dashboard-student');
                }
                break;
                
            case 'parent_request':
                // This is handled by accept/reject buttons, but clicking can show more details
                setIsOpen(false);
                if (userRole === 'student') {
                    navigate('/dashboard-student');
                } else {
                    navigate('/dashboard-parent');
                }
                break;
                
            default:
                setIsOpen(false);
                console.log('Unknown notification type:', type);
                break;
        }
    };

    const shouldShowNotification = (notification) => {
        if (!userRole) return true;
        
        const { type } = notification;
        
        switch (type) {
            case 'parent_request':
                return userRole === 'student';
            case 'parent_response':
                return userRole === 'parent';
            case 'share_university':
            case 'share_scholarship':
                return userRole === 'student';
            default:
                return true;
        }
    };

    const handleAcceptParent = async (notification) => {
        try {
            const { data } = notification;
            await sendParentConnectionResponse(
                currentUser.uid,
                data.parentId,
                currentUser.displayName || 'Student',
                true
            );
            
            // Mark as handled
            handleNotificationClick(notification);
        } catch (error) {
            console.error('Error accepting parent request:', error);
        }
    };

    const handleRejectParent = async (notification) => {
        try {
            const { data } = notification;
            await sendParentConnectionResponse(
                currentUser.uid,
                data.parentId,
                currentUser.displayName || 'Student',
                false
            );
            
            // Mark as handled
            handleNotificationClick(notification);
        } catch (error) {
            console.error('Error rejecting parent request:', error);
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

    // Get the icon based on notification type
    const getNotificationIcon = (type) => {
        switch (type) {
            case 'parent_request':
            case 'parent_response':
                return <FaUser className="text-blue-500" />;
            case 'share_university':
                return <FaUniversity className="text-purple-500" />;
            case 'share_scholarship':
                return <FaGraduationCap className="text-green-500" />;
            case 'chat_message':
                return <FaComments className="text-blue-600" />;
            default:
                return <FaBell className="text-gray-500" />;
        }
    };

    // Combine and sort all notifications by timestamp
    const allNotifications = [
        ...notifications.filter(n => shouldShowNotification(n) && !dismissedNotifications.has(n.id)),
        ...chatNotifications
    ].sort((a, b) => {
        const timeA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
        const timeB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
        return timeB - timeA;
    });

    const totalUnreadCount = getFilteredUnreadCount();

    if (!currentUser) return null;

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Notification Bell */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:text-gray-800 transition-colors"
                title="Notifications"
            >
                <FaBell className="w-6 h-6" />
                {totalUnreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {totalUnreadCount > 9 ? '9+' : totalUnreadCount}
                    </span>
                )}
            </button>

            {/* Notifications Dropdown */}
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
                        {loading ? (
                            <div className="p-4 text-center text-gray-500">
                                Loading notifications...
                            </div>
                        ) : allNotifications.length === 0 ? (
                            <div className="p-4 text-center text-gray-500">
                                No new notifications
                            </div>
                        ) : (
                            allNotifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                                        !notification.read ? 'bg-blue-50' : ''
                                    }`}
                                    onClick={() => handleNotificationClick(notification)}
                                >
                                    <div className="flex items-start space-x-3">
                                        <div className="flex-shrink-0 mt-1">
                                            {getNotificationIcon(notification.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {notification.title}
                                            </p>
                                            <p className="text-sm text-gray-600 mt-1">
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {formatTimeAgo(notification.createdAt)}
                                            </p>
                                            
                                            {/* Parent request buttons */}
                                            {notification.type === 'parent_request' && (
                                                <div className="flex space-x-2 mt-2">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleAcceptParent(notification);
                                                        }}
                                                        className="flex items-center space-x-1 px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600"
                                                    >
                                                        <FaCheck className="w-3 h-3" />
                                                        <span>Accept</span>
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRejectParent(notification);
                                                        }}
                                                        className="flex items-center space-x-1 px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                                                    >
                                                        <FaTimes className="w-3 h-3" />
                                                        <span>Decline</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        {notification.type === 'share_university' || notification.type === 'share_scholarship' ? (
                                            <FaExternalLinkAlt className="text-gray-400 w-4 h-4 mt-1" />
                                        ) : !notification.read ? (
                                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                                        ) : null}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
