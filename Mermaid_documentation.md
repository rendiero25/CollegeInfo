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

### Requirements Processing Pipeline
```mermaid
flowchart LR
    A[Raw Requirements] --> B[Validation]
    B --> C[Format Conversion]
    C --> D[Database Storage]
    D --> E[Real-time Sync]
    E --> F[Frontend Display]
    
    B --> G[Error Handling]
    G --> H[User Feedback]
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
