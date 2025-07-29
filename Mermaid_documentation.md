
# Mermaid Documentation

This document provides comprehensive Mermaid diagrams for visualizing the CollegeInfoWebsite architecture, data flows, and component interactions.

## System Architecture Overview

```mermaid
graph TD
    subgraph Frontend
        A[React App] --> B[Components]
        B --> C[Pages]
        B --> D[Services]
        B --> E[Hooks]
    end
    
    subgraph Backend
        F[Firebase] --> G[Firestore]
        F --> H[Authentication]
        F --> I[Storage]
    end
    
    subgraph Data Flow
        J[User Input] --> K[State Management]
        K --> L[API Calls]
        L --> M[Database]
        M --> N[Real-time Updates]
        N --> K
    end
    
    subgraph Database Health Check
        O[check-database.js] --> P[Firestore Connection]
        O --> Q[Data Validation]
        O --> R[Sample Data Creation]
        P --> S[Universities Collection]
        P --> T[Scholarships Collection]
        P --> U[Users Collection]
        Q --> V[Data Integrity Check]
        R --> W[Sample Universities]
        R --> X[Sample Scholarships]
    end
```

## Component Architecture

### ManageScholarships Component Flow
```mermaid
flowchart TD
    A[ManageScholarships Component] --> B[Load Scholarships from Firestore]
    B --> C[Set Scholarships State]
    C --> D[Apply Filters and Sorting]
    D --> E[Paginate Results]
    E --> F[Render Scholarships Table]
    A --> G[Open ScholarshipModal]
    G --> H[Add or Edit Scholarship]
    H --> I[Save Scholarship to Firestore]
    I --> J[Update Universities Collection]
    J --> B
    A --> K[Delete Scholarship]
    K --> L[Remove Scholarship from Universities]
    L --> M[Delete Scholarship Document]
    M --> B
```

### BehaviorBasedRecommendations Component Architecture

```mermaid
graph TD
    A[BehaviorBasedRecommendations] --> B[State Management]
    A --> C[Data Fetching]
    A --> D[UI Rendering]
    A --> E[Smart Refresh]
    A --> F[Error Handling]
    
    B --> B1[recommendations: Object]
    B --> B2[loading: Boolean]
    B --> B3[_error: String]
    
    C --> C1[getBehaviorRecommendations]
    C --> C2[getActivityLogs]
    C --> C3[AI Analysis]
    
    D --> D1[University Section]
    D --> D2[Scholarship Section]
    D --> D3[Loading States]
    D --> D4[Empty States]
    
    D1 --> D1a[University Card]
    D1a --> D1a1[Personalized Message]
    D1a --> D1a2[University Details]
    D1a --> D1a3[Action Button]
    
    D2 --> D2a[Scholarship Card]
    D2a --> D2a1[Personalized Message]
    D2a --> D2a2[Scholarship Details]
    D2a --> D2a3[Action Button]
    
    E --> E1[Activity Events]
    E --> E2[Visibility Change]
    E --> E3[Auto-refresh Timer]
    E --> E4[Immediate Refresh]
    
    F --> F1[Console Logging]
    F --> F2[Error Messages]
    F --> F3[Fallback UI]
```

### BehaviorBasedRecommendations Data Flow

```mermaid
sequenceDiagram
    participant Component as BehaviorBasedRecommendations
    participant Hook as useActivityLogger
    participant Firestore as Firestore
    participant AI as AI Engine
    participant User as User
    
    Component->>Hook: getActivityLogs(50)
    Hook->>Firestore: Query user activities
    Firestore-->>Hook: Return activity data
    
    Component->>Hook: getBehaviorRecommendations('university')
    Hook->>AI: Analyze behavior patterns
    AI-->>Hook: Return university recommendation
    
    Component->>Hook: getBehaviorRecommendations('scholarship')
    Hook->>AI: Analyze behavior patterns
    AI-->>Hook: Return scholarship recommendation
    
    Component->>Component: Set recommendations state
    
    User->>Component: Click "Lihat Detail"
    Component->>Component: navigate to detail page
    
    Note over Component: Smart refresh triggers:
    Note over Component: - User activity events
    Note over Component: - Page visibility changes
    Note over Component: - 2-minute auto-refresh
```

### BehaviorBasedRecommendations State Management

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> Loading
    Loading --> FetchingData
    
    FetchingData --> Success: Both recommendations
    FetchingData --> Partial: One recommendation
    FetchingData --> Empty: No recommendations
    FetchingData --> Error: Fetch failed
    
    Success --> Displaying
    Partial --> Displaying
    Empty --> DisplayingEmpty
    Error --> DisplayingError
    
    Displaying --> Refreshing: Activity trigger
    Displaying --> Refreshing: Timer trigger
    Displaying --> Refreshing: Visibility trigger
    
    Refreshing --> FetchingData
    
    DisplayingEmpty --> [*]
    DisplayingError --> [*]
```

### Smart Refresh System

```mermaid
flowchart TD
    A[User Activity] --> B{Activity Type}
    B -->|Search| C[Trigger Refresh]
    B -->|View Profile| C
    B -->|Filter| C
    B -->|Page View| C
    
    C --> D[1-second Delay]
    D --> E[Fetch New Data]
    
    F[Auto Timer] --> G[2-minute Interval]
    G --> E
    
    H[Page Visibility] --> I[Page Becomes Visible]
    I --> J[500ms Delay]
    J --> E
    
    E --> K[Update Recommendations]
    K --> L[Re-render UI]
```

### Personalized Message Generation

```mermaid
flowchart TD
    A[Generate Messages] --> B{Content Type}
    
    B -->|University| C[University Templates]
    B -->|Scholarship| D[Scholarship Templates]
    
    C --> C1["🎯 Berdasarkan aktivitas..."]
    C --> C2["✨ Kami perhatikan Anda..."]
    C --> C3["🔍 Dari riwayat pencarian..."]
    C --> C4["💡 Rekomendasi khusus..."]
    C --> C5["🎓 Universitas ini..."]
    
    D --> D1["🌟 Berdasarkan minat Anda..."]
    D --> D2["💰 Kami lihat Anda..."]
    D --> D3["🎯 Dari aktivitas Anda..."]
    D --> D4["✨ Rekomendasi beasiswa..."]
    D --> D5["🔥 Jangan lewatkan..."]
    
    C1 --> E[Display Message]
    C2 --> E
    C3 --> E
    C4 --> E
    C5 --> E
    D1 --> E
    D2 --> E
    D3 --> E
    D4 --> E
    D5 --> E
```

### Empty State Guidance System

```mermaid
flowchart TD
    A[No Recommendations] --> B{User Action Needed}
    
    B --> C[Explore Colleges]
    C --> D[Search Universities]
    D --> E[View Profiles]
    
    B --> F[Explore Majors]
    F --> G[Browse Majors]
    G --> H[View Details]
    
    B --> I[Explore Scholarships]
    I --> J[Browse Scholarships]
    J --> K[View Details]
    
    E --> L[Generate Recommendations]
    H --> L
    K --> L
    
    L --> M[Display Personalized Results]
```

### Error Handling Flow

```mermaid
flowchart TD
    A[Error Occurs] --> B{Error Type}
    
    B -->|Network| C[Log Network Error]
    B -->|Data| D[Log Data Error]
    B -->|AI Engine| E[Log AI Error]
    
    C --> F[Display User Message]
    D --> F
    E --> F
    
    F --> G[Show Fallback UI]
    G --> H[Provide Retry Options]
    
    H --> I[User Retries]
    I --> J[Re-fetch Data]
    J --> K{Success?}
    K -->|Yes| L[Display Results]
    K -->|No| A
```

### Component Integration

```mermaid
graph TD
    A[BehaviorBasedRecommendations] --> B[useActivityLogger]
    A --> C[useNavigate]
    A --> D[React Router]
    
    B --> E[ActivityLogger Service]
    E --> F[Firestore Database]
    
    C --> G[Navigation System]
    G --> H[University Profile]
    G --> I[Scholarship Profile]
    
    A --> J[Event System]
    J --> K[User Activity Events]
    J --> L[Visibility API]
    J --> M[Timer System]
```
    F --> F3[Fallback UI]
    end

### UniversityModal Component Architecture

```mermaid
graph TD
    A[UniversityModal] --> B[State Management]
    A --> C[Metadata Loading]
    A --> D[Form Handling]
    A --> E[Major Management]
    A --> F[Requirement Management]
    A --> G[Form Validation]
    A --> H[Form Submission]
    A --> I[UI Rendering]
    
    B --> B1[formData: Object]
    B --> B2[errors: Object]
    B --> B3[isLoading: Boolean]
    B --> B4[currentRequirement, requirementValue, currentRequirementSubItem]
    B --> B5[currentMajor, majorRanking, majorRequirements]
    B --> B6[editingMajorIndex, editMajorRanking, editMajorRequirements]
    
    C --> C1[Load countries from Firestore]
    C --> C2[Load majors from Firestore]
    C --> C3[Load programs from Firestore]
    C --> C4[Load requirements from Firestore]
    
    D --> D1[Initialize form with university data]
    D --> D2[Handle input changes]
    D --> D3[Handle dropdown selections]
    
    E --> E1[Add major]
    E --> E2[Edit major]
    E --> E3[Remove major]
    E --> E4[Add all majors]
    
    F --> F1[Add requirement to major]
    F --> F2[Remove requirement from major]
    F --> F3[Add requirement to edit major]
    F --> F4[Remove requirement from edit major]
    
    G --> G1[Validate form fields]
    G --> G2[Validate major ranking]
    
    H --> H1[Submit form data]
    H --> H2[Handle save success and errors]
    
    I --> I1[Render modal overlay]
    I --> I2[Render form sections]
    I --> I3[Render majors and requirements lists]
    I --> I4[Render validation messages]
    I --> I5[Render buttons]
```

### ManageUniversities Component Architecture

```mermaid
graph TD
    A[ManageUniversities] --> B[State Management]
    A --> C[Data Loading]
    A --> D[Filtering & Sorting]
    A --> E[Pagination]
    A --> F[CRUD Operations]
    A --> G[UI Rendering]
    
    B --> B1[universities: Array]
    B --> B2[filteredUniversities: Array]
    B --> B3[displayedUniversities: Array]
    B --> B4[currentPage: Number]
    B --> B5[loading: Boolean]
    B --> B6[error: String]
    B --> B7[isModalOpen: Boolean]
    B --> B8[selectedUniversity: Object]
    B --> B9[searchTerm: String]
    B --> B10[countryFilter: String]
    B --> B11[scholarshipFilter: String]
    B --> B12[deleteConfirm: String]
    B --> B13[sortConfig: Object]
    
    C --> C1[loadUniversities()]
    
    D --> D1[filterAndSortUniversities()]
    D --> D2[handleSort()]
    
    E --> E1[updateDisplayedUniversities()]
    E --> E2[handlePageChange()]
    E --> E3[getPageNumbers()]
    
    F --> F1[handleSaveUniversity()]
    F --> F2[handleEditUniversity()]
    F --> F3[handleDeleteUniversity()]
    
    G --> G1[Render Header]
    G --> G2[Render Filters]
    G --> G3[Render Table]
    G --> G4[Render Pagination]
    G --> G5[Render UniversityModal]
