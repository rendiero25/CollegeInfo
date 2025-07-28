# SyncService.js Documentation

## Purpose
SyncService is a Firebase Firestore-based service class responsible for synchronizing scholarships data between the scholarships and universities collections. It ensures that each university document's scholarships field accurately reflects the scholarships that reference it.

## Core Functions

### 1. syncUniversityScholarships()
- **Description**: Synchronizes the scholarships field in all university documents.
- **Process**:
  1. Fetches all scholarships and universities from Firestore.
  2. Builds a map of university IDs to scholarship names.
  3. Updates each university's scholarships field in Firestore in batch.
- **Returns**: An object indicating success status, message, and a summary of updates.
- **Error Handling**: Catches and logs errors, returns failure status with error message.

### 2. updateUniversityScholarships(universityId, scholarshipNames)
- **Description**: Updates the scholarships field for a specific university.
- **Parameters**:
  - `universityId`: ID of the university document.
  - `scholarshipNames`: Array of scholarship names to set.
- **Returns**: Boolean indicating success or failure.
- **Error Handling**: Logs errors and returns false on failure.

### 3. addScholarshipToUniversity(universityId, scholarshipName)
- **Description**: Adds a scholarship name to a university's scholarships array if not already present.
- **Parameters**:
  - `universityId`: ID of the university document.
  - `scholarshipName`: Name of the scholarship to add.
- **Returns**: Boolean indicating success or failure.
- **Error Handling**: Logs errors and returns false on failure.

### 4. removeScholarshipFromUniversity(universityId, scholarshipName)
- **Description**: Removes a scholarship name from a university's scholarships array if present.
- **Parameters**:
  - `universityId`: ID of the university document.
  - `scholarshipName`: Name of the scholarship to remove.
- **Returns**: Boolean indicating success or failure.
- **Error Handling**: Logs errors and returns false on failure.

### 5. validateDataIntegrity()
- **Description**: Validates the integrity of scholarship references between scholarships and universities collections.
- **Process**:
  - Checks for orphaned scholarship references in universities.
  - Checks for scholarships without valid university references.
  - Checks for missing scholarship references in universities.
- **Returns**: Object with success status, list of issues found, and summary.
- **Error Handling**: Logs errors and returns failure status with error message.

## Firestore Collections Used
- `scholarships`
- `universities`

## Usage Example
```javascript
import { SyncService } from 'src/services/SyncService';

// Synchronize all university scholarships
const result = await SyncService.syncUniversityScholarships();
console.log(result.message);

// Add a scholarship to a university
await SyncService.addScholarshipToUniversity('univ123', 'Full Scholarship');

// Remove a scholarship from a university
await SyncService.removeScholarshipFromUniversity('univ123', 'Partial Scholarship');

// Validate data integrity
const validation = await SyncService.validateDataIntegrity();
console.log(validation.issues);
```

## Error Handling
- Comprehensive try-catch blocks with console error logging.
- Returns structured success/failure responses.
- Warns about missing data or inconsistencies during processing.

## Performance Considerations
- Uses batch writes for efficient Firestore updates.
- Minimizes redundant updates by checking existing data.
- Logs progress and summary for monitoring.
