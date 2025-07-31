import { useState, useEffect, useRef, useCallback } from 'react';
import { FaComments, FaTimes, FaPaperPlane } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { 
    collection, 
    doc, 
    addDoc, 
    onSnapshot, 
    query, 
    orderBy, 
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
    limit,
    getDocs
} from 'firebase/firestore';
import { db } from '../firebase/config';

const ChatWidget = ({ forceOpen = false, onOpenChange }) => {
    const { currentUser, userRole } = useAuth();
    const [isOpen, setIsOpen] = useState(forceOpen);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [chatId, setChatId] = useState(null);
    const messagesEndRef = useRef(null);

    // Handle external open/close control - prevent loops
    useEffect(() => {
        setIsOpen(forceOpen);
    }, [forceOpen]);

    // Notify parent component when open state changes (with debouncing to prevent loops)
    useEffect(() => {
        if (onOpenChange) {
            // Use requestAnimationFrame to prevent immediate loops
            const rafId = requestAnimationFrame(() => {
                onOpenChange(isOpen);
            });
            
            return () => cancelAnimationFrame(rafId);
        }
    }, [isOpen, onOpenChange]);

    // Auto scroll to bottom when new messages arrive
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initialize or get existing chat
    useEffect(() => {
        const initializeChat = async () => {
            if (!currentUser) return;

            try {
                // Find existing chat between user and admin
                const chatsRef = collection(db, 'chats');
                const q = query(
                    chatsRef,
                    where('participants', 'array-contains', currentUser.uid)
                );
                
                const querySnapshot = await getDocs(q);
                let existingChatId = null;

                querySnapshot.forEach((doc) => {
                    const chatData = doc.data();
                    // Check if this chat involves an admin
                    if (chatData.participants.some(p => p.includes('admin') || chatData.participantRoles?.includes('admin'))) {
                        existingChatId = doc.id;
                    }
                });

                if (existingChatId) {
                    console.log('✅ ChatWidget: Found existing chat:', existingChatId);
                    setChatId(existingChatId);
                } else {
                    // Create new chat with admin user
                    console.log('🔥 ChatWidget: Creating new chat with admin...');
                    
                    // Find admin users from 'users' collection with role 'admin'
                    const usersRef = collection(db, 'users');
                    const adminQuery = query(usersRef, where('role', '==', 'admin'), limit(1));
                    const adminSnapshot = await getDocs(adminQuery);
                    
                    if (!adminSnapshot.empty) {
                        const firstAdmin = adminSnapshot.docs[0];
                        const adminId = firstAdmin.id;
                        const adminData = firstAdmin.data();
                        
                        console.log('🔥 ChatWidget: Found admin:', {
                            id: adminId,
                            email: adminData.email,
                            role: adminData.role
                        });
                        
                        const newChatRef = doc(collection(db, 'chats'));
                        await setDoc(newChatRef, {
                            participants: [currentUser.uid, adminId],
                            participantRoles: [userRole || 'student', 'admin'],
                            lastMessage: '',
                            lastTimestamp: serverTimestamp(),
                            createdAt: serverTimestamp()
                        });
                        
                        setChatId(newChatRef.id);
                        console.log('✅ ChatWidget: New chat created:', {
                            chatId: newChatRef.id,
                            participants: [currentUser.uid, adminId],
                            participantRoles: [userRole || 'student', 'admin']
                        });
                    } else {
                        console.error('❌ ChatWidget: No admin users found in database');
                        console.log('💡 Make sure there is a user with role="admin" in /users collection');
                    }
                }
            } catch (error) {
                console.error('❌ Error initializing chat:', error);
            }
        };

        if (currentUser && isOpen) {
            initializeChat();
        }
    }, [currentUser, userRole, isOpen]);

    // Mark messages as seen
    const markMessagesAsSeen = useCallback(async (messagesData) => {
        if (!currentUser || !chatId) return;

        const unseenMessages = messagesData.filter(
            msg => msg.senderId !== currentUser.uid && !msg.seen
        );

        for (const message of unseenMessages) {
            try {
                const messageRef = doc(db, 'chats', chatId, 'messages', message.id);
                await updateDoc(messageRef, { seen: true });
            } catch (error) {
                console.error('❌ Error marking message as seen:', error);
            }
        }
    }, [currentUser, chatId]);

    // Listen to messages in real-time
    useEffect(() => {
        if (!chatId) return;

        const messagesRef = collection(db, 'chats', chatId, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const messagesData = [];
            snapshot.forEach((doc) => {
                messagesData.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            setMessages(messagesData);

            // Mark messages as seen when chat is open
            if (isOpen) {
                markMessagesAsSeen(messagesData);
            }
        });

        return () => unsubscribe();
    }, [chatId, isOpen, markMessagesAsSeen]);

    // Send message
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUser || !chatId) return;

        setLoading(true);
        try {
            const messagesRef = collection(db, 'chats', chatId, 'messages');
            const messageData = {
                senderId: currentUser.uid,
                senderName: currentUser.displayName || currentUser.email,
                senderRole: userRole || 'student',
                content: newMessage.trim(),
                timestamp: serverTimestamp(),
                seen: false
            };
            
            await addDoc(messagesRef, messageData);

            // Update last message in chat document with complete message object
            const chatRef = doc(db, 'chats', chatId);
            await updateDoc(chatRef, {
                lastMessage: {
                    senderId: currentUser.uid,
                    senderName: currentUser.displayName || currentUser.email,
                    text: newMessage.trim(),
                    timestamp: serverTimestamp(),
                    readBy: [] // Initialize as empty array
                },
                lastTimestamp: serverTimestamp(),
                updatedAt: serverTimestamp()
            });

            setNewMessage('');
        } catch (error) {
            console.error('❌ Error sending message:', error);
        } finally {
            setLoading(false);
        }
    };

    // Format timestamp
    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Don't show ChatWidget for admin users
    if (!currentUser || userRole === 'admin') return null;

    return (
        <>
            {/* Chat Button */}
            <button
                onClick={() => {
                    const newState = !isOpen;
                    setIsOpen(newState);
                }}
                className="fixed bottom-6 right-6 z-50 bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110"
                title="Chat with Admin"
            >
                <FaComments className="w-6 h-6" />
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-20 right-6 z-50 w-80 h-96 bg-white rounded-lg shadow-xl border border-gray-200 transform transition-all duration-300 animate-slide-up">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 bg-blue-500 text-white rounded-t-lg">
                        <div className="flex items-center gap-2">
                            <FaComments className="w-5 h-5" />
                            <h3 className="font-semibold">Chat with Admin</h3>
                        </div>
                        <button
                            onClick={() => {
                                setIsOpen(false);
                            }}
                            className="text-white hover:text-gray-200 transition-colors"
                        >
                            <FaTimes className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 p-4 h-64 overflow-y-auto bg-gray-50">
                        {messages.length === 0 ? (
                            <div className="text-center text-gray-500 py-8">
                                <FaComments className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                <p>Start a conversation!</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {messages.map((message) => (
                                    <div
                                        key={message.id}
                                        className={`flex ${
                                            message.senderId === currentUser.uid
                                                ? 'justify-end'
                                                : 'justify-start'
                                        }`}
                                    >
                                        <div
                                            className={`max-w-xs px-3 py-2 rounded-lg ${
                                                message.senderId === currentUser.uid
                                                    ? 'bg-blue-500 text-white'
                                                    : 'bg-white text-gray-800 border'
                                            }`}
                                        >
                                            <p className="text-sm">{message.content}</p>
                                            <p
                                                className={`text-xs mt-1 ${
                                                    message.senderId === currentUser.uid
                                                        ? 'text-blue-100'
                                                        : 'text-gray-500'
                                                }`}
                                            >
                                                {formatTime(message.timestamp)}
                                                {message.senderId === currentUser.uid && (
                                                    <span className="ml-1">
                                                        {message.seen ? '✓✓' : '✓'}
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                        )}
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSendMessage} className="p-4 border-t">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                disabled={loading}
                            />
                            <button
                                type="submit"
                                disabled={loading || !newMessage.trim()}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <FaPaperPlane className="w-4 h-4" />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
};

export default ChatWidget;
