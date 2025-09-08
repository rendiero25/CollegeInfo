import { useState, useEffect, useRef, useCallback } from 'react';
import { FaComments, FaTimes, FaPaperPlane, FaUser, FaChevronDown, FaUserCog } from 'react-icons/fa';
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
    const [availableAdmins, setAvailableAdmins] = useState([]);
    const [selectedAdmin, setSelectedAdmin] = useState(null);
    const [showAdminDropdown, setShowAdminDropdown] = useState(false);
    const [needsAdminSelection, setNeedsAdminSelection] = useState(false);
    const [existingChats, setExistingChats] = useState([]); // Store all existing chats
    const [showAdminSwitcher, setShowAdminSwitcher] = useState(false);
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

    // Load available admins
    useEffect(() => {
        const loadAdmins = async () => {
            if (!currentUser) return;

            try {
                const usersRef = collection(db, 'users');
                const adminQuery = query(usersRef, where('role', '==', 'admin'));
                const adminSnapshot = await getDocs(adminQuery);
                
                const admins = [];
                adminSnapshot.forEach((doc) => {
                    const adminData = doc.data();
                    admins.push({
                        id: doc.id,
                        displayName: adminData.displayName || adminData.email,
                        email: adminData.email,
                        role: adminData.role
                    });
                });
                
                console.log('🔍 ChatWidget: Available admins:', admins);
                setAvailableAdmins(admins);
                
                // If no existing chat, show admin selection
                if (admins.length > 1) {
                    setNeedsAdminSelection(true);
                }
            } catch (error) {
                console.error('❌ Error loading admins:', error);
            }
        };

        if (currentUser && isOpen) {
            loadAdmins();
        }
    }, [currentUser, isOpen]);

    // Function to create chat with specific admin
    const createChatWithAdmin = useCallback(async (adminId) => {
        try {
            console.log('🔥 ChatWidget: Creating new chat with admin:', adminId);
            
            const newChatRef = doc(collection(db, 'chats'));
            await setDoc(newChatRef, {
                participants: [currentUser.uid, adminId],
                participantRoles: [userRole || 'student', 'admin'],
                lastMessage: '',
                lastTimestamp: serverTimestamp(),
                createdAt: serverTimestamp(),
                assignedAdmin: adminId // Track which admin this chat is assigned to
            });
            
            setChatId(newChatRef.id);
            setNeedsAdminSelection(false);
            
            console.log('✅ ChatWidget: New chat created:', {
                chatId: newChatRef.id,
                participants: [currentUser.uid, adminId],
                assignedAdmin: adminId
            });
        } catch (error) {
            console.error('❌ Error creating chat with admin:', error);
        }
    }, [currentUser, userRole]);

    // Initialize or get existing chat
    useEffect(() => {
        const initializeChat = async () => {
            if (!currentUser) return;

            try {
                // Find all existing chats between user and admins
                const chatsRef = collection(db, 'chats');
                const q = query(
                    chatsRef,
                    where('participants', 'array-contains', currentUser.uid)
                );
                
                const querySnapshot = await getDocs(q);
                const userChats = [];
                let defaultChatId = null;
                let defaultAdminId = null;

                querySnapshot.forEach((doc) => {
                    const chatData = doc.data();
                    console.log('🔍 ChatWidget: Processing existing chat:', doc.id, chatData);
                    
                    // Check if this chat involves an admin (more robust check)
                    const hasAdminRole = chatData.participantRoles?.includes('admin');
                    const hasAssignedAdmin = chatData.assignedAdmin;
                    
                    if (hasAdminRole || hasAssignedAdmin) {
                        const adminId = chatData.assignedAdmin || chatData.participants.find(id => id !== currentUser.uid);
                        const chatInfo = {
                            id: doc.id,
                            adminId: adminId,
                            assignedAdmin: chatData.assignedAdmin,
                            lastMessage: chatData.lastMessage,
                            lastTimestamp: chatData.lastTimestamp
                        };
                        userChats.push(chatInfo);
                        
                        console.log('✅ ChatWidget: Valid admin chat found:', chatInfo);
                        
                        // Use the most recent chat as default
                        if (!defaultChatId || (chatData.lastTimestamp && chatData.lastTimestamp.toDate() > (defaultChatId ? new Date(0) : new Date(0)))) {
                            defaultChatId = doc.id;
                            defaultAdminId = adminId;
                        }
                    } else {
                        console.log('❌ ChatWidget: Chat ignored (no admin role/assignment):', doc.id);
                    }
                });

                setExistingChats(userChats);
                console.log('🔍 ChatWidget: Found existing chats:', userChats);

                if (selectedAdmin) {
                    // If admin is already selected, find or create chat with that admin
                    const existingChatWithSelectedAdmin = userChats.find(chat => chat.adminId === selectedAdmin.id);
                    if (existingChatWithSelectedAdmin) {
                        setChatId(existingChatWithSelectedAdmin.id);
                        setNeedsAdminSelection(false);
                    } else {
                        // Create new chat with selected admin
                        await createChatWithAdmin(selectedAdmin.id);
                    }
                } else if (defaultChatId && availableAdmins.length > 0) {
                    // Load the most recent chat and set the admin
                    console.log('✅ ChatWidget: Loading default chat:', defaultChatId, 'with admin:', defaultAdminId);
                    setChatId(defaultChatId);
                    setNeedsAdminSelection(false);
                    
                    // Set the selected admin based on existing chat
                    const admin = availableAdmins.find(a => a.id === defaultAdminId);
                    if (admin) {
                        setSelectedAdmin(admin);
                    }
                } else if (availableAdmins.length === 1) {
                    // Auto-select the only available admin
                    const onlyAdmin = availableAdmins[0];
                    setSelectedAdmin(onlyAdmin);
                    await createChatWithAdmin(onlyAdmin.id);
                } else if (availableAdmins.length > 1) {
                    // Multiple admins available, user needs to select
                    setNeedsAdminSelection(true);
                }
            } catch (error) {
                console.error('❌ Error initializing chat:', error);
            }
        };

        if (currentUser && isOpen && availableAdmins.length > 0) {
            initializeChat();
        }
    }, [currentUser, isOpen, availableAdmins, selectedAdmin, userRole, createChatWithAdmin]);

    // Handle admin selection
    const handleAdminSelection = (admin) => {
        setSelectedAdmin(admin);
        setShowAdminDropdown(false);
        setShowAdminSwitcher(false);
        setNeedsAdminSelection(false);
        
        // Find existing chat with this admin or create new one
        const existingChatWithAdmin = existingChats.find(chat => chat.adminId === admin.id);
        if (existingChatWithAdmin) {
            setChatId(existingChatWithAdmin.id);
            console.log('✅ Switching to existing chat with admin:', admin.displayName);
        } else {
            // Will create new chat in next useEffect cycle
            setChatId(null);
            console.log('🔥 Will create new chat with admin:', admin.displayName);
        }
    };

    // Handle switching to different admin
    const handleSwitchAdmin = () => {
        setShowAdminSwitcher(true);
        setShowAdminDropdown(true);
    };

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

        let isSubscribed = true; // Flag to prevent state updates after cleanup
        console.log('ChatWidget: Setting up messages listener for chatId:', chatId);

        const messagesRef = collection(db, 'chats', chatId, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            // Only update state if component is still mounted
            if (!isSubscribed) return;
            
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
        }, (error) => {
            // Only handle error if component is still mounted
            if (!isSubscribed) return;
            
            console.error("Unexpected chat listener error:", error);
            
            // Handle listener conflicts gracefully
            if (error.message.includes('Target ID already exists')) {
                console.warn('ChatWidget: Listener conflict detected, cleaning up...');
                return;
            }
        });

        return () => {
            isSubscribed = false; // Prevent any pending state updates
            try {
                unsubscribe();
                console.log('ChatWidget: Successfully unsubscribed from messages listener');
            } catch (error) {
                console.warn('ChatWidget: Error during unsubscribe:', error);
            }
        };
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
                    senderRole: userRole || 'student',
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
                <div className="fixed bottom-20 right-6 z-50 w-80 h-auto mb-5 bg-white rounded-lg shadow-xl border border-gray-200 transform transition-all duration-300 animate-slide-up">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 bg-blue-500 text-white rounded-t-lg">
                        <div className="flex items-center gap-2 flex-1">
                            <FaComments className="w-5 h-5" />
                            <h3 className="font-semibold">
                                {selectedAdmin ? `Chat with ${selectedAdmin.displayName}` : 'Chat with Admin'}
                            </h3>
                        </div>
                        <div className="flex items-center gap-2">
                            {selectedAdmin && availableAdmins.length > 1 && (
                                <button
                                    onClick={handleSwitchAdmin}
                                    className="text-white hover:text-gray-200 transition-colors p-1"
                                    title="Switch Admin"
                                >
                                    <FaUserCog className="w-4 h-4" />
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    setIsOpen(false);
                                }}
                                className="text-white hover:text-gray-200 transition-colors"
                            >
                                <FaTimes className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Admin Selection */}
                    {(needsAdminSelection || showAdminSwitcher) && (
                        <div className="p-4 bg-blue-50 border-b">
                            <p className="text-sm text-gray-700 mb-2">
                                {showAdminSwitcher ? 'Switch to another admin:' : 'Select an admin to chat with:'}
                            </p>
                            <div className="relative">
                                <button
                                    onClick={() => setShowAdminDropdown(!showAdminDropdown)}
                                    className="w-full flex items-center justify-between p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <div className="flex items-center gap-2">
                                        <FaUser className="w-4 h-4 text-gray-500" />
                                        <span className="text-sm">
                                            {selectedAdmin && showAdminSwitcher ? 
                                                `Current: ${selectedAdmin.displayName}` : 
                                                selectedAdmin ? selectedAdmin.displayName : 'Choose an admin...'}
                                        </span>
                                    </div>
                                    <FaChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${showAdminDropdown ? 'rotate-180' : ''}`} />
                                </button>
                                
                                {showAdminDropdown && (
                                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                                        {availableAdmins.map((admin) => (
                                            <button
                                                key={admin.id}
                                                onClick={() => handleAdminSelection(admin)}
                                                className={`w-full flex items-center gap-2 p-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 ${
                                                    selectedAdmin?.id === admin.id ? 'bg-blue-50' : ''
                                                }`}
                                            >
                                                <FaUser className="w-4 h-4 text-gray-500" />
                                                <div className="flex-1">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {admin.displayName}
                                                        {selectedAdmin?.id === admin.id && (
                                                            <span className="ml-2 text-xs text-blue-600">(Current)</span>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {admin.email}
                                                    </div>
                                                </div>
                                                {existingChats.find(chat => chat.adminId === admin.id) && (
                                                    <div className="text-xs text-green-600">
                                                        ✓ Chat exists
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                        {showAdminSwitcher && (
                                            <button
                                                onClick={() => {
                                                    setShowAdminSwitcher(false);
                                                    setShowAdminDropdown(false);
                                                }}
                                                className="w-full p-3 text-sm text-gray-600 hover:bg-gray-50 border-t border-gray-200"
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Messages Area */}
                    <div className={`flex-1 p-4 overflow-y-auto bg-gray-50 ${(needsAdminSelection || showAdminSwitcher) ? 'h-40' : 'h-64'}`}>
                        {(needsAdminSelection || showAdminSwitcher) ? (
                            <div className="text-center text-gray-500 py-8">
                                <FaUser className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                <p>{showAdminSwitcher ? 'Choose an admin to switch to' : 'Please select an admin to start chatting'}</p>
                            </div>
                        ) : messages.length === 0 ? (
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
                                placeholder={(needsAdminSelection || showAdminSwitcher) ? "Select an admin first..." : "Type your message..."}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
                                disabled={loading || needsAdminSelection || showAdminSwitcher}
                            />
                            <button
                                type="submit"
                                disabled={loading || !newMessage.trim() || needsAdminSelection || showAdminSwitcher}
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
