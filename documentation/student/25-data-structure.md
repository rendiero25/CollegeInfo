# 25. Data Structure & Database Schema

## 📋 **Overview**

This document provides comprehensive documentation of the database schema, data structures, and relationships used throughout the college information website. Understanding these structures is essential for development, maintenance, and integration with the platform's various features.

## 🎯 **Database Architecture**

The system uses Firebase Firestore as the primary database, organized into collections with specific document structures and relationships. The architecture follows NoSQL principles with denormalized data for optimal performance.

### **Firebase Firestore Collections Overview**

```javascript
// Database Structure:
{
  // User Management
  users: {},              // User profiles and authentication data
  user_sessions: {},      // Session management and tracking
  
  // Educational Content
  universities: {},       // University information and details
  scholarships: {},       // Scholarship opportunities and criteria
  majors: {},            // Academic major/program information
  
  // User Interactions
  bookmarks: {},         // User bookmarks for universities/scholarships
  applications: {},      // Application submissions and status
  user_goals: {},        // Personal college and scholarship goals
  
  // Connections & Communication
  parent_connections: {}, // Parent-child connection data
  notifications: {},      // System and user notifications
  activity_logs: {},      // User activity and analytics
  
  // System Configuration
  metadata: {},          // Platform configuration and settings
  analytics_summaries: {} // Aggregated analytics data
}
```

## 👤 **User Management Schema**

### **Users Collection**

```javascript
// Collection: 'users'
{
  // Document ID: Firebase Auth UID
  id: string,
  
  // Authentication Information
  email: string,
  emailVerified: boolean,
  authProvider: "EMAIL_PASSWORD" | "GOOGLE",
  createdAt: timestamp,
  lastLogin: timestamp,
  
  // Personal Information
  firstName: string,
  lastName: string,
  fullName: string,
  dateOfBirth: date,
  gender: "Male" | "Female" | "Other" | "Prefer not to say",
  phoneNumber: string,
  
  // Profile Information
  profilePicture: string, // URL to profile image
  bio: string,
  
  // Location Information
  country: string,
  state: string,
  city: string,
  zipCode: string,
  timezone: string,
  
  // Account Settings
  role: "STUDENT" | "PARENT" | "ADMIN",
  status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION",
  preferences: {
    language: string,
    notifications: {
      email: {
        deadlines: boolean,
        opportunities: boolean,
        statusUpdates: boolean,
        platformUpdates: boolean
      },
      push: {
        deadlines: boolean,
        opportunities: boolean,
        statusUpdates: boolean
      },
      inApp: {
        deadlines: boolean,
        opportunities: boolean,
        statusUpdates: boolean,
        platformUpdates: boolean
      }
    },
    privacy: {
      profileVisibility: "PUBLIC" | "FRIENDS" | "PRIVATE",
      activityTracking: boolean,
      analyticsConsent: boolean
    }
  },
  
  // Academic Information (for students)
  academicInfo: {
    currentEducationLevel: "HIGH_SCHOOL" | "UNDERGRADUATE" | "GRADUATE",
    graduationYear: number,
    gpa: number,
    testScores: {
      SAT: { math: number, verbal: number, total: number, date: date },
      ACT: { composite: number, english: number, math: number, reading: number, science: number, date: date },
      IELTS: { overall: number, listening: number, reading: number, writing: number, speaking: number, date: date },
      TOEFL: { total: number, reading: number, listening: number, speaking: number, writing: number, date: date }
    },
    currentSchool: string,
    intendedMajor: string,
    careerInterests: [string]
  },
  
  // Parent-specific data
  parentInfo: {
    children: [
      {
        childId: string,
        childName: string,
        relationship: "FATHER" | "MOTHER" | "GUARDIAN",
        connectionStatus: "PENDING" | "CONNECTED" | "DISCONNECTED",
        connectedAt: timestamp
      }
    ]
  },
  
  // Student-specific data
  studentInfo: {
    parentId: string,
    parentConnectionStatus: "NONE" | "PENDING" | "CONNECTED",
    parentConnectedAt: timestamp,
    profileCompletionPercentage: number,
    onboardingCompleted: boolean
  },
  
  // System metadata
  updatedAt: timestamp,
  lastActiveAt: timestamp,
  profileCompletionStatus: {
    basicInfo: boolean,
    academicInfo: boolean,
    preferences: boolean,
    goals: boolean
  },
  
  // Analytics consent and tracking
  analyticsConsent: boolean,
  consentTimestamp: timestamp,
  
  // Security
  pushSubscription: object, // For web push notifications
  twoFactorEnabled: boolean,
  securityQuestions: [
    {
      question: string,
      answerHash: string
    }
  ]
}
```

