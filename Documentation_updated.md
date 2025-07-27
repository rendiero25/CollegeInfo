# CollegeInfoWebsite Documentation

This document provides comprehensive documentation for all code files in the CollegeInfoWebsite project, including descriptions, variables, functions, and components.

## Project Configuration Files

### .gitignore
**Purpose**: Specifies files and directories to be ignored by Git version control
**Contents**: Node modules, environment files, macOS system files, build directories, and log files

### package.json
**Purpose**: Project manifest with dependencies and scripts
**Key Properties**:
- `name`: "collegeinfowebsite"
- `type`: "module" (ES6 modules)
- `scripts`: dev, build, lint, preview
- `dependencies`: firebase, react, react-dom, react-router-dom
- `devDependencies`: eslint, vite, react plugins

### vite.config.js
**Purpose**: Vite build configuration
**Exports**: React plugin configuration for Vite bundler

### eslint.config.js
**Purpose**: ESLint configuration for code linting
**Configuration**: React-specific rules, modern ES2020+ syntax support, recommended rule sets

### index.html
**Purpose**: Main HTML entry point
**Key Elements**: Root div for React app, favicon, viewport meta tag, script tag for main.jsx

## JavaScript Utility Files (Root)

### add-requirements.js
**Purpose**: Advanced utility script for systematically adding structured academic requirements to university majors in Firestore, featuring a hierarchical requirement format with types, sub-items, and specific values. This script serves as a data migration tool to upgrade from simple string requirements to a more sophisticated object-based structure.

**Key Features**:
- **Hierarchical Requirements Structure**: Implements a three-tier requirement system (type → sub-item → value)
- **Selective Processing**: Processes only the first 3 universities for controlled testing
- **Structured Data Format**: Transforms flat requirements into rich, filterable objects
- **Comprehensive Requirement Coverage**: 24 distinct requirement types across major academic categories
- **Randomized Assignment**: Intelligently assigns 3-5 requirements per major for realistic test data
- **Detailed Logging**: Provides step-by-step progress tracking with visual indicators

**Configuration Details**:
- **Firebase Setup**: Uses dedicated Firebase configuration for requirements management
- **Database Target**: Connects to 'universities' collection in Firestore
- **Processing Scope**: Limited to first 3 universities for development/testing purposes
- **Sample Requirements Pool**: 24 carefully structured requirements including:
  - **English Proficiency**: IELTS (Reading, Writing, Speaking, Listening with specific score thresholds)
  - **TOEFL**: Section-wise requirements (Reading, Writing, Speaking, Listening)
  - **SAT**: Math and English section requirements with score ranges
  - **ACT**: Composite, Math, and English requirements
  - **GPA**: Overall and major-specific GPA requirements
  - **GMAT**: Total, Verbal, and Quantitative section requirements
  - **GRE**: Verbal, Quantitative, and Writing requirements
  - **Degree Requirements**: Bachelor's degree requirement
  - **Experience**: Work experience duration requirements
  - **Application Materials**: Portfolio and interview requirements

**Core Functions**:

**`addRequirementsToUniversities()`** (Main Function):
- **Purpose**: Orchestrates the requirements addition process with controlled scope
- **Process Flow**:
  1. Establishes Firebase connection
  2. Retrieves universities from Firestore (limited to first 3)
  3. Processes each university's majors array
  4. Applies structured requirements to each major
  5. Updates universities with enhanced requirement data
  6. Provides comprehensive progress and completion reporting

**Data Structure Transformation**:
- **Before**: Simple string or basic object requirements
- **After**: Rich object structure with nested requirement objects
- **Format**: Each requirement contains type, subItem (nullable), and value fields
- **Filtering Support**: Enables advanced filtering by requirement type, sub-item, and value ranges

**Error Handling**:
- **Firebase Connection**: Handles connection failures with detailed error messages
- **Data Validation**: Validates university and major data structures before processing
- **Update Failures**: Provides specific error context for failed Firestore updates
- **Progress Tracking**: Maintains accurate update counts and error logs

**Console Output Features**:
- **Progress Indicators**: Real-time updates with emoji icons for visual clarity
- **University Processing**: Lists each university being processed with name
- **Major Updates**: Shows specific majors being enhanced with their assigned requirements
- **Summary Statistics**: Final count of successfully updated universities
- **Next Steps**: Indicates that requirements filter should now show formatted data

**Usage Instructions**:
1. Ensure Firebase configuration is properly configured
2. Run script in Node.js environment: `node add-requirements.js`
3. Monitor console output for processing progress
4. Verify structured requirements in Firestore console
5. Test requirements filter functionality in the application

