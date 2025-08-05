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

    // Load dismissed chat notifications from localStorage on component mount
    useEffect(() => {
        if (!currentUser) return;
        
        const storageKey = `dismissedChatNotifications_${currentUser.uid}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                const dismissedArray = JSON.parse(saved);
                setDismissedChatNotifications(new Set(dismissedArray));
            } catch (error) {
                console.error('Error loading dismissed notifications:', error);
            }
        }
    }, [currentUser]);

    // Load dismissed regular notifications from localStorage on component mount
    useEffect(() => {
        if (!currentUser) return;
        
        const storageKey = `dismissedNotifications_${currentUser.uid}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            try {
                const dismissedArray = JSON.parse(saved);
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

    // Fetch notifications when user is available
    useEffect(() => {
        const fetchNotificationsData = async () => {
            if (!currentUser) return;
            
            try {
                const userNotifications = await getUserNotifications(currentUser.uid, 10);
                // Filter out dismissed notifications
                const filteredNotifications = userNotifications.filter(
                    notification => !dismissedNotifications.has(notification.id)
                );
                setNotifications(filteredNotifications);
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
    }, [currentUser, dismissedNotifications]);

    // Chat notifications listener
    useEffect(() => {
        if (!currentUser) return;

        let cleanup = [];

        // Different queries based on user role
        const chatsRef = collection(db, 'chats');
        let chatsQuery;

        if (userRole === 'admin') {
            // For admin: get all chats where they are participants
            // We'll filter by assignedAdmin in the snapshot handler
            chatsQuery = query(
                chatsRef,
                where('participants', 'array-contains', currentUser.uid),
                limit(20)
            );
        } else {
            // For student/parent: get chats where they are participants
            chatsQuery = query(
                chatsRef,
                where('participants', 'array-contains', currentUser.uid),
                limit(20)
            );
        }

        console.log('🔔 NotificationDropdown: Setting up chat listener for user:', currentUser.uid, 'role:', userRole);

        const unsubscribeChats = onSnapshot(chatsQuery, (snapshot) => {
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
                
                // For admin users, only process chats that are assigned to them OR where assignedAdmin doesn't exist (backward compatibility)
                if (userRole === 'admin') {
                    const isAssignedToAdmin = chatData.assignedAdmin === currentUser.uid;
                    const hasNoAssignment = !chatData.assignedAdmin; // Backward compatibility
                    const adminIsParticipant = chatData.participants?.includes(currentUser.uid);
                    const hasAdminRole = chatData.participantRoles?.includes('admin');
                    
                    // Show notification if: assigned to admin OR (no assignment AND admin is participant with admin role)
                    const shouldShowForAdmin = isAssignedToAdmin || (hasNoAssignment && adminIsParticipant && hasAdminRole);
                    
                    if (!shouldShowForAdmin) {
                        console.log('⏭️ Skipping non-assigned chat for admin:', chatData.id, {
                            assignedAdmin: chatData.assignedAdmin,
                            currentAdmin: currentUser.uid,
                            isAssigned: isAssignedToAdmin,
                            hasNoAssignment: hasNoAssignment
                        });
                        return;
                    }
                }
                
                const lastMessage = chatData.lastMessage;
                
                console.log('🔍 Analyzing chat:', chatData.id, {
                    lastMessage: lastMessage,
                    messageType: typeof lastMessage,
                    senderId: lastMessage?.senderId,
                    currentUserId: currentUser.uid,
                    userRole: userRole,
                    assignedAdmin: chatData.assignedAdmin,
                    participants: chatData.participants
                });
                
                // Handle both old and new lastMessage formats
                let messageSenderId, messageText, messageTimestamp;
                
                if (typeof lastMessage === 'object' && lastMessage !== null) {
                    // New format: lastMessage is an object
                    messageSenderId = lastMessage.senderId;
                    messageText = lastMessage.text || lastMessage.content;
                    messageTimestamp = lastMessage.timestamp || chatData.lastTimestamp;
                } else if (typeof lastMessage === 'string') {
                    // Old format: lastMessage is a string - need to determine sender differently
                    messageText = lastMessage;
                    messageTimestamp = chatData.lastTimestamp;
                    
                    // For old format, check if the current user is NOT the last person to update the chat
                    // This is a heuristic - if there are 2 participants and one is current user,
                    // assume the message is from the other participant
                    const participants = chatData.participants || [];
                    const otherParticipant = participants.find(id => id !== currentUser.uid);
                    
                    if (otherParticipant) {
                        messageSenderId = otherParticipant; // Assume message is from other participant
                    } else {
                        console.log('⚠️ Cannot determine sender for old format message in chat:', chatData.id);
                        return; // Skip if we can't determine sender
                    }
                } else {
                    console.log('⚠️ Invalid lastMessage format in chat:', chatData.id, lastMessage);
                    return;
                }
                
                // Only show as notification if:
                // 1. There's a message
                // 2. Message is not from current user (if we can determine sender)
                // 3. Chat has recent activity
                if (messageText && 
                    messageSenderId !== currentUser.uid && 
                    messageTimestamp) {
                    
                    // For new messages: create a more specific ID based on message timestamp or content
                    // This ensures new messages from the same chat can be shown again
                    const messageTime = messageTimestamp?.toDate?.() || new Date(messageTimestamp);
                    const messageKey = `chat_${chatData.id}_${messageTime.getTime()}`;
                    const specificNotificationDismissed = dismissedChatNotifications.has(messageKey);
                    
                    // Only show notification if this specific message hasn't been dismissed
                    // and the message is relatively recent (within 24 hours)
                    const now = new Date();
                    const timeDiff = now - messageTime;
                    const isRecent = timeDiff < 24 * 60 * 60 * 1000; // 24 hours
                    
                    const shouldShow = !specificNotificationDismissed && isRecent;
                    
                    if (shouldShow) {
                        console.log('✅ Adding chat notification for:', chatData.id, {
                            messageKey,
                            messageTime: messageTime.toLocaleString(),
                            senderCheck: `${messageSenderId} !== ${currentUser.uid}`
                        });
                        
                        // Get sender name with priority: actual name -> role-based name -> fallback
                        let senderName = 'User';
                        
                        // Try to get actual sender name from lastMessage
                        if (lastMessage?.senderName && lastMessage.senderName.trim() !== '') {
                            senderName = lastMessage.senderName;
                        } else if (lastMessage?.senderDisplayName && lastMessage.senderDisplayName.trim() !== '') {
                            senderName = lastMessage.senderDisplayName;
                        } else {
                            // Fallback to role-based names
                            if (userRole === 'admin') {
                                // Admin sees message from student/parent
                                if (lastMessage?.senderRole === 'student') {
                                    senderName = 'Student';
                                } else if (lastMessage?.senderRole === 'parent') {
                                    senderName = 'Parent';
                                } else {
                                    senderName = 'User';
                                }
                            } else {
                                // Student/parent sees message from admin
                                senderName = 'Admin';
                            }
                        }
                        
                        chatNotifs.push({
                            id: messageKey, // Use message-specific key instead of just chat ID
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
                    } else {
                        console.log('⏭️ Skipping chat notification for:', chatData.id, {
                            reason: specificNotificationDismissed ? 'Already dismissed' : 
                                   !isRecent ? 'Too old' : 'Unknown',
                            messageAge: timeDiff ? `${Math.round(timeDiff / 60000)} minutes` : 'unknown',
                            messageKey
                        });
                    }
                } else {
                    console.log('⏭️ Skipping chat notification for:', chatData.id, {
                        reason: !messageText ? 'No message text' : 
                               messageSenderId === currentUser.uid ? 'Message from current user' :
                               !messageTimestamp ? 'No timestamp' : 'Unknown'
                    });
                }
            });
            
            console.log('🔔 NotificationDropdown: Final chat notifications:', chatNotifs.length);
            setChatNotifications(chatNotifs);
        }, (error) => {
            console.error('🚨 NotificationDropdown: Chat listener error:', error);
            if (error.code === 'failed-precondition') {
                console.warn('⚠️ Firebase index required for chat query. Using fallback approach...');
                // Fallback: clear chat notifications to prevent crashes
                setChatNotifications([]);
            } else {
                console.error('🚨 Unexpected chat listener error:', error);
                setChatNotifications([]);
            }
        });

        cleanup.push(unsubscribeChats);

        return () => {
            cleanup.forEach(unsub => unsub());
        };
    }, [currentUser, userRole, dismissedChatNotifications]);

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
                navigate('/dashboard-student');
                break;
                
            default:
                console.log('Unknown notification type:', type);
                // Default action - navigate to appropriate dashboard based on user role
                setIsOpen(false);
                if (userRole === 'parent') {
                    navigate('/dashboard-parent');
                } else if (userRole === 'admin') {
                    navigate('/dashboard-admin');
                } else {
                    navigate('/dashboard-student');
                }
        }
    };

    // Function to check if notification should be displayed for current user role
    const shouldShowNotification = (notification) => {
        const { type } = notification;
        
        // Admin can see all notifications
        if (userRole === 'admin') {
            return true;
        }
        
        // Role-based notification filtering
        switch (type) {
            case 'parent_request':
                // Only students should see parent connection requests
                return userRole === 'student';
                
            case 'parent_response':
                // Only parents should see responses to their connection requests
                return userRole === 'parent';
                
            case 'share_university':
            case 'share_scholarship':
                // Both students and parents can see shared content
                return userRole === 'student' || userRole === 'parent';
                
            default:
                // Default: show to all users
                return true;
        }
    };

    const handleDeleteNotification = async (notificationId, event) => {
        // Prevent triggering the notification click event
        event.stopPropagation();
        
        try {
            setLoading(true);
            console.log('🗑️ NotificationDropdown: Deleting notification:', notificationId);
            
            // Check if it's a chat notification (contains chat_ prefix)
            if (notificationId.includes('chat_')) {
                // For chat notifications, mark as dismissed permanently and remove from local state
                setDismissedChatNotifications(prev => {
                    const newSet = new Set([...prev, notificationId]);
                    console.log('✅ Chat notification deleted and dismissed permanently:', notificationId);
                    return newSet;
                });
                
                setChatNotifications(prev => {
                    const updated = prev.filter(n => n.id !== notificationId);
                    console.log('🔄 Chat notifications after deletion:', updated.length);
                    return updated;
                });
                return;
            }
            
            // For regular notifications, mark as dismissed permanently
            setDismissedNotifications(prev => new Set([...prev, notificationId]));
            
            // Delete regular notification from Firestore
            await deleteDoc(doc(db, 'notifications', notificationId));
            
            // Update local state
            setNotifications(prev => prev.filter(n => n.id !== notificationId));
            
            // Update unread count if the deleted notification was unread
            const deletedNotification = notifications.find(n => n.id === notificationId);
            if (deletedNotification && !deletedNotification.read) {
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
            
            console.log('✅ Regular notification deleted and dismissed permanently:', notificationId);
        } catch (error) {
            console.error('❌ Error deleting notification:', error);
        } finally {
            setLoading(false);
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
            
            // Mark as dismissed so it won't appear again
            setDismissedNotifications(prev => new Set([...prev, notification.id]));
            
            // Remove from local state
            setNotifications(prev => prev.filter(n => n.id !== notification.id));
            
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
            case 'chat_message':
                return <FaComments className="text-orange-500" />;
            default:
                return <FaBell className="text-gray-500" />;
        }
    };

    if (!currentUser) return null;

    return (
        <div className="relative mr-3" ref={dropdownRef}>
            {/* Notification Bell */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
                <FaBell className="w-6 h-6" />
                {getFilteredUnreadCount() > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {getFilteredUnreadCount() > 9 ? '9+' : getFilteredUnreadCount()}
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
                        {(() => {
                            const regularNotifications = notifications.filter(notification => shouldShowNotification(notification));
                            const allNotifications = [...chatNotifications, ...regularNotifications].sort((a, b) => {
                                const timeA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
                                const timeB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
                                return timeB - timeA; // Sort by newest first
                            });
                            
                            return allNotifications.length === 0 ? (
                                <div className="px-4 py-8 text-center text-gray-500">
                                    <FaBell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                    <p>No notifications yet</p>
                                    {userRole === 'student' && (
                                        <p className="text-xs mt-1">
                                            Connect with parents to receive shared universities and scholarships
                                        </p>
                                    )}
                                    {userRole === 'parent' && (
                                        <p className="text-xs mt-1">
                                            Send connection requests to students to share recommendations
                                        </p>
                                    )}
                                </div>
                            ) : (
                                allNotifications.map((notification) => (
                                    <div
                                        key={notification.id}
                                        className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer ${
                                            !notification.read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                                        }`}
                                        onClick={() => handleNotificationClick(notification)}
                                    >
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 mt-1">
                                            {getNotificationIcon(notification.type)}
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between">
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
                                                </div>
                                                
                                                {/* Delete button */}
                                                <button
                                                    onClick={(e) => handleDeleteNotification(notification.id, e)}
                                                    disabled={loading}
                                                    className="flex-shrink-0 ml-2 p-1 text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                                                    title="Delete notification"
                                                    aria-label="Delete notification"
                                                >
                                                    <FaTimes className="w-3 h-3" />
                                                </button>
                                            </div>

                                            {/* Parent Request Actions */}
                                            {notification.type === 'parent_request' && !notification.read && (
                                                <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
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
                                                <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                                                    <button
                                                        onClick={() => handleNotificationClick(notification)}
                                                        className="flex items-center gap-1 text-blue-500 hover:text-blue-700 text-xs"
                                                    >
                                                        <FaExternalLinkAlt className="w-3 h-3" />
                                                        View Details
                                                    </button>
                                                </div>
                                            )}

                                            {/* Chat message action button */}
                                            {notification.type === 'chat_message' && (
                                                <div className="mt-1" onClick={(e) => e.stopPropagation()}>
                                                    <button
                                                        onClick={() => handleNotificationClick(notification)}
                                                        className="flex items-center gap-1 text-orange-500 hover:text-orange-700 text-xs"
                                                    >
                                                        <FaComments className="w-3 h-3" />
                                                        Open Chat
                                                    </button>
                                                </div>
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
                        );
                    })()}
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
