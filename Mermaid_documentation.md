# Mermaid Documentation

This document provides comprehensive Mermaid diagrams for visualizing the CollegeInfoWebsite architecture, data flows, and component interactions.

## System Architecture Overview

```mermaid
graph TB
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
    
    A --> N[Real-time Updates]
    N --> B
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
        string country
        string type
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
    DB-->>FS: Return documents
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
    A[ManageScholarships] --> B[Header Section]
    A --> C[Filter Controls]
    A --> D[Data Table]
    A --> E[Pagination]
    A --> F[ScholarshipModal]
    
    C --> C1[Search Input]
    C --> C2[Country Filter]
    C --> C3[Type Filter]
    C --> C4[University Filter]
    
    D --> D1[Table Headers]
    D --> D2[Scholarship Rows]
    D2 --> D3[Action Buttons]
    
    F --> F1[Form Fields]
    F --> F2[Validation]
    F --> F3[Save/Cancel]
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

These diagrams provide a comprehensive visual representation of the CollegeInfoWebsite's architecture, data flows, component interactions, and system processes.