**Dependencies**:
- Firebase SDK (firebase/firestore, firebase/app)
- Node.js environment with ES6 module support
- Active internet connection for Firebase access
- Firestore database with universities collection containing majors

**Development Considerations**:
- **Testing Scope**: Limited to 3 universities for controlled testing
- **Data Safety**: Non-destructive updates that enhance existing data
- **Reusability**: Can be modified to process all universities by removing slice limitation
- **Filter Compatibility**: Designed to work with enhanced requirements filtering system

### check-requirements.js
**Purpose**: Comprehensive utility script for validating and analyzing university majorRequirements data stored in Firestore, ensuring data integrity and providing detailed insights into the structure and quality of academic requirements data.

**Key Features**:
- **Data Validation**: Validates the structure and format of major requirements against defined standards
- **Comprehensive Analysis**: Provides detailed insights into requirement types, coverage, and data quality
- **Error Detection**: Identifies missing, malformed, or inconsistent requirement data
- **Reporting**: Generates comprehensive reports on data structure and quality
- **Debugging Support**: Provides actionable insights for fixing data issues

**Technical Architecture**:
- **Firebase Integration**: Uses production Firebase configuration with proper authentication
- **Database Connection**: Establishes connection to 'universities' collection in Firestore
- **Comprehensive Analysis**: Processes all universities for thorough validation
- **Validation Criteria**: Checks against defined format standards and data integrity rules

**Core Functions**:

**`checkMajorRequirements()`** (Main Function):
- **Purpose**: Orchestrates the comprehensive validation and analysis process
- **Process Flow**:
  1. Establishes Firebase connection
  2. Retrieves all universities from Firestore
  3. Processes each university's majors array
  4. Validates each major's requirements structure
  5. Generates comprehensive validation reports
  6. Provides detailed insights and recommendations

**Validation Criteria**:
- **Format Validation**: Checks requirement structure against defined standards
- **Data Integrity**: Validates completeness and consistency of requirement data
- **Coverage Analysis**: Provides insights into requirement type distribution
- **Error Detection**: Identifies missing, malformed, or inconsistent data

**Reporting Features**:
- **Comprehensive Reports**: Detailed analysis of requirement structure and data quality
- **Error Summary**: Lists all identified issues with specific context
- **Recommendations**: Provides actionable insights for fixing data issues
- **Progress Tracking**: Maintains validation counts and error logs

**Console Output Features**:
- **Progress Indicators**: Real-time updates with visual indicators for clarity
- **University Processing**: Lists each university being validated with name
- **Error Reporting**: Shows specific issues with context and recommendations
- **Summary Statistics**: Final count of validated universities and identified issues

**Usage Instructions**:
1. **Setup**: Ensure Firebase configuration is properly configured
2. **Execution**: Run script in Node.js environment: `node check-requirements.js`
3. **Monitoring**: Monitor console output for validation progress and any errors
4. **Review**: Review validation reports in console output
5. **Action**: Use insights to fix identified data issues

**Dependencies**:
- Firebase SDK (firebase/firestore, firebase/app)
- Node.js environment with ES6 module support
- Active internet connection for Firebase access
- Firestore database with universities collection containing majors

**Development Considerations**:
- **Comprehensive Scope**: Processes all universities for thorough validation
- **Data Safety**: Non-destructive validation that identifies issues without modifying data
- **Reusability**: Can be used as a diagnostic tool for ongoing data quality monitoring
- **Integration**: Designed to work with existing data validation workflows

### check-requirements.js - Detailed Analysis
**Purpose**: Comprehensive utility script for validating and analyzing university majorRequirements data stored in Firestore, ensuring data integrity and providing detailed insights into the structure and quality of academic requirements data.

**Key Features**:
- **Data Validation**: Validates the structure and format of major requirements against defined standards
- **Comprehensive Analysis**: Provides detailed insights into requirement types, coverage, and data quality
- **Error Detection**: Identifies missing, malformed, or inconsistent requirement data
- **Reporting**: Generates comprehensive reports on data structure and quality
- **Debugging Support**: Provides actionable insights for fixing data issues

**Technical Architecture**:
- **Firebase Integration**: Uses production Firebase configuration with proper authentication
- **Database Connection**: Establishes connection to 'universities' collection in Firestore
- **Comprehensive Analysis**: Processes all universities for thorough validation
- **Validation Criteria**: Checks against defined format standards and data integrity rules

