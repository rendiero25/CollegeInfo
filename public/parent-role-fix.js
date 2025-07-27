/**
 * Enhanced Parent Role Fix Script - For Browser Console
 * Use this when parent users are redirected to student dashboard despite having role 'parent' in database
 */

// Function to debug current authentication state and fix parent role issue
async function fixParentRoleIssue() {
    try {
        const { auth, db } = await import('./src/firebase/config.js');
        const { doc, getDoc, updateDoc } = await import('firebase/firestore');
        
        console.log('🚀 === PARENT ROLE ISSUE DEBUG & FIX ===');
        
        const currentUser = auth.currentUser;
        if (!currentUser) {
            console.log('❌ No user currently logged in');
            console.log('💡 Please login first, then run this function');
            return;
        }
        
        console.log('👤 Current User Info:');
        console.log('  - UID:', currentUser.uid);
        console.log('  - Email:', currentUser.email);
        console.log('  - Email Verified:', currentUser.emailVerified);
        
        // Check user document in Firestore
        console.log('\n🔍 Checking user document in Firestore...');
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log('✅ User document found');
            console.log('📋 Current role in database:', userData.role);
            
            if (userData.role === 'parent') {
                console.log('✅ Role is already "parent" in database');
                console.log('🔧 The issue is likely in authentication flow or routing');
                
                // Check current page
                console.log('\n🌐 Current URL:', window.location.pathname);
                
                if (window.location.pathname.includes('dashboard-student')) {
                    console.log('❌ Currently on student dashboard - this is the bug!');
                    console.log('🔄 Forcing redirect to parent dashboard...');
                    
                    // Force redirect to parent dashboard
                    window.location.href = '/dashboard-parent';
                    return;
                } else if (window.location.pathname.includes('dashboard-parent')) {
                    console.log('✅ Already on parent dashboard - no issue');
                    return;
                }
                
                console.log('\n💡 Suggested fixes:');
                console.log('1. Refresh the page (some auth states may be cached)');
                console.log('2. Logout and login again');
                console.log('3. Check browser console for AuthContext errors');
                
            } else {
                console.log(`❌ Role is "${userData.role}" but should be "parent"`);
                console.log('🔄 Updating role to parent...');
                
                await updateDoc(userDocRef, {
                    role: 'parent',
                    updatedAt: new Date(),
                    childrenInfo: {
                        childAge: '16-18',
                        childEducationLevel: 'high-school',
                        relationshipToChild: 'parent'
                    }
                });
                
                console.log('✅ Role updated to parent in database');
                console.log('🔄 Refreshing page in 3 seconds...');
                
                setTimeout(() => {
                    window.location.reload();
                }, 3000);
            }
        } else {
            console.log('❌ User document not found in Firestore');
            console.log('🔧 Creating parent user document...');
            
            await updateDoc(userDocRef, {
                email: currentUser.email,
                name: currentUser.displayName || 'Parent User',
                role: 'parent', // Set as parent
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date(),
                emailVerified: currentUser.emailVerified,
                childrenInfo: {
                    childAge: '16-18',
                    childEducationLevel: 'high-school',
                    relationshipToChild: 'parent'
                }
            });
            
            console.log('✅ Parent user document created');
            console.log('🔄 Refreshing page...');
            setTimeout(() => window.location.reload(), 2000);
        }
        
    } catch (error) {
        console.error('❌ Error in fix function:', error);
        if (error.code === 'permission-denied') {
            console.error('🔒 Permission denied - check Firebase Security Rules');
        }
    }
}
            const { setDoc } = await import('firebase/firestore');
            await setDoc(userRef, {
                uid: currentUser.uid,
                email: currentUser.email,
                name: currentUser.displayName || 'Parent User',
                role: 'parent',
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date(),
                emailVerified: currentUser.emailVerified,
                // Parent specific fields
                childrenInfo: {
                    childAge: '16',
                    childEducationLevel: 'high-school',
                    relationshipToChild: 'parent'
                },
                contactInfo: {
                    phone: '',
                    preferredContactMethod: 'email'
                },
                address: {
                    country: '',
                    province: '',
                    city: '',
                    district: ''
                }
            });
            
            console.log('✅ New parent user document created');
        } else {
            // Update existing document
            await updateDoc(userRef, {
                role: 'parent',
                updatedAt: new Date(),
                // Add parent specific fields if they don't exist
                childrenInfo: {
                    childAge: '16',
                    childEducationLevel: 'high-school',
                    relationshipToChild: 'parent'
                }
            });
            
            console.log('✅ User role updated to parent');
        }
        
        console.log('🔄 Please refresh the page or logout and login again to see changes');
        console.log('🏠 You should now be redirected to /dashboard-parent');
        
        // Force refresh after short delay
        setTimeout(() => {
            window.location.reload();
        }, 2000);
        
    } catch (error) {
        console.error('❌ Error converting user to parent:', error);
    }
}

// Function to create a completely new test parent user
async function createNewTestParent() {
    try {
        console.log('🔧 Creating new test parent user...');
        
        const { createUserWithEmailAndPassword } = await import('firebase/auth');
        const { auth, db } = await import('./src/firebase/config.js');
        const { doc, setDoc } = await import('firebase/firestore');
        
        const testEmail = 'testparent@example.com';
        const testPassword = 'testparent123';
        
        // Create authentication user
        const userCredential = await createUserWithEmailAndPassword(auth, testEmail, testPassword);
        const user = userCredential.user;
        
        console.log('✅ Test parent auth user created:', user.uid);
        
        // Create user document in Firestore
        await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            name: 'Test Parent User',
            role: 'parent',
            status: 'active',
            createdAt: new Date(),
            updatedAt: new Date(),
            emailVerified: true,
            childrenInfo: {
                childAge: '17',
                childEducationLevel: 'high-school',
                relationshipToChild: 'parent'
            },
            contactInfo: {
                phone: '+1234567890',
                preferredContactMethod: 'email'
            },
            address: {
                country: 'Indonesia',
                province: 'Jakarta',
                city: 'Jakarta',
                district: 'Central Jakarta'
            }
        });
        
        console.log('✅ Test parent Firestore document created');
        console.log('📧 Test parent email: testparent@example.com');
        console.log('🔐 Test parent password: testparent123');
        console.log('🏠 This user should redirect to /dashboard-parent');
        
    } catch (error) {
        console.error('❌ Error creating test parent:', error);
        if (error.code === 'auth/email-already-in-use') {
            console.log('ℹ️ Test parent user already exists. Try logging in with testparent@example.com / testparent123');
        }
    }
}

// Make functions available in console
window.convertCurrentUserToParent = convertCurrentUserToParent;
window.createNewTestParent = createNewTestParent;

console.log('🔧 Parent Role Fix Functions Available:');
console.log('1. convertCurrentUserToParent() - Convert current logged-in user to parent role');
console.log('2. createNewTestParent() - Create testparent@example.com with parent role');
console.log('');
console.log('💡 Usage: Login with any account, then run convertCurrentUserToParent() in console');