### **User Sessions Collection**

```javascript
// Collection: 'user_sessions'
{
  // Document ID: Auto-generated
  id: string,
  userId: string,
  sessionId: string,
  
  // Session Details
  startTime: timestamp,
  endTime: timestamp,
  duration: number, // in milliseconds
  
  // Device Information
  deviceInfo: {
    userAgent: string,
    platform: string,
    browser: string,
    screenResolution: string,
    timezone: string
  },
  
  // Location Information
  location: {
    country: string,
    region: string,
    city: string,
    ipHash: string // Hashed for privacy
  },
  
  // Session Activity
  pageViews: number,
  actionsPerformed: number,
  lastActivity: timestamp,
  
  // Security
  loginMethod: "EMAIL_PASSWORD" | "GOOGLE",
  suspicious: boolean,
  endReason: "LOGOUT" | "TIMEOUT" | "FORCED"
}
```

## 🏫 **Educational Content Schema**

### **Universities Collection**

```javascript
// Collection: 'universities'
{
  // Document ID: Auto-generated
  id: string,
  
  // Basic Information
  name: string,
  shortName: string,
  logo: string, // URL to university logo
  website: string,
  
  // Location Information
  country: string,
  state: string,
  city: string,
  region: string,
  address: string,
  coordinates: {
    latitude: number,
    longitude: number
  },
  timezone: string,
  
  // Institutional Information
  type: "PUBLIC" | "PRIVATE" | "RESEARCH" | "LIBERAL_ARTS" | "COMMUNITY",
  establishedYear: number,
  accreditation: [string],
  languageOfInstruction: [string],
  academicCalendar: "SEMESTER" | "QUARTER" | "TRIMESTER",
  
  // Rankings and Recognition
  rankings: {
    world: number,
    national: number,
    regional: number,
    subjects: {
      engineering: number,
      business: number,
      medicine: number,
      law: number,
      arts: number
      // ... other subjects
    }
  },
  
  // Academic Programs
  programs: ["BACHELOR", "MASTER", "PHD", "CERTIFICATE", "DIPLOMA"],
  majors: [
    {
      majorId: string,
      majorName: string,
      department: string,
      level: "UNDERGRADUATE" | "GRADUATE",
      duration: string,
      credits: number,
      ranking: number,
      description: string
    }
  ],
  
  // Statistics
  statistics: {
    totalStudents: number,
    internationalStudents: number,
    internationalStudentsPercentage: number,
    facultyCount: number,
    studentToFacultyRatio: string,
    graduationRate: number,
    employmentRate: number,
    averageStartingSalary: number
  },
  
  // Financial Information
  financial: {
    tuitionFee: {
      domestic: {
        undergraduate: number,
        graduate: number
      },
      international: {
        undergraduate: number,
        graduate: number
      }
    },
    livingExpenses: number,
    applicationFee: number,
    scholarshipsAvailable: boolean,
    financialAidPercentage: number
  },
  
  // Admission Information
  admission: {
    acceptanceRate: number,
    applicationDeadlines: {
      fall: date,
      spring: date,
      summer: date
    },
    requirements: {
      general: [string],
      undergraduate: [string],
      graduate: [string]
    },
    testScoreRequirements: {
      SAT: { min: number, avg: number },
      ACT: { min: number, avg: number },
      IELTS: { min: number },
      TOEFL: { min: number },
      GRE: { min: number },
      GMAT: { min: number }
    }
  },
  
  // Campus Information
  campus: {
    size: string,
    type: "URBAN" | "SUBURBAN" | "RURAL",
    dormitories: boolean,
    facilities: [string],
    virtualTour: string,
    images: [string],
    videos: [string]
  },
  
  // Contact Information
  contact: {
    admissionsEmail: string,
    admissionsPhone: string,
    internationalOfficeEmail: string,
    internationalOfficePhone: string,
    socialMedia: {
      facebook: string,
      twitter: string,
      instagram: string,
      linkedin: string,
      youtube: string
    }
  },
  
  // Additional Information
  description: string,
  highlights: [string],
  notableAlumni: [string],
  partnerships: [string],
  
  // System Information
  status: "ACTIVE" | "INACTIVE" | "PENDING_REVIEW",
  createdAt: timestamp,
  updatedAt: timestamp,
  lastReviewedAt: timestamp,
  
  // Analytics
  analytics: {
    viewCount: number,
    bookmarkCount: number,
    applicationCount: number,
    lastViewed: timestamp
  },
  
  // Search and Filtering
  searchKeywords: [string],
  tags: [string],
  featured: boolean,
  popularityScore: number
}
```

