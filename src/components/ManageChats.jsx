import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { 
    collection, 
    query, 
    getDocs, 
    doc, 
    getDoc, 
    onSnapshot, 
    orderBy, 
    addDoc, 
    updateDoc, 
    deleteDoc,
    serverTimestamp,
    where,
    limit
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { 
    FaComments, 
    FaTimes, 
    FaPaperPlane, 
    FaFilter, 
    FaSearch,
    FaUser,
    FaClock,
    FaEye,
    FaEyeSlash,
    FaTrash
} from 'react-icons/fa';

// ChatPopup Modal Component
const ChatPopup = ({ isOpen, onClose, chatId, userName }) => {
    const { currentUser } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [_loading, _setLoading] = useState(false);

    // Listen to messages in real-time
    useEffect(() => {
        if (!chatId || !isOpen) return;

        const messagesRef = collection(db, 'chats', chatId, 'messages');
        const q = query(messagesRef, orderBy('timestamp', 'asc'));

        const unsubscribe = onSnapshot(q, async (snapshot) => {
            const messagesData = [];
            const updatePromises = [];

            snapshot.forEach((doc) => {
                const messageData = { id: doc.id, ...doc.data() };
                messagesData.push(messageData);

                // Mark unseen messages from user as seen
                if (messageData.senderId !== currentUser.uid && !messageData.seen) {
                    const messageRef = doc.ref;
                    updatePromises.push(updateDoc(messageRef, { seen: true }));
                }
            });

            // Update all unseen messages
            if (updatePromises.length > 0) {
                try {
                    await Promise.all(updatePromises);
                } catch (error) {
                    console.error('❌ Error marking messages as seen:', error);
                }
            }

            setMessages(messagesData);
        });

        return () => unsubscribe();
    }, [chatId, isOpen, currentUser.uid]);

    // Send message
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUser || !chatId) return;

        // Removed loading state for smoother experience
        try {
            const messagesRef = collection(db, 'chats', chatId, 'messages');
            await addDoc(messagesRef, {
                senderId: currentUser.uid,
                senderName: 'Admin',
                senderRole: 'admin',
                content: newMessage.trim(),
                timestamp: serverTimestamp(),
                seen: false
            });

            // Update last message in chat document
            const chatRef = doc(db, 'chats', chatId);
            await updateDoc(chatRef, {
                lastMessage: {
                    senderId: currentUser.uid,
                    senderName: 'Admin',
                    text: newMessage.trim(),
                    timestamp: serverTimestamp(),
                    readBy: [] // Initialize as empty array
                },
                lastTimestamp: serverTimestamp()
            });

            setNewMessage('');
        } catch (error) {
            console.error('❌ Error sending message:', error);
        }
    };

    // Format timestamp
    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 bg-black/80 bg-opacity-80 flex items-center justify-center p-4 z-[9999]">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden shadow-2xl transform transition-all duration-300 scale-100">
                {/* Header dengan background gradient seperti UniversityModal */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <FaComments className="w-6 h-6 text-white" />
                            <h2 className="text-2xl font-bold text-white">Chat with {userName}</h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-white hover:text-gray-200 transition-colors p-2 hover:bg-white hover:bg-opacity-20 rounded-full"
                        >
                            <FaTimes className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Messages Area dengan overflow yang sama seperti UniversityModal */}
                <div className="flex-1 h-96 overflow-y-auto bg-gray-50">
                    <div className="p-6">
                        {messages.length === 0 ? (
                            <div className="text-center text-gray-500 py-12">
                                <FaComments className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                                <p className="text-xl font-medium mb-2 text-gray-700">No messages yet</p>
                                <p className="text-base text-gray-500">Start the conversation with {userName}</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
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
                                        className={`max-w-md px-4 py-3 rounded-2xl shadow-sm ${
                                            message.senderId === currentUser.uid
                                                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                                                : 'bg-white text-gray-800 border border-gray-200'
                                        }`}
                                    >
                                        <p className="text-sm leading-relaxed">{message.content}</p>
                                        <p
                                            className={`text-xs mt-2 ${
                                                message.senderId === currentUser.uid
                                                    ? 'text-white text-opacity-80'
                                                    : 'text-gray-500'
                                            }`}
                                        >
                                            {formatTime(message.timestamp)}
                                            {message.senderId === currentUser.uid && (
                                                <span className="ml-2">
                                                    {message.seen ? '✓✓' : '✓'}
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        )}
                    </div>
                </div>

                {/* Input Area dengan style seperti UniversityModal */}
                <div className="border-t border-gray-200 bg-white px-6 py-4">
                    <form onSubmit={handleSendMessage}>
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim()}
                                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2 font-medium"
                            >
                                <FaPaperPlane className="w-4 h-4" />
                                Send
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>,
        document.body
    );
};

