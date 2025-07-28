### SyncService Component Architecture
```mermaid
graph TD
    A[SyncService] --> B[Core Functions]
    A --> C[Data Fetching]
    A --> D[Batch Updates]
    A --> E[Data Validation]
    A --> F[Error Handling]

    B --> B1[syncUniversityScholarships]
    B --> B2[updateUniversityScholarships]
    B --> B3[addScholarshipToUniversity]
    B --> B4[removeScholarshipFromUniversity]
    B --> B5[validateDataIntegrity]

    C --> C1[Fetch scholarships collection]
    C --> C2[Fetch universities collection]

    D --> D1[Batch update universities scholarships]
    D --> D2[Update single university scholarships]

    E --> E1[Check orphaned scholarship references]
    E --> E2[Check scholarships without universities]
    E --> E3[Check missing scholarship references]

    F --> F1[Try-catch error handling]
    F --> F2[Logging errors and warnings]
```

### SyncService Data Flow
```mermaid
sequenceDiagram
    participant Client as React Component
    participant SyncService as SyncService
    participant Firestore as Firestore

    Client->>SyncService: syncUniversityScholarships()
    SyncService->>Firestore: getDocs('scholarships')
    SyncService->>Firestore: getDocs('universities')
    SyncService->>SyncService: Build university-scholarship map
    SyncService->>Firestore: batch.update(universities)
    SyncService-->>Client: Return success summary

    Client->>SyncService: addScholarshipToUniversity(universityId, scholarshipName)
    SyncService->>Firestore: getDocs('universities')
    SyncService->>Firestore: updateDoc(universityId)

    Client->>SyncService: removeScholarshipFromUniversity(universityId, scholarshipName)
    SyncService->>Firestore: getDocs('universities')
    SyncService->>Firestore: updateDoc(universityId)

    Client->>SyncService: validateDataIntegrity()
    SyncService->>Firestore: getDocs('scholarships')
    SyncService->>Firestore: getDocs('universities')
    SyncService-->>Client: Return validation issues
```

### SyncService Error Handling Flow
```mermaid
flowchart TD
    A[Start Operation] --> B[Try Block]
    B --> C[Execute Firestore Operations]
    B --> D[Catch Errors]
    D --> E[Log Error Details]
    E --> F[Return Failure Response]
    C --> G[Return Success Response]
```

### SyncService Performance Flow
```mermaid
flowchart TD
    A[Performance Optimization] --> B[Batch Writes]
    A --> C[Minimize Redundant Updates]
    A --> D[Progress Logging]
```

### SyncService Validation Flow
```mermaid
flowchart TD
    A[Validate Data Integrity] --> B[Fetch Scholarships]
    B --> C[Fetch Universities]
    C --> D[Check Orphaned Scholarship References]
    C --> E[Check Scholarships Without Universities]
    C --> F[Check Missing Scholarship References]
    D --> G[Log Issues]
    E --> G
    F --> G
    G --> H[Return Validation Summary]
