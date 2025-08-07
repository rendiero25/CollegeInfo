# 24. Activity Logging & User Analytics

## 📋 **Overview**

The activity logging and user analytics system provides comprehensive tracking of student interactions, behavior patterns, and platform usage. This system enables data-driven improvements, personalized recommendations, and insights into user engagement while maintaining privacy compliance.

## 🎯 **Analytics Objectives**

- Track user behavior and interaction patterns
- Generate personalized recommendations
- Improve platform functionality and user experience
- Provide insights for educational content optimization
- Ensure privacy-compliant data collection
- Support administrative decision-making

## 📊 **Activity Logging Categories**

### **1. Authentication & Session Analytics**

#### **Login/Logout Tracking**
```javascript
// Authentication Analytics:
const authenticationLogs = {
  event: "USER_LOGIN" | "USER_LOGOUT" | "SESSION_TIMEOUT",
  userId: string,
  timestamp: timestamp,
  sessionId: string,
  loginMethod: "EMAIL_PASSWORD" | "GOOGLE_SSO",
  deviceInfo: {
    userAgent: string,
    platform: string,
    screenResolution: string,
    timezone: string
  },
  location: {
    country: string,
    region: string,
    city: string
  },
  sessionDuration: number, // For logout events
  ipAddress: string // Hashed for privacy
};
```