// Main ManageChats Component
const ManageChats = () => {
    const { currentUser } = useAuth();
    const [chats, setChats] = useState([]);
    const [filteredChats, setFilteredChats] = useState([]);
    const [_loading, _setLoading] = useState(false);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // all, unread, read
    const [selectedChat, setSelectedChat] = useState(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [usersData, setUsersData] = useState({}); // Cache for user data

    // Load all chats with admin participation - fixed to prevent loops
    const loadChats = useCallback(() => {
        if (!currentUser) {
            console.log('❌ No current user, skipping chat load');
            return () => {}; // Return empty cleanup function
        }

        console.log('🔍 ManageChats: Starting to load chats for admin:', currentUser.uid);
        setError(''); // Clear any previous errors
        
        try {
            const chatsRef = collection(db, 'chats');
            
            // Query chats where current admin is either assigned OR participant
            // We'll filter further in the snapshot handler
            const q = query(
                chatsRef,
                where('participants', 'array-contains', currentUser.uid)
            );

            console.log('🔍 ManageChats: Created query for chats collection');

            const unsubscribe = onSnapshot(q, async (snapshot) => {
                console.log('🔍 ManageChats: onSnapshot triggered, total chats found:', snapshot.size);
                
                if (snapshot.size === 0) {
                    console.log('📭 No chats found for admin');
                    console.log('💡 Troubleshooting steps:');
                    console.log('   1. Check if any chats exist in database');
                    console.log('   2. Verify admin ID matches participants array');
                    console.log('   3. Check Firestore security rules');
                    console.log('   4. Use browser debug script to create test chat');
                    
                    // Additional debugging - check if ANY chats exist at all
                    try {
                        console.log('🔍 Checking if ANY chats exist in database...');
                        const allChatsSnapshot = await getDocs(collection(db, 'chats'));
                        console.log('🔍 Total chats in entire database:', allChatsSnapshot.size);
                        
                        if (allChatsSnapshot.size > 0) {
                            console.log('🔍 Sample chat data (first 3):');
                            allChatsSnapshot.docs.slice(0, 3).forEach((doc, index) => {
                                const data = doc.data();
                                console.log(`   Chat ${index + 1}: ${doc.id}`, {
                                    participants: data.participants,
                                    participantRoles: data.participantRoles,
                                    lastMessage: data.lastMessage
                                });
                                
                                // Check if current admin should be in this chat
                                const adminInParticipants = data.participants?.includes(currentUser.uid);
                                const hasAdminRole = data.participantRoles?.includes('admin');
                                console.log(`     Should admin see this chat? Admin in participants: ${adminInParticipants}, Has admin role: ${hasAdminRole}`);
                            });
                        } else {
                            console.log('🔍 Database is completely empty - no chats exist at all');
                            console.log('💡 Users need to create chats first via ChatWidget');
                        }
                    } catch (debugError) {
                        console.error('❌ Error checking total chats:', debugError);
                    }
                    
                    setChats([]);
                    // Silently remove loading states for smoother experience
                    return;
                }

                const chatsData = [];
                const userPromises = [];
                const unseenPromises = [];

                snapshot.forEach((chatDoc) => {
                    const chatData = { id: chatDoc.id, ...chatDoc.data() };
                    console.log('\n🔍 ManageChats: Processing chat:', chatDoc.id);
                    console.log('   Raw chat data:', {
                        participants: chatData.participants,
                        participantRoles: chatData.participantRoles,
                        lastMessage: chatData.lastMessage,
                        lastTimestamp: chatData.lastTimestamp?.toDate?.()
                    });
                    
                    // IMPROVED ADMIN DETECTION WITH ASSIGNED ADMIN SUPPORT:
                    const adminIsParticipant = chatData.participants?.includes(currentUser.uid);
                    const hasAdminRole = chatData.participantRoles?.includes('admin');
                    const isAssignedToAdmin = chatData.assignedAdmin === currentUser.uid;
                    
                    // Chat is valid if: admin is assigned OR admin is participant with admin role
                    const isValidAdminChat = isAssignedToAdmin || (adminIsParticipant && hasAdminRole);
                    
                    console.log('   Analysis:', {
                        currentAdminId: currentUser.uid,
                        participantsArray: chatData.participants,
                        adminIsParticipant,
                        participantRolesArray: chatData.participantRoles,
                        hasAdminRole,
                        assignedAdmin: chatData.assignedAdmin,
                        isAssignedToAdmin,
                        finalResult: isValidAdminChat ? '✅ INCLUDE' : '❌ EXCLUDE'
                    });
                    
                    if (isValidAdminChat) {
                        // Find the other participant (user - not current admin)
                        const otherUserId = chatData.participants?.find(id => id !== currentUser.uid);
                        
                        console.log('   Other participant found:', otherUserId);
                        
                        if (otherUserId) {
                            chatData.userId = otherUserId;
                            chatsData.push(chatData);
                            console.log('   ✅ Chat added to results');

                            // Always fetch user data to ensure fresh data
                            console.log('   📋 Fetching user data for:', otherUserId);
                            userPromises.push(
                                getDoc(doc(db, 'users', otherUserId)).then(userDoc => ({
                                    userId: otherUserId,
                                    userData: userDoc.exists() ? userDoc.data() : null
                                }))
                            );

                            // Check for unseen messages from this user
                            console.log('   📝 Checking messages in subcollection: /chats/' + chatDoc.id + '/messages');
                            const messagesRef = collection(db, 'chats', chatDoc.id, 'messages');
                            const unseenQuery = query(
                                messagesRef,
                                where('senderId', '==', otherUserId),
                                where('seen', '==', false),
                                limit(1)
                            );
                            
                            unseenPromises.push(
                                getDocs(unseenQuery).then(unseenSnapshot => {
                                    console.log('   📝 Unseen messages from user ' + otherUserId + ':', unseenSnapshot.size);
                                    return {
                                        chatId: chatDoc.id,
                                        hasUnseen: !unseenSnapshot.empty
                                    };
                                })
                            );
                        } else {
                            console.log('   ❌ No other participant found, skipping chat');
                        }
                    }
                });

                console.log('\n🔍 ManageChats: Processing results...');
                console.log('   Total valid chats found:', chatsData.length);
                console.log('   User data promises:', userPromises.length);
                console.log('   Unseen message promises:', unseenPromises.length);

                // Resolve user data promises
                if (userPromises.length > 0) {
                    console.log('📋 Fetching user data...');
                    const userResults = await Promise.all(userPromises);
                    
                    // Update usersData state with new user data
                    setUsersData(prevUsersData => {
                        const newUsersData = { ...prevUsersData };
                        userResults.forEach(({ userId, userData }) => {
                            if (userData) {
                                newUsersData[userId] = userData;
                                console.log('   ✅ User data loaded for:', userId, userData?.email);
                            }
                        });
                        return newUsersData;
                    });
                }

                // Resolve unseen messages promises
                if (unseenPromises.length > 0) {
                    console.log('📝 Checking unseen messages...');
                    const unseenResults = await Promise.all(unseenPromises);
                    const unseenMap = {};
                    unseenResults.forEach(({ chatId, hasUnseen }) => {
                        unseenMap[chatId] = hasUnseen;
                        console.log('   📝 Chat', chatId, 'has unseen:', hasUnseen);
                    });

                    // Add unseen status to chats
                    chatsData.forEach(chat => {
                        chat.hasUnseen = unseenMap[chat.id] || false;
                    });
                }

                // Sort by last timestamp (newest first)
                chatsData.sort((a, b) => {
                    const aTime = a.lastTimestamp?.toDate() || new Date(0);
                    const bTime = b.lastTimestamp?.toDate() || new Date(0);
                    return bTime - aTime;
                });

                console.log('✅ ManageChats: Final results:', {
                    totalProcessed: chatsData.length,
                    sampleData: chatsData.slice(0, 2).map(chat => ({
                        id: chat.id,
                        userId: chat.userId,
                        lastMessage: chat.lastMessage,
                        hasUnseen: chat.hasUnseen
                    }))
                });
                
                setChats(chatsData);
                // Silently remove loading states for smoother experience
                
                if (chatsData.length === 0) {
                    console.log('⚠️ WARNING: No valid chats found after processing');
                    console.log('💡 Check if chats have proper structure with admin role');
                }
            }, (error) => {
                console.error('❌ ManageChats onSnapshot error:', error);
                setError('Error loading chats: ' + error.message);
                // Silently remove loading states for smoother experience
            });

            return unsubscribe;
        } catch (error) {
            console.error('❌ Error setting up ManageChats listener:', error);
            setError('Failed to load chats: ' + error.message);
            // Silently remove loading states for smoother experience
        }
    }, [currentUser]); // Only depend on currentUser

    // Filter chats based on search and status
    useEffect(() => {
        let filtered = [...chats];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(chat => {
                const userData = usersData[chat.userId];
                const userName = userData?.displayName || userData?.email || 'Unknown User';
                
                // Handle lastMessage properly - it could be an object or string
                const lastMessageText = typeof chat.lastMessage === 'object' 
                    ? (chat.lastMessage?.text || '')
                    : (chat.lastMessage || '');
                
                return userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       lastMessageText.toLowerCase().includes(searchTerm.toLowerCase());
            });
        }

        // Status filter
        if (filterStatus === 'unread') {
            filtered = filtered.filter(chat => chat.hasUnseen);
        } else if (filterStatus === 'read') {
            filtered = filtered.filter(chat => !chat.hasUnseen);
        }

        setFilteredChats(filtered);
    }, [chats, searchTerm, filterStatus, usersData]);

    // Mount effect - setup listener once
    useEffect(() => {
        if (!currentUser) {
            return;
        }
        
        console.log('🚀 ManageChats: Setting up chat listener for admin:', currentUser.uid);
        const unsubscribe = loadChats();

        // Cleanup function
        return () => {
            console.log('🧹 ManageChats: Cleaning up chat listener');
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            }
        };
    }, [currentUser, loadChats]); // Include loadChats dependency

    // Handle chat selection
    const handleChatClick = (chat) => {
        setSelectedChat(chat);
        setIsPopupOpen(true);
    };

    // Close popup
    const handleClosePopup = () => {
        setIsPopupOpen(false);
        setSelectedChat(null);
    };

    // Delete chat function
    const handleDeleteChat = async (chatId, event) => {
        event.stopPropagation(); // Prevent opening chat popup
        
        if (!window.confirm('Are you sure you want to delete this chat? This action cannot be undone.')) {
            return;
        }

        try {
            console.log('🗑️ Deleting chat:', chatId);
            
            // Delete all messages in the chat subcollection first
            const messagesRef = collection(db, 'chats', chatId, 'messages');
            const messagesSnapshot = await getDocs(messagesRef);
            
            const deletePromises = [];
            messagesSnapshot.forEach((messageDoc) => {
                deletePromises.push(deleteDoc(messageDoc.ref));
            });
            
            // Wait for all messages to be deleted
            await Promise.all(deletePromises);
            console.log('✅ Deleted', deletePromises.length, 'messages');
            
            // Delete the chat document
            await deleteDoc(doc(db, 'chats', chatId));
            console.log('✅ Chat deleted successfully');
            
            // Close popup if the deleted chat was open
            if (selectedChat?.id === chatId) {
                handleClosePopup();
            }
            
        } catch (error) {
            console.error('❌ Error deleting chat:', error);
            alert('Failed to delete chat. Please try again.');
        }
    };

    // Format timestamp
    const formatTimestamp = (timestamp) => {
        if (!timestamp) return '';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return date.toLocaleDateString();
    };

    // Get user name
    const getUserName = (userId) => {
        const userData = usersData[userId];
        return userData?.displayName || userData?.email || 'Unknown User';
    };

    return (
        <div className="container mx-auto bg-white rounded-3xl border border-gray-200">
            <div className="p-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Manage Chats</h2>
                        <p className="text-gray-600">View and respond to user messages</p>
                    </div>
                    <div className="text-sm text-gray-500">
                        Total: {filteredChats.length} chat{filteredChats.length !== 1 ? 's' : ''}
                    </div>
                </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search users or messages..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>
                <div className="relative">
                    <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option value="all">All Chats</option>
                        <option value="unread">Unread</option>
                        <option value="read">Read</option>
                    </select>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            {/* Chats List */}
            <div className="space-y-3">
                {filteredChats.length === 0 ? (
                    <div className="text-center py-12">
                        <FaComments className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500">
                            {searchTerm || filterStatus !== 'all' 
                                ? 'No chats found matching your criteria' 
                                : 'No chats available'}
                        </p>
                    </div>
                ) : (
                    filteredChats.map((chat) => (
                        <div
                            key={chat.id}
                            onClick={() => handleChatClick(chat)}
                            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                            {/* User Avatar */}
                            <div className="flex-shrink-0 w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mr-4">
                                <FaUser className="w-6 h-6 text-gray-600" />
                            </div>

                            {/* Chat Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <h3 className="text-sm font-semibold text-gray-900 truncate">
                                        {getUserName(chat.userId)}
                                    </h3>
                                    <div className="flex items-center gap-2">
                                        {chat.hasUnseen && (
                                            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                                UNREAD
                                            </span>
                                        )}
                                        <span className="text-xs text-gray-500 flex items-center gap-1">
                                            <FaClock className="w-3 h-3" />
                                            {formatTimestamp(chat.lastTimestamp)}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 truncate">
                                    {typeof chat.lastMessage === 'object' 
                                        ? (chat.lastMessage?.text || 'No messages yet')
                                        : (chat.lastMessage || 'No messages yet')
                                    }
                                </p>
                            </div>

                            {/* Status Icon & Actions */}
                            <div className="flex-shrink-0 ml-2 flex items-center gap-2">
                                {chat.hasUnseen ? (
                                    <FaEyeSlash className="w-4 h-4 text-red-500" />
                                ) : (
                                    <FaEye className="w-4 h-4 text-green-500" />
                                )}
                                <button
                                    onClick={(e) => handleDeleteChat(chat.id, e)}
                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete Chat"
                                >
                                    <FaTrash className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Chat Popup */}
            {selectedChat && (
                <ChatPopup
                    isOpen={isPopupOpen}
                    onClose={handleClosePopup}
                    chatId={selectedChat.id}
                    userName={getUserName(selectedChat.userId)}
                />
            )}
            </div>
        </div>
    );
};

export default ManageChats;