```
    G --> G5[Render UniversityModal]
    H --> H5[Render Footer]
    K -->|No| A
    L --> M[Display Personalized Results]
    Note over Component: - 2-minute auto-refresh
    F --> F3[Fallback UI]
    M --> B

### Scholarship Profile Page Flow
```mermaid
flowchart TD
    A[ScholarshipProfile Component] --> B[Extract ID from URL]
    B --> C[Fetch Scholarship Data]
    C --> D{Data Found?}
    D -->|Yes| E[Display Scholarship Details]
    D -->|No| F[Show Not Found Error]
    
    E --> G[Fetch Related Universities]
    G --> H[Display University Cards]
    E --> I[Check Bookmark Status]
    I --> J[Display Bookmark Button]
    
    E --> K[Log Activity]
    K --> L[Track Profile View]
    
    E --> M[Display Hero Section]
    M --> N[Show Scholarship Image]
    M --> O[Show Basic Info]
    M --> P[Show Action Buttons]
    
    E --> Q[Display Main Content]
    Q --> R[Eligibility Requirements]
    Q --> S[Participating Universities]
    
    E --> T[Display Sidebar]
    T --> U[Application Info]
    T --> V[Quick Actions]
    T --> W[Application Tips]
    
    E --> X[Display CTA Section]
    X --> Y[Apply Now Button]
    X --> Z[Explore More Button]
```

### ExploreMajors Page Architecture

```mermaid
flowchart TD
    A[ExploreMajors Component] --> B[Load Universities from Firestore]
    B --> C[Aggregate Majors from Universities]
    C --> D[Apply Search Filter]
    D --> E[Apply Sorting]
    E --> F[Calculate Pagination]
    F --> G[Display Majors Grid]
    
    A --> H[Handle Search Input]
    H --> I[Update Filtered Results]
    
    A --> J[Handle Sort Selection]
    J --> K[Re-sort Majors]
    
    A --> L[Handle Pagination]
    L --> M[Update Displayed Majors]
    
    A --> N[Open Major Modal]
    N --> O[Display Universities for Major]
    O --> P[Navigate to University Profile]
    
    A --> Q[Log Activity]
    Q --> R[Track Searches and Views]
```

### Major Data Aggregation Flow

```mermaid
sequenceDiagram
    participant ExploreMajors
    participant Firestore
    participant DataProcessor
    participant UI
    
    ExploreMajors->>Firestore: getDocs(universities)
    Firestore-->>ExploreMajors: Return university data
    
    ExploreMajors->>DataProcessor: Process majors from universities
    DataProcessor->>DataProcessor: Create unique majors map
    DataProcessor->>DataProcessor: Count universities per major
    DataProcessor-->>ExploreMajors: Return aggregated majors
    
    ExploreMajors->>UI: Display majors grid
    UI->>ExploreMajors: User interaction (search/sort/pagination)
    ExploreMajors->>UI: Update displayed majors
    
    UI->>ExploreMajors: Click major card
    ExploreMajors->>UI: Show universities modal
    UI->>ExploreMajors: Click university
    ExploreMajors->>UI: Navigate to university profile
