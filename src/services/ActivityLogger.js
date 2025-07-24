import { collection, addDoc, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Log u            console.log(`🎯 [DEBUG] Calling generateRecommendations with behavior analysis for type: ${type}`);
        // Get recommendations based on behavior
        const recommendations = await generateRecommendations(behaviorAn    console.log('🏫 [DEBUG] Calculating university recommendations...');
    console.log('📊 [DEBUG] Universities available:', universities.length);
    console.log('📈 [DEBUG] Behavior analysis received:', behaviorAnalysis);
    console.log('🔍 [DEBUG] University sample:', universities.slice(0, 3));
    
    // Additional logging for university structure
    if (universities.length > 0) {
        console.log('🔍 [DEBUG] First university structure:', JSON.stringify(universities[0], null, 2));
    }

    if (universities.length === 0) {
        console.log('❌ No universities available for recommendation');
        return null;
    }ype);
        console.log('🎯 [DEBUG] Generated recommendations:', recommendations);
        
        // Enhanced debug logging for the return value
        console.log('🔍 [DEBUG] Recommendations object structure:', JSON.stringify(recommendations, null, 2));
        console.log('🔍 [DEBUG] Recommendations.university:', recommendations.university);
        console.log('🔍 [DEBUG] Recommendations.scholarship:', recommendations.scholarship);
        console.log('🔍 [DEBUG] About to return recommendations for type:', type);

        return recommendations;tivity to Firestore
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
        console.log(`🔍 [DEBUG] Getting behavior recommendations for user ${userId}, type: ${type}`);
        console.log(`🔍 [DEBUG] Current timestamp: ${new Date().toISOString()}`);
        
        if (!userId) {
            console.warn('❌ [DEBUG] Cannot get recommendations: userId is required');
            return { university: null, scholarship: null };
        }

        if (!['university', 'scholarship'].includes(type)) {
            console.warn('❌ [DEBUG] Invalid type. Must be "university" or "scholarship"');
            return { university: null, scholarship: null };
        }

        console.log(`📋 [DEBUG] Calling getUserActivityLogs with userId: ${userId}, limit: 50`);
        // Get recent activity logs (last 50 activities)
        const activityLogs = await getUserActivityLogs(userId, 50);
        console.log(`📊 [DEBUG] Found ${activityLogs.length} activity logs`);
        console.log(`📋 [DEBUG] Sample activity logs:`, activityLogs.slice(0, 3));

        if (activityLogs.length === 0) {
            console.log('🔮 [DEBUG] No activity logs found for user, providing default recommendations...');
            
            // Still try to provide recommendations even without activity logs
            const defaultBehavior = {
                keywords: {},
                countries: {},
                majors: {},
                viewedUniversities: {},
                viewedScholarships: {},
                searchFrequency: 0,
                filterFrequency: 0,
                viewProfileFrequency: 0
            };

            console.log(`🎯 [DEBUG] Calling generateRecommendations with default behavior for type: ${type}`);
            // Get recommendations with empty behavior analysis (will trigger fallback logic)
            const recommendations = await generateRecommendations(defaultBehavior, type);
            console.log('🎯 [DEBUG] Default recommendations result:', recommendations);
            return recommendations;
        }

        console.log(`📈 [DEBUG] Calling analyzeBehaviorPatterns with ${activityLogs.length} logs`);
        // Analyze user behavior patterns
        const behaviorAnalysis = analyzeBehaviorPatterns(activityLogs);
        console.log('📈 [DEBUG] Behavior analysis result:', behaviorAnalysis);

        console.log(`🔮 [DEBUG] Calling generateRecommendations with behavior analysis for type: ${type}`);
        // Get recommendations based on behavior
        const recommendations = await generateRecommendations(behaviorAnalysis, type);
        console.log('🎯 [DEBUG] Generated recommendations:', recommendations);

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
export const analyzeBehaviorPatterns = (activityLogs) => {
    const patterns = {
        keywords: {},
        countries: {},
        majors: {},
        viewedUniversities: {},
        viewedScholarships: {},
        viewedMajors: {}, // Add major viewing patterns
        searchFrequency: 0,
        filterFrequency: 0,
        viewProfileFrequency: 0,
        majorViewFrequency: 0, // Add major view frequency
        explorePageViews: {} // Track page exploration patterns
    };

    activityLogs.forEach(log => {
        // Count activity types
        if (log.type === 'search') patterns.searchFrequency++;
        if (log.type === 'filter') patterns.filterFrequency++;
        if (log.type === 'view_profile') patterns.viewProfileFrequency++;
        if (log.type === 'view_major') patterns.majorViewFrequency++; // Count major views
        if (log.type === 'page_view') {
            const page = log.targetId || 'unknown';
            patterns.explorePageViews[page] = (patterns.explorePageViews[page] || 0) + 1;
        }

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

        // Track viewed majors from major exploration
        if (log.type === 'view_major' && log.majorName) {
            const majorName = log.majorName.toLowerCase();
            patterns.viewedMajors[majorName] = (patterns.viewedMajors[majorName] || 0) + 1;
            patterns.majors[majorName] = (patterns.majors[majorName] || 0) + 1; // Also count in majors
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
        console.log('🎯 [DEBUG] Starting generateRecommendations with type:', type);
        console.log('🎯 [DEBUG] Behavior analysis received:', behaviorAnalysis);
        
        const recommendations = { university: null, scholarship: null };

        console.log('🎯 [DEBUG] Calling getUniversitiesData() and getScholarshipsData()...');
        // Get universities and scholarships data
        const [universities, scholarships] = await Promise.all([
            getUniversitiesData(),
            getScholarshipsData()
        ]);

        console.log(`📚 [DEBUG] Fetched ${universities.length} universities and ${scholarships.length} scholarships`);
        if (universities.length > 0) {
            console.log(`📚 [DEBUG] Sample university:`, universities[0]);
        }
        if (scholarships.length > 0) {
            console.log(`💰 [DEBUG] Sample scholarship:`, scholarships[0]);
        }

        // Generate university recommendation
        if (type === 'university' || type === 'both') {
            console.log('🎓 [DEBUG] Generating university recommendation...');
            console.log('🎓 [DEBUG] Calling calculateUniversityRecommendation with', universities.length, 'universities');
            
            const universityRecommendation = calculateUniversityRecommendation(
                universities,
                behaviorAnalysis
            );
            recommendations.university = universityRecommendation;
            console.log('🎓 [DEBUG] University recommendation result:', universityRecommendation);
        }

        // Generate scholarship recommendation
        if (type === 'scholarship' || type === 'both') {
            console.log('💰 [DEBUG] Generating scholarship recommendation...');
            console.log('💰 [DEBUG] Calling calculateScholarshipRecommendation with', scholarships.length, 'scholarships');
            
            const scholarshipRecommendation = calculateScholarshipRecommendation(
                scholarships,
                behaviorAnalysis
            );
            recommendations.scholarship = scholarshipRecommendation;
            console.log('💰 [DEBUG] Scholarship recommendation result:', scholarshipRecommendation);
        }

        console.log('✅ Final recommendations:', recommendations);
        console.log('✅ [DEBUG] Final recommendations.university:', recommendations.university);
        console.log('✅ [DEBUG] Final recommendations.scholarship:', recommendations.scholarship);
        console.log('✅ [DEBUG] University is null?', recommendations.university === null);
        console.log('✅ [DEBUG] University is undefined?', recommendations.university === undefined);
        console.log('✅ [DEBUG] University type:', typeof recommendations.university);
        
        // Return the specific type requested, not the whole object
        if (type === 'university') {
            console.log('✅ [DEBUG] Returning university only:', recommendations.university);
            return { university: recommendations.university };
        } else if (type === 'scholarship') {
            console.log('✅ [DEBUG] Returning scholarship only:', recommendations.scholarship);
            return { scholarship: recommendations.scholarship };
        } else {
            console.log('✅ [DEBUG] Returning both recommendations');
            return recommendations;
        }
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
        console.log('📚 [DEBUG] Starting to fetch universities from Firestore...');
        const universitiesRef = collection(db, 'universities');
        const q = query(universitiesRef, orderBy('name'));
        const querySnapshot = await getDocs(q);
        
        console.log('📊 [DEBUG] Firestore query completed. Documents found:', querySnapshot.size);
        
        if (querySnapshot.size === 0) {
            console.log('❌ [DEBUG] No universities found in Firestore! This is the root cause.');
            console.log('🔧 [DEBUG] Database may be empty or collection name might be wrong.');
            console.log('🔧 [DEBUG] Please check:');
            console.log('   1. Is the collection name "universities" correct?');
            console.log('   2. Are there any documents in the universities collection?');
            console.log('   3. Are the Firestore rules allowing read access?');
            
            // Return empty array instead of sample data to be consistent
            console.log('📋 [DEBUG] Returning empty array - no universities available for recommendations');
            return [];
        }
        
        const universities = [];
        querySnapshot.forEach((doc) => {
            const universityData = {
                id: doc.id,
                ...doc.data()
            };
            universities.push(universityData);
            console.log('🏫 [DEBUG] Added university:', universityData.name);
        });

        console.log('✅ [DEBUG] Universities fetch completed. Total:', universities.length);
        console.log('📋 [DEBUG] Universities list:', universities.map(u => u.name));
        return universities;
    } catch (error) {
        console.error('❌ [DEBUG] Error fetching universities:', error);
        console.error('❌ [DEBUG] Error details:', error.message);
        
        // Return sample data even on error
        const sampleUniversities = [
            {
                id: 'error-fallback-1',
                name: 'Fallback University',
                country: 'Global',
                majors: ['General Studies'],
                programs: ['Bachelor'],
                ranking: 100,
                description: 'Emergency fallback university',
                recommendationScore: 0
            }
        ];
        
        console.log('🚨 [DEBUG] Using error fallback universities:', sampleUniversities);
        return sampleUniversities;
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
    console.log('🏫 [DEBUG] Calculating university recommendations...');
    console.log('📊 [DEBUG] Universities available:', universities.length);
    console.log('📈 [DEBUG] Behavior analysis received:', behaviorAnalysis);
    console.log('🔍 [DEBUG] University sample:', universities.slice(0, 3));

    if (universities.length === 0) {
        console.log('❌ [DEBUG] No universities available for recommendation');
        return null;
    }

    console.log('🏫 [DEBUG] Starting to score universities...');
    const scoredUniversities = universities.map((university, index) => {
        let score = 0;
        console.log(`🔍 [DEBUG] Scoring university ${index + 1}/${universities.length}: ${university.name}`);

        // Score based on viewed universities (highest weight)
        if (behaviorAnalysis.viewedUniversities && behaviorAnalysis.viewedUniversities[university.id]) {
            const viewCount = behaviorAnalysis.viewedUniversities[university.id];
            score += viewCount * 10;
            console.log(`   📈 [DEBUG] Viewed universities score: +${viewCount * 10} (viewed ${viewCount} times)`);
        }

        // Score based on country matches
        if (university.country) {
            const countryLower = university.country.toLowerCase();
            Object.entries(behaviorAnalysis.countries).forEach(([country, count]) => {
                if (countryLower.includes(country) || country.includes(countryLower)) {
                    score += count * 5;
                    console.log(`   🌍 [DEBUG] Country match score: +${count * 5} (matched country: ${country})`);
                }
            });
        }

        // Score based on major matches
        if (university.majors && Array.isArray(university.majors)) {
            university.majors.forEach(major => {
                let majorName = '';
                
                // Handle both string and object format for majors
                if (typeof major === 'string') {
                    majorName = major.toLowerCase();
                } else if (typeof major === 'object' && major.majorName) {
                    majorName = major.majorName.toLowerCase();
                }
                
                // Score based on searched majors (from keywords/search)
                Object.entries(behaviorAnalysis.majors).forEach(([searchedMajor, count]) => {
                    if (majorName.includes(searchedMajor) || searchedMajor.includes(majorName)) {
                        score += count * 3;
                        console.log(`   🎓 [DEBUG] Major search match score: +${count * 3} (searched major: ${searchedMajor})`);
                    }
                });
                
                // Score based on viewed majors (higher weight for direct major views)
                if (behaviorAnalysis.viewedMajors) {
                    Object.entries(behaviorAnalysis.viewedMajors).forEach(([viewedMajor, count]) => {
                        if (majorName.includes(viewedMajor) || viewedMajor.includes(majorName)) {
                            score += count * 8; // Increased weight for viewed majors
                            console.log(`   👁️ [DEBUG] Major view match score: +${count * 8} (viewed major: ${viewedMajor})`);
                        }
                    });
                }

                // Additional scoring for partial major name matches (more flexible)
                if (behaviorAnalysis.keywords) {
                    Object.entries(behaviorAnalysis.keywords).forEach(([keyword, count]) => {
                        // Split major name into words for better matching
                        const majorWords = majorName.split(' ');
                        const keywordWords = keyword.split(' ');
                        
                        // Check for word-level matches
                        majorWords.forEach(majorWord => {
                            keywordWords.forEach(keywordWord => {
                                if (majorWord.length > 3 && keywordWord.length > 3 && 
                                    (majorWord.includes(keywordWord) || keywordWord.includes(majorWord))) {
                                    score += count * 1.5; // Partial match bonus
                                    console.log(`   🔤 [DEBUG] Partial major word match: +${count * 1.5} (${majorWord} ~ ${keywordWord})`);
                                }
                            });
                        });
                    });
                }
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
                console.log(`   🔑 [DEBUG] Keyword match score: +${count * 2} (matched keyword: ${keyword})`);
            }
        });

        // Score based on explore page activity (enhanced for major exploration)
        if (behaviorAnalysis.explorePageViews) {
            Object.entries(behaviorAnalysis.explorePageViews).forEach(([page, count]) => {
                if (page === 'explore-majors') {
                    score += count * 3; // Higher bonus for major exploration
                    console.log(`   🔍 [DEBUG] Major exploration bonus: +${count * 3} (explored majors ${count} times)`);
                } else if (page === 'explore-colleges') {
                    score += count * 1; // Standard bonus for college exploration
                    console.log(`   🔍 [DEBUG] College exploration bonus: +${count * 1} (explored colleges ${count} times)`);
                }
            });
        }

        // Bonus score for major view frequency (enhanced scoring)
        if (behaviorAnalysis.majorViewFrequency > 0) {
            const majorBonus = Math.min(behaviorAnalysis.majorViewFrequency * 3, 15); // Increased bonus and cap
            score += majorBonus;
            console.log(`   📚 [DEBUG] Major exploration bonus: +${majorBonus} (viewed ${behaviorAnalysis.majorViewFrequency} majors)`);
        }

        // Additional bonus for recent major exploration activity
        if (behaviorAnalysis.viewedMajors && Object.keys(behaviorAnalysis.viewedMajors).length > 0) {
            const uniqueMajorsViewed = Object.keys(behaviorAnalysis.viewedMajors).length;
            const diversityBonus = Math.min(uniqueMajorsViewed * 2, 10);
            score += diversityBonus;
            console.log(`   🌟 [DEBUG] Major diversity bonus: +${diversityBonus} (viewed ${uniqueMajorsViewed} different majors)`);
        }

        console.log(`   ✅ [DEBUG] Total score for ${university.name}: ${score}`);
        return {
            ...university,
            recommendationScore: score
        };
    });

    // Sort by score
    scoredUniversities.sort((a, b) => b.recommendationScore - a.recommendationScore);
    
    console.log('📊 Top 5 universities by score:', scoredUniversities.slice(0, 5).map(u => ({
        name: u.name,
        score: u.recommendationScore
    })));

    // Return top university with meaningful score, or null if insufficient activity
    let topUniversity = scoredUniversities.find(uni => uni.recommendationScore > 2); // Increased threshold
    
    console.log('🔍 [DEBUG] Looking for university with score > 2...');
    console.log('🔍 [DEBUG] Found university with score > 2?', !!topUniversity);
    if (topUniversity) {
        console.log('🔍 [DEBUG] Top university found:', topUniversity.name, 'Score:', topUniversity.recommendationScore);
    }
    
    if (!topUniversity) {
        console.log('📊 [DEBUG] No meaningful behavioral matches found for universities (score < 2)');
        console.log('📊 [DEBUG] This means user needs more exploration activity');
        
        // Only provide fallback if user has some basic activity
        const hasMinimumActivity = 
            behaviorAnalysis.searchFrequency > 0 || 
            behaviorAnalysis.viewProfileFrequency > 0 || 
            behaviorAnalysis.majorViewFrequency > 0 ||
            (behaviorAnalysis.explorePageViews && Object.keys(behaviorAnalysis.explorePageViews).length > 0);

        if (hasMinimumActivity && universities.length > 0) {
            console.log('🎲 [DEBUG] User has some activity, providing fallback university');
            // Enhanced fallback: Try to get a university with good ranking first
            let fallbackUniversity = universities.find(uni => uni.ranking && uni.ranking <= 50);
            
            if (!fallbackUniversity) {
                // If no top-ranked universities, get any university
                fallbackUniversity = universities[0];
            }
            
            if (fallbackUniversity) {
                console.log('🎲 [DEBUG] Fallback university selected:', fallbackUniversity.name);
                topUniversity = {
                    ...fallbackUniversity,
                    recommendationScore: 1 // Minimal score to indicate it's a fallback
                };
                console.log('🎲 [DEBUG] Final fallback university object:', topUniversity);
            }
        } else {
            console.log('❌ [DEBUG] No minimum activity found - no university recommendation');
            return null;
        }
    }

    console.log('🎯 [DEBUG] Selected university recommendation:', topUniversity?.name);
    console.log('🔍 [DEBUG] Full university recommendation object:', topUniversity);
    console.log('📈 [DEBUG] Final recommendation score:', topUniversity?.recommendationScore);
    
    const result = topUniversity;
    console.log('🎯 [DEBUG] Returning from calculateUniversityRecommendation:', result);
    console.log('✅ [DEBUG] Result is not null:', result !== null);
    console.log('✅ [DEBUG] Result has name:', result?.name);
    return result;
};

/**
 * Calculate scholarship recommendation score
 * @param {Array} scholarships - Array of scholarships
 * @param {Object} behaviorAnalysis - User behavior patterns
 * @returns {Object|null} Top scholarship recommendation
 */
const calculateScholarshipRecommendation = (scholarships, behaviorAnalysis) => {
    console.log('🎓 Calculating scholarship recommendations...');
    console.log('Scholarships available:', scholarships.length);

    if (scholarships.length === 0) {
        console.log('❌ No scholarships available');
        return null;
    }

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

        // Score based on major matches (enhanced for scholarship recommendations)
        if (scholarship.major || scholarship.coverage) {
            // Check both major field and coverage array
            const scholarshipMajors = [];
            
            if (scholarship.major) {
                scholarshipMajors.push(scholarship.major.toLowerCase());
            }
            
            if (scholarship.coverage && Array.isArray(scholarship.coverage)) {
                scholarship.coverage.forEach(coverage => {
                    scholarshipMajors.push(coverage.toLowerCase());
                });
            }
            
            scholarshipMajors.forEach(scholarshipMajor => {
                // Score based on searched majors (from keywords/search)
                Object.entries(behaviorAnalysis.majors).forEach(([searchedMajor, count]) => {
                    if (scholarshipMajor.includes(searchedMajor) || searchedMajor.includes(scholarshipMajor)) {
                        score += count * 4; // Higher weight for scholarship-major match
                        console.log(`   🎓 [DEBUG] Scholarship major search match: +${count * 4} (searched major: ${searchedMajor})`);
                    }
                });
                
                // Score based on viewed majors (higher weight for direct major views)
                if (behaviorAnalysis.viewedMajors) {
                    Object.entries(behaviorAnalysis.viewedMajors).forEach(([viewedMajor, count]) => {
                        if (scholarshipMajor.includes(viewedMajor) || viewedMajor.includes(scholarshipMajor)) {
                            score += count * 8; // Very high weight for viewed majors in scholarships
                            console.log(`   👁️ [DEBUG] Scholarship major view match: +${count * 8} (viewed major: ${viewedMajor})`);
                        }
                    });
                }

                // Additional scoring for partial major name matches (more flexible)
                if (behaviorAnalysis.keywords) {
                    Object.entries(behaviorAnalysis.keywords).forEach(([keyword, count]) => {
                        // Split major name into words for better matching
                        const majorWords = scholarshipMajor.split(' ');
                        const keywordWords = keyword.split(' ');
                        
                        // Check for word-level matches
                        majorWords.forEach(majorWord => {
                            keywordWords.forEach(keywordWord => {
                                if (majorWord.length > 3 && keywordWord.length > 3 && 
                                    (majorWord.includes(keywordWord) || keywordWord.includes(majorWord))) {
                                    score += count * 2; // Higher partial match bonus for scholarships
                                    console.log(`   🔤 [DEBUG] Scholarship partial major word match: +${count * 2} (${majorWord} ~ ${keywordWord})`);
                                }
                            });
                        });
                    });
                }
            });
        }

        // Score based on general keyword matches
        Object.entries(behaviorAnalysis.keywords).forEach(([keyword, count]) => {
            const scholarshipText = (
                scholarship.name + ' ' + 
                scholarship.country + ' ' + 
                (scholarship.major || '') + ' ' +
                (scholarship.coverage ? scholarship.coverage.join(' ') : '') + ' ' +
                (scholarship.description || '')
            ).toLowerCase();

            if (scholarshipText.includes(keyword)) {
                score += count * 2;
                console.log(`   🔑 [DEBUG] Scholarship keyword match: +${count * 2} (matched keyword: ${keyword})`);
            }
        });

        // Score based on explore page activity (enhanced for major exploration)
        if (behaviorAnalysis.explorePageViews) {
            Object.entries(behaviorAnalysis.explorePageViews).forEach(([page, count]) => {
                if (page === 'explore-majors') {
                    score += count * 3; // Increased bonus for major exploration (highly relevant to scholarships)
                    console.log(`   🔍 [DEBUG] Scholarship major exploration bonus: +${count * 3} (explored majors ${count} times)`);
                } else if (page === 'explore-scholarships') {
                    score += count * 4; // Higher bonus for scholarship exploration
                    console.log(`   🔍 [DEBUG] Scholarship exploration bonus: +${count * 4} (explored scholarships ${count} times)`);
                } else if (page === 'explore-colleges') {
                    score += count * 1; // Small bonus for college exploration
                    console.log(`   🔍 [DEBUG] College exploration bonus: +${count * 1} (explored colleges ${count} times)`);
                }
            });
        }

        // Enhanced bonus score for major view frequency (academic interest is crucial for scholarships)
        if (behaviorAnalysis.majorViewFrequency > 0) {
            const majorBonus = Math.min(behaviorAnalysis.majorViewFrequency * 3, 15); // Increased bonus for academic interest
            score += majorBonus;
            console.log(`   📚 [DEBUG] Scholarship major exploration bonus: +${majorBonus} (viewed ${behaviorAnalysis.majorViewFrequency} majors)`);
        }

        // Enhanced bonus for academic diversity (very relevant for scholarship applications)
        if (behaviorAnalysis.viewedMajors && Object.keys(behaviorAnalysis.viewedMajors).length > 0) {
            const uniqueMajorsViewed = Object.keys(behaviorAnalysis.viewedMajors).length;
            const academicDiversityBonus = Math.min(uniqueMajorsViewed * 2, 10); // Increased bonus
            score += academicDiversityBonus;
            console.log(`   🌟 [DEBUG] Scholarship academic diversity bonus: +${academicDiversityBonus} (viewed ${uniqueMajorsViewed} different majors)`);
        }

        console.log(`   ✅ [DEBUG] Total score for ${scholarship.name}: ${score}`);

        return {
            ...scholarship,
            recommendationScore: score
        };
    });

    // Sort by score
    scoredScholarships.sort((a, b) => b.recommendationScore - a.recommendationScore);
    
    console.log('📊 Top 5 scholarships by score:', scoredScholarships.slice(0, 5).map(s => ({
        name: s.name,
        score: s.recommendationScore
    })));

    // Return top scholarship with meaningful score, or null if insufficient activity
    let topScholarship = scoredScholarships.find(scholarship => scholarship.recommendationScore > 3); // Increased threshold
    
    if (!topScholarship) {
        console.log('📊 [DEBUG] No meaningful behavioral matches found for scholarships (score < 3)');
        console.log('📊 [DEBUG] This means user needs more scholarship/academic exploration activity');
        
        // Only provide fallback if user has some basic activity
        const hasMinimumActivity = 
            behaviorAnalysis.searchFrequency > 0 || 
            behaviorAnalysis.viewProfileFrequency > 0 || 
            behaviorAnalysis.majorViewFrequency > 0 ||
            (behaviorAnalysis.explorePageViews && Object.keys(behaviorAnalysis.explorePageViews).length > 0);

        if (hasMinimumActivity && scholarships.length > 0) {
            console.log('🎲 [DEBUG] User has some activity, providing fallback scholarship');
            let fallbackScholarship = scholarships[0];
            
            topScholarship = {
                ...fallbackScholarship,
                recommendationScore: 1 // Minimal score to indicate it's a fallback
            };
            console.log('🎲 [DEBUG] Fallback scholarship provided:', topScholarship.name);
        } else {
            console.log('❌ [DEBUG] No minimum activity found - no scholarship recommendation');
            return null;
        }
    }

    console.log('🎯 [DEBUG] Selected scholarship recommendation:', topScholarship?.name);
    console.log('🔍 [DEBUG] Full scholarship recommendation object:', topScholarship);
    
    const result = topScholarship || null;
    console.log('🎯 [DEBUG] Returning from calculateScholarshipRecommendation:', result);
    return result;
};
