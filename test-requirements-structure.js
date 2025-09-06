import { db } from './src/firebase.js';
import { doc, getDoc } from 'firebase/firestore';

// Test script untuk memverifikasi struktur requirements
async function testRequirementsStructure() {
    try {
        console.log('🔄 Testing requirements structure...');
        
        const requirementsDoc = await getDoc(doc(db, 'metadata', 'requirements'));
        
        if (requirementsDoc.exists()) {
            const requirementsData = requirementsDoc.data();
            console.log('✅ Requirements document found');
            console.log('📋 Requirements data:', requirementsData);
            
            if (requirementsData.list && Array.isArray(requirementsData.list)) {
                console.log('✅ Requirements list found with', requirementsData.list.length, 'items');
                console.log('📝 First few requirements:', requirementsData.list.slice(0, 3));
            } else {
                console.log('❌ Requirements list not found or not an array');
            }
        } else {
            console.log('❌ Requirements document not found');
        }
    } catch (error) {
        console.error('❌ Error testing requirements:', error);
    }
}

// Run test
testRequirementsStructure();