### **Scholarships Collection**

```javascript
// Collection: 'scholarships'
{
  // Document ID: Auto-generated
  id: string,
  
  // Basic Information
  name: string,
  organization: string,
  logo: string, // URL to organization logo
  website: string,
  description: string,
  
  // Financial Details
  amount: string, // Can be exact amount or range
  amountType: "FIXED" | "VARIABLE" | "FULL_TUITION" | "PARTIAL_TUITION",
  currency: string,
  coverage: ["TUITION", "LIVING_EXPENSES", "BOOKS", "TRAVEL", "RESEARCH"],
  duration: string,
  renewable: boolean,
  renewalCriteria: [string],
  
  // Eligibility Criteria
  eligibility: {
    general: [string],
    academic: {
      minimumGPA: number,
      academicLevel: ["HIGH_SCHOOL", "UNDERGRADUATE", "GRADUATE", "POSTGRADUATE"],
      fieldOfStudy: [string],
      testScores: {
        SAT: number,
        ACT: number,
        IELTS: number,
        TOEFL: number,
        GRE: number,
        GMAT: number
      }
    },
    demographics: {
      nationality: [string],
      residency: [string],
      gender: "ANY" | "MALE" | "FEMALE",
      age: { min: number, max: number },
      ethnicity: [string],
      economicBackground: "ANY" | "LOW_INCOME" | "MIDDLE_INCOME",
      firstGeneration: boolean,
      disability: boolean
    },
    location: {
      countries: [string],
      states: [string],
      regions: [string]
    }
  },
  
  // Application Information
  application: {
    deadline: date,
    applicationOpenDate: date,
    applicationLink: string,
    applicationMethod: "ONLINE" | "EMAIL" | "POSTAL",
    requiredDocuments: [string],
    applicationProcess: [string],
    selectionCriteria: [string],
    notificationDate: date
  },
  
  // University Partnerships
  universities: [
    {
      universityId: string,
      universityName: string,
      country: string,
      availableMajors: [string],
      specificRequirements: [string]
    }
  ],
  
  // Additional Information
  type: "MERIT_BASED" | "NEED_BASED" | "SPORTS" | "ARTS" | "RESEARCH" | "MINORITY" | "WOMEN" | "OTHER",
  category: string,
  level: "UNDERGRADUATE" | "GRADUATE" | "POSTGRADUATE" | "ALL",
  benefits: [string],
  obligations: [string],
  successStories: [string],
  
  // Statistics
  statistics: {
    totalApplicants: number,
    awardedCount: number,
    successRate: number,
    competitiveness: "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH",
    averageGPAOfRecipients: number
  },
  
  // Contact Information
  contact: {
    email: string,
    phone: string,
    address: string,
    contactPerson: string,
    office: string
  },
  
  // Media
  media: {
    images: [string],
    videos: [string],
    documents: [string],
    testimonials: [string]
  },
  
  // System Information
  status: "ACTIVE" | "INACTIVE" | "EXPIRED" | "PENDING_REVIEW",
  createdAt: timestamp,
  updatedAt: timestamp,
  lastReviewedAt: timestamp,
  
  // Analytics
  analytics: {
    viewCount: number,
    bookmarkCount: number,
    applicationCount: number,
    lastViewed: timestamp
  },
  
  // Search and Filtering
  searchKeywords: [string],
  tags: [string],
  featured: boolean,
  popularityScore: number,
  
  // Geographic Information
  targetCountries: [string],
  hostCountries: [string],
  region: string
}
```

