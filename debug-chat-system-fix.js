// 🔧 COMPREHENSIVE CHAT SYSTEM DEBUG & FIX SCRIPT
// Copy dan paste script ini di browser console untuk debug masalah chat

async function debugAndFixChatSystem() {
    console.log('🔧 STARTING COMPREHENSIVE CHAT SYSTEM DEBUG...');
    
    try {
        // Get Firebase instances
        const auth = window.firebaseAuth || window.auth;
        const db = window.db || window.firebaseDb;
        
        if (!auth || !db) {
            console.error('❌ Firebase instances not found. Make sure app is loaded.');
            return;
        }

        const { 
            collection, 
            doc, 
            getDocs, 
            setDoc, 
            addDoc,
            query, 
            where, 
            serverTimestamp 
        } = await import('firebase/firestore');

        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.error('❌ No user logged in');
            return;
        }

        console.log('✅ Current user:', currentUser.email, 'UID:', currentUser.uid);

        // STEP 1: Ensure current user is admin
        console.log('\n1️⃣ ENSURING ADMIN USER EXISTS...');
        const userRef = doc(db, 'users', currentUser.uid);
        await setDoc(userRef, {
            email: currentUser.email,
            displayName: currentUser.displayName || 'Admin User',
            role: 'admin',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        }, { merge: true });
        console.log('✅ Admin user created/updated');

        // STEP 2: Create test student user
        console.log('\n2️⃣ CREATING TEST STUDENT...');
        const testUserId = 'test-student-' + Date.now();
        const testUserRef = doc(db, 'users', testUserId);
        await setDoc(testUserRef, {
            email: 'teststudent@example.com',
            displayName: 'Test Student',
            role: 'student',
            createdAt: serverTimestamp()
        });
        console.log('✅ Test student created:', testUserId);

        // STEP 3: Create chat (exactly like ChatWidget would)
        console.log('\n3️⃣ CREATING CHAT (STUDENT → ADMIN)...');
        const chatRef = doc(collection(db, 'chats'));
        const chatData = {
            participants: [testUserId, currentUser.uid],
            participantRoles: ['student', 'admin'],
            lastMessage: '',
            lastTimestamp: serverTimestamp(),
            createdAt: serverTimestamp(),
            assignedAdmin: currentUser.uid
        };
        
        await setDoc(chatRef, chatData);
        const chatId = chatRef.id;
        console.log('✅ Chat created:', chatId);
        console.log('   Chat structure:', chatData);

        // STEP 4: Add message from student
        console.log('\n4️⃣ ADDING MESSAGE FROM STUDENT...');
        const messageRef = collection(db, 'chats', chatId, 'messages');
        const messageData = {
            senderId: testUserId,
            senderName: 'Test Student',
            senderRole: 'student',
            content: 'Hello admin! This is a test message. Can you see this in ManageChats?',
            timestamp: serverTimestamp(),
            seen: false
        };
        
        await addDoc(messageRef, messageData);
        console.log('✅ Message added from student to admin');

        // Update lastMessage in chat
        await setDoc(chatRef, {
            lastMessage: {
                senderId: testUserId,
                senderName: 'Test Student',
                text: messageData.content,
                timestamp: serverTimestamp(),
                readBy: []
            },
            lastTimestamp: serverTimestamp(),
            updatedAt: serverTimestamp()
        }, { merge: true });
        console.log('✅ Chat lastMessage updated');

        // STEP 5: Test ManageChats query
        console.log('\n5️⃣ TESTING MANAGECHATS QUERY...');
        
        // This is exactly the query ManageChats uses
        const manageChatsQuery = query(
            collection(db, 'chats'),
            where('participants', 'array-contains', currentUser.uid)
        );
        
        const manageChatsSnapshot = await getDocs(manageChatsQuery);
        console.log('🔍 ManageChats query result:', manageChatsSnapshot.size, 'chats found');
        
        let foundTestChat = false;
        manageChatsSnapshot.forEach((doc) => {
            const data = doc.data();
            console.log(`\n📝 Chat ${doc.id}:`);
            console.log('   Participants:', data.participants);
            console.log('   Roles:', data.participantRoles);
            console.log('   Last Message:', data.lastMessage);
            
            if (doc.id === chatId) {
                foundTestChat = true;
                
                // Apply ManageChats filtering logic
                const adminIsParticipant = data.participants?.includes(currentUser.uid);
                const hasAdminRole = data.participantRoles?.includes('admin');
                const isAdminChat = adminIsParticipant && hasAdminRole;
                
                console.log('   🎯 ManageChats filtering result:');
                console.log('     Admin is participant:', adminIsParticipant);
                console.log('     Has admin role:', hasAdminRole);
                console.log('     Should show in ManageChats:', isAdminChat ? '✅ YES' : '❌ NO');
                
                if (isAdminChat) {
                    const otherUserId = data.participants?.find(id => id !== currentUser.uid);
                    console.log('     Other user (student):', otherUserId);
                    console.log('     ✅ THIS CHAT SHOULD APPEAR IN MANAGECHATS!');
                }
            }
        });

        // STEP 6: Final verification
        console.log('\n6️⃣ FINAL VERIFICATION...');
        
        if (foundTestChat) {
            console.log('✅ SUCCESS: Test chat found by ManageChats query');
            console.log('✅ Chat should now appear in admin dashboard');
            console.log('');
            console.log('🔄 NEXT STEPS:');
            console.log('1. Refresh your ManageChats page');
            console.log('2. You should see the test chat from "Test Student"');
            console.log('3. Try replying to the message');
        } else {
            console.log('❌ FAILED: Test chat not found by ManageChats query');
            console.log('🚨 This indicates a problem with the query or filtering logic');
        }

        // STEP 7: Check for any orphaned chats
        console.log('\n7️⃣ CHECKING FOR ORPHANED CHATS...');
        const allChatsSnapshot = await getDocs(collection(db, 'chats'));
        console.log(`📊 Total chats in database: ${allChatsSnapshot.size}`);
        
        let adminChatsCount = 0;
        allChatsSnapshot.forEach((doc) => {
            const data = doc.data();
            const adminIsParticipant = data.participants?.includes(currentUser.uid);
            const hasAdminRole = data.participantRoles?.includes('admin');
            
            if (adminIsParticipant && hasAdminRole) {
                adminChatsCount++;
            } else if (adminIsParticipant && !hasAdminRole) {
                console.log(`⚠️ Chat ${doc.id} has admin as participant but no admin role`);
            }
        });
        
        console.log(`📈 Valid admin chats: ${adminChatsCount}`);

        return {
            success: true,
            testChatId: chatId,
            testUserId: testUserId,
            adminId: currentUser.uid,
            totalChats: allChatsSnapshot.size,
            adminChats: adminChatsCount
        };

    } catch (error) {
        console.error('❌ Error in chat debug:', error);
        return { success: false, error: error.message };
    }
}

// Auto-run the debug function
console.log('🚀 Starting chat system debug...');
debugAndFixChatSystem().then(result => {
    if (result.success) {
        console.log('\n🎉 CHAT SYSTEM DEBUG COMPLETED SUCCESSFULLY!');
        console.log('📋 Result summary:', result);
    } else {
        console.log('\n❌ CHAT SYSTEM DEBUG FAILED:', result.error);
    }
});