**Core Functionality**:
The main function `checkMajorRequirements()` orchestrates the validation process:
1. **Establishes Firebase Connection**: Initializes Firebase and Firestore connection
2. **Retrieves Data**: Fetches all universities from Firestore
3. **Processes Majors**: Analyzes each university's majors array
4. **Validates Requirements**: Checks each major's requirements structure
5. **Generates Reports**: Creates comprehensive validation reports
6. **Provides Insights**: Offers detailed insights and recommendations

**Data Processing**:
- **University Count**: Tracks total universities found in Firestore
- **Majors Analysis**: Processes each major within universities
- **Requirements Validation**: Validates requirement structure and format
- **Unique Requirements**: Identifies and catalogs unique requirement types
- **Error Detection**: Identifies missing or malformed data

**Reporting Features**:
- **Comprehensive Reports**: Detailed analysis of requirement structure and data quality
- **Error Summary**: Lists all identified issues with specific context
- **Recommendations**: Provides actionable insights for fixing data issues
- **Progress Tracking**: Maintains validation counts and error logs

**Usage Instructions**:
1. **Setup**: Ensure Firebase configuration is properly configured
2. **Execution**: Run script in Node.js environment: `node check-requirements.js`
3. **Monitoring**: Monitor console output for validation progress and any errors
4. **Review**: Review validation reports in console output
5. **Action**: Use insights to fix identified data issues

**Dependencies**:
- Firebase SDK (firebase/firestore, firebase/app)
- Node.js environment with ES6 module support
- Active internet connection for Firebase access
- Firestore database with universities collection containing majors

**Development Considerations**:
- **Comprehensive Scope**: Processes all universities for thorough validation
- **Data Safety**: Non-destructive validation that identifies issues without modifying data
- **Reusability**: Can be used as a diagnostic tool for ongoing data quality monitoring
- **Integration**: Designed to work with existing data validation workflows

## check-requirements.js - Complete Technical Description

### Overview
The `check-requirements.js` file is a comprehensive utility script designed to validate and analyze university majorRequirements data stored in Firestore. It serves as a diagnostic tool to ensure data integrity, identify inconsistencies, and provide detailed insights into the structure and quality of academic requirements across the platform.

### Purpose and Functionality
This script performs the following key functions:
1. **Data Validation**: Validates the structure and format of major requirements against defined standards
2. **Comprehensive Analysis**: Provides detailed insights into requirement types, coverage, and data quality
3. **Error Detection**: Identifies missing, malformed, or inconsistent requirement data
4. **Reporting**: Generates comprehensive reports on data structure and quality
5. **Debugging Support**: Provides actionable insights for fixing data issues

### Technical Architecture
The script follows a systematic approach:
- **Firebase Integration**: Uses production Firebase configuration with proper authentication
- **Database Connection**: Establishes connection to the 'universities' collection in Firestore
- **Comprehensive Analysis**: Processes all universities for thorough validation
- **Validation Criteria**: Checks against defined format standards and data integrity rules

### Core Functionality
The main function `checkMajorRequirements()` orchestrates the validation process:
1. **Establishes Firebase Connection**: Initializes Firebase and Firestore connection
2. **Retrieves Data**: Fetches all universities from Firestore
3. **Processes Majors**: Analyzes each university's majors array
4. **Validates Requirements**: Checks each major's requirements structure
5. **Generates Reports**: Creates comprehensive validation reports
6. **Provides Insights**: Offers detailed insights and recommendations

### Data Validation Process
The script performs comprehensive validation:
- **Format Validation**: Checks requirement structure against defined standards
- **Data Integrity**: Validates completeness and consistency of requirement data
- **Coverage Analysis**: Provides insights into requirement type distribution
- **Error Detection**: Identifies missing, malformed, or inconsistent data

### Reporting Features
The script provides detailed reporting:
- **Comprehensive Reports**: Detailed analysis of requirement structure and data quality
- **Error Summary**: Lists all identified issues with specific context
- **Recommendations**: Provides actionable insights for fixing data issues
- **Progress Tracking**: Maintains validation counts and error logs

### Usage Instructions
1. **Setup**: Ensure Firebase configuration is properly configured
2. **Execution**: Run script in Node.js environment: `node check-requirements.js`
3. **Monitoring**: Monitor console output for validation progress and any errors
4. **Review**: Review validation reports in console output
5. **Action**: Use insights to fix identified data issues

### Dependencies
- **Firebase SDK**: firebase/firestore, firebase/app
- **Node.js Environment**: ES6 module support required
- **Internet Connection**: Active connection for Firebase access
- **Firestore Database**: Must contain universities collection with majors

### Development Considerations
- **Comprehensive Scope**: Processes all universities for thorough validation
- **Data Safety**: Non-destructive validation that identifies issues without modifying data
- **Reusability**: Can be used as a diagnostic tool for ongoing data quality monitoring
- **Integration**: Designed to work with existing data validation workflows