### **Majors Collection**

```javascript
// Collection: 'majors'
{
  // Document ID: Auto-generated
  id: string,
  
  // Basic Information
  name: string,
  shortName: string,
  description: string,
  category: string,
  subcategory: string,
  
  // Academic Details
  level: "UNDERGRADUATE" | "GRADUATE" | "BOTH",
  typicalDuration: {
    undergraduate: string,
    graduate: string
  },
  credits: {
    undergraduate: number,
    graduate: number
  },
  
  // Career Information
  careerProspects: [string],
  averageStartingSalary: {
    country: string,
    amount: number,
    currency: string
  },
  jobOutlook: "EXCELLENT" | "GOOD" | "FAIR" | "POOR",
  topEmployers: [string],
  
  // Prerequisites and Requirements
  prerequisites: [string],
  commonCourses: [string],
  skillsRequired: [string],
  skillsDeveloped: [string],
  
  // Related Information
  relatedMajors: [string],
  alternativeNames: [string],
  specializations: [string],
  
  // System Information
  status: "ACTIVE" | "INACTIVE",
  createdAt: timestamp,
  updatedAt: timestamp,
  
  // Search and Analytics
  searchKeywords: [string],
  popularityScore: number,
  demandScore: number
}
```

## 📊 **User Interaction Schema**

### **Bookmarks Collection**

```javascript
// Collection: 'bookmarks'
{
  // Document ID: Auto-generated
  id: string,
  userId: string,
  
  // Bookmark Details
  targetId: string,
  targetType: "UNIVERSITY" | "SCHOLARSHIP",
  targetName: string,
  
  // Organization
  category: string,
  tags: [string],
  personalNotes: string,
  priority: "LOW" | "MEDIUM" | "HIGH",
  
  // Metadata
  createdAt: timestamp,
  updatedAt: timestamp,
  
  // Additional Information
  targetData: {
    // Cached basic information for quick display
    name: string,
    logo: string,
    country: string,
    deadline: date, // For scholarships
    tuitionFee: number, // For universities
    acceptanceRate: number // For universities
  },
  
  // Status
  status: "ACTIVE" | "ARCHIVED" | "DELETED",
  
  // Parent sharing
  sharedWithParent: boolean,
  parentSharedAt: timestamp
}
```

### **Applications Collection**

```javascript
// Collection: 'applications'
{
  // Document ID: Auto-generated
  id: string,
  userId: string,
  
  // Application Target
  targetId: string,
  targetType: "UNIVERSITY" | "SCHOLARSHIP",
  targetName: string,
  
  // Application Status
  status: "DRAFT" | "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED" | "WAITLISTED",
  statusHistory: [
    {
      status: string,
      timestamp: timestamp,
      notes: string
    }
  ],
  
  // Application Data
  applicationData: {
    personalInfo: {
      firstName: string,
      lastName: string,
      email: string,
      phone: string,
      dateOfBirth: date,
      nationality: string,
      address: string
    },
    academicInfo: {
      currentEducation: string,
      gpa: number,
      testScores: object,
      transcripts: [string], // URLs to uploaded files
      certifications: [string]
    },
    essays: [
      {
        question: string,
        answer: string,
        wordCount: number
      }
    ],
    documents: [
      {
        type: string,
        fileName: string,
        fileUrl: string,
        uploadedAt: timestamp
      }
    ],
    references: [
      {
        name: string,
        email: string,
        relationship: string,
        contacted: boolean,
        responseReceived: boolean
      }
    ]
  },
  
  // Timeline
  submittedAt: timestamp,
  deadline: date,
  expectedDecisionDate: date,
  decisionReceivedAt: timestamp,
  
  // Progress Tracking
  completionPercentage: number,
  completedSections: [string],
  requiredSections: [string],
  
  // Communication
  messages: [
    {
      from: "USER" | "INSTITUTION",
      message: string,
      timestamp: timestamp,
      read: boolean
    }
  ],
  
  // System Information
  createdAt: timestamp,
  updatedAt: timestamp,
  lastSavedAt: timestamp,
  
  // Analytics
  timeSpent: number, // Total time spent on application
  revisionCount: number,
  
  // Additional Information
  notes: string,
  priority: "LOW" | "MEDIUM" | "HIGH",
  
  // Parent sharing
  sharedWithParent: boolean,
  parentCanView: boolean
}
```