```

### University-Major-Requirements Relationship
```mermaid
erDiagram
    UNIVERSITY {
        string id
        string name
        string country
        array majors
        array scholarships
    }
    
    MAJOR {
        string name
        int totalUniversities
        array universities
    }
    
    REQUIREMENT {
        string type
        string subItem
        string value
    }
    
    SCHOLARSHIP {
        string id
        string name
        string description
        string amount
        string type
        string country
        string deadline
        array eligibility
        array universities
    }
    
    UNIVERSITY ||--o{ MAJOR : contains
    UNIVERSITY ||--o{ SCHOLARSHIP : offers
    MAJOR ||--o{ UNIVERSITY : offered_by
    UNIVERSITY ||--o{ MAJOR : offers
```

## Data Flow Diagrams

### check-requirements.js Validation and Analysis Pipeline
```mermaid
flowchart TD
    A[Script Start] --> B[Initialize Firebase App]
    B --> C[Connect to Firestore Database]
    C --> D[Fetch 'universities' Collection]
    D --> E{Data Retrieved?}
    E -->|Yes| F[Process Each University Document]
    E -->|No| G[Log Connection Error and Exit]
    
    F --> H[Extract 'majors' Array]
    H --> I{Majors Exist?}
    I -->|Yes| J[Process Each Major]
    I -->|No| K[Log "No majors found" for University]
    
    J --> L[Validate Major Object Structure]
    L --> M{Valid Major?}
    M -->|Yes| N[Analyze 'majorRequirements' Array]
    M -->|No| O[Log Legacy Format Warning]
    
    N --> P{Requirements Exist?}
    P -->|Yes| Q[Count and Collect Unique Requirements]
    P -->|No| R[Log "Requirements: None"]
    
    Q --> S[Update Counters and Sets]
    S --> T[Continue to Next Major/University]
    
    T --> F
    K --> T
    O --> T
    R --> T
    
    F --> U[Generate Summary Report]
    U --> V[Display Universities with Requirements Count]
    U --> W[Display Total Requirement Entries]
    U --> X[Display Unique Requirements List]
    X --> Y[End of Script]
```

### check-requirements.js Detailed Execution Flow
```mermaid
flowchart TD
    A[Start Script] --> B[Firebase Configuration Setup]
    B --> C[Initialize Firestore]
    C --> D[Reference 'universities' Collection]
    D --> E[Execute getDocs() Query]
    E --> F[Process Query Snapshot]
    
    F --> G[Initialize Counters: universitiesWithRequirements, totalRequirements, allRequirements Set]
    G --> H[Iterate Over Each University Document]
    H --> I[Log University Name]
    
    I --> J{Check if 'majors' is Array}
    J -->|Yes| K[Iterate Over Majors]
    J -->|No| L[Log "No majors found"]
    
    K --> M[Check if Major is Object with 'majorName']
    M -->|Yes| N[Log Major Name and Ranking]
    M -->|No| O[Log Major as Legacy String Format]
    
    N --> P{Check if 'majorRequirements' is Array}
    P -->|Yes| Q[Log and Process Requirements]
    P -->|No| R[Log "Requirements: None"]
    
    Q --> S[Add Each Requirement to allRequirements Set]
    S --> T[Increment totalRequirements]
    T --> U[Mark University as Having Requirements]
    
    U --> V[Continue to Next Major]
    V --> K
    
    L --> H
    O --> K
    R --> K
    
    H --> W[Generate and Log Summary Statistics]
    W --> X[Universities with Requirements Count]
    W --> Y[Total Requirement Entries]
    W --> Z[Unique Requirements Count and List]
    Z --> AA[End Script]
```

### Requirements Data Structure Overview
```mermaid
graph TD
    A[University Document] --> B[majors Array]
    B --> C[Major Object 1]
    B --> D[Major Object 2]
    B --> E[...Major Object N]
    
    C --> F[majorName: String]
    C --> G[majorRanking: Number]
    C --> H[majorRequirements: Array]
    
    H --> I[Requirement 1]
    H --> J[Requirement 2]
    H --> K[...Requirement N]
    
    I --> L[type: String]
    I --> M[subItem: String or Null]
    I --> N[value: String]
    
    O[Analysis Process] --> P[Validate Structure]
    P --> Q[Count Requirements]
    Q --> R[Identify Unique Requirement Types]
    R --> S[Generate Report]
```

### Error Handling Flow in check-requirements.js
```mermaid
flowchart TD
    A[Start Operation] --> B{Try Block}
    B --> C[Connect to Firebase]
    C --> D[Query Firestore]
    D --> E[Process Data]
    
    B -->|Error| F[Catch Block]
    F --> G[Identify Error Type]
    
    G --> H{Connection Error?}
    H -->|Yes| I[Log "❌ Error checking requirements"]
    H -->|No| J{Query Error?}
    
    J -->|Yes| K[Log Specific Query Error]
    J -->|No| L{Data Processing Error?}
    
    L -->|Yes| M[Log Data Processing Error]
    L -->|No| N[Log Unknown Error]
    
    I --> O[Exit Gracefully]
    K --> O
    M --> O
    N --> O
```

### Summary and Reporting Workflow
```mermaid
flowchart TD
    A[Start Summary Generation] --> B[Calculate Total Universities]
    B --> C[Count Universities with Requirements]
    C --> D[Sum Total Requirement Entries]
    D --> E[Compile Unique Requirements List]
    E --> F[Sort Requirements Alphabetically]
    F --> G[Display Summary Statistics]
    G --> H[End of Reporting]
```

### Scholarship Management Workflow
```mermaid
flowchart TD
    A[Admin Dashboard] --> B{Action Type}
    B -->|Create| C[Add Scholarship]
    B -->|Read| D[View Scholarships]
    B -->|Update| E[Edit Scholarship]
    B -->|Delete| F[Remove Scholarship]
    
    C --> G[Validate Data]
    G --> H[Save to Firestore]
    H --> I[Update Universities]
    
    E --> J[Load Existing Data]
    J --> K[Modify Fields]
    K --> H
    
    F --> L[Confirm Deletion]
    L --> M[Remove from Universities]
    M --> N[Delete Document]
```

### Search and Filter Flow

```mermaid
flowchart TD
    A[User Types Search] --> B[Debounce Input]
    B --> C[Filter Majors by Name]
    C --> D[Apply Sorting]
    D --> E[Calculate Pagination]
    E --> F[Update Displayed Results]
    
    A --> G[Log Search Activity]
    G --> H[Track Search Terms]
```

### Pagination Flow

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Ready
    Ready --> Filtering
    Filtering --> Paginating
    Paginating --> Displaying
    
    Displaying --> Filtering : Search/Filter Change
    Displaying --> Paginating : Page Change
    Displaying --> Filtering : Sort Change
```

### Modal Interaction Flow

```mermaid
flowchart TD
    A[User Clicks Major] --> B[Open Modal]
    B --> C[Display Universities]
    C --> D{User Action}
    
    D -->|Click University| E[Navigate to Profile]
    D -->|Close Modal| F[Return to List]
    
    E --> G[Log Navigation Activity]
    F --> H[Log Modal Close]
```

### Data Processing Pipeline

```mermaid
flowchart LR
    A[Raw University Data] --> B[Extract Majors]
    B --> C[Normalize Major Format]
    C --> D[Aggregate by Major]
    D --> E[Count Universities]
    E --> F[Sort Alphabetically]
    F --> G[Apply Filters]
    G --> H[Paginate Results]
    H --> I[Render UI]
```

## State Management

### React State Flow
```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Loaded
    Loaded --> Filtering
    Filtering --> Displaying
    Displaying --> Editing
    Editing --> Saving
    Saving --> Loaded
    Displaying --> Deleting
    Deleting --> Confirming
    Confirming --> Loaded
    
    Loaded --> Error
    Error --> Loaded
```

## API Integration

### Firestore Operations
```mermaid
sequenceDiagram
    participant UI as React Component
    participant FB as Firebase SDK
    participant FS as Firestore
    participant DB as Database
    
    UI->>FB: getDocs(collection('scholarships'))
    FB->>FS: Query scholarships
    FS->>DB: Retrieve data
    DB-->>FS: Return snapshot
    FS-->>FB: Return snapshot
    FB-->>UI: Update state
    
    UI->>FB: onSnapshot(collection('universities'))
    FB->>FS: Set up listener
    FS-->>UI: Real-time updates
```

## Error Handling Flow

### Error Management
```mermaid
flowchart TD
    A[Operation Start] --> B{Try Operation}
    B -->|Success| C[Update State]
    B -->|Error| D[Catch Error]
    D --> E[Log Error]
    E --> F[Display User Message]
    F --> G[Allow Retry]
    G --> B
```

## User Interface Components

### Component Hierarchy
```mermaid
graph TD
    A[ScholarshipProfile] --> B[Hero Section]
    A --> C[Quick Stats]
    A --> D[Main Content]
    A --> E[Sidebar]
    A --> F[CTA Section]
    
    B --> B1[Scholarship Image]
    B --> B2[Basic Info]
    B --> B3[Action Buttons]
    
    D --> D1[Eligibility Requirements]
    D --> D2[Participating Universities]
    
    E --> E1[Application Info]
    E --> E2[Quick Actions]
    E --> E3[Application Tips]
```

### ScholarshipRecommendations Component Architecture

```mermaid
graph TD
    A[ScholarshipRecommendations] --> B[State Management]
    A --> C[Data Fetching]
    A --> D[UI Rendering]
    A --> E[Navigation]
    A --> F[Error Handling]
    
    B --> B1[recommendation: Object]
    B --> B2[loading: Boolean]
    B --> B3[_error: String]
    
    C --> C1[useActivityLogger Hook]
    C --> C2[getBehaviorRecommendations]
    C --> C3[Auto-refresh Timer]
    
    D --> D1[Loading State]
    D --> D2[Empty State]
    D --> D3[Recommendation Display]
    
    D3 --> D4[Header Section]
    D3 --> D5[Content Card]
    D3 --> D6[Action Button]
    
    D4 --> D4a[Brain Icon]
    D4 --> D4b[Title: "Rekomendasi Beasiswa untuk Anda"]
    D4 --> D4c[Subtitle: Behavior-based]
    
    D5 --> D5a[Personalized Message]
    D5 --> D5b[Scholarship Details]
    D5 --> D5c[Icons & Formatting]
    
    D5b --> D5b1[Name with Graduation Cap]
    D5b --> D5b2[Country with Location]
    D5b --> D5b3[Type with Star]
    D5b --> D5b4[Coverage with Tag]
    D5b --> D5b5[Amount with Heart]
    D5b --> D5b6[Description]
    
    E --> E1[useNavigate Hook]
    E --> E2[Route to /scholarship/{id}]
    
    F --> F1[Console Logging]
    F --> F2[Error Messages]
    F --> F3[Fallback UI]
```

### ScholarshipRecommendations Data Flow

```mermaid
sequenceDiagram
    participant Component as ScholarshipRecommendations
    participant Hook as useActivityLogger
    participant Firestore as Firestore
    participant User as User
    
    Component->>Hook: getBehaviorRecommendations('scholarship')
    Hook->>Firestore: Query user behavior data
    Firestore-->>Hook: Return behavior analysis
    Hook-->>Component: Return scholarship recommendation
    
    Component->>Component: Set recommendation state
    Component->>Component: Set loading false
    
    User->>Component: Click "Lihat Detail"
    Component->>Component: navigate(`/scholarship/${id}`)
    
    Note over Component: Auto-refresh every 5 minutes
    Component->>Hook: getBehaviorRecommendations('scholarship')
```

### ScholarshipRecommendations State Management

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> Loading
    Loading --> FetchingData
    
    FetchingData --> Success: Data Retrieved
    FetchingData --> Error: Fetch Failed
    FetchingData --> Empty: No Recommendations
    
    Success --> Displaying: Show Recommendation
    Error --> DisplayingError: Show Error Message
    Empty --> DisplayingEmpty: Show Empty State
    
    Displaying --> [*]
    DisplayingError --> [*]
    DisplayingEmpty --> [*]
    
    Displaying --> Refreshing: 5min Timer
    Refreshing --> FetchingData
```

### Personalized Message Generation

```mermaid
flowchart TD
    A[Generate Message] --> B[Get Scholarship Name]
    B --> C[Select Random Template]
    
    C --> D[Template 1]
    C --> E[Template 2]
    C --> F[Template 3]
    C --> G[Template 4]
    C --> H[Template 5]
    
    D --> I["💰 Berdasarkan pencarian Anda, [scholarship name] sangat cocok untuk profil akademik Anda!"]
    E --> J["⭐ Kami perhatikan minat Anda pada beasiswa seperti ini. [scholarship name] adalah peluang terbaik!"]
    F --> K["🎯 Dari aktivitas Anda, [scholarship name] sesuai dengan kriteria yang Anda cari."]
    G --> L["🌟 Rekomendasi khusus: [scholarship name] - berdasarkan preferensi beasiswa Anda."]
    H --> M["🏆 Beasiswa ini mungkin yang Anda butuhkan: [scholarship name] - sesuai dengan pola pencarian Anda."]
    
    I --> N[Display Message]
    J --> N
    K --> N
    L --> N
    M --> N
```

### UI Component Hierarchy

```mermaid
graph TD
    A[ScholarshipRecommendations] --> B[Container]
    
    B --> C[Header Section]
    C --> C1[Brain Icon]
    C --> C2[Title Text]
    C --> C3[Subtitle Text]
    
    B --> D[Content States]
    D --> D1[Loading State]
    D --> D2[Empty State]
    D --> D3[Recommendation State]
    
    D1 --> D1a[Spinner Animation]
    D1 --> D1b[Loading Text]
    
    D2 --> D2a[Lightbulb Icon]
    D2 --> D2b[Empty Message]
    D2 --> D2c[Guidance Text]
    
    D3 --> D3a[Personalized Message]
    D3 --> D3b[Scholarship Card]
    D3 --> D3c[Action Button]
    
    D3b --> D3b1[Scholarship Name]
    D3b --> D3b2[Country Info]
    D3b --> D3b3[Type & Coverage]
    D3b --> D3b4[Amount Display]
    D3b --> D3b5[Description]
    
    D3c --> D3c1[Eye Icon]
    D3c --> D3c2[Text: "Lihat Detail"]
    D3c --> D3c3[Arrow Icon]
```

### Error Handling Flow

```mermaid
flowchart TD
    A[Component Mount] --> B[Initialize Data Fetch]
    B --> C{Fetch Success?}
    
    C -->|Yes| D[Set Recommendation]
    C -->|No| E[Log Error]
    
    E --> F[Set Error State]
    F --> G[Display Error UI]
    
    D --> H[Start Refresh Timer]
    H --> I[5 Minutes Elapsed]
    I --> B
    
    G --> J[User Sees Error]
    J --> K[Retry Available]
    K --> B
```

### Styling Architecture

```mermaid
graph TD
    A[Tailwind CSS Classes] --> B[Layout]
    A --> C[Colors]
    A --> D[Typography]
    A --> E[Spacing]
    A --> F[Effects]
    
    B --> B1[flex, grid, responsive prefixes]
    
    C --> C1[bg-gradient-to-br from-purple-50 to-pink-100]
    C --> C2[border-purple-200]
    C --> C3[text-purple-600, text-gray-800]
    
    D --> D1[text-lg font-bold]
    D --> D2[text-sm text-gray-600]
    D --> D3[line-clamp-2]
    
    E --> E1[p-6, mb-4, rounded-2xl]
    
    F --> F1[shadow-lg, hover:shadow-xl]
    F --> F2[transition-all duration-300]
    F --> F3[hover:bg-purple-700]
```

### Data Formatting Pipeline

```mermaid
flowchart LR
    A[Raw Scholarship Data] --> B[Currency Formatting]
    B --> C[USD with ID locale]
    
    A --> D[Text Processing]
    D --> E[Line clamp for descriptions]
    
    A --> F[Icon Mapping]
    F --> G[React Icons assignment]
    
    A --> H[Message Generation]
    H --> I[Random Indonesian template]
    
    C --> J[Final Display]
    E --> J
    G --> J
    I --> J
```

### Component Integration

```mermaid
graph TD
    A[ScholarshipRecommendations] --> B[useActivityLogger]
    A --> C[useNavigate]
    A --> D[React Router]
    
    B --> E[ActivityLogger Service]
    E --> F[Firestore Database]
    
    C --> G[Navigation System]
    G --> H[Scholarship Profile Page]
    
    A --> I[Event System]
    I --> J[Auto-refresh Timer]
    I --> K[Cleanup on Unmount]
```

### Performance Optimization

```mermaid
flowchart TD
    A[Component Optimization] --> B[Efficient Re-rendering]
    A --> C[Memory Management]
    A --> D[Loading States]
    
    B --> B1[React hooks optimization]
    B --> B2[Prevent unnecessary re-renders]
    
    C --> C1[Proper cleanup of intervals]
    C --> C2[Cleanup subscriptions on unmount]
    
    D --> D1[Optimized loading indicators]
    D --> D2[Better perceived performance]
```

### Security Considerations

```mermaid
flowchart TD
    A[Security Measures] --> B[Data Validation]
    A --> C[Error Boundaries]
    A --> D[User Privacy]
    
    B --> B1[Validate scholarship data before display]
    
    C --> C1[Protected against malformed data]
    
    D --> D1[Respect user privacy in behavior tracking]
    D --> D2[Secure data handling]
```
    D --> D2[Secure data handling]
    D --> D2[Better perceived performance]
    I --> K[Cleanup on Unmount]
    I --> J
    F --> F3[hover:bg-purple-700]
    K --> B
    D3c --> D3c3[Arrow Icon]
    M --> N
    Component->>Hook: getBehaviorRecommendations('scholarship')
    F --> F3[Fallback UI]
    E --> E3[Application Tips]

### ScholarshipRecommendations Component Architecture

```mermaid
graph TD
    A[ScholarshipRecommendations] --> B[State Management]
    A --> C[Data Fetching]
    A --> D[UI Rendering]
    A --> E[Navigation]
    A --> F[Error Handling]
    
    B --> B1[recommendation: Object]
    B --> B2[loading: Boolean]
    B --> B3[_error: String]
    
    C --> C1[useActivityLogger Hook]
    C --> C2[getBehaviorRecommendations]
    C --> C3[Auto-refresh Timer]
    
    D --> D1[Loading State]
    D --> D2[Empty State]
    D --> D3[Recommendation Display]
    
    D3 --> D4[Header Section]
    D3 --> D5[Content Card]
    D3 --> D6[Action Button]
    
    D4 --> D4a[Brain Icon]
    D4 --> D4b[Title: "Rekomendasi Beasiswa untuk Anda"]
    D4 --> D4c[Subtitle: Behavior-based]
    
    D5 --> D5a[Personalized Message]
    D5 --> D5b[Scholarship Details]
    D5 --> D5c[Icons & Formatting]
    
    D5b --> D5b1[Name with Graduation Cap]
    D5b --> D5b2[Country with Location]
    D5b --> D5b3[Type with Star]
    D5b --> D5b4[Coverage with Tag]
    D5b --> D5b5[Amount with Heart]
    D5b --> D5b6[Description]
    
    E --> E1[useNavigate Hook]
    E --> E2[Route to /scholarship/{id}]
    
    F --> F1[Console Logging]
    F --> F2[Error Messages]
    F --> F3[Fallback UI]
```

### ScholarshipRecommendations Data Flow

```mermaid
sequenceDiagram
    participant Component as ScholarshipRecommendations
    participant Hook as useActivityLogger
    participant Firestore as Firestore
    participant User as User
    
    Component->>Hook: getBehaviorRecommendations('scholarship')
    Hook->>Firestore: Query user behavior data
    Firestore-->>Hook: Return behavior analysis
    Hook-->>Component: Return scholarship recommendation
    
    Component->>Component: Set recommendation state
    Component->>Component: Set loading false
    
    User->>Component: Click "Lihat Detail"
    Component->>Component: navigate(`/scholarship/${id}`)
    
    Note over Component: Auto-refresh every 5 minutes
    Component->>Hook: getBehaviorRecommendations('scholarship')
```

### ScholarshipRecommendations State Management

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> Loading
    Loading --> FetchingData
    
    FetchingData --> Success: Data Retrieved
    FetchingData --> Error: Fetch Failed
    FetchingData --> Empty: No Recommendations
    
    Success --> Displaying: Show Recommendation
    Error --> DisplayingError: Show Error Message
    Empty --> DisplayingEmpty: Show Empty State
    
    Displaying --> [*]
    DisplayingError --> [*]
    DisplayingEmpty --> [*]
    
    Displaying --> Refreshing: 5min Timer
    Refreshing --> FetchingData
```

### Personalized Message Generation

```mermaid
flowchart TD
    A[Generate Message] --> B[Get Scholarship Name]
    B --> C[Select Random Template]
    
    C --> D[Template 1]
    C --> E[Template 2]
    C --> F[Template 3]
    C --> G[Template 4]
    C --> H[Template 5]
    
    D --> I["💰 Berdasarkan pencarian Anda..."]
    E --> J["⭐ Kami perhatikan minat Anda..."]
    F --> K["🎯 Dari aktivitas Anda..."]
    G --> L["🌟 Rekomendasi khusus..."]
    H --> M["🏆 Beasiswa ini mungkin..."]
    
    I --> N[Display Message]
    J --> N
    K --> N
    L --> N
    M --> N
```

### UI Component Hierarchy

```mermaid
graph TD
    A[ScholarshipRecommendations] --> B[Container]
    
    B --> C[Header Section]
    C --> C1[Brain Icon]
    C --> C2[Title Text]
    C --> C3[Subtitle Text]
    
    B --> D[Content States]
    D --> D1[Loading State]
    D --> D2[Empty State]
    D --> D3[Recommendation State]
    
    D1 --> D1a[Spinner Animation]
    D1 --> D1b[Loading Text]
    
    D2 --> D2a[Lightbulb Icon]
    D2 --> D2b[Empty Message]
    D2 --> D2c[Guidance Text]
    
    D3 --> D3a[Personalized Message]
    D3 --> D3b[Scholarship Card]
    D3 --> D3c[Action Button]
    
    D3b --> D3b1[Scholarship Name]
    D3b --> D3b2[Country Info]
    D3b --> D3b3[Type & Coverage]
    D3b --> D3b4[Amount Display]
    D3b --> D3b5[Description]
    
    D3c --> D3c1[Eye Icon]
    D3c --> D3c2[Text: "Lihat Detail"]
    D3c --> D3c3[Arrow Icon]
```

### Error Handling Flow

```mermaid
flowchart TD
    A[Component Mount] --> B[Initialize Data Fetch]
    B --> C{Fetch Success?}
    
    C -->|Yes| D[Set Recommendation]
    C -->|No| E[Log Error]
    
    E --> F[Set Error State]
    F --> G[Display Error UI]
    
    D --> H[Start Refresh Timer]
    H --> I[5 Minutes Elapsed]
    I --> B
    
    G --> J[User Sees Error]
    J --> K[Retry Available]
    K --> B
```

### Styling Architecture

```mermaid
graph TD
    A[Tailwind CSS Classes] --> B[Layout]
    A --> C[Colors]
    A --> D[Typography]
    A --> E[Spacing]
    A --> F[Effects]
    
    B --> B1[flex, grid]
    B --> B2[responsive prefixes]
    
    C --> C1[bg-gradient-to-br]
    C --> C2[text-purple-600]
    C --> C3[border-purple-200]
    
    D --> D1[font-bold]
    D --> D2[text-sm]
    D --> D3[line-clamp-2]
    
    E --> E1[p-6, mb-4]
    E --> E2[rounded-2xl]
    
    F --> F1[shadow-lg]
    F --> F2[hover:shadow-xl]
    F --> F3[transition-all]
```

### Data Formatting Pipeline

```mermaid
flowchart LR
    A[Raw Scholarship Data] --> B[Currency Formatting]
    B --> C[USD with ID locale]
    
    A --> D[Text Processing]
    D --> E[Line clamp for descriptions]
    
    A --> F[Icon Mapping]
    F --> G[React Icons assignment]
    
    A --> H[Message Generation]
    H --> I[Random Indonesian template]
    
    C --> J[Final Display]
    E --> J
    G --> J
    I --> J
```

### BehaviorBasedRecommendations Component Architecture

```mermaid
graph TD
    A[BehaviorBasedRecommendations] --> B[State Management]
    A --> C[Data Fetching]
    A --> D[UI Rendering]
    A --> E[Smart Refresh]
    A --> F[Error Handling]
    
    B --> B1[recommendations: Object]
    B --> B2[loading: Boolean]
    B --> B3[_error: String]
    
    C --> C1[getBehaviorRecommendations]
    C --> C2[getActivityLogs]
    C --> C3[AI Analysis]
    
    D --> D1[University Section]
    D --> D2[Scholarship Section]
    D --> D3[Loading States]
    D --> D4[Empty States]
    
    D1 --> D1a[University Card]
    D1a --> D1a1[Personalized Message]
    D1a --> D1a2[University Details]
    D1a --> D1a3[Action Button]
    
    D2 --> D2a[Scholarship Card]
    D2a --> D2a1[Personalized Message]
    D2a --> D2a2[Scholarship Details]
    D2a --> D2a3[Action Button]
    
    E --> E1[Activity Events]
    E --> E2[Visibility Change]
    E --> E3[Auto-refresh Timer]
    E --> E4[Immediate Refresh]
    
    F --> F1[Console Logging]
    F --> F2[Error Messages]
    F --> F3[Fallback UI]
```

### BehaviorBasedRecommendations Data Flow

```mermaid
sequenceDiagram
    participant Component as BehaviorBasedRecommendations
    participant Hook as useActivityLogger
    participant Firestore as Firestore
    participant AI as AI Engine
    participant User as User
    
    Component->>Hook: getActivityLogs(50)
    Hook->>Firestore: Query user activities
    Firestore-->>Hook: Return activity data
    
    Component->>Hook: getBehaviorRecommendations('university')
    Hook->>AI: Analyze behavior patterns
    AI-->>Hook: Return university recommendation
    
    Component->>Hook: getBehaviorRecommendations('scholarship')
    Hook->>AI: Analyze behavior patterns
    AI-->>Hook: Return scholarship recommendation
    
    Component->>Component: Set recommendations state
    
    User->>Component: Click "Lihat Detail"
    Component->>Component: navigate to detail page
    
    Note over Component: Smart refresh triggers:
    Note over Component: - User activity events
    Note over Component: - Page visibility changes
    Note over Component: - 2-minute auto-refresh
```

### BehaviorBasedRecommendations State Management

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> Loading
    Loading --> FetchingData
    
    FetchingData --> Success: Both recommendations
    FetchingData --> Partial: One recommendation
    FetchingData --> Empty: No recommendations
    FetchingData --> Error: Fetch failed
    
    Success --> Displaying
    Partial --> Displaying
    Empty --> DisplayingEmpty
    Error --> DisplayingError
    
    Displaying --> Refreshing: Activity trigger
    Displaying --> Refreshing: Timer trigger
    Displaying --> Refreshing: Visibility trigger
    
    Refreshing --> FetchingData
    
    DisplayingEmpty --> [*]
    DisplayingError --> [*]
```

### Smart Refresh System

```mermaid
flowchart TD
    A[User Activity] --> B{Activity Type}
    B -->|Search| C[Trigger Refresh]
    B -->|View Profile| C
    B -->|Filter| C
    B -->|Page View| C
    
    C --> D[1-second Delay]
    D --> E[Fetch New Data]
    
    F[Auto Timer] --> G[2-minute Interval]
    G --> E
    
    H[Page Visibility] --> I[Page Becomes Visible]
    I --> J[500ms Delay]
    J --> E
    
    E --> K[Update Recommendations]
    K --> L[Re-render UI]
```

### Personalized Message Generation

```mermaid
flowchart TD
    A[Generate Messages] --> B{Content Type}
    
    B -->|University| C[University Templates]
    B -->|Scholarship| D[Scholarship Templates]
    
    C --> C1["🎯 Berdasarkan aktivitas..."]
    C --> C2["✨ Kami perhatikan Anda..."]
    C --> C3["🔍 Dari riwayat pencarian..."]
    C --> C4["💡 Rekomendasi khusus..."]
    C --> C5["🎓 Universitas ini..."]
    
    D --> D1["🌟 Berdasarkan minat Anda..."]
    D --> D2["💰 Kami lihat Anda..."]
    D --> D3["🎯 Dari aktivitas Anda..."]
    D --> D4["✨ Rekomendasi beasiswa..."]
    D --> D5["🔥 Jangan lewatkan..."]
    
    C1 --> E[Display Message]
    C2 --> E
    C3 --> E
    C4 --> E
    C5 --> E
    D1 --> E
    D2 --> E
    D3 --> E
    D4 --> E
    D5 --> E
```

### Empty State Guidance System

```mermaid
flowchart TD
    A[No Recommendations] --> B{User Action Needed}
    
    B --> C[Explore Colleges]
    C --> D[Search Universities]
    D --> E[View Profiles]
    
    B --> F[Explore Majors]
    F --> G[Browse Majors]
    G --> H[View Details]
    
    B --> I[Explore Scholarships]
    I --> J[Browse Scholarships]
    J --> K[View Details]
    
    E --> L[Generate Recommendations]
    H --> L
    K --> L
    
    L --> M[Display Personalized Results]
```

### Error Handling Flow

```mermaid
flowchart TD
    A[Error Occurs] --> B{Error Type}
    
    B -->|Network| C[Log Network Error]
    B -->|Data| D[Log Data Error]
    B -->|AI Engine| E[Log AI Error]
    
    C --> F[Display User Message]
    D --> F
    E --> F
    
    F --> G[Show Fallback UI]
    G --> H[Provide Retry Options]
    
    H --> I[User Retries]
    I --> J[Re-fetch Data]
    J --> K{Success?}
    K -->|Yes| L[Display Results]
    K -->|No| A
```

### BehaviorBasedRecommendations Component Architecture

```mermaid
graph TD
    A[BehaviorBasedRecommendations] --> B[State Management]
    A --> C[Data Fetching]
    A --> D[UI Rendering]
    A --> E[Smart Refresh]
    A --> F[Error Handling]
    
    B --> B1[recommendations: Object]
    B --> B2[loading: Boolean]
    B --> B3[_error: String]
    
    C --> C1[getBehaviorRecommendations]
    C --> C2[getActivityLogs]
    C --> C3[AI Analysis]
    
    D --> D1[University Section]
    D --> D2[Scholarship Section]
    D --> D3[Loading States]
    D --> D4[Empty States]
    
    D1 --> D1a[University Card]
    D1a --> D1a1[Personalized Message]
    D1a --> D1a2[University Details]
    D1a --> D1a3[Action Button]
    
    D2 --> D2a[Scholarship Card]
    D2a --> D2a1[Personalized Message]
    D2a --> D2a2[Scholarship Details]
    D2a --> D2a3[Action Button]
    
    E --> E1[Activity Events]
    E --> E2[Visibility Change]
    E --> E3[Auto-refresh Timer]
    E --> E4[Immediate Refresh]
    
    F --> F1[Console Logging]
    F --> F2[Error Messages]
    F --> F3[Fallback UI]
```

### BehaviorBasedRecommendations Data Flow

```mermaid
sequenceDiagram
    participant Component as BehaviorBasedRecommendations
    participant Hook as useActivityLogger
    participant Firestore as Firestore
    participant AI as AI Engine
    participant User as User
    
    Component->>Hook: getActivityLogs(50)
    Hook->>Firestore: Query user activities
    Firestore-->>Hook: Return activity data
    
    Component->>Hook: getBehaviorRecommendations('university')
    Hook->>AI: Analyze behavior patterns
    AI-->>Hook: Return university recommendation
    
    Component->>Hook: getBehaviorRecommendations('scholarship')
    Hook->>AI: Analyze behavior patterns
    AI-->>Hook: Return scholarship recommendation
    
    Component->>Component: Set recommendations state
    
    User->>Component: Click "Lihat Detail"
    Component->>Component: navigate to detail page
    
    Note over Component: Smart refresh triggers:
    Note over Component: - User activity events
    Note over Component: - Page visibility changes
    Note over Component: - 2-minute auto-refresh
```

### BehaviorBasedRecommendations State Management

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> Loading
    Loading --> FetchingData
    
    FetchingData --> Success: Both recommendations
    FetchingData --> Partial: One recommendation
    FetchingData --> Empty: No recommendations
    FetchingData --> Error: Fetch failed
    
    Success --> Displaying
    Partial --> Displaying
    Empty --> DisplayingEmpty
    Error --> DisplayingError
    
    Displaying --> Refreshing: Activity trigger
    Displaying --> Refreshing: Timer trigger
    Displaying --> Refreshing: Visibility trigger
    
    Refreshing --> FetchingData
    
    DisplayingEmpty --> [*]
    DisplayingError --> [*]
```

### Smart Refresh System

```mermaid
flowchart TD
    A[User Activity] --> B{Activity Type}
    B -->|Search| C[Trigger Refresh]
    B -->|View Profile| C
    B -->|Filter| C
    B -->|Page View| C
    
    C --> D[1-second Delay]
    D --> E[Fetch New Data]
    
    F[Auto Timer] --> G[2-minute Interval]
    G --> E
    
    H[Page Visibility] --> I[Page Becomes Visible]
    I --> J[500ms Delay]
    J --> E
    
    E --> K[Update Recommendations]
    K --> L[Re-render UI]
```

### Personalized Message Generation

```mermaid
flowchart TD
    A[Generate Messages] --> B{Content Type}
    
    B -->|University| C[University Templates]
    B -->|Scholarship| D[Scholarship Templates]
    
    C --> C1["🎯 Berdasarkan aktivitas..."]
    C --> C2["✨ Kami perhatikan Anda..."]
    C --> C3["🔍 Dari riwayat pencarian..."]
    C --> C4["💡 Rekomendasi khusus..."]
    C --> C5["🎓 Universitas ini..."]
    
    D --> D1["🌟 Berdasarkan minat Anda..."]
    D --> D2["💰 Kami lihat Anda..."]
    D --> D3["🎯 Dari aktivitas Anda..."]
    D --> D4["✨ Rekomendasi beasiswa..."]
    D --> D5["🔥 Jangan lewatkan..."]
    
    C1 --> E[Display Message]
    C2 --> E
    C3 --> E
    C4 --> E
    C5 --> E
    D1 --> E
    D2 --> E
    D3 --> E
    D4 --> E
    D5 --> E
```

### Empty State Guidance System

```mermaid
flowchart TD
    A[No Recommendations] --> B{User Action Needed}
    
    B --> C[Explore Colleges]
    C --> D[Search Universities]
    D --> E[View Profiles]
    
    B --> F[Explore Majors]
    F --> G[Browse Majors]
    G --> H[View Details]
    
    B --> I[Explore Scholarships]
    I --> J[Browse Scholarships]
    J --> K[View Details]
    
    E --> L[Generate Recommendations]
    H --> L
    K --> L
    
    L --> M[Display Personalized Results]
```

### Error Handling Flow

```mermaid
flowchart TD
    A[Error Occurs] --> B{Error Type}
    
    B -->|Network| C[Log Network Error]
    B -->|Data| D[Log Data Error]
    B -->|AI Engine| E[Log AI Error]
    
    C --> F[Display User Message]
    D --> F
    E --> F
    
    F --> G[Show Fallback UI]
    G --> H[Provide Retry Options]
    
    H --> I[User Retries]
    I --> J[Re-fetch Data]
    J --> K{Success?}
    K -->|Yes| L[Display Results]
    K -->|No| A
```

### Component Integration

```mermaid
graph TD
    A[BehaviorBasedRecommendations] --> B[useActivityLogger]
    A --> C[useNavigate]
    A --> D[React Router]
    
    B --> E[ActivityLogger Service]
    E --> F[Firestore Database]
    
    C --> G[Navigation System]
    G --> H[University Profile]
    G --> I[Scholarship Profile]
    
    A --> J[Event System]
    J --> K[User Activity Events]
    J --> L[Visibility API]
    J --> M[Timer System]
```
    K -->|No| A
    L --> M[Display Personalized Results]
    D5 --> E
    DisplayingError --> [*]
    Note over Component: - 2-minute auto-refresh
    F --> F3[Fallback UI]

### ExploreMajors Component Structure

```mermaid
graph TD
    A[ExploreMajors] --> B[Banner]
    A --> C[Search Section]
    A --> D[Filter Controls]
    A --> E[Majors Grid]
    A --> F[Pagination]
    A --> G[Major Modal]
    
    C --> C1[Search Input]
    C --> C2[Search Icon]
    
    D --> D1[Sort Dropdown]
    D --> D2[Sort Options]
    
    E --> E1[Major Cards]
    E1 --> E2[Major Name]
    E1 --> E3[University Count]
    E1 --> E4[View Button]
    
    G --> G1[University List]
    G --> G2[University Details]
    G --> G3[Navigation Button]
```

### ExploreScholarships Component Structure

```mermaid
graph TD
    A[ExploreScholarships] --> B[Banner]
    A --> C[Search Section]
    A --> D[Filter Controls]
    A --> E[Scholarships Grid]
    A --> F[Pagination]
    
    C --> C1[Search Input]
    C --> C2[Search Icon]
    
    D --> D1[Country Filter]
    D --> D2[Type Filter]
    D --> D3[Sort Dropdown]
    
    E --> E1[Scholarship Cards]
    E1 --> E2[Scholarship Name]
    E1 --> E3[Country]
    E1 --> E4[Type]
    E1 --> E5[Deadline]
    E1 --> E6[View Details Button]
```

### ExploreColleges Component Structure

```mermaid
graph TD
    A[ExploreColleges] --> B[Banner]
    A --> C[Search Section]
    A --> D[Filter Controls]
    A --> E[Universities Grid]
    A --> F[Pagination]
    
    C --> C1[Search Input]
    C --> C2[Search Icon]
    
    D --> D1[Country Filter]
    D --> D2[Programs Filter]
    D --> D3[Majors Filter]
    D --> D4[Ranking Filter]
    D --> D5[Tuition Fee Filter]
    D --> D6[Ranking Majors Filter]
    D --> D7[Requirements Filter]
    D --> D8[Sort Dropdown]
    
    E --> E1[University Cards]
    E1 --> E2[University Name]
    E1 --> E3[Country]
    E1 --> E4[Ranking]
    E1 --> E5[Tuition Fee]
    E1 --> E6[View Details Button]
```
    E1 --> E6[View Details Button]
    E1 --> E6[View Details Button]

### UniversityProfile Component Structure

```mermaid
graph TD
    A[UniversityProfile] --> B[Header]
    A --> C[Hero Section]
    A --> D[Quick Stats]
    A --> E[Main Content]
    A --> F[Sidebar]
    A --> G[Call to Action]
    A --> H[Toast Notifications]
    
    C --> C1[University Image]
    C --> C2[University Info]
    
    D --> D1[Ranking]
    D --> D2[Majors Count]
    D --> D3[Programs Count]
    D --> D4[Scholarships Count]
    
    E --> E1[Academic Programs & Majors]
    E --> E2[Scholarships]
    
    F --> F1[Admission Info]
    F --> F2[Requirements]
    F --> F3[Application Tips]
    
    H --> H1[Success Message]
    H --> H2[Error Message]
```

### DashboardAdmin Component Structure

```mermaid
graph TD
    A[DashboardAdmin] --> B[Navigation]
    A --> C[Overview Dashboard]
    A --> D[Manage Universities]
    A --> E[Manage Scholarships]
    A --> F[Manage Users]
    A --> G[Recommendation Engine]
    A --> H[Metadata Management]
    
    B --> B1[Navigation Buttons]
    B1 --> B2[Overview]
    B1 --> B3[Manage Universities]
    B1 --> B4[Manage Scholarships]
    B1 --> B5[Manage Users]
    B1 --> B6[Recommendation Engine]
    B1 --> B7[Metadata Management]
    
    C --> C1[Statistics Cards]
    C --> C2[Charts Section]
    C --> C3[Activity Table]
    
    C1 --> C4[Total Universities]
    C1 --> C5[Total Scholarships]
    C1 --> C6[Total Users]
    C1 --> C7[Total Applications]
    C1 --> C8[Total Bookmarks]
    
    C2 --> C9[Popular Searches Chart]
    C2 --> C10[Top Viewed Campuses Chart]
    
    C3 --> C11[Recent Activities Table]
    C3 --> C12[Pagination Controls]
    
    D --> D1[ManageUniversities Component]
    E --> E1[ManageScholarships Component]
    F --> F1[ManageUsers Component]
    H --> H1[ManageMetadata Component]
    G --> G3[Navigation Button]
```
## Testing Workflows

### Requirements Filter Testing
```mermaid
flowchart TD
    A[Load Test Page] --> B[Initialize Test Data]
    B --> C[Render Filters]
    C --> D[User Interaction]
    D --> E[Apply Filters]
    E --> F[Filter Logic]
    F --> G[Display Results]
    G --> H[Verify Output]
    H --> I{Pass/Fail}
    I -->|Pass| J[Log Success]
    I -->|Fail| K[Log Error]
```

## Deployment Architecture

### System Deployment
```mermaid
graph TD
    subgraph Development
        A[Local Development] --> B[Firebase Emulator]
    end
    
    subgraph Production
        C[React Build] --> D[Firebase Hosting]
        D --> E[Firestore Database]
        E --> F[Cloud Functions]
    end
    
    subgraph CI/CD
        G[GitHub Actions] --> H[Automated Testing]
        H --> I[Deployment Pipeline]
    end
```

## Performance Optimization

### Data Loading Strategy
```mermaid
flowchart TD
    A[Component Mount] --> B[Load Initial Data]
    B --> C[Display Loading State]
    C --> D[Apply Filters]
    D --> E[Paginate Results]
    E --> F[Render UI]
    F --> G[Setup Real-time Listeners]
    G --> H[Update on Changes]
```

These diagrams provide comprehensive visual documentation for the CollegeInfoWebsite project, covering system architecture, data flows, component interactions, and user workflows including the new ExploreMajors functionality.

### useProfileCompletion Hook Mermaid Diagrams

```mermaid
graph TD
    A[useProfileCompletion Hook] --> B[State Management]
    A --> C[Data Fetching]
    A --> D[Profile Completion Check]
    A --> E[Missing Fields Retrieval]
    A --> F[Completion Percentage Calculation]
    A --> G[Error Handling]
    
    B --> B1[userData: Object | null]
    B --> B2[loading: Boolean]
    B --> B3[isProfileComplete: Boolean]
    
    C --> C1[Fetch user document from Firestore]
    C --> C2[Use currentUser from AuthContext]
    
    D --> D1[Check required fields]
    D --> D2[Set isProfileComplete state]
    
    E --> E1[Get missing fields with labels]
    
    F --> F1[Calculate completion percentage]
    
    G --> G1[Log errors]
    G --> G2[Set profile incomplete on error]
```

### useProfileCompletion Data Flow

```mermaid
sequenceDiagram
    participant Hook as useProfileCompletion
    participant Auth as AuthContext
    participant Firestore as Firestore
    
    Hook->>Auth: Get currentUser
    Auth-->>Hook: Return user object
    
    Hook->>Firestore: Fetch user document by UID
    Firestore-->>Hook: Return user data
    
    Hook->>Hook: Check required fields for completion
    Hook->>Hook: Determine missing fields
    Hook->>Hook: Calculate completion percentage
    
    Hook-->>Component: Return userData, loading, isProfileComplete, getMissingFields, getCompletionPercentage
```

### useProfileCompletion Logic Flow

```mermaid
flowchart TD
    A[Start] --> B[Check if currentUser exists]
    B -->|No| C[Set loading false, exit]
    B -->|Yes| D[Fetch user document from Firestore]
    D --> E{Document exists?}
    E -->|Yes| F[Set userData]
    E -->|No| G[Set profile incomplete]
    F --> H[Check required fields]
    H --> I[Set isProfileComplete]
    I --> J[Set loading false]
    G --> J
    J --> K[Provide getMissingFields and getCompletionPercentage functions]
```
    Hook-->>Component: Return userData, loading, isProfileComplete, getMissingFields, getCompletionPercentage

### useSmartRecommendationRefresh Hook Mermaid Diagrams

```mermaid
graph TD
    A[useSmartRecommendationRefresh Hook] --> B[State Management]
    A --> C[User Activity Tracking]
    A --> D[Timeout Management]
    A --> E[Fallback Interval]
    A --> F[Cleanup]
    
    B --> B1[lastActivityRef: useRef]
    B --> B2[refreshTimeoutRef: useRef]
    
    C --> C1[Listen to Custom Events]
    C --> C2[Listen to DOM Events]
    C1 --> C3[search, filter, view_profile, bookmark]
    C2 --> C4[click, scroll, keydown]
    
    D --> D1[Clear Existing Timeout]
    D --> D2[Set New Timeout (30s after last activity)]
    D --> D3[Invoke refreshCallback]
    
    E --> E1[Set Interval (10 minutes)]
    E --> E2[Check Inactivity (5 minutes)]
    E --> E3[Invoke refreshCallback if inactive]
    
    F --> F1[Remove Event Listeners]
    F --> F2[Clear Timeout and Interval]
```

### useSmartRecommendationRefresh Data Flow

```mermaid
sequenceDiagram
    participant Hook as useSmartRecommendationRefresh
    participant Window as Window
    participant Document as Document
    participant Callback as refreshCallback
    
    Window->>Hook: Custom events (search, filter, view_profile, bookmark)
    Document->>Hook: DOM events (click, scroll, keydown)
    Hook->>Hook: Update lastActivityRef
    Hook->>Hook: Clear existing refreshTimeoutRef
    Hook->>Hook: Set new refreshTimeoutRef (30s)
    Hook->>Callback: Invoke refreshCallback after timeout
    
    Note over Hook: Fallback interval every 10 minutes
    Hook->>Hook: Check inactivity duration
    Hook->>Callback: Invoke refreshCallback if inactive > 5 minutes
```

### useSmartRecommendationRefresh Event Handling Flow

```mermaid
flowchart TD
    A[User Activity Detected] --> B[Clear Existing Timeout]
    B --> C[Set New Timeout (30s)]
    C --> D[Wait for Timeout]
    D --> E[Invoke refreshCallback]
    
    F[Component Unmount] --> G[Remove Event Listeners]
    G --> H[Clear Timeout and Interval]
```
    G --> H[Clear Timeout and Interval]
    F --> F2[Clear Timeout and Interval]

### useBookmark Hook Mermaid Diagrams

```mermaid
graph TD
    A[useBookmark Hook] --> B[State Management]
    A --> C[Bookmark Operations]
    A --> D[Data Validation]
    A --> E[Error Handling]
    A --> F[Firebase Integration]
    
    B --> B1[loading: Boolean]
    B --> B2[currentUser: Object]
    
    C --> C1[toggleUniversityBookmark]
    C --> C2[toggleScholarshipBookmark]
    C --> C3[checkUniversityBookmark]
    C --> C4[checkScholarshipBookmark]
    C --> C5[getAllBookmarks]
    C --> C6[getBookmarkCount]
    
    C1 --> D1[Validate universityData]
    C1 --> D2[Check current status]
    C1 --> D3[Add/Remove bookmark]
    
    C2 --> D4[Validate scholarshipData]
    C2 --> D5[Check current status]
    C2 --> D6[Add/Remove bookmark]
    
    C3 --> D7[Validate universityId]
    C3 --> D8[Query Firestore]
    
    C4 --> D9[Validate scholarshipId]
    C4 --> D10[Query Firestore]
    
    C5 --> D11[Fetch university bookmarks]
    C5 --> D12[Fetch scholarship bookmarks]
    
    C6 --> D13[Count total bookmarks]
    
    D --> E1[Authentication validation]
    D --> E2[Data format validation]
    
    E --> E3[Console error logging]
    E --> E4[Graceful error handling]
    
    F --> F1[Firestore collections]
    F --> F2[BookmarkService integration]
    F --> F3[Real-time synchronization]
```

### useBookmark Data Flow

```mermaid
sequenceDiagram
    participant Component as React Component
    participant Hook as useBookmark
    participant Service as BookmarkService
    participant Firestore as Firestore
    participant Auth as AuthContext
    
    Component->>Hook: useBookmark()
    Hook->>Auth: Get currentUser
    Auth-->>Hook: Return user object
    
    Component->>Hook: toggleUniversityBookmark(universityData)
    Hook->>Hook: Validate user and data
    Hook->>Service: Check current bookmark status
    Service->>Firestore: Query bookmarks collection
    Firestore-->>Service: Return bookmark status
    
    alt Already Bookmarked
        Service->>Firestore: Remove bookmark
        Firestore-->>Service: Success confirmation
        Service-->>Hook: Return false (removed)
    else Not Bookmarked
        Service->>Firestore: Add bookmark
        Firestore-->>Service: Success confirmation
        Service-->>Hook: Return true (added)
    end
    
    Hook-->>Component: Return new status
    
    Component->>Hook: getAllBookmarks()
    Hook->>Service: Fetch all bookmarks
    Service->>Firestore: Query university bookmarks
    Service->>Firestore: Query scholarship bookmarks
    Firestore-->>Service: Return bookmark arrays
    Service-->>Hook: Return combined bookmarks
    Hook-->>Component: Return {universities, scholarships}
```

### Bookmark Toggle Flow

```mermaid
flowchart TD
    A[User Action] --> B{Toggle Bookmark}
    B --> C[Validate Authentication]
    C -->|Valid| D[Check Current Status]
    C -->|Invalid| E[Show Warning]
    
    D --> F{Already Bookmarked?}
    F -->|Yes| G[Remove Bookmark]
    F -->|No| H[Add Bookmark]
    
    G --> I[Update Firestore]
    H --> I
    
    I --> J[Update UI State]
    J --> K[Return New Status]
    
    E --> L[Log Error]
    L --> M[Return False]
```

### Bookmark Retrieval Flow

```mermaid
flowchart TD
    A[Request Bookmarks] --> B{User Authenticated?}
    B -->|Yes| C[Fetch University Bookmarks]
    B -->|No| D[Return Empty Arrays]
    
    C --> E[Fetch Scholarship Bookmarks]
    E --> F[Combine Results]
    F --> G[Return Structured Data]
    
    D --> H[Log Warning]
    H --> G
    
    G --> I[Update Component State]
```

### Bookmark Error Handling

```mermaid
flowchart TD
    A[Bookmark Operation] --> B{Try Operation}
    B --> C[Validate Inputs]
    C --> D[Execute Firestore Query]
    
    B -->|Error| E[Catch Exception]
    E --> F{Error Type}
    
    F -->|Network| G[Log Network Error]
    F -->|Permission| H[Log Permission Error]
    F -->|Data| I[Log Data Error]
    
    G --> J[Display User Message]
    H --> J
    I --> J
    
    J --> K[Return Safe Default]
```

### Bookmark State Management

```mermaid
stateDiagram-v2
    [*] --> Initializing
    Initializing --> Ready
    
    Ready --> Loading: Operation Start
    Loading --> Success: Operation Complete
    Loading --> Error: Operation Failed
    
    Success --> Ready: Update State
    Error --> Ready: Handle Error
    
    Ready --> Fetching: Get Bookmarks
    Fetching --> Displaying: Data Retrieved
    Displaying --> Ready: Update UI
```

### Bookmark UI Integration

```mermaid
graph TD
    A[React Components] --> B[useBookmark Hook]
    B --> C[Bookmark Operations]
    
    C --> D[University Cards]
    C --> E[Scholarship Cards]
    C --> F[Profile Pages]
    C --> G[Dashboard Views]
    
    D --> H[Toggle Button]
    D --> I[Bookmark Icon]
    
    E --> J[Toggle Button]
    E --> K[Bookmark Icon]
    
    F --> L[Bookmark Status]
    F --> M[Toggle Action]
    
    G --> N[Bookmarked Items List]
    G --> O[Bookmark Count]
```

### Bookmark Data Structure

```mermaid
erDiagram
    USER {
        string uid
        string email
        string displayName
    }
    
    UNIVERSITY_BOOKMARK {
        string userId
        string universityId
        object universityData
        timestamp createdAt
    }
    
    SCHOLARSHIP_BOOKMARK {
        string userId
        string scholarshipId
        object scholarshipData
        timestamp createdAt
    }
    
    USER ||--o{ UNIVERSITY_BOOKMARK : has
    USER ||--o{ SCHOLARSHIP_BOOKMARK : has
```

### Bookmark Performance Optimization

```mermaid
flowchart TD
    A[Performance Optimization] --> B[Memoization]
    A --> C[Debouncing]
    A --> D[Caching]
    
    B --> B1[useCallback for functions]
    B --> B2[Prevent unnecessary re-renders]
    
    C --> C1[Debounce rapid toggles]
    C --> C2[Batch operations]
    
    D --> D1[Cache bookmark status]
    D --> D2[Optimize Firestore queries]
```

### Bookmark Security Flow

```mermaid
flowchart TD
    A[Security Check] --> B[Authentication Required]
    B --> C[Validate User Token]
    C --> D[Check Firestore Rules]
    
    D --> E{Permission Granted?}
    E -->|Yes| F[Allow Operation]
    E -->|No| G[Deny Operation]
    
    F --> H[Log Activity]
    G --> I[Log Security Event]
    
    H --> J[Complete Operation]
    I --> K[Return Error]
```

### Bookmark Testing Architecture

```mermaid
graph TD
    A[Bookmark Testing] --> B[Unit Tests]
    A --> C[Integration Tests]
    A --> D[End-to-End Tests]
    
    B --> B1[Function validation]
    B --> B2[Error handling]
    B --> B3[State management]
    
    C --> C1[Firestore integration]
    C --> C2[Authentication flow]
    C --> C3[Real-time updates]
    
    D --> D1[User interaction flow]
    D --> D2[Cross-device sync]
    D --> D3[Performance testing]
```
    D --> D3[Performance testing]
    D --> D2[Optimize Firestore queries]
    USER ||--o{ SCHOLARSHIP_BOOKMARK : has
    G --> O[Bookmark Count]
    Displaying --> Ready: Update UI
    J --> K[Return Safe Default]
    L --> M[Return False]
    Hook-->>Component: Return {universities, scholarships}

## UniversityRecommendations Component (Complete Mermaid Documentation)

### UniversityRecommendations Component Architecture
```mermaid
graph TD
    A[UniversityRecommendations Component] --> B[State Management]
    A --> C[Lifecycle Management]
    A --> D[Data Fetching]
    A --> E[Navigation]
    A --> F[UI Rendering]
    
    B --> G[useState Hook]
    G --> H[recommendation: University Object]
    G --> I[loading: Boolean]
    G --> J[_error: String]
    
    C --> K[useEffect Hook]
    K --> L[Initial Data Fetch]
    K --> M[Auto-refresh Timer]
    K --> N[Cleanup on Unmount]
    
    D --> O[useActivityLogger Hook]
    O --> P[getBehaviorRecommendations('university')]
    P --> Q[AI Analysis Engine]
    Q --> R[User Behavior Data]
    R --> S[Search Patterns]
    R --> T[Bookmark History]
    R --> U[Page Views]
    R --> V[Interaction Data]
    
    E --> W[useNavigate Hook]
    W --> X[Navigation to University Profile]
    
    F --> Y[Loading State UI]
    F --> Z[Empty State UI]
    F --> AA[Recommendation Display]
    
    Y --> BB[Gradient Background]
    Y --> CC[Animated Spinner]
    Y --> DD[Loading Message]
    
    Z --> EE[Lightbulb Icon]
    Z --> FF[Encouraging Message]
    Z --> GG[Guidance Text]
    
    AA --> HH[Personalized Message]
    AA --> II[University Details]
    AA --> JJ[Action Button]
    
    HH --> KK[5 Message Variations]
    KK --> LL[Indonesian Language]
    KK --> MM[Contextual Content]
    
    II --> NN[University Name]
    II --> OO[Country]
    II --> PP[Ranking]
    II --> QQ[Majors]
    II --> RR[Programs]
    II --> SS[Description]
    
    JJ --> TT["Lihat Detail Button"]
    TT --> UU[Navigation Trigger]
    
    M --> VV[5 Minute Interval]
    VV --> WW[Fresh Recommendations]
    
    style A fill:#e1f5fe
    style B fill:#fff3e0
    style C fill:#e8f5e8
    style D fill:#fff8e1
    style F fill:#fce4ec

### ManageUsers Component Architecture
```mermaid
flowchart TD
    A[ManageUsers Component] --> B[State Management]
    A --> C[Data Loading]
    A --> D[Filtering & Sorting]
    A --> E[Pagination]
    A --> F[Role & Status Management]
    A --> G[User Detail Modal]
    A --> H[Delete Confirmation]
    A --> I[UI Rendering]
    
    B --> B1[users: Array]
    B --> B2[filteredUsers: Array]
    B --> B3[displayedUsers: Array]
    B --> B4[currentPage: Number]
    B --> B5[loading: Boolean]
    B --> B6[error: String]
    B --> B7[isModalOpen: Boolean]
    B --> B8[selectedUser: Object]
    B --> B9[searchTerm: String]
    B --> B10[roleFilter: String]
    B --> B11[statusFilter: String]
    B --> B12[countryFilter: String]
    B --> B13[provinceFilter: String]
    B --> B14[cityFilter: String]
    B --> B15[deleteConfirm: String]
    B --> B16[sortConfig: Object]
    
    C --> C1[loadUsers()]
    
    D --> D1[filterAndSortUsers()]
    D --> D2[handleSort()]
    
    E --> E1[updateDisplayedUsers()]
    E --> E2[handlePageChange()]
    E --> E3[getPageNumbers()]
    
    F --> F1[handleChangeRole()]
    F --> F2[handleToggleStatus()]
    
    G --> G1[handleViewUser()]
    G --> G2[UserModal Component]
    
    H --> H1[handleDeleteUser()]
    
    I --> I1[Render Header]
    I --> I2[Render Filters]
    I --> I3[Render Sorting Info]
    I --> I4[Render Pagination Info]
    I --> I5[Render Users Table]
    I --> I6[Render Error Messages]
    I --> I7[Render Loading Spinner]
    I --> I8[Render User Detail Modal]
```

### ManageUsers Data Flow
```mermaid
sequenceDiagram
    participant Component as ManageUsers
    participant Firestore as Firestore
    participant UserModal as UserModal
    participant User as User
    
    Component->>Firestore: loadUsers()
    Firestore-->>Component: Return users data
    
    Component->>Component: filterAndSortUsers()
    Component->>Component: updateDisplayedUsers()
    
    User->>Component: Search, Filter, Sort, Pagination actions
    Component->>Component: Update filteredUsers and displayedUsers
    
    User->>Component: Click View User
    Component->>UserModal: Open with selectedUser
    
    User->>Component: Click Change Role
    Component->>Firestore: updateDoc with new role
    Component->>Component: Reload users
    
    User->>Component: Click Toggle Status
    Component->>Firestore: updateDoc with new status
    Component->>Component: Reload users
    
    User->>Component: Click Delete User
    Component->>Component: Confirm deletion
    Component->>Firestore: deleteDoc user
    Component->>Component: Reload users
```

### ManageUsers State Management
```mermaid
stateDiagram-v2
    [*] --> LoadingUsers
    LoadingUsers --> UsersLoaded
    UsersLoaded --> FilteringSorting
    FilteringSorting --> Pagination
    Pagination --> DisplayingUsers
    
    DisplayingUsers --> ViewingUserModal
    ViewingUserModal --> DisplayingUsers
    
    DisplayingUsers --> ChangingRole
    ChangingRole --> LoadingUsers
    
    DisplayingUsers --> TogglingStatus
    TogglingStatus --> LoadingUsers
    
    DisplayingUsers --> DeletingUser
    DeletingUser --> ConfirmingDelete
    ConfirmingDelete --> LoadingUsers
    
    LoadingUsers --> ErrorState
    ErrorState --> LoadingUsers
```

### ManageUsers UI Component Hierarchy
```mermaid
graph TD
    A[ManageUsers] --> B[Container]
    
    B --> C[Header Section]
    B --> D[Filters Section]
    B --> E[Sorting Info]
    B --> F[Pagination Info]
    B --> G[Users Table]
    B --> H[Error Message]
    B --> I[Loading Spinner]
    B --> J[User Detail Modal]
    
    G --> G1[User Info Column]
    G --> G2[Role Column]
    G --> G3[Status Column]
    G --> G4[Location Column]
    G --> G5[Applications Column]
    G --> G6[Signup Date Column]
    G --> G7[Actions Column]
    
    G7 --> G7a[View Button]
    G7 --> G7b[Delete Button]
```

### UniversityRecommendations Data Flow
```mermaid
sequenceDiagram
    participant User
    participant Component
    participant useActivityLogger
    participant Firestore
    participant AI Engine
    
    User->>Component: Page Load
    Component->>useActivityLogger: getBehaviorRecommendations('university')
    useActivityLogger->>Firestore: Fetch User Activity Data
    Firestore-->>useActivityLogger: Activity Logs
    useActivityLogger->>AI Engine: Analyze Behavior Patterns
    AI Engine->>AI Engine: Process Search History
    AI Engine->>AI Engine: Analyze Bookmarks
    AI Engine->>AI Engine: Evaluate Interactions
    AI Engine-->>useActivityLogger: Ranked Recommendations
    useActivityLogger-->>Component: University Recommendation
    
    alt Recommendation Available
        Component->>Component: Display University Card
        Component->>User: Show Personalized Message
        User->>Component: Click "Lihat Detail"
        Component->>useNavigate: Navigate to University Profile
    else No Recommendation
        Component->>User: Show Empty State with Guidance
    end
    
    loop Every 5 Minutes
        Component->>useActivityLogger: Refresh Recommendations
        useActivityLogger->>AI Engine: Re-analyze Behavior
        AI Engine-->>Component: Updated Recommendations
    end
```

### UniversityRecommendations State Management
```mermaid
stateDiagram-v2
    [*] --> InitialLoad
    
    InitialLoad --> Loading: Fetching Data
    Loading --> HasRecommendation: Data Received
    Loading --> NoRecommendation: Empty Result
    Loading --> ErrorState: Fetch Failed
    
    HasRecommendation --> DisplayCard: Show University
    DisplayCard --> Navigate: User Click
    
    NoRecommendation --> DisplayEmpty: Show Guidance
    DisplayEmpty --> Explore: User Action
    
    ErrorState --> Retry: User Retry
    Retry --> Loading
    
    DisplayCard --> Refresh: Auto Refresh
    DisplayEmpty --> Refresh: Auto Refresh
    
    Refresh --> HasRecommendation: New Data
    Refresh --> NoRecommendation: Still Empty
    
    Navigate --> [*]
    Explore --> [*]
```

### Personalized Message Generation System
```mermaid
flowchart TD
    A[Generate Message] --> B[Get University Name]
    B --> C[Select Random Template]
    
    C --> D[Template 1]
    C --> E[Template 2]
    C --> F[Template 3]
    C --> G[Template 4]
    C --> H[Template 5]
    
    D --> I["🎯 Berdasarkan aktivitas pencarian Anda, [university name] sangat cocok untuk Anda!"]
    E --> J["✨ Kami perhatikan Anda sering mencari universitas seperti ini. [university name] adalah pilihan terbaik!"]
    F --> K["🔍 Dari riwayat pencarian Anda, [university name] memiliki program yang sesuai dengan minat Anda."]
    G --> L["💡 Rekomendasi khusus untuk Anda: [university name] - berdasarkan preferensi yang Anda tunjukkan."]
    H --> M["🎓 Universitas ini mungkin yang Anda cari: [university name] - sesuai dengan pola pencarian Anda."]
    
    I --> N[Display Message]
    J --> N
    K --> N
    L --> N
    M --> N
```

### UniversityRecommendations UI Component Hierarchy
```mermaid
graph TD
    A[UniversityRecommendations] --> B[Container]
    
    B --> C[Header Section]
    C --> C1[Brain Icon]
    C --> C2[Title: "Rekomendasi Universitas untuk Anda"]
    C --> C3[Subtitle: "Berdasarkan aktivitas pencarian terbaru"]
    
    B --> D[Content States]
    D --> D1[Loading State]
    D --> D2[Empty State]
    D --> D3[Recommendation State]
    
    D1 --> D1a[Gradient Background]
    D1 --> D1b[Spinner Animation]
    D1 --> D1c[Loading Text]
    
    D2 --> D2a[Lightbulb Icon]
    D2 --> D2b[Empty Message]
    D2 --> D2c[Guidance Text]
    
    D3 --> D3a[Personalized Message]
    D3 --> D3b[University Card]
    D3 --> D3c[Action Button]
    
    D3b --> D3b1[University Name with FaUniversity]
    D3b --> D3b2[Country with FaMapMarkerAlt]
    D3b --> D3b3[Ranking with FaStar]
    D3b --> D3b4[Majors with FaGraduationCap]
    D3b --> D3b5[Programs with FaTag]
    D3b --> D3b6[Description with line-clamp]
    
    D3c --> D3c1[Eye Icon]
    D3c --> D3c2[Text: "Lihat Detail"]
    D3c --> D3c3[Arrow Icon]
```

### Error Handling Flow
```mermaid
flowchart TD
    A[Component Mount] --> B[Initialize Data Fetch]
    B --> C{Fetch Success?}
    
    C -->|Yes| D[Set Recommendation]
    C -->|No| E[Log Error]
    
    E --> F[Set Error State]
    F --> G[Display Error UI]
    
    D --> H[Start Refresh Timer]
    H --> I[5 Minutes Elapsed]
    I --> B
    
    G --> J[User Sees Error]
    J --> K[Retry Available]
    K --> B
```

### Styling Architecture
```mermaid
graph TD
    A[Tailwind CSS Classes] --> B[Layout]
    A --> C[Colors]
    A --> D[Typography]
    A --> E[Spacing]
    A --> F[Effects]
    
    B --> B1[flex, grid, responsive prefixes]
    
    C --> C1[bg-gradient-to-br from-blue-50 to-indigo-100]
    C --> C2[border-blue-200]
    C --> C3[text-blue-600, text-gray-800]
    
    D --> D1[text-lg font-bold]
    D --> D2[text-sm text-gray-600]
    D --> D3[line-clamp-2]
    
    E --> E1[p-6, mb-4, rounded-2xl]
    
    F --> F1[shadow-lg, hover:shadow-xl]
    F --> F2[transition-all duration-300]
    F --> F3[hover:bg-blue-700]
```

### Data Formatting Pipeline
```mermaid
flowchart LR
    A[Raw University Data] --> B[Text Processing]
    B --> C[Line clamp for descriptions]
    
    A --> D[Icon Mapping]
    D --> E[React Icons assignment]
    
    A --> F[Message Generation]
    F --> G[Random Indonesian template]
    
    C --> H[Final Display]
    E --> H
    G --> H
```

### Component Integration
```mermaid
graph TD
    A[UniversityRecommendations] --> B[useActivityLogger]
    A --> C[useNavigate]
    A --> D[React Router]
    
    B --> E[ActivityLogger Service]
    E --> F[Firestore Database]
    
    C --> G[Navigation System]
    G --> H[University Profile Page]
    
    A --> I[Event System]
    I --> J[Auto-refresh Timer]
    I --> K[Cleanup on Unmount]
```

### Performance Optimization
```mermaid
flowchart TD
    A[Component Optimization] --> B[Efficient Re-rendering]
    A --> C[Memory Management]
    A --> D[Loading States]
    
    B --> B1[React hooks optimization]
    B --> B2[Prevent unnecessary re-renders]
    
    C --> C1[Proper cleanup of intervals]
    C --> C2[Cleanup subscriptions on unmount]
    
    D --> D1[Optimized loading indicators]
    D --> D2[Better perceived performance]
```

### BookmarkService Component Architecture
```mermaid
graph TD
    A[BookmarkService] --> B[Core Functions]
    A --> C[Data Validation]
    A --> D[Error Handling]
    A --> E[Firestore Integration]
    A --> F[Performance Optimization]
    
    B --> B1[bookmarkUniversity]
    B --> B2[removeUniversityBookmark]
    B --> B3[bookmarkScholarship]
    B --> B4[removeScholarshipBookmark]
    B --> B5[getUniversityBookmarks]
    B --> B6[getScholarshipBookmarks]
    B --> B7[isUniversityBookmarked]
    B --> B8[isScholarshipBookmarked]
    B --> B9[getTotalBookmarkCount]
    
    C --> C1[Input Validation]
    C --> C2[Authentication Check]
    C --> C3[Data Format Validation]
    
    D --> D1[Permission Denied Handling]
    D --> D2[Network Error Handling]
    D --> D3[Data Validation Errors]
    D --> D4[Graceful Degradation]
    
    E --> E1[Firestore Collections]
    E --> E2[Document Paths]
    E --> E3[Real-time Updates]
    
    F --> F1[Parallel Processing]
    F --> F2[Efficient Queries]
    F --> F3[Memory Management]
```

### BookmarkService Data Flow
```mermaid
sequenceDiagram
    participant Client as React Component
    participant Service as BookmarkService
    participant Firestore as Firestore
    participant Auth as AuthContext
    
    Client->>Service: bookmarkUniversity(userId, universityData)
    Service->>Service: Validate parameters
    Service->>Auth: Verify authentication
    Service->>Firestore: Check existing bookmarks
    Firestore-->>Service: Return current bookmarks
    
    alt University not bookmarked
        Service->>Firestore: Add university to bookmarks
        Firestore-->>Service: Success confirmation
        Service-->>Client: Return true
    else University already bookmarked
        Service-->>Client: Return false
    end
    
    Client->>Service: getUniversityBookmarks(userId)
    Service->>Firestore: Query bookmarks collection
    Firestore-->>Service: Return universities array
    Service-->>Client: Return bookmarked universities
    
    Client->>Service: isUniversityBookmarked(userId, universityId)
    Service->>Firestore: Check bookmark status
    Firestore-->>Service: Return boolean
    Service-->>Client: Return bookmark status
```

### BookmarkService Error Handling Flow
```mermaid
flowchart TD
    A[Service Call] --> B{Validate Input}
    B -->|Valid| C[Check Authentication]
    B -->|Invalid| D[Return False]
    
    C -->|Authenticated| E[Execute Firestore Operation]
    C -->|Not Authenticated| F[Log Warning]
    
    E --> G{Operation Success?}
    G -->|Yes| H[Return Success]
    G -->|No| I{Error Type}
    
    I -->|Permission Denied| J[Log Permission Error]
    I -->|Network Error| K[Log Network Error]
    I -->|Data Error| L[Log Data Error]
    
    J --> M[Return Safe Default]
    K --> M
    L --> M
    
    F --> M
    
    M --> N[Console Logging]
    N --> O[Return Empty Array/False/0]
```

### BookmarkService Firestore Structure
```mermaid
erDiagram
    USER {
        string uid
        string email
        string displayName
    }
    
    UNIVERSITY_BOOKMARK {
        string userId
        string universityId
        object universityData
        timestamp bookmarkedAt
    }
    
    SCHOLARSHIP_BOOKMARK {
        string userId
        string scholarshipId
        object scholarshipData
        timestamp bookmarkedAt
    }
    
    USER ||--o{ UNIVERSITY_BOOKMARK : bookmarks
    USER ||--o{ SCHOLARSHIP_BOOKMARK : bookmarks
    
    UNIVERSITY_BOOKMARK {
        string id
        string name
        string country
        int ranking
        array majors
        array programs
        string tuitionFee
        string description
        string image
    }
    
    SCHOLARSHIP_BOOKMARK {
        string id
        string name
        string country
        string scholarshipType
        string amount
        array coverage
        array eligibility
        string deadline
        string description
        string image
    }
```

### BookmarkService Performance Flow
```mermaid
flowchart TD
    A[Performance Optimization] --> B[Parallel Processing]
    A --> C[Efficient Queries]
    A --> D[Memory Management]
    
    B --> B1[Promise.all for concurrent operations]
    B --> B2[getTotalBookmarkCount optimization]
    
    C --> C1[Minimal data retrieval]
    C --> C2[Indexed queries]
    
    D --> D1[Proper cleanup]
    D --> D2[Resource management]
    
    E[Data Flow] --> F[Input Validation]
    F --> G[Firestore Operation]
    G --> H[Result Processing]
    H --> I[Return to Client]
```

### BookmarkService Testing Architecture
```mermaid
graph TD
    A[Testing Strategy] --> B[Unit Tests]
    A --> C[Integration Tests]
    A --> D[Performance Tests]
    
    B --> B1[Function validation]
    B --> B2[Error handling]
    B --> B3[Edge cases]
    
    C --> C1[Firestore integration]
    C --> C2[Authentication flow]
    C --> C3[Real-time updates]
    
    D --> D1[Large dataset handling]
    D --> D2[Concurrent operations]
    D --> D3[Memory usage]
```

### BookmarkService Security Flow
```mermaid
flowchart TD
    A[Security Measures] --> B[Authentication]
    A --> C[Authorization]
    A --> D[Data Validation]
    
    B --> B1[Verify user token]
    B --> B2[Check currentUser]
    
    C --> C1[User isolation]
    C --> C2[Firestore rules]
    
    D --> D1[Input sanitization]
    D --> D2[Parameter validation]
    
    E[Security Flow] --> F[Validate User]
    F --> G[Check Permissions]
    G --> H[Execute Operation]
    H --> I[Log Activity]
    I --> J[Return Result]
```

### BookmarkService Integration Examples
```mermaid
flowchart TD
    A[Integration Examples] --> B[Basic Usage]
    A --> C[Advanced Usage]
    A --> D[Error Handling]
    
    B --> B1[Add bookmark]
    B --> B2[Check status]
    B --> B3[Get all bookmarks]
    
    C --> C1[Toggle bookmarks]
    C --> C2[Get total count]
    C --> C3[Batch operations]
    
    D --> D1[Handle errors gracefully]
    D --> D2[Retry mechanisms]
    D --> D3[Fallback strategies]
```

### BookmarkService Future Enhancements
```mermaid
graph TD
    A[Future Features] --> B[Categories]
    A --> C[Notes System]
    A --> D[Sharing]
    A --> E[Export/Import]
    
    B --> B1[Organize by categories]
    B --> B2[Filter by category]
    
    C --> C1[Add personal notes]
    C --> C2[Rich text support]
    
    D --> D1[Share collections]
    D --> D2[Collaborative bookmarks]
    
    E --> E1[Export to JSON]
    E --> E2[Import from file]
    
    F[Scalability] --> G[Pagination]
    F --> H[Search within bookmarks]
    F --> I[Advanced filtering]
    F --> J[Bulk operations]
```
    F --> J[Bulk operations]
    D --> D3[Fallback strategies]
    I --> J[Return Result]
    H --> I[Return to Client]
    N --> O[Return Empty Array/False/0]
    Service-->>Client: Return bookmark status
    F --> F3[Memory Management]