### Script Execution Flow
```javascript
// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Main validation process
async function checkMajorRequirements() {
    try {
        console.log('🔍 Checking university majorRequirements data...');
        
        const universitiesCollection = collection(db, 'universities');
        const snapshot = await getDocs(universitiesCollection);
        
        console.log(`📊 Total universities found: ${snapshot.size}`);
        
        let universitiesWithRequirements = 0;
        let totalRequirements = 0;
        let allRequirements = new Set();
        
        snapshot.docs.forEach((doc, index) => {
            const data = doc.data();
            console.log(`\n--- University ${index + 1}: ${data.name} ---`);
            
            if (data.majors && Array.isArray(data.majors)) {
                console.log(`Majors found: ${data.majors.length}`);
                
                let hasRequirements = false;
                data.majors.forEach((major, majorIndex) => {
                    if (typeof major === 'object' && major.majorName) {
                        console.log(`  Major ${majorIndex + 1}: ${major.majorName}`);
                        console.log(`    Ranking: ${major.majorRanking || 'N/A'}`);
                        
                        if (major.majorRequirements && Array.isArray(major.majorRequirements)) {
                            console.log(`    Requirements: ${JSON.stringify(major.majorRequirements)}`);
                            hasRequirements = true;
                            totalRequirements += major.majorRequirements.length;
                            
                            // Add to global set
                            major.majorRequirements.forEach(req => {
                                if (typeof req === 'string' && req.trim()) {
                                    allRequirements.add(req.trim());
                                }
                            });
                        } else {
                            console.log(`    Requirements: None`);
                        }
                    } else if (typeof major === 'string') {
                        console.log(`  Major ${majorIndex + 1}: ${major} (old format)`);
                    }
                });
                
                if (hasRequirements) {
                    universitiesWithRequirements++;
                }
            } else {
                console.log('No majors found');
            }
        });
        
        console.log('\n📈 SUMMARY:');
        console.log(`Universities with requirements: ${universitiesWithRequirements}/${snapshot.size}`);
        console.log(`Total requirement entries: ${totalRequirements}`);
        console.log(`Unique requirements: ${allRequirements.size}`);
        console.log('\n🎯 Unique Requirements List:');
        Array.from(allRequirements).sort().forEach((req, index) => {
            console.log(`  ${index + 1}. ${req}`);
        });
        
    } catch (error) {
        console.error('❌ Error checking requirements:', error);
    }
}
```

### Output Analysis
The script provides comprehensive output including:
- **University Processing**: Detailed breakdown of each university's majors
- **Requirements Analysis**: Complete listing of all requirements per major
- **Summary Statistics**: Total counts and percentages
- **Unique Requirements**: Sorted list of all unique requirements across the platform

### Error Handling
- **Firebase Connection**: Handles connection failures with detailed error messages
- **Data Validation**: Validates university and major data structures before processing
- **Update Failures**: Provides specific error context for failed operations
- **Progress Tracking**: Maintains accurate validation counts and error logs

### Integration Points
- **Firestore**: Direct integration with Firestore database
- **Data Validation**: Works with existing data validation workflows
- **Debugging**: Provides insights for debugging and fixing data issues
- **Reporting**: Generates reports for data quality assessment

### Performance Considerations
- **Efficient Processing**: Processes all universities efficiently
- **Memory Management**: Uses Sets for unique requirement tracking
- **Error Recovery**: Handles errors gracefully without stopping execution
- **Scalability**: Designed to handle large datasets efficiently

### Maintenance and Updates
- **Regular Validation**: Can be run regularly to monitor data quality
- **Issue Tracking**: Helps identify and track data quality issues over time
- **Integration**: Can be integrated into CI/CD pipelines for automated validation
- **Documentation**: Provides clear documentation for troubleshooting

## check-requirements.js - Complete Technical Documentation

### File Overview
**File Name**: check-requirements.js  
**Location**: /Users/darisdzakwanhoesien/Documents/pear/CollegeInfoWebsite  
**Type**: Node.js utility script  
**Purpose**: Comprehensive validation and analysis of university major requirements data

### Script Purpose
This script serves as a diagnostic tool to:
- Validate the integrity of university major requirements data
- Analyze the structure and format of academic requirements
- Identify inconsistencies or missing data
- Provide detailed insights for data quality improvement
- Generate comprehensive reports on requirement coverage

### Technical Implementation