### **User Goals Collection**

```javascript
// Collection: 'user_goals'
{
  // Document ID: Auto-generated
  id: string,
  userId: string,
  
  // Goal Details
  type: "COLLEGE_GOAL" | "SCHOLARSHIP_GOAL",
  title: string,
  description: string,
  
  // Goal Specifics
  targetInfo: {
    targetId: string,
    targetName: string,
    targetType: "UNIVERSITY" | "SCHOLARSHIP",
    country: string,
    deadline: date
  },
  
  // Progress Tracking
  status: "PLANNING" | "IN_PROGRESS" | "COMPLETED" | "ABANDONED",
  progress: number, // 0-100
  milestones: [
    {
      id: string,
      title: string,
      description: string,
      completed: boolean,
      completedAt: timestamp,
      dueDate: date
    }
  ],
  
  // Priority and Organization
  priority: "LOW" | "MEDIUM" | "HIGH",
  category: string,
  tags: [string],
  
  // Requirements and Criteria
  requirements: [string],
  eligibilityCriteria: [string],
  personalCriteria: [string],
  
  // Timeline
  createdAt: timestamp,
  updatedAt: timestamp,
  targetDate: date,
  completedAt: timestamp,
  
  // Notes and Planning
  notes: string,
  actionItems: [string],
  resources: [
    {
      title: string,
      url: string,
      type: "WEBSITE" | "DOCUMENT" | "VIDEO" | "OTHER"
    }
  ],
  
  // Parent sharing
  sharedWithParent: boolean,
  parentNotes: string
}
```

## 👨‍👩‍👧‍👦 **Parent-Child Connection Schema**

### **Parent Connections Collection**

```javascript
// Collection: 'parent_connections'
{
  // Document ID: Auto-generated
  id: string,
  
  // Connection Details
  parentId: string,
  childId: string,
  
  // Connection Status
  status: "PENDING" | "CONNECTED" | "DISCONNECTED" | "BLOCKED",
  connectionType: "FATHER" | "MOTHER" | "GUARDIAN" | "OTHER",
  
  // Request Information
  requestedBy: "PARENT" | "CHILD",
  requestedAt: timestamp,
  connectedAt: timestamp,
  disconnectedAt: timestamp,
  
  // Verification
  verificationCode: string,
  verificationExpiry: timestamp,
  verified: boolean,
  verifiedAt: timestamp,
  
  // Permissions
  permissions: {
    viewProfile: boolean,
    viewBookmarks: boolean,
    viewApplications: boolean,
    viewGoals: boolean,
    receiveUpdates: boolean,
    shareContent: boolean
  },
  
  // Communication
  allowDirectMessages: boolean,
  notificationPreferences: {
    applicationUpdates: boolean,
    goalProgress: boolean,
    deadlineReminders: boolean
  },
  
  // Sharing History
  sharedContent: [
    {
      contentId: string,
      contentType: "UNIVERSITY" | "SCHOLARSHIP" | "GOAL",
      contentName: string,
      sharedAt: timestamp,
      message: string,
      viewed: boolean,
      viewedAt: timestamp
    }
  ],
  
  // System Information
  createdAt: timestamp,
  updatedAt: timestamp,
  lastInteraction: timestamp,
  
  // Notes
  parentNotes: string,
  childNotes: string
}
```

## 🔔 **Notifications Schema**

### **Notifications Collection**

