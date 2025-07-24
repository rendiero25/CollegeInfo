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