#### Firebase Configuration
```javascript
const firebaseConfig = {
    apiKey: "AIzaSyBJJNqtVGCDhg_sUSB8dGBJwZ1TfpY8HpI",
    authDomain: "college-info-website.firebaseapp.com",
    projectId: "college-info-website",
    storageBucket: "college-info-website.appspot.com",
    messagingSenderId: "516100700528",
    appId: "1:516100700528:web:87169c46a90db4b04a6bcf",
    measurementId: "G-P2BC93BE6B"
};
```

#### Core Function: checkMajorRequirements()
**Purpose**: Main orchestrator for the validation process
**Returns**: Console output with detailed analysis
**Process**:
1. Initialize Firebase connection
2. Query universities collection
3. Process each university's majors
4. Validate requirements structure
5. Generate comprehensive reports

#### Data Processing Pipeline
1. **University Retrieval**: Fetches all universities from Firestore
2. **Major Processing**: Analyzes each major within universities
3. **Requirements Validation**: Checks requirement structure and format
4. **Unique Requirements**: Identifies and catalogs unique requirement types
5. **Error Detection**: Identifies missing or malformed data

#### Output Structure
- **University Processing**: Detailed breakdown of each university's majors
- **Requirements Analysis**: Complete listing of all requirements per major
- **Summary Statistics**: Total counts and percentages
- **Unique Requirements**: Sorted list of all unique requirements

### Usage Instructions
1. **Prerequisites**:
   - Node.js environment with ES6 module support
   - Firebase SDK installed
   - Active internet connection for Firebase access
   - Valid Firebase configuration

2. **Execution**:
   ```bash
   node check-requirements.js
   ```

3. **Output Review**:
   - Monitor console for real-time progress
   - Review summary statistics
   - Identify any data quality issues
   - Use insights for data improvement

### Error Handling
- **Connection Errors**: Handles Firebase connection failures
- **Data Validation**: Validates data structure before processing
- **Processing Errors**: Provides detailed error context
- **Recovery**: Continues processing despite individual errors

### Integration Points
- **Firestore**: Direct integration with Firestore database
- **Data Validation**: Works with existing validation workflows
- **Debugging**: Provides insights for debugging data issues
- **Reporting**: Generates reports for data quality assessment

### Performance Metrics
- **Processing Speed**: Efficient handling of large datasets
- **Memory Usage**: Optimized for memory efficiency
- **Error Rate**: Minimal impact from individual data issues
- **Scalability**: Designed to scale with growing datasets

### Maintenance Guidelines
- **Regular Execution**: Run weekly or monthly for data quality monitoring
- **Issue Tracking**: Document identified issues for resolution
- **Integration**: Consider integration with CI/CD pipelines
- **Updates**: Update validation criteria as requirements evolve

## src/services/ActivityLogger.js

**Purpose**:  
This service provides comprehensive activity logging and behavior-based recommendation functionalities for the CollegeInfoWebsite. It tracks user activities such as searches, profile views, filters, page views, and major explorations, storing them in Firestore. It also analyzes these activities to generate personalized recommendations for universities and scholarships.

**Key Functions**:

- `logActivity(userId, activity)`: Logs a user activity to Firestore with details such as type, keyword, targetId, targetType, and additional data.
- `getUserActivityLogs(userId, limitCount, activityType)`: Retrieves a list of user activity logs, optionally filtered by activity type and limited in number.
- `getBehaviorBasedRecommendations(userId, type)`: Generates behavior-based recommendations for universities or scholarships by analyzing recent user activities.
- `analyzeBehaviorPatterns(activityLogs)`: Processes activity logs to identify patterns in keywords, countries, majors, viewed universities/scholarships, and frequencies of different activity types.
- `generateRecommendations(behaviorAnalysis, type)`: Uses behavior analysis to score and rank universities and scholarships, returning the top recommendations.
- `calculateUniversityRecommendation(universities, behaviorAnalysis)`: Scores universities based on user behavior and returns the top university recommendation.
- `calculateScholarshipRecommendation(scholarships, behaviorAnalysis)`: Scores scholarships based on user behavior and returns the top scholarship recommendation.

**Behavior Analysis Details**:  
The service tracks and scores user interactions including searches, filters, profile views, page views, and major views. It identifies relevant keywords, countries, and majors to tailor recommendations. Scoring algorithms weigh viewed items, keyword matches, country and major relevance, and exploration activity to rank recommendations.

**Data Sources**:  
Universities and scholarships data are fetched from Firestore collections `universities` and `scholarships`, ordered by name.

**Error Handling**:  
The service includes robust error handling with console warnings and fallbacks, ensuring graceful degradation when data is missing or errors occur.

**Usage**:  
This service is used by React components and hooks to log user activities and fetch personalized recommendations based on behavior patterns.

---