```javascript
// Collection: 'notifications'
{
  // Document ID: Auto-generated
  id: string,
  userId: string,
  
  // Notification Details
  type: "APPLICATION_DEADLINE" | "NEW_OPPORTUNITY" | "APPLICATION_STATUS" | "PLATFORM_UPDATE" | "PARENT_CONNECTION",
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  
  // Content
  title: string,
  message: string,
  preview: string,
  content: string,
  
  // Metadata
  timestamp: timestamp,
  expiresAt: timestamp,
  
  // Status
  read: boolean,
  readAt: timestamp,
  dismissed: boolean,
  dismissedAt: timestamp,
  
  // Related Data
  targetId: string,
  targetType: "UNIVERSITY" | "SCHOLARSHIP" | "APPLICATION" | "GOAL",
  
  // Actions
  actions: [
    {
      type: "PRIMARY" | "SECONDARY",
      label: string,
      action: string,
      url: string
    }
  ],
  
  // Delivery
  channels: ["IN_APP", "EMAIL", "PUSH"],
  deliveryStatus: {
    inApp: { sent: boolean, sentAt: timestamp },
    email: { sent: boolean, sentAt: timestamp, opened: boolean },
    push: { sent: boolean, sentAt: timestamp, clicked: boolean }
  },
  
  // Analytics
  opened: boolean,
  openedAt: timestamp,
  actionTaken: string,
  actionTakenAt: timestamp,
  
  // Categorization
  category: string,
  tags: [string],
  
  // System Information
  createdAt: timestamp,
  batchId: string // For bulk notifications
}
```

## 📈 **Analytics Schema**

### **Activity Logs Collection**

```javascript
// Collection: 'activity_logs'
{
  // Document ID: Auto-generated
  id: string,
  userId: string,
  sessionId: string,
  
  // Event Information
  event: string,
  category: string,
  action: string,
  label: string,
  
  // Page/Content Information
  page: string,
  url: string,
  referrer: string,
  
  // Target Information
  targetId: string,
  targetType: "UNIVERSITY" | "SCHOLARSHIP" | "MAJOR" | "GOAL",
  targetName: string,
  
  // Interaction Details
  interactionData: {
    timeSpent: number,
    scrollDepth: number,
    clickCount: number,
    sectionsViewed: [string],
    actionsPerformed: [string]
  },
  
  // Context
  context: {
    source: string,
    position: number,
    searchQuery: string,
    filters: object
  },
  
  // Device Information
  deviceInfo: {
    userAgent: string,
    platform: string,
    browser: string,
    screenResolution: string,
    viewport: string,
    timezone: string
  },
  
  // Location (Privacy-compliant)
  location: {
    country: string,
    region: string,
    city: string,
    ipHash: string
  },
  
  // Timestamp
  timestamp: timestamp,
  
  // Privacy and Retention
  anonymized: boolean,
  retentionDate: timestamp,
  
  // Performance Metrics
  performanceMetrics: {
    pageLoadTime: number,
    domContentLoaded: number,
    timeToInteractive: number
  }
}
```

### **Analytics Summaries Collection**

```javascript
// Collection: 'analytics_summaries'
{
  // Document ID: Date-based or auto-generated
  id: string,
  
  // Summary Type
  type: "DAILY" | "WEEKLY" | "MONTHLY" | "REALTIME",
  date: date,
  period: {
    start: timestamp,
    end: timestamp
  },
  
  // User Metrics
  userMetrics: {
    activeUsers: number,
    newUsers: number,
    returningUsers: number,
    sessionsCount: number,
    averageSessionDuration: number,
    bounceRate: number,
    pageViews: number
  },
  
  // Content Metrics
  contentMetrics: {
    topUniversities: [
      {
        universityId: string,
        universityName: string,
        views: number,
        bookmarks: number,
        applications: number
      }
    ],
    topScholarships: [
      {
        scholarshipId: string,
        scholarshipName: string,
        views: number,
        bookmarks: number,
        applications: number
      }
    ],
    topSearchTerms: [
      {
        term: string,
        count: number
      }
    ]
  },
  
  // Engagement Metrics
  engagementMetrics: {
    searchConversionRate: number,
    bookmarkConversionRate: number,
    applicationStartRate: number,
    applicationCompletionRate: number
  },
  
  // System Information
  generatedAt: timestamp,
  version: string
}
```

## ⚙️ **System Configuration Schema**

### **Metadata Collection**

