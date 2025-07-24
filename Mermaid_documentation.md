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

### Scholarship Data Flow
```mermaid
sequenceDiagram
    participant User
    participant ScholarshipProfile
    participant Firestore
    participant ActivityLogger
    participant BookmarkService
    
    User->>ScholarshipProfile: Navigate to scholarship/:id
    ScholarshipProfile->>Firestore: getDoc(scholarships/:id)
    Firestore-->>ScholarshipProfile: Return scholarship data
    
    alt Scholarship found
        ScholarshipProfile->>Firestore: getDoc(universities/:id) for each related university
        Firestore-->>ScholarshipProfile: Return university data
        
        ScholarshipProfile->>BookmarkService: checkScholarshipBookmark(id)
        BookmarkService-->>ScholarshipProfile: Return bookmark status
        
        ScholarshipProfile->>ActivityLogger: logProfileView()
        ActivityLogger-->>ScholarshipProfile: Confirm logged
        
        ScholarshipProfile->>User: Display complete scholarship profile
    else Scholarship not found
        ScholarshipProfile->>User: Display "Not Found" error
    end
    
    User->>ScholarshipProfile: Click Bookmark button
    ScholarshipProfile->>BookmarkService: toggleScholarshipBookmark()
    BookmarkService-->>ScholarshipProfile: Update bookmark status
    ScholarshipProfile->>User: Update UI with new bookmark state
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
        string majorName
        int majorRanking
        array majorRequirements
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
    MAJOR ||--o{ REQUIREMENT : requires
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

These diagrams provide comprehensive visual documentation for the CollegeInfoWebsite project, covering system architecture, data flows, component interactions, and user workflows.
