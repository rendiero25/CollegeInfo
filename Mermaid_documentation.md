### Class Diagrams: Visual representation of the script's key classes or objects

graph TD
    A[University] --> B[Major]
    B --> C[Requirement]
    C --> D[Type]
    C --> E[SubItem]
    C --> F[Value]

### Use Case Diagrams: Illustration of actors (e.g., Developer, System) and their interactions with the script.

graph TD
    A[Developer] -->|Runs Script| B[add-requirements.js]
    B -->|Updates Data| C[System]
    C -->|Displays Output| A

    