import { collection, addDoc, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Log user activity to Firestore
 * @param {string} userId - User ID
 * @param {Object} activity - Activity data
 * @param {string} activity.type - Type of activity: "search", "view_profile", "filter"
 * @param {string} [activity.keyword] - Search keyword or filter value
 * @param {string} [activity.targetId] - ID of the target (university/scholarship)
 * @param {string} [activity.targetType] - Type of target: "university" | "scholarship"
 * @param {Object} [activity.additionalData] - Additional data for the activity
 */
export const logActivity = async (userId, activity) => {
    try {
        if (!userId) {
            console.warn('Cannot log activity: userId is required');
            return;
        }

        const activityData = {
            type: activity.type,
            keyword: activity.keyword || null,
            targetId: activity.targetId || null,
            targetType: activity.targetType || null,
            timestamp: new Date(),
            additionalData: activity.additionalData || null
        };

        // Validate required fields
        if (!activityData.type) {
            console.warn('Cannot log activity: type is required');
            return;
        }

        // Validate targetType if provided
        if (activityData.targetType && !['university', 'scholarship'].includes(activityData.targetType)) {
            console.warn('Invalid targetType. Must be "university" or "scholarship"');
            return;
        }

        // Add to user's activity logs subcollection
        const activityLogsRef = collection(db, 'users', userId, 'activityLogs');
        await addDoc(activityLogsRef, activityData);

        console.log('Activity logged successfully:', activityData);
    } catch (error) {
        console.error('Error logging activity:', error);
    }
};

/**
 * Get user's activity logs
 * @param {string} userId - User ID
 * @param {number} [limitCount=100] - Number of logs to retrieve
 * @param {string} [activityType] - Filter by activity type
 * @returns {Promise<Array>} Array of activity logs
 */
export const getUserActivityLogs = async (userId, limitCount = 100, activityType = null) => {
    try {
        if (!userId) {
            console.warn('Cannot get activity logs: userId is required');
            return [];
        }

        const activityLogsRef = collection(db, 'users', userId, 'activityLogs');
        
        let q;
        if (activityType) {
            q = query(
                activityLogsRef,
                where('type', '==', activityType),
                orderBy('timestamp', 'desc'),
                limit(limitCount)
            );
        } else {
            q = query(
                activityLogsRef,
                orderBy('timestamp', 'desc'),
                limit(limitCount)
            );
        }

        const querySnapshot = await getDocs(q);
        const logs = [];

        querySnapshot.forEach((doc) => {
            logs.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return logs;
    } catch (error) {
        console.error('Error getting activity logs:', error);
        return [];
    }
};

/**
 * Get behavior-based recommendations for user
 * @param {string} userId - User ID
 * @param {string} type - Type of recommendations: "university" | "scholarship"
 * @returns {Promise<Object>} Recommendation object with university and scholarship
 */
export const getBehaviorBasedRecommendations = async (userId, type) => {
    try {
        console.log(`🔍 Getting behavior recommendations for user ${userId}, type: ${type}`);
        
        if (!userId) {
            console.warn('Cannot get recommendations: userId is required');
            return { university: null, scholarship: null };
        }

        if (!['university', 'scholarship'].includes(type)) {
            console.warn('Invalid type. Must be "university" or "scholarship"');
            return { university: null, scholarship: null };
        }

        // Get recent activity logs (last 50 activities)
        const activityLogs = await getUserActivityLogs(userId, 50);
        console.log(`📊 Found ${activityLogs.length} activity logs`);

        if (activityLogs.length === 0) {
            console.log('No activity logs found for user');
            return { university: null, scholarship: null };
        }

        // Analyze user behavior patterns
        const behaviorAnalysis = analyzeBehaviorPatterns(activityLogs);
        console.log('📈 Behavior analysis:', behaviorAnalysis);

        // Get recommendations based on behavior
        const recommendations = await generateRecommendations(behaviorAnalysis, type);
        console.log('🎯 Generated recommendations:', recommendations);

        return recommendations;
    } catch (error) {
        console.error('Error getting behavior-based recommendations:', error);
        return { university: null, scholarship: null };
    }
};

/**
 * Analyze user behavior patterns from activity logs
 * @param {Array} activityLogs - Array of activity logs
 * @returns {Object} Behavior analysis results
 */
const analyzeBehaviorPatterns = (activityLogs) => {
    const patterns = {
        keywords: {},
        countries: {},
        majors: {},
        viewedUniversities: {},
        viewedScholarships: {},
        searchFrequency: 0,
        filterFrequency: 0,
        viewProfileFrequency: 0
    };

    activityLogs.forEach(log => {
        // Count activity types
        if (log.type === 'search') patterns.searchFrequency++;
        if (log.type === 'filter') patterns.filterFrequency++;
        if (log.type === 'view_profile') patterns.viewProfileFrequency++;

        // Analyze keywords
        if (log.keyword) {
            const keyword = log.keyword.toLowerCase();
            patterns.keywords[keyword] = (patterns.keywords[keyword] || 0) + 1;
            
            // Extract potential countries and majors from keywords
            if (isCountryKeyword(keyword)) {
                patterns.countries[keyword] = (patterns.countries[keyword] || 0) + 1;
            }
            if (isMajorKeyword(keyword)) {
                patterns.majors[keyword] = (patterns.majors[keyword] || 0) + 1;
            }
        }

        // Track viewed profiles
        if (log.type === 'view_profile' && log.targetId) {
            if (log.targetType === 'university') {
                patterns.viewedUniversities[log.targetId] = (patterns.viewedUniversities[log.targetId] || 0) + 1;
            } else if (log.targetType === 'scholarship') {
                patterns.viewedScholarships[log.targetId] = (patterns.viewedScholarships[log.targetId] || 0) + 1;
            }
        }
    });

    return patterns;
};

/**
 * Check if keyword is likely a country name
 * @param {string} keyword - Keyword to check
 * @returns {boolean} True if likely a country
 */
const isCountryKeyword = (keyword) => {
    const commonCountries = [
        'usa', 'united states', 'america', 'uk', 'united kingdom', 'england', 'britain',
        'canada', 'australia', 'germany', 'france', 'japan', 'china', 'singapore',
        'malaysia', 'indonesia', 'thailand', 'netherlands', 'sweden', 'norway',
        'switzerland', 'italy', 'spain', 'south korea', 'new zealand'
    ];
    return commonCountries.some(country => keyword.includes(country));
};

/**
 * Check if keyword is likely a major/field of study
 * @param {string} keyword - Keyword to check
 * @returns {boolean} True if likely a major
 */
const isMajorKeyword = (keyword) => {
    const commonMajors = [
        'computer science', 'engineering', 'business', 'medicine', 'law', 'psychology',
        'economics', 'mathematics', 'physics', 'chemistry', 'biology', 'history',
        'english', 'art', 'design', 'marketing', 'finance', 'accounting', 'management',
        'education', 'nursing', 'pharmacy', 'architecture', 'journalism', 'communications'
    ];
    return commonMajors.some(major => keyword.includes(major));
};

/**
 * Generate recommendations based on behavior analysis
 * @param {Object} behaviorAnalysis - User behavior patterns
 * @param {string} type - Type of recommendations
 * @returns {Promise<Object>} Recommendations object
 */
const generateRecommendations = async (behaviorAnalysis, type) => {
    try {
        console.log('🎯 Starting generateRecommendations with type:', type);
        const recommendations = { university: null, scholarship: null };

        // Get universities and scholarships data
        const [universities, scholarships] = await Promise.all([
            getUniversitiesData(),
            getScholarshipsData()
        ]);

        console.log(`📚 Fetched ${universities.length} universities and ${scholarships.length} scholarships`);

        // Generate university recommendation
        if (type === 'university' || type === 'both') {
            const universityRecommendation = calculateUniversityRecommendation(
                universities,
                behaviorAnalysis
            );
            recommendations.university = universityRecommendation;
            console.log('🎓 University recommendation:', universityRecommendation);
        }

        // Generate scholarship recommendation
        if (type === 'scholarship' || type === 'both') {
            const scholarshipRecommendation = calculateScholarshipRecommendation(
                scholarships,
                behaviorAnalysis
            );
            recommendations.scholarship = scholarshipRecommendation;
            console.log('💰 Scholarship recommendation:', scholarshipRecommendation);
        }

        console.log('✅ Final recommendations:', recommendations);
        return recommendations;
    } catch (error) {
        console.error('Error generating recommendations:', error);
        return { university: null, scholarship: null };
    }
};

/**
 * Get universities data from Firestore
 * @returns {Promise<Array>} Array of universities
 */
const getUniversitiesData = async () => {
    try {
        const universitiesRef = collection(db, 'universities');
        const q = query(universitiesRef, orderBy('name'));
        const querySnapshot = await getDocs(q);
        
        const universities = [];
        querySnapshot.forEach((doc) => {
            universities.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return universities;
    } catch (error) {
        console.error('Error fetching universities:', error);
        return [];
    }
};

/**
 * Get scholarships data from Firestore
 * @returns {Promise<Array>} Array of scholarships
 */
const getScholarshipsData = async () => {
    try {
        const scholarshipsRef = collection(db, 'scholarships');
        const q = query(scholarshipsRef, orderBy('name'));
        const querySnapshot = await getDocs(q);
        
        const scholarships = [];
        querySnapshot.forEach((doc) => {
            scholarships.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return scholarships;
    } catch (error) {
        console.error('Error fetching scholarships:', error);
        return [];
    }
};

/**
 * Calculate university recommendation score
 * @param {Array} universities - Array of universities
 * @param {Object} behaviorAnalysis - User behavior patterns
 * @returns {Object|null} Top university recommendation
 */
const calculateUniversityRecommendation = (universities, behaviorAnalysis) => {
    if (universities.length === 0) return null;

    const scoredUniversities = universities.map(university => {
        let score = 0;

        // Score based on viewed universities (highest weight)
        if (behaviorAnalysis.viewedUniversities[university.id]) {
            score += behaviorAnalysis.viewedUniversities[university.id] * 10;
        }

        // Score based on country matches
        if (university.country) {
            const countryLower = university.country.toLowerCase();
            Object.entries(behaviorAnalysis.countries).forEach(([country, count]) => {
                if (countryLower.includes(country) || country.includes(countryLower)) {
                    score += count * 5;
                }
            });
        }

        // Score based on major matches
        if (university.majors && Array.isArray(university.majors)) {
            university.majors.forEach(major => {
                const majorLower = major.toLowerCase();
                Object.entries(behaviorAnalysis.majors).forEach(([searchedMajor, count]) => {
                    if (majorLower.includes(searchedMajor) || searchedMajor.includes(majorLower)) {
                        score += count * 3;
                    }
                });
            });
        }

        // Score based on general keyword matches
        Object.entries(behaviorAnalysis.keywords).forEach(([keyword, count]) => {
            const universityText = (
                university.name + ' ' + 
                university.country + ' ' + 
                (university.majors ? university.majors.join(' ') : '') + ' ' +
                (university.description || '')
            ).toLowerCase();

            if (universityText.includes(keyword)) {
                score += count * 2;
            }
        });

        return {
            ...university,
            recommendationScore: score
        };
    });

    // Sort by score and return top recommendation
    scoredUniversities.sort((a, b) => b.recommendationScore - a.recommendationScore);
    
    // Return top university with score > 0
    const topUniversity = scoredUniversities.find(uni => uni.recommendationScore > 0);
    return topUniversity || null;
};

/**
 * Calculate scholarship recommendation score
 * @param {Array} scholarships - Array of scholarships
 * @param {Object} behaviorAnalysis - User behavior patterns
 * @returns {Object|null} Top scholarship recommendation
 */
const calculateScholarshipRecommendation = (scholarships, behaviorAnalysis) => {
    if (scholarships.length === 0) return null;

    const scoredScholarships = scholarships.map(scholarship => {
        let score = 0;

        // Score based on viewed scholarships (highest weight)
        if (behaviorAnalysis.viewedScholarships[scholarship.id]) {
            score += behaviorAnalysis.viewedScholarships[scholarship.id] * 10;
        }

        // Score based on country matches
        if (scholarship.country) {
            const countryLower = scholarship.country.toLowerCase();
            Object.entries(behaviorAnalysis.countries).forEach(([country, count]) => {
                if (countryLower.includes(country) || country.includes(countryLower)) {
                    score += count * 5;
                }
            });
        }

        // Score based on coverage matches (similar to majors)
        if (scholarship.coverage && Array.isArray(scholarship.coverage)) {
            scholarship.coverage.forEach(coverage => {
                const coverageLower = coverage.toLowerCase();
                Object.entries(behaviorAnalysis.majors).forEach(([searchedMajor, count]) => {
                    if (coverageLower.includes(searchedMajor) || searchedMajor.includes(coverageLower)) {
                        score += count * 3;
                    }
                });
            });
        }

        // Score based on general keyword matches
        Object.entries(behaviorAnalysis.keywords).forEach(([keyword, count]) => {
            const scholarshipText = (
                scholarship.name + ' ' + 
                scholarship.country + ' ' + 
                (scholarship.coverage ? scholarship.coverage.join(' ') : '') + ' ' +
                (scholarship.description || '')
            ).toLowerCase();

            if (scholarshipText.includes(keyword)) {
                score += count * 2;
            }
        });

        return {
            ...scholarship,
            recommendationScore: score
        };
    });

    // Sort by score and return top recommendation
    scoredScholarships.sort((a, b) => b.recommendationScore - a.recommendationScore);
    
    // Return top scholarship with score > 0
    const topScholarship = scoredScholarships.find(scholarship => scholarship.recommendationScore > 0);
    return topScholarship || null;
};
