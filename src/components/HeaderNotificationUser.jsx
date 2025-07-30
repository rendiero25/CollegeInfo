import { useState, useEffect } from 'react';
import { FaComments, FaTimes } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { 
    collection, 
    onSnapshot, 
    query, 
    where,
    orderBy,
    limit,
    updateDoc,
    doc
} from 'firebase/firestore';
import { db } from '../firebase/config';

const HeaderNotificationUser = ({ onOpenChat }) => {
    const { currentUser, userRole } = useAuth();
    const [chatNotifications, setChatNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!currentUser || userRole === 'admin') return;

        console.log('🔔 HeaderNotificationUser: Setting up real-time listeners for user:', currentUser.uid);
        
        let cleanup = [];
        let messageListeners = new Map(); // Track individual message listeners

        // Listen to all chats where user is a participant
        const chatsRef = collection(db, 'chats');
        const chatsQuery = query(
            chatsRef,
            where('participants', 'array-contains', currentUser.uid)
        );

        const unsubscribeChats = onSnapshot(chatsQuery, (snapshot) => {
            console.log(`🔔 HeaderNotificationUser: Found ${snapshot.size} chats for user`);
            
            // Clear existing message listeners first
            messageListeners.forEach((unsubscribe, chatId) => {
                console.log(`🧹 Cleaning up old listener for chat: ${chatId}`);
                unsubscribe();
            });
            messageListeners.clear();

            // Process each chat and set up message listeners
            snapshot.forEach((chatDoc) => {
                const chatId = chatDoc.id;
                console.log(`🔔 Setting up message listener for chat: ${chatId}`);

                // Listen to messages in this specific chat
                const messagesRef = collection(db, 'chats', chatId, 'messages');
                const messagesQuery = query(
                    messagesRef,
                    orderBy('timestamp', 'desc'),
                    limit(5) // Limit to recent messages for performance
                );

                const unsubscribeMessages = onSnapshot(messagesQuery, (messageSnapshot) => {
                    console.log(`🔔 Message update in chat ${chatId}: ${messageSnapshot.size} messages`);
                    
                    // Find unseen messages from admin (not from current user)
                    const unseenAdminMessages = [];
                    messageSnapshot.forEach((messageDoc) => {
                        const messageData = messageDoc.data();
                        const isFromAdmin = messageData.senderId !== currentUser.uid;
                        const isUnseen = messageData.seen === false;
                        
                        console.log(`   Message ${messageDoc.id}: fromAdmin=${isFromAdmin}, unseen=${isUnseen}, content="${messageData.content?.substring(0, 20)}..."`);
                        
                        if (isFromAdmin && isUnseen) {
                            unseenAdminMessages.push({
                                id: `${chatId}_${messageDoc.id}`,
                                chatId,
                                messageId: messageDoc.id,
                                type: 'chat',
                                title: 'New message from Admin',
                                message: messageData.content.length > 50 
                                    ? messageData.content.substring(0, 50) + '...' 
                                    : messageData.content,
                                senderName: messageData.senderName || 'Admin',
                                timestamp: messageData.timestamp,
                                fullContent: messageData.content
                            });
                        }
                    });

                    console.log(`   Found ${unseenAdminMessages.length} unseen admin messages in chat ${chatId}`);

                    // Update notifications state immediately with current chat's messages
                    setChatNotifications(prevNotifications => {
                        // Remove old notifications from this chat
                        const filteredNotifications = prevNotifications.filter(
                            notification => notification.chatId !== chatId
                        );
                        
                        // Add new notifications from this chat
                        const updatedNotifications = [...filteredNotifications, ...unseenAdminMessages];
                        
                        console.log(`🔔 Updated notifications: ${updatedNotifications.length} total (${unseenAdminMessages.length} from chat ${chatId})`);
                        
                        return updatedNotifications;
                    });
                }, (error) => {
                    console.error(`❌ Error in message listener for chat ${chatId}:`, error);
                });

                // Store the listener for cleanup
                messageListeners.set(chatId, unsubscribeMessages);
                cleanup.push(unsubscribeMessages);
            });
        }, (error) => {
            console.error('❌ Error in chat listener for user notifications:', error);
        });

        cleanup.push(unsubscribeChats);

        return () => {
            console.log('🧹 HeaderNotificationUser: Cleaning up all listeners');
            cleanup.forEach(unsub => unsub());
            messageListeners.clear();
        };
    }, [currentUser, userRole]);

    const handleNotificationClick = async (notification) => {
        console.log('🔔 HeaderNotificationUser: Notification clicked:', notification.id);
        
        try {
            // Mark the message as seen in Firestore immediately
            const messageRef = doc(db, 'chats', notification.chatId, 'messages', notification.messageId);
            await updateDoc(messageRef, { seen: true });
            
            console.log('✅ Message marked as seen:', notification.messageId);
            
            // Remove this specific notification from local state immediately
            setChatNotifications(prev => {
                const updated = prev.filter(n => n.id !== notification.id);
                console.log(`🔔 Removed notification ${notification.id}, ${updated.length} remaining`);
                return updated;
            });
            
            // Close notification dropdown first
            setIsOpen(false);
            
            // Open chat widget with a small delay to prevent conflicts
            setTimeout(() => {
                console.log('🔔 Opening chat widget for chat:', notification.chatId);
                if (onOpenChat) {
                    onOpenChat(notification.chatId);
                }
            }, 150); // Slightly longer delay to ensure state updates complete
            
        } catch (error) {
            console.error('❌ Error handling notification click:', error);
            
            // Still remove from local state and proceed with opening chat
            setChatNotifications(prev => prev.filter(n => n.id !== notification.id));
            setIsOpen(false);
            
            setTimeout(() => {
                if (onOpenChat) {
                    onOpenChat(notification.chatId);
                }
            }, 150);
        }
    };

    const handleRemoveNotification = async (e, notification) => {
        e.stopPropagation(); // Prevent triggering the notification click
        
        console.log('🔔 HeaderNotificationUser: Removing notification:', notification.id);
        
        try {
            // Mark the message as seen in Firestore
            const messageRef = doc(db, 'chats', notification.chatId, 'messages', notification.messageId);
            await updateDoc(messageRef, { seen: true });
            
            console.log('✅ Message marked as seen via remove:', notification.messageId);
            
            // Remove this notification from local state immediately
            setChatNotifications(prev => {
                const updated = prev.filter(n => n.id !== notification.id);
                console.log(`🔔 Removed notification ${notification.id} via close button, ${updated.length} remaining`);
                return updated;
            });
            
        } catch (error) {
            console.error('❌ Error removing notification:', error);
            
            // Still remove from local state even if Firestore update fails
            setChatNotifications(prev => {
                const updated = prev.filter(n => n.id !== notification.id);
                console.log(`🔔 Force removed notification ${notification.id} due to error, ${updated.length} remaining`);
                return updated;
            });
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

    // Only show for non-admin users
    if (!currentUser || userRole === 'admin') return null;

    return (
        <div className="relative">
            {/* Chat Notification Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-600 hover:text-gray-800 transition-colors"
                title="Chat Messages"
            >
                <FaComments className="w-6 h-6" />
                {chatNotifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {chatNotifications.length > 9 ? '9+' : chatNotifications.length}
                    </span>
                )}
            </button>

            {/* Chat Notifications Dropdown */}
            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-800">Chat Messages</h3>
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
                        {chatNotifications.length === 0 ? (
                            <div className="px-4 py-8 text-center text-gray-500">
                                <FaComments className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                <p>No new chat messages</p>
                                <p className="text-xs mt-1">
                                    Use the chat button to start a conversation with admin
                                </p>
                            </div>
                        ) : (
                            chatNotifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() => handleNotificationClick(notification)}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 mt-1">
                                            <FaComments className="text-green-500" />
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-gray-800 truncate">
                                                {notification.title}
                                            </h4>
                                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                "{notification.message}"
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                {formatTimeAgo(notification.timestamp)}
                                            </p>
                                        </div>

                                        <div className="flex-shrink-0 flex items-center gap-2">
                                            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                            <button
                                                onClick={(e) => handleRemoveNotification(e, notification)}
                                                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                                title="Mark as read"
                                            >
                                                <FaTimes className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    {chatNotifications.length > 0 && (
                        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                    if (onOpenChat) {
                                        onOpenChat();
                                    }
                                }}
                                className="w-full text-center text-sm text-blue-500 hover:text-blue-700"
                            >
                                Open chat
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HeaderNotificationUser;
