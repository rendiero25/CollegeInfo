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

const HeaderNotification = () => {
    const { currentUser, userRole } = useAuth();
    const [chatNotifications, setChatNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!currentUser || userRole !== 'admin') return;

        let cleanup = [];

        // Listen to all chats where admin is a participant
        const chatsRef = collection(db, 'chats');
        const chatsQuery = query(
            chatsRef,
            where('participants', 'array-contains', currentUser.uid)
        );

        const unsubscribeChats = onSnapshot(chatsQuery, (snapshot) => {
            const chatPromises = [];

            snapshot.forEach((chatDoc) => {
                const chatId = chatDoc.id;

                // Listen to messages in each chat - simplified query to avoid composite index
                const messagesRef = collection(db, 'chats', chatId, 'messages');
                const messagesQuery = query(
                    messagesRef,
                    orderBy('timestamp', 'desc'),
                    limit(10) // Get more messages to filter in application code
                );

                const messagePromise = new Promise((resolve) => {
                    const unsubscribeMessages = onSnapshot(messagesQuery, (messageSnapshot) => {
                        // Filter messages in application code: unseen + not from admin
                        const userMessages = messageSnapshot.docs.filter(doc => {
                            const data = doc.data();
                            return data.senderId !== currentUser.uid && data.seen === false;
                        });
                        
                        if (userMessages.length > 0) {
                            const latestMessage = userMessages[0]; // Get the first (latest) user message
                            const messageData = latestMessage.data();
                            
                            resolve({
                                id: `${chatId}_${latestMessage.id}`,
                                chatId,
                                messageId: latestMessage.id,
                                type: 'chat',
                                title: 'New message from User',
                                message: messageData.content.length > 50 
                                    ? messageData.content.substring(0, 50) + '...' 
                                    : messageData.content,
                                senderName: messageData.senderName || 'User',
                                timestamp: messageData.timestamp,
                                unsubscribe: unsubscribeMessages
                            });
                        } else {
                            resolve(null);
                        }
                    });
                    
                    cleanup.push(unsubscribeMessages);
                });

                chatPromises.push(messagePromise);
            });

            // Resolve all promises and filter out null values
            Promise.all(chatPromises).then((notifications) => {
                const validNotifications = notifications.filter(n => n !== null);
                setChatNotifications(validNotifications);
            });
        });

        cleanup.push(unsubscribeChats);

        return () => {
            cleanup.forEach(unsub => unsub());
        };
    }, [currentUser, userRole]);

    const handleNotificationClick = async (notification) => {
        try {
            // Mark the message as seen in Firestore
            const messageRef = doc(db, 'chats', notification.chatId, 'messages', notification.messageId);
            await updateDoc(messageRef, { seen: true });
            
            // Remove this notification from local state
            setChatNotifications(prev => 
                prev.filter(n => n.id !== notification.id)
            );
            
            // Close notification dropdown
            setIsOpen(false);
            
            // You can implement navigation to admin chat panel here
            console.log('Opening chat:', notification.chatId);
            
            // For now, we'll just log the action
            // In a real implementation, you might navigate to:
            // navigate(`/admin/chat/${notification.chatId}`);
        } catch (error) {
            console.error('❌ Error marking message as seen:', error);
            
            // Still proceed with closing dropdown
            setIsOpen(false);
        }
    };

    const handleRemoveNotification = async (e, notification) => {
        e.stopPropagation(); // Prevent triggering the notification click
        
        try {
            // Mark the message as seen in Firestore
            const messageRef = doc(db, 'chats', notification.chatId, 'messages', notification.messageId);
            await updateDoc(messageRef, { seen: true });
            
            // Remove this notification from local state
            setChatNotifications(prev => 
                prev.filter(n => n.id !== notification.id)
            );
        } catch (error) {
            console.error('❌ Error removing notification:', error);
            
            // Still remove from local state even if Firestore update fails
            setChatNotifications(prev => 
                prev.filter(n => n.id !== notification.id)
            );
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

    // Only show for admin users
    if (!currentUser || userRole !== 'admin') return null;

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
                                            <FaComments className="text-blue-500" />
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-gray-800 truncate">
                                                {notification.title}
                                            </h4>
                                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                From: {notification.senderName}
                                            </p>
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
                                    // Navigate to admin chat panel
                                    // navigate('/admin/chats');
                                }}
                                className="w-full text-center text-sm text-blue-500 hover:text-blue-700"
                            >
                                View all chats
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default HeaderNotification;