```javascript
// Collection: 'metadata'
{
  // Document ID: Configuration key
  id: string,
  
  // Configuration Data
  type: "SYSTEM" | "FEATURE" | "CONTENT" | "ANALYTICS",
  value: any, // Configuration value
  
  // Metadata
  name: string,
  description: string,
  category: string,
  
  // Versioning
  version: string,
  previousVersions: [
    {
      version: string,
      value: any,
      updatedAt: timestamp,
      updatedBy: string
    }
  ],
  
  // Status
  active: boolean,
  environment: "DEVELOPMENT" | "STAGING" | "PRODUCTION",
  
  // Access Control
  requiredRole: "ADMIN" | "MODERATOR" | "USER",
  editableBy: [string], // User IDs
  
  // System Information
  createdAt: timestamp,
  updatedAt: timestamp,
  lastModifiedBy: string
}
```

## 🔄 **Data Relationships**

### **Primary Relationships**

```javascript
// Relationship Mapping:
{
  // User-centric relationships
  users: {
    hasMany: [
      "bookmarks",
      "applications", 
      "user_goals",
      "notifications",
      "activity_logs"
    ],
    belongsTo: [
      "parent_connections" // as child or parent
    ]
  },
  
  // Content relationships
  universities: {
    hasMany: [
      "bookmarks",
      "applications",
      "user_goals"
    ],
    belongsToMany: [
      "scholarships", // through scholarship.universities
      "majors" // through university.majors
    ]
  },
  
  scholarships: {
    hasMany: [
      "bookmarks",
      "applications", 
      "user_goals"
    ],
    belongsToMany: [
      "universities" // through universities array
    ]
  },
  
  // Interaction relationships
  bookmarks: {
    belongsTo: [
      "users",
      "universities OR scholarships" // polymorphic
    ]
  },
  
  applications: {
    belongsTo: [
      "users",
      "universities OR scholarships" // polymorphic
    ]
  }
}
```

### **Denormalization Strategy**

```javascript
// Denormalized Data Examples:
{
  // In bookmarks collection, cache target basic info
  bookmark: {
    targetId: "uni_123",
    targetName: "Harvard University", // Denormalized
    targetLogo: "https://...", // Denormalized
    targetCountry: "United States" // Denormalized
  },
  
  // In applications collection, cache target info
  application: {
    targetId: "sch_456",
    targetName: "Rhodes Scholarship", // Denormalized
    targetDeadline: "2024-10-01", // Denormalized
    targetAmount: "$70,000" // Denormalized
  }
}
```

## 🔒 **Security Rules Structure**

### **Firestore Security Rules**

```javascript
// Security Rules Pattern:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User document rules
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && 
        resource.data.role == 'ADMIN' && 
        request.auth.token.role == 'ADMIN';
    }
    
    // User-specific data rules
    match /bookmarks/{bookmarkId} {
      allow read, write: if request.auth != null && 
        resource.data.userId == request.auth.uid;
    }
    
    // Public read, admin write rules
    match /universities/{universityId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        request.auth.token.role == 'ADMIN';
    }
    
    // Parent-child connection rules
    match /parent_connections/{connectionId} {
      allow read, write: if request.auth != null && 
        (resource.data.parentId == request.auth.uid || 
         resource.data.childId == request.auth.uid);
    }
  }
}
```

## 📝 **Data Validation Rules**

### **Validation Patterns**

```javascript
// Validation Rules:
{
  // Email validation
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  
  // Phone validation
  phone: /^\+?[\d\s\-\(\)]+$/,
  
  // GPA validation
  gpa: value => value >= 0 && value <= 4.0,
  
  // Test score validations
  SAT: value => value >= 400 && value <= 1600,
  ACT: value => value >= 1 && value <= 36,
  IELTS: value => value >= 0 && value <= 9,
  TOEFL: value => value >= 0 && value <= 120,
  
  // Date validations
  futureDate: date => new Date(date) > new Date(),
  pastDate: date => new Date(date) < new Date(),
  
  // Array validations
  nonEmptyArray: arr => Array.isArray(arr) && arr.length > 0,
  
  // String validations
  nonEmptyString: str => typeof str === 'string' && str.trim().length > 0,
  maxLength: (str, max) => str.length <= max
}
```

## 🔗 **Related Documentation**

- [Authentication Flow](./02-student-login.md)
- [User Profile Management](./04-profile-management.md)
- [University Exploration](./05-explore-universities.md)
- [Scholarship Exploration](./06-explore-scholarships.md)
- [API Endpoints](./26-api-endpoints.md)
- [Troubleshooting Guide](./27-troubleshooting.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
