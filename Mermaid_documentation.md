### Class Diagrams: Visual representation of the script's key classes or objects
```mermaid
graph TD
    A[University] --> B[Major]
    B --> C[Requirement]
    C --> D[Type]
    C --> E[SubItem]
    C --> F[Value]
```

### Use Case Diagrams: Illustration of actors (e.g., Developer, System) and their interactions with the script.

```mermaid
graph TD
    A[Developer] -->|Runs Script| B[add-requirements.js]
    B -->|Updates Data| C[System]
    C -->|Displays Output| A
```

### Activity Diagrams
```mermaid
graph TD
    A[Start] --> B[Establish Firebase Connection]
    B --> C[Retrieve First 3 Universities]
    C --> D{Valid Data?}
    D -->|Yes| E[Process Majors]
    E --> F[Apply Requirements]
    F --> G[Update Firestore]
    G --> H[Log Progress]
    H --> I[End]
    D -->|No| J[Handle Error]
    J --> I
```

### State Diagrams
```mermaid
stateDiagram-v2
    [*] --> Initial
    Initial --> Processing : Retrieve Data
    Processing --> Updated : Apply Requirements
    Updated --> [*] : Update Complete
    Processing --> Error : Validation Fail
    Error --> [*] : Error Logged
```

### Component Diagrams

```mermaid
graph TD
    A[add-requirements.js] --> B[Firebase SDK]
    A --> C[Console Output]
    B --> D[Firestore Database]
```

### Deployment Diagrams: Deployment of the script across environments.
```mermaid
graph TD
    A[Developer Machine] --> B[Node.js Environment]
    B --> C[Firebase Server]
    C --> D[Firestore]
```

### Entity-Relationship Diagrams: Data model for universities, majors, and requirements.
```mermaid
erDiagram
    UNIVERSITY ||--o{ MAJOR : has
    MAJOR ||--o{ REQUIREMENT : has
    REQUIREMENT {
        string type
        string subItem
        string value
    }
```

### Flowcharts: High-level process flow of the script.
```mermaid
graph TD
    A[Start] --> B[Configure Firebase]
    B --> C[Get Universities]
    C --> D[Process 3 Universities]
    D --> E{Update Successful?}
    E -->|Yes| F[Log Success]
    E -->|No| G[Log Error]
    F --> H[End]
    G --> H
```