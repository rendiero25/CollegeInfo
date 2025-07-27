import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const AuthDebugPanel = () => {
    const { currentUser, userRole, loading } = useAuth();
    const [firestoreUserData, setFirestoreUserData] = useState(null);
    const [debugInfo, setDebugInfo] = useState([]);

    const addDebugInfo = (message) => {
        setDebugInfo(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), message }]);
    };

    useEffect(() => {
        addDebugInfo(`Auth loading: ${loading}`);
        if (currentUser) {
            addDebugInfo(`Current user: ${currentUser.email} (${currentUser.uid})`);
            addDebugInfo(`User role from AuthContext: ${userRole}`);
            
            // Fetch user data directly from Firestore
            const fetchUserData = async () => {
                try {
                    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                    if (userDoc.exists()) {
                        const userData = userDoc.data();
                        setFirestoreUserData(userData);
                        addDebugInfo(`Firestore role: ${userData.role}`);
                        addDebugInfo(`Firestore data: ${JSON.stringify(userData, null, 2)}`);
                    } else {
                        addDebugInfo('User document not found in Firestore');
                    }
                } catch (error) {
                    addDebugInfo(`Error fetching user data: ${error.message}`);
                }
            };
            
            fetchUserData();
        } else {
            addDebugInfo('No current user');
        }
    }, [currentUser, userRole, loading]);

    if (!window.location.search.includes('debug=true')) {
        return null; // Only show when debug=true is in URL
    }

    return (
        <div className="fixed top-0 right-0 w-96 h-full bg-black bg-opacity-90 text-white p-4 overflow-y-auto z-50">
            <h3 className="text-lg font-bold mb-4">Auth Debug Panel</h3>
            
            <div className="mb-4">
                <h4 className="font-semibold">Current State:</h4>
                <p>Loading: {loading.toString()}</p>
                <p>User: {currentUser?.email || 'None'}</p>
                <p>AuthContext Role: {userRole || 'None'}</p>
                <p>Firestore Role: {firestoreUserData?.role || 'None'}</p>
            </div>

            <div className="mb-4">
                <h4 className="font-semibold">Firestore User Data:</h4>
                <pre className="text-xs bg-gray-800 p-2 rounded">
                    {firestoreUserData ? JSON.stringify(firestoreUserData, null, 2) : 'Loading...'}
                </pre>
            </div>

            <div>
                <h4 className="font-semibold">Debug Log:</h4>
                <div className="text-xs max-h-48 overflow-y-auto">
                    {debugInfo.map((info, index) => (
                        <div key={index} className="mb-1">
                            <span className="text-gray-400">{info.timestamp}:</span> {info.message}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AuthDebugPanel;
