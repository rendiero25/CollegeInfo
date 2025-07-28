import React, { useState, useEffect } from 'react';
import { auth } from '../firebase/config';

const ChildSelector = ({ onChildSelect, selectedChild, connectionStatus, currentUser, onSendRequest, showNotification }) => {
    const [students, setStudents] = useState([]);
    const [connectedChildren, setConnectedChildren] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    // Mock data for testing - replace with actual service calls when they work
    const mockStudents = [
        {
            id: 'student1',
            name: 'John Doe',
            email: 'john@student.com',
            university: 'Harvard University',
            major: 'Computer Science'
        },
        {
            id: 'student2', 
            name: 'Jane Smith',
            email: 'jane@student.com',
            university: 'MIT',
            major: 'Engineering'
        }
    ];

    const mockConnectedChildren = [
        {
            id: 'student1',
            name: 'John Doe',
            email: 'john@student.com',
            university: 'Harvard University',
            major: 'Computer Science'
        }
    ];

    useEffect(() => {
        const loadData = async () => {
            if (!auth.currentUser || !auth.currentUser.uid) {
                console.warn('ChildSelector: User not authenticated, skipping data load');
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                console.log('🔄 ChildSelector: Loading data...');
                
                // Use mock data for now
                setStudents(mockStudents);
                setConnectedChildren(mockConnectedChildren);

                console.log('📊 ChildSelector: Data loaded', {
                    students: mockStudents.length,
                    connectedChildren: mockConnectedChildren.length
                });
                
            } catch (error) {
                console.error('Error loading data:', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleSendConnectionRequest = async (studentId, studentName) => {
        if (!auth.currentUser || !auth.currentUser.uid) {
            console.warn('Cannot send connection request: user not authenticated');
            displayNotification('Please log in to send connection requests.', 'error');
            return;
        }

        if (!studentId || !studentName) {
            console.warn('Cannot send connection request: invalid student data');
            return;
        }

        setSending(true);
        try {
            // Mock successful request
            displayNotification(
                `Connection request sent to ${studentName}. They will receive a notification to accept your request.`,
                'success'
            );
            
        } catch (error) {
            console.error('Error sending connection request:', error);
            displayNotification('Failed to send connection request. Please try again.', 'error');
        } finally {
            setSending(false);
        }
    };

    const displayNotification = (message, type = 'info') => {
        if (showNotification) {
            showNotification(message, type);
            return;
        }

        if (window.showNotification) {
            window.showNotification(message, type);
            return;
        }

        // Fallback to alert
        alert(message);
    };

    const handleRefresh = async () => {
        if (!auth.currentUser?.uid) return;
        
        setLoading(true);
        try {
            console.log('🔄 Manual refresh triggered...');
            
            // Use mock data for refresh
            setStudents(mockStudents);
            setConnectedChildren(mockConnectedChildren);

            displayNotification(`✅ Daftar anak berhasil di-refresh! Ditemukan ${mockConnectedChildren.length} anak.`, 'success');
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

    const getOptions = () => {
        const options = [];

        // Add connected children first
        connectedChildren.forEach((child) => {
            const displayName = child.name || child.fullName || child.displayName || 'Unknown';
            const childId = child.id || child.uid;
            
            if (childId && child.email) {
                options.push({
                    value: childId,
                    label: `${displayName} - ${child.email} (Connected)`,
                    data: child,
                    isConnected: true
                });
            }
        });

        // Add other students (not connected)
        const connectedIds = connectedChildren.map(child => child.id || child.uid).filter(Boolean);
        
        students
            .filter(student => {
                const studentId = student.id || student.uid;
                return studentId && !connectedIds.includes(studentId);
            })
            .forEach((student) => {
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
