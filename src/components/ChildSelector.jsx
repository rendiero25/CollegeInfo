import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase/config';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { getConnectedChildren, sendConnectionRequest } from '../services/ParentStudentConnectionService';

const ChildSelector = ({ onChildSelect, selectedChild, showNotification, currentUser, userData }) => {
    const [students, setStudents] = useState([]);
    const [connectedChildren, setConnectedChildren] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    // Load students from Firestore users collection with role "student"
    const loadStudents = async () => {
        try {
            console.log('🔄 Loading students from Firestore...');
            const usersRef = collection(db, 'users');
            const q = query(usersRef, where('role', '==', 'student'));
            const snapshot = await getDocs(q);
            
            const studentsList = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                studentsList.push({
                    id: doc.id,
                    uid: doc.id,
                    name: data.fullName || data.name || data.displayName || 'Unknown Student',
                    email: data.email,
                    university: data.university || 'Not specified',
                    major: data.major || 'Not specified',
                    ...data
                });
            });
            
            console.log('✅ Students loaded:', studentsList.length);
            setStudents(studentsList);
            return studentsList;
        } catch (error) {
            console.error('❌ Error loading students:', error);
            throw error;
        }
    };

    // Load connected children for current parent
    const loadConnectedChildren = async () => {
        if (!auth.currentUser?.uid) return [];
        
        try {
            console.log('🔄 Loading connected children...');
            const connectedChildrenData = await getConnectedChildren(auth.currentUser.uid);
            
            console.log('✅ Connected children loaded:', connectedChildrenData.length);
            setConnectedChildren(connectedChildrenData);
            return connectedChildrenData;
        } catch (error) {
            console.error('❌ Error loading connected children:', error);
            return [];
        }
    };

    // Initial data loading - only run once when component mounts
    useEffect(() => {
        const loadData = async () => {
            // Only load data if user is authenticated
            if (!auth.currentUser || !auth.currentUser.uid) {
                console.warn('ChildSelector: User not authenticated, skipping data load');
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                console.log('🔄 ChildSelector: Loading data...');
                
                // Load real data from Firestore
                await Promise.all([
                    loadStudents(),
                    loadConnectedChildren()
                ]);

                console.log('📊 ChildSelector: Data loaded successfully');
                
            } catch (error) {
                console.error('❌ Error loading data:', error);
                displayNotification('Failed to load student data. Please refresh the page.', 'error');
            } finally {
                setLoading(false);
            }
        };

        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSendConnectionRequest = async (studentId, studentName) => {
        if (!auth.currentUser || !auth.currentUser.uid) {
            console.warn('Cannot send connection request: user not authenticated');
            displayNotification('Please log in to send connection requests.', 'error');
            return;
        }

        if (!studentId || !studentName) {
            console.warn('Cannot send connection request: invalid student data');
            displayNotification('Invalid student data. Please try again.', 'error');
            return;
        }

        if (!currentUser || !userData) {
            console.warn('Cannot send connection request: parent data not available');
            displayNotification('Parent data not loaded. Please refresh the page.', 'error');
            return;
        }

        setSending(true);
        try {
            console.log('🔄 Sending connection request to student:', studentId);
            
            const parentName = userData.name || userData.email || 'Parent';
            
            // Send connection request using the new service
            await sendConnectionRequest(currentUser.uid, studentId, parentName);

            console.log('✅ Connection request sent successfully');
            
            displayNotification(
                `✅ Connection request sent to ${studentName}. They will receive a notification to accept your request.`,
                'success'
            );
            
            // Refresh data to show updated status
            setTimeout(() => {
                loadConnectedChildren();
            }, 1000);
            
        } catch (error) {
            console.error('❌ Error sending connection request:', error);
            displayNotification('Failed to send connection request. Please try again.', 'error');
        } finally {
            setSending(false);
        }
    };

    // Smart notification function that tries multiple methods
    const displayNotification = (message, type = 'info') => {
        // Try using the project's notification system first
        if (showNotification) {
            showNotification(message, type);
            return;
        }

        // Try other common notification patterns
        if (window.showNotification) {
            window.showNotification(message, type);
            return;
        }

        if (window.toast) {
            const toastType = type === 'error' ? 'error' : type === 'success' ? 'success' : 'info';
            window.toast[toastType](message);
            return;
        }

        // Fallback to alert if no notification system is available
        alert(message);
    };

    const handleRefresh = async () => {
        if (!auth.currentUser?.uid) return;
        
        setLoading(true);
        try {
            console.log('🔄 Manual refresh triggered...');
            
            // Load real data from Firestore
            const [studentsData, connectedData] = await Promise.all([
                loadStudents(),
                loadConnectedChildren()
            ]);

            displayNotification(`✅ Daftar anak berhasil di-refresh! Ditemukan ${connectedData.length} anak terhubung dari ${studentsData.length} mahasiswa.`, 'success');
        } catch (error) {
            console.error('Error refreshing data:', error);
            displayNotification('❌ Gagal refresh data. Silakan coba lagi.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleChildChange = (event) => {
        const selectedId = event.target.value;
        if (selectedId) {
            const child = [...connectedChildren, ...students].find(s => s.id === selectedId);
            if (child) {
                const childData = {
                    uid: child.id,
                    id: child.id,
                    name: child.name,
                    email: child.email,
                    ...child
                };
                onChildSelect(childData);
            }
        } else {
            onChildSelect(null);
        }
    };

    // Create options for the select dropdown
    const getOptions = () => {
        console.log('🎯 Creating dropdown options...');
        console.log('🎯 Connected children:', connectedChildren);
        console.log('🎯 All students:', students);
        console.log('🎯 connectedChildren.length:', connectedChildren.length);
        console.log('🎯 students.length:', students.length);
        
        const options = [];

        // Add connected children first (marked as connected)
        connectedChildren.forEach((child, index) => {
            console.log(`✅ Processing connected child [${index}]:`, child);
            const displayName = child.name || child.fullName || child.displayName || 'Unknown';
            const childId = child.id || child.uid;
            console.log(`✅ Child ID: ${childId}, Display Name: ${displayName}`);
            
            if (childId && child.email) {
                options.push({
                    value: childId,
                    label: `${displayName} - ${child.email} (Connected)`,
                    data: child,
                    isConnected: true
                });
                console.log(`✅ Added connected child option:`, {
                    value: childId,
                    label: `${displayName} - ${child.email} (Connected)`,
                    isConnected: true
                });
            } else {
                console.warn('⚠️ Skipping child due to missing ID or email:', child);
            }
        });

        // Add other students (not connected)
        const connectedIds = connectedChildren.map(child => child.id || child.uid).filter(Boolean);
        console.log('🎯 Connected IDs for filtering:', connectedIds);
        
        students
            .filter(student => {
                const studentId = student.id || student.uid;
                return studentId && !connectedIds.includes(studentId);
            })
            .forEach((student, index) => {
                console.log(`➕ Processing non-connected student [${index}]:`, student);
                const displayName = student.name || student.fullName || student.displayName || 'Unknown';
                const studentId = student.id || student.uid;
                
                if (studentId && student.email) {
                    options.push({
                        value: studentId,
                        label: `${displayName} - ${student.email}`,
                        data: student,
                        isConnected: false
                    });
                }
            });

        console.log('🎯 Final options created:', options);
        console.log('🎯 Total options count:', options.length);
        return options;
    };

    if (loading) {
        return (
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Child
                </label>
                <div className="animate-pulse bg-gray-200 h-10 rounded"></div>
            </div>
        );
    }

    const options = getOptions();

    return (
        <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                    Select Child to View
                </label>
                <button
                    onClick={handleRefresh}
                    disabled={loading}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Refresh daftar anak"
                >
                    {loading ? (
                        <>
                            <svg className="w-3 h-3 mr-1 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Refreshing...
                        </>
                    ) : (
                        <>
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Refresh
                        </>
                    )}
                </button>
            </div>
            
            <select
                value={selectedChild ? (selectedChild.id || selectedChild.uid) : ''}
                onChange={handleChildChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
                <option value="">Choose a student to connect with...</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            
            {/* Display selected child info */}
            {selectedChild && (
                <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <h4 className="font-medium text-gray-900">
                                {selectedChild.name || selectedChild.fullName || selectedChild.displayName || 'Unknown Name'}
                            </h4>
                            <p className="text-sm text-gray-600">{selectedChild.email}</p>
                            {selectedChild.university && (
                                <p className="text-sm text-gray-500">University: {selectedChild.university}</p>
                            )}
                            {selectedChild.major && (
                                <p className="text-sm text-gray-500">Major: {selectedChild.major}</p>
                            )}
                            <div className="flex items-center gap-2 mt-2">
                                {connectedChildren.some(child => child.id === selectedChild.id) ? (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        ✓ Connected
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                        Not Connected
                                    </span>
                                )}
                            </div>
                        </div>
                        
                        {/* Send Request Button - only show if not connected */}
                        {!connectedChildren.some(child => child.id === selectedChild.id) && (
                            <button
                                onClick={() => handleSendConnectionRequest(selectedChild.id, selectedChild.name)}
                                disabled={sending}
                                className="ml-4 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {sending ? 'Sending...' : 'Send Request'}
                            </button>
                        )}
                    </div>
                </div>
            )}
            
            {connectedChildren.length === 0 && (
                <p className="text-sm text-yellow-600 mt-2">
                    ⚠️ You don't have any connected children yet. Select a student and send a connection request.
                </p>
            )}
        </div>
    );
};

export default ChildSelector;
