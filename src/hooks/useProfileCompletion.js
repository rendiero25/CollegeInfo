import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const useProfileCompletion = () => {
    const { currentUser } = useAuth();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isProfileComplete, setIsProfileComplete] = useState(true);
    
    // Define required fields for profile completion
    const requiredFields = useMemo(() => [
        'name',
        'phone',
        'dateOfBirth',
        'country',
        'province',
        'city'
    ], []);
    
    useEffect(() => {
        const fetchUserData = async () => {
            if (!currentUser) {
                setLoading(false);
                return;
            }
            
            try {
                const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    setUserData(data);
                    
                    // Check if profile is complete
                    const missingFields = requiredFields.filter(field => {
                        const value = data[field];
                        return !value || value.trim() === '';
                    });
                    
                    setIsProfileComplete(missingFields.length === 0);
                } else {
                    setIsProfileComplete(false);
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
                setIsProfileComplete(false);
            } finally {
                setLoading(false);
            }
        };
        
        fetchUserData();
    }, [currentUser, requiredFields]);
    
    const getMissingFields = () => {
        if (!userData) return requiredFields;
        
        const fieldLabels = {
            name: 'Full Name',
            phone: 'Phone Number',
            dateOfBirth: 'Date of Birth',
            country: 'Country',
            province: 'Province/State',
            city: 'City'
        };
        
        return requiredFields
            .filter(field => {
                const value = userData[field];
                return !value || value.trim() === '';
            })
            .map(field => ({
                field,
                label: fieldLabels[field]
            }));
    };
    
    const getCompletionPercentage = () => {
        if (!userData) return 0;
        
        const completedFields = requiredFields.filter(field => {
            const value = userData[field];
            return value && value.trim() !== '';
        });
        
        return Math.round((completedFields.length / requiredFields.length) * 100);
    };
    
    return {
        userData,
        loading,
        isProfileComplete,
        getMissingFields,
        getCompletionPercentage
    };
};

export default useProfileCompletion;