#### **Authentication Analytics Implementation**
```jsx
// Auth Analytics Service:
const AuthAnalytics = {
  logLogin: (userId, method, deviceInfo) => {
    const loginEvent = {
      event: 'USER_LOGIN',
      userId,
      timestamp: new Date(),
      sessionId: generateSessionId(),
      loginMethod: method,
      deviceInfo: {
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        screenResolution: `${screen.width}x${screen.height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      }
    };
    
    // Log to Firebase Analytics
    logEvent(analytics, 'login', {
      method: method.toLowerCase()
    });
    
    // Store detailed logs in Firestore
    addDoc(collection(db, 'activity_logs'), loginEvent);
  },
  
  logLogout: (userId, sessionDuration) => {
    const logoutEvent = {
      event: 'USER_LOGOUT',
      userId,
      timestamp: new Date(),
      sessionDuration
    };
    
    logEvent(analytics, 'logout', {
      session_duration: sessionDuration
    });
    
    addDoc(collection(db, 'activity_logs'), logoutEvent);
  }
};
```

### **2. Navigation & Page Analytics**

#### **Page View Tracking**
```javascript
// Page Analytics:
const pageViewLogs = {
  event: "PAGE_VIEW",
  userId: string,
  page: string,
  url: string,
  timestamp: timestamp,
  sessionId: string,
  referrer: string,
  timeOnPage: number,
  exitPage: boolean,
  scrollDepth: number,
  pageLoadTime: number
};
```

#### **Navigation Analytics Implementation**
```jsx
// Page Analytics Hook:
const usePageAnalytics = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [pageStartTime, setPageStartTime] = useState(Date.now());

  useEffect(() => {
    // Log page view
    const pageView = {
      event: 'PAGE_VIEW',
      userId: user?.id,
      page: location.pathname,
      url: window.location.href,
      timestamp: new Date(),
      sessionId: getSessionId(),
      referrer: document.referrer,
      pageLoadTime: Date.now() - pageStartTime
    };

    // Firebase Analytics
    logEvent(analytics, 'page_view', {
      page_title: document.title,
      page_location: window.location.href
    });

    // Detailed logging
    addDoc(collection(db, 'activity_logs'), pageView);

    // Set up scroll depth tracking
    const handleScroll = throttle(() => {
      const scrollDepth = Math.round(
        (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100
      );
      
      if (scrollDepth > 0 && scrollDepth % 25 === 0) {
        logEvent(analytics, 'scroll', {
          page_title: document.title,
          scroll_depth: scrollDepth
        });
      }
    }, 1000);

    window.addEventListener('scroll', handleScroll);
    setPageStartTime(Date.now());

    return () => {
      // Log time on page when leaving
      const timeOnPage = Date.now() - pageStartTime;
      logEvent(analytics, 'page_timing', {
        page_title: document.title,
        time_on_page: timeOnPage
      });
      
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location, user]);
};
```

### **3. Search & Discovery Analytics**

#### **Search Behavior Tracking**
```javascript
// Search Analytics:
const searchLogs = {
  event: "SEARCH_PERFORMED",
  userId: string,
  searchType: "UNIVERSITY" | "SCHOLARSHIP" | "MAJOR",
  searchQuery: string,
  searchFilters: {
    country: [string],
    tuitionRange: { min: number, max: number },
    level: string,
    major: string
  },
  resultsCount: number,
  resultClicks: [
    {
      resultId: string,
      position: number,
      timestamp: timestamp
    }
  ],
  sessionId: string,
  timestamp: timestamp
};
```

#### **Search Analytics Implementation**
```jsx
// Search Analytics Service:
const SearchAnalytics = {
  logSearch: (searchParams, resultsCount) => {
    const searchEvent = {
      event: 'SEARCH_PERFORMED',
      userId: getCurrentUserId(),
      searchType: searchParams.type,
      searchQuery: searchParams.query,
      searchFilters: searchParams.filters,
      resultsCount,
      sessionId: getSessionId(),
      timestamp: new Date()
    };

    // Firebase Analytics
    logEvent(analytics, 'search', {
      search_term: searchParams.query,
      search_type: searchParams.type
    });

    // Detailed logging
    addDoc(collection(db, 'activity_logs'), searchEvent);
  },

  logSearchResultClick: (resultId, position, searchQuery) => {
    const clickEvent = {
      event: 'SEARCH_RESULT_CLICK',
      userId: getCurrentUserId(),
      resultId,
      position,
      searchQuery,
      timestamp: new Date()
    };

    logEvent(analytics, 'select_content', {
      content_type: 'search_result',
      content_id: resultId,
      search_term: searchQuery
    });

    addDoc(collection(db, 'activity_logs'), clickEvent);
  }
};
```

### **4. University & Scholarship Interaction Analytics**

#### **Interaction Tracking**
```javascript
// Interaction Analytics:
const interactionLogs = {
  event: "VIEW_UNIVERSITY" | "VIEW_SCHOLARSHIP" | "BOOKMARK_ITEM" | "REMOVE_BOOKMARK" | "SHARE_ITEM",
  userId: string,
  targetId: string,
  targetType: "UNIVERSITY" | "SCHOLARSHIP",
  targetName: string,
  interactionDetails: {
    timeSpent: number,
    sectionsViewed: [string],
    actionsPerformed: [string]
  },
  context: {
    source: "SEARCH_RESULTS" | "RECOMMENDATIONS" | "BOOKMARKS" | "DIRECT_LINK",
    position: number // If from a list
  },
  timestamp: timestamp
};
```

#### **Interaction Analytics Implementation**
```jsx
// Interaction Analytics Hook:
const useInteractionAnalytics = (targetType, targetId, targetName) => {
  const [startTime] = useState(Date.now());
  const [sectionsViewed, setSectionsViewed] = useState(new Set());
  const [actionsPerformed, setActionsPerformed] = useState([]);

  const trackSectionView = (section) => {
    setSectionsViewed(prev => new Set([...prev, section]));
  };

  const trackAction = (action) => {
    setActionsPerformed(prev => [...prev, {
      action,
      timestamp: new Date()
    }]);

    // Log immediate action
    logEvent(analytics, 'engagement', {
      action,
      content_type: targetType.toLowerCase(),
      content_id: targetId
    });
  };

  useEffect(() => {
    // Log view event
    const viewEvent = {
      event: `VIEW_${targetType}`,
      userId: getCurrentUserId(),
      targetId,
      targetType,
      targetName,
      timestamp: new Date(),
      context: getViewContext()
    };

    addDoc(collection(db, 'activity_logs'), viewEvent);

    return () => {
      // Log detailed interaction on unmount
      const interactionEvent = {
        event: 'DETAILED_INTERACTION',
        userId: getCurrentUserId(),
        targetId,
        targetType,
        targetName,
        interactionDetails: {
          timeSpent: Date.now() - startTime,
          sectionsViewed: Array.from(sectionsViewed),
          actionsPerformed
        },
        timestamp: new Date()
      };

      addDoc(collection(db, 'activity_logs'), interactionEvent);
    };
  }, [targetId, targetType, targetName]);

  return { trackSectionView, trackAction };
};
```

### **5. Application Process Analytics**

#### **Application Tracking**
```javascript
// Application Analytics:
const applicationLogs = {
  event: "START_APPLICATION" | "SAVE_DRAFT" | "SUBMIT_APPLICATION" | "APPLICATION_ERROR",
  userId: string,
  applicationId: string,
  targetId: string,
  targetType: "UNIVERSITY" | "SCHOLARSHIP",
  targetName: string,
  applicationData: {
    completionPercentage: number,
    timeSpent: number,
    sectionsCompleted: [string],
    documentUploads: number,
    errorEncountered: string
  },
  timestamp: timestamp
};
```

### **6. Bookmark & Goal Analytics**

#### **Personal Management Tracking**
```javascript
// Personal Management Analytics:
const personalManagementLogs = {
  event: "ADD_BOOKMARK" | "REMOVE_BOOKMARK" | "SET_GOAL" | "UPDATE_GOAL" | "COMPLETE_GOAL",
  userId: string,
  targetId: string,
  targetType: "UNIVERSITY" | "SCHOLARSHIP" | "GOAL",
  metadata: {
    goalType: "COLLEGE_GOAL" | "SCHOLARSHIP_GOAL",
    priority: "LOW" | "MEDIUM" | "HIGH",
    category: string,
    tags: [string]
  },
  timestamp: timestamp
};
```

## 📈 **Analytics Dashboard Components**

### **User Activity Dashboard**

```jsx
// Analytics Dashboard for Admin:
const UserAnalyticsDashboard = () => {
  const [analyticsData, setAnalyticsData] = useState({});
  const [timeRange, setTimeRange] = useState('7d');
  const [filters, setFilters] = useState({});

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <h1>User Analytics Dashboard</h1>
        <div className="time-range-selector">
          <button 
            className={timeRange === '24h' ? 'active' : ''}
            onClick={() => setTimeRange('24h')}
          >
            Last 24 Hours
          </button>
          <button 
            className={timeRange === '7d' ? 'active' : ''}
            onClick={() => setTimeRange('7d')}
          >
            Last 7 Days
          </button>
          <button 
            className={timeRange === '30d' ? 'active' : ''}
            onClick={() => setTimeRange('30d')}
          >
            Last 30 Days
          </button>
        </div>
      </div>

      <div className="analytics-grid">
        {/* User Engagement Metrics */}
        <div className="analytics-card">
          <h3>User Engagement</h3>
          <div className="metrics-grid">
            <div className="metric">
              <span className="metric-value">{analyticsData.activeUsers}</span>
              <span className="metric-label">Active Users</span>
            </div>
            <div className="metric">
              <span className="metric-value">{analyticsData.avgSessionDuration}</span>
              <span className="metric-label">Avg Session Duration</span>
            </div>
            <div className="metric">
              <span className="metric-value">{analyticsData.pageViews}</span>
              <span className="metric-label">Page Views</span>
            </div>
            <div className="metric">
              <span className="metric-value">{analyticsData.bounceRate}%</span>
              <span className="metric-label">Bounce Rate</span>
            </div>
          </div>
        </div>

        {/* Search Analytics */}
        <div className="analytics-card">
          <h3>Search Analytics</h3>
          <div className="search-metrics">
            <div className="popular-searches">
              <h4>Popular Search Terms</h4>
              <ul>
                {analyticsData.popularSearches?.map((search, index) => (
                  <li key={index}>
                    <span className="search-term">{search.term}</span>
                    <span className="search-count">{search.count}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="search-conversion">
              <h4>Search to Click Rate</h4>
              <div className="conversion-rate">
                {analyticsData.searchClickRate}%
              </div>
            </div>
          </div>
        </div>

        {/* Content Performance */}
        <div className="analytics-card">
          <h3>Content Performance</h3>
          <div className="content-metrics">
            <div className="top-universities">
              <h4>Most Viewed Universities</h4>
              <ul>
                {analyticsData.topUniversities?.map((uni, index) => (
                  <li key={index}>
                    <span className="uni-name">{uni.name}</span>
                    <span className="view-count">{uni.views} views</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="top-scholarships">
              <h4>Most Viewed Scholarships</h4>
              <ul>
                {analyticsData.topScholarships?.map((scholarship, index) => (
                  <li key={index}>
                    <span className="scholarship-name">{scholarship.name}</span>
                    <span className="view-count">{scholarship.views} views</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* User Journey Analytics */}
        <div className="analytics-card">
          <h3>User Journey</h3>
          <div className="journey-flow">
            <div className="journey-step">
              <span className="step-name">Landing</span>
              <span className="step-count">{analyticsData.landingUsers}</span>
            </div>
            <div className="journey-arrow">→</div>
            <div className="journey-step">
              <span className="step-name">Search</span>
              <span className="step-count">{analyticsData.searchUsers}</span>
            </div>
            <div className="journey-arrow">→</div>
            <div className="journey-step">
              <span className="step-name">View Details</span>
              <span className="step-count">{analyticsData.detailViewUsers}</span>
            </div>
            <div className="journey-arrow">→</div>
            <div className="journey-step">
              <span className="step-name">Bookmark/Apply</span>
              <span className="step-count">{analyticsData.actionUsers}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
```

### **Personal Analytics for Students**

```jsx
// Personal Analytics Component:
const PersonalAnalytics = () => {
  const { user } = useAuth();
  const [personalStats, setPersonalStats] = useState({});

  return (
    <div className="personal-analytics">
      <h2>Your Activity Summary</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <FiEye />
          </div>
          <div className="stat-content">
            <span className="stat-number">{personalStats.universitiesViewed}</span>
            <span className="stat-label">Universities Explored</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FiAward />
          </div>
          <div className="stat-content">
            <span className="stat-number">{personalStats.scholarshipsViewed}</span>
            <span className="stat-label">Scholarships Discovered</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FiHeart />
          </div>
          <div className="stat-content">
            <span className="stat-number">{personalStats.bookmarksCreated}</span>
            <span className="stat-label">Items Bookmarked</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <FiSend />
          </div>
          <div className="stat-content">
            <span className="stat-number">{personalStats.applicationsSubmitted}</span>
            <span className="stat-label">Applications Submitted</span>
          </div>
        </div>
      </div>
      
      <div className="activity-timeline">
        <h3>Recent Activity</h3>
        <div className="timeline">
          {personalStats.recentActivity?.map((activity, index) => (
            <div key={index} className="timeline-item">
              <div className="timeline-marker"></div>
              <div className="timeline-content">
                <div className="activity-description">{activity.description}</div>
                <div className="activity-time">{formatRelativeTime(activity.timestamp)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="insights-section">
        <h3>Your Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <h4>Most Active Day</h4>
            <span>{personalStats.mostActiveDay}</span>
          </div>
          <div className="insight-card">
            <h4>Preferred Categories</h4>
            <div className="categories">
              {personalStats.preferredCategories?.map((category, index) => (
                <span key={index} className="category-tag">{category}</span>
              ))}
            </div>
          </div>
          <div className="insight-card">
            <h4>Goal Progress</h4>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${personalStats.goalProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
```

## 🔍 **Data Processing & Insights**

### **Analytics Processing Service**

```javascript
// Analytics Processing Functions:
const AnalyticsProcessor = {
  // Calculate user engagement metrics
  calculateEngagementMetrics: async (timeRange) => {
    const startDate = getStartDate(timeRange);
    const endDate = new Date();
    
    const logs = await getDocs(
      query(
        collection(db, 'activity_logs'),
        where('timestamp', '>=', startDate),
        where('timestamp', '<=', endDate)
      )
    );
    
    const metrics = {
      activeUsers: new Set(),
      totalSessions: 0,
      totalPageViews: 0,
      sessionDurations: [],
      bounceRate: 0
    };
    
    logs.forEach(doc => {
      const log = doc.data();
      metrics.activeUsers.add(log.userId);
      
      if (log.event === 'PAGE_VIEW') {
        metrics.totalPageViews++;
      }
      
      if (log.sessionDuration) {
        metrics.sessionDurations.push(log.sessionDuration);
      }
    });
    
    return {
      activeUsers: metrics.activeUsers.size,
      totalPageViews: metrics.totalPageViews,
      avgSessionDuration: calculateAverage(metrics.sessionDurations),
      bounceRate: calculateBounceRate(logs)
    };
  },
  
  // Generate user behavior insights
  generateUserInsights: async (userId) => {
    const userLogs = await getDocs(
      query(
        collection(db, 'activity_logs'),
        where('userId', '==', userId),
        orderBy('timestamp', 'desc'),
        limit(100)
      )
    );
    
    const insights = {
      mostActiveDay: getMostActiveDay(userLogs),
      preferredCategories: getPreferredCategories(userLogs),
      searchPatterns: getSearchPatterns(userLogs),
      engagementScore: calculateEngagementScore(userLogs)
    };
    
    return insights;
  },
  
  // Generate content performance metrics
  generateContentMetrics: async (timeRange) => {
    const contentViews = await getDocs(
      query(
        collection(db, 'activity_logs'),
        where('event', 'in', ['VIEW_UNIVERSITY', 'VIEW_SCHOLARSHIP']),
        where('timestamp', '>=', getStartDate(timeRange))
      )
    );
    
    const contentMetrics = {
      universities: {},
      scholarships: {}
    };
    
    contentViews.forEach(doc => {
      const log = doc.data();
      const category = log.targetType.toLowerCase() + 's';
      
      if (!contentMetrics[category][log.targetId]) {
        contentMetrics[category][log.targetId] = {
          id: log.targetId,
          name: log.targetName,
          views: 0
        };
      }
      
      contentMetrics[category][log.targetId].views++;
    });
    
    return {
      topUniversities: Object.values(contentMetrics.universities)
        .sort((a, b) => b.views - a.views)
        .slice(0, 10),
      topScholarships: Object.values(contentMetrics.scholarships)
        .sort((a, b) => b.views - a.views)
        .slice(0, 10)
    };
  }
};
```

## 🛡️ **Privacy & Compliance**

### **Data Privacy Implementation**

```javascript
// Privacy-Compliant Analytics:
const PrivacyCompliantAnalytics = {
  // Anonymize sensitive data
  anonymizeUserData: (userData) => {
    return {
      ...userData,
      userId: hashUserId(userData.userId),
      ipAddress: hashIP(userData.ipAddress),
      email: undefined // Remove PII
    };
  },
  
  // User consent management
  handleUserConsent: (userId, consentLevel) => {
    updateDoc(doc(db, 'users', userId), {
      analyticsConsent: consentLevel,
      consentTimestamp: new Date()
    });
  },
  
  // Data retention compliance
  cleanupOldData: async () => {
    const retentionDate = new Date();
    retentionDate.setMonths(retentionDate.getMonths() - 12);
    
    const oldLogs = await getDocs(
      query(
        collection(db, 'activity_logs'),
        where('timestamp', '<', retentionDate)
      )
    );
    
    const batch = writeBatch(db);
    oldLogs.forEach(doc => {
      batch.delete(doc.ref);
    });
    
    await batch.commit();
  }
};
```

## 🔧 **Technical Implementation**

### **Analytics Database Schema**

```javascript
// Firestore Collection: 'activity_logs'
{
  id: string,
  event: string,
  userId: string,
  sessionId: string,
  timestamp: timestamp,
  
  // Event-specific data
  page: string,
  targetId: string,
  targetType: string,
  targetName: string,
  
  // Interaction data
  interactionDetails: {
    timeSpent: number,
    actionsPerformed: [string],
    sectionsViewed: [string]
  },
  
  // Context data
  context: {
    source: string,
    position: number,
    referrer: string
  },
  
  // Device/browser info
  deviceInfo: {
    userAgent: string,
    platform: string,
    screenResolution: string,
    timezone: string
  },
  
  // Privacy-compliant metadata
  anonymized: boolean,
  retentionDate: timestamp
}
```

### **Real-time Analytics Updates**

```javascript
// Real-time Analytics Hook:
const useRealtimeAnalytics = () => {
  const [analyticsData, setAnalyticsData] = useState({});
  
  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(
        collection(db, 'analytics_summaries'),
        where('type', '==', 'realtime')
      ),
      (snapshot) => {
        const data = {};
        snapshot.forEach(doc => {
          data[doc.id] = doc.data();
        });
        setAnalyticsData(data);
      }
    );
    
    return unsubscribe;
  }, []);
  
  return analyticsData;
};
```

## 🔗 **Related Documentation**

- [Dashboard Overview](./08-dashboard-overview.md)
- [Search & Filtering](./07-search-filtering.md)
- [Notifications & Updates](./23-notifications-updates.md)
- [Data Structure Documentation](./25-data-structure.md)
- [Troubleshooting Guide](./27-troubleshooting.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
