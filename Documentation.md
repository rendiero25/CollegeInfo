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

### src/pages/SignUp.jsx
**Purpose**: User registration page component for creating new user accounts with email/password or Google sign-in. Handles role selection (student or parent), email verification, and user document creation in Firestore.

**State Variables**:
- `email`: User email input state
- `password`: User password input state
- `role`: Selected user role ('student' or 'parent')
- `emailUpdates`: Boolean for opting into email updates
- `showPassword`: Boolean to toggle password visibility
- `loading`: Boolean indicating loading state during sign-up
- `error`: Error message string
- `info`: Informational message string

**Hooks Used**:
- `useState`: For managing component state
- `useEffect`: To handle side effects such as pre-filling email from location state
- `useNavigate`: For programmatic navigation after sign-up
- `useLocation`: To access location state for messages and pre-filled email

**Core Functionality**:
- `handleEmailSignUp`: Handles sign-up with email and password, sends email verification, creates user document in Firestore, signs out user, and navigates to verify email page
- `handleGoogleSignUp`: Handles Google sign-in, sends email verification if needed, creates user document, and navigates to appropriate dashboard or verify email page
- `createUserDocument`: Creates a Firestore document for the user with default profile fields and role

**UI Structure**:
- Role selection radio buttons for 'Student' and 'Parent'
- Email input field
- Password input field with show/hide toggle
- Checkbox for email updates subscription
- Terms and privacy policy links
- Sign-up button with loading state
- Divider with "or"
- Google sign-up button
- Link to sign-in page for existing users

**Error Handling**:
- Displays error messages for sign-up failures
- Handles popup closure gracefully during Google sign-in

**Navigation**:
- Redirects to verify email page after successful sign-up
- Redirects to appropriate dashboard based on role after Google sign-in and email verification

**Dependencies**:
- Firebase Authentication and Firestore
- React Router for navigation
- React Icons for UI elements
- Tailwind CSS for styling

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

### add-sample-requirements.js
**Purpose**: Comprehensive utility script for populating university majors with realistic sample requirements data for testing and development purposes. This script ensures consistent test data across the application by randomly assigning appropriate academic requirements to university majors.

**Key Features**:
- **Firebase Integration**: Full Firestore database connectivity with proper initialization
- **Data Migration**: Handles both old string-format majors and new object-format majors with backward compatibility
- **Randomized Requirements**: Intelligently assigns 2-4 random requirements from a curated list to each major
- **Duplicate Prevention**: Checks existing requirements before adding new ones to avoid data duplication
- **Comprehensive Logging**: Detailed console output for tracking progress and debugging
- **Error Handling**: Robust try-catch implementation with informative error messages

**Configuration Details**:
- **Firebase Setup**: Uses production Firebase configuration with proper authentication
- **Database Connection**: Establishes connection to 'universities' collection in Firestore
- **Sample Requirements Pool**: 13 carefully selected academic requirements including:
  - English proficiency tests (IELTS 6.5, TOEFL 90)
  - Standardized tests (SAT 1200, GMAT 600, GRE 320)
  - Academic credentials (GPA 3.0, Bachelor's Degree)
  - Experience requirements (Work Experience, Research Experience)
  - Application materials (Portfolio Required, Interview Required, Letter of Recommendation, Personal Statement)

**Core Functions**:

**`addSampleRequirements()`** (Main Function):
- **Purpose**: Orchestrates the entire requirements addition process
- **Process Flow**:
  1. Initializes Firebase connection
  2. Retrieves all universities from Firestore
  3. Processes each university's majors array
  4. Updates universities with new/updated requirements
  5. Provides comprehensive progress reporting

**Data Processing Logic**:
- **Old Format Detection**: Identifies string-format majors and converts them to object format
- **New Format Enhancement**: Adds missing requirements to existing object-format majors
- **Random Selection**: Uses Fisher-Yates shuffle algorithm for unbiased requirement selection
- **Ranking Assignment**: Automatically assigns random rankings (1-100) for new major objects

**Error Handling**:
- **Connection Errors**: Handles Firebase connection failures gracefully
- **Data Validation**: Validates university and major data structures
- **Update Failures**: Provides detailed error messages for failed updates
- **Progress Tracking**: Maintains update count for verification

**Console Output**:
- **Progress Indicators**: Real-time updates with emoji indicators for visual clarity
- **University Processing**: Lists each university being processed
- **Major Updates**: Shows specific majors being updated with their assigned requirements
- **Summary Statistics**: Final count of successfully updated universities
- **Error Reporting**: Detailed error messages with context

**Usage Instructions**:
1. Ensure Firebase configuration is properly set
2. Run script in Node.js environment: `node add-sample-requirements.js`
3. Monitor console output for progress and any errors
4. Verify updates in Firestore console

**Dependencies**:
- Firebase SDK (firebase/firestore, firebase/app)
- Node.js environment with ES6 module support
- Active internet connection for Firebase access

**Data Structure Impact**:
- **Before**: Majors could be simple strings or objects without requirements
- **After**: All majors are standardized as objects with majorName, majorRanking, and majorRequirements array
- **Backward Compatibility**: Maintains existing data while enhancing with new fields

### check-database.js
**Purpose**: Comprehensive database connectivity and health check utility that verifies Firestore database connection, assesses data integrity, and provides automated data seeding for development environments. This script serves as a diagnostic tool to ensure the recommendation system has the necessary data to function properly.

**Key Features**:
- **Database Connectivity Verification**: Tests Firestore connection and authentication
- **Data Integrity Assessment**: Checks for missing or corrupted data in critical collections
- **Automated Data Seeding**: Creates sample universities when database is empty
- **Collection Health Monitoring**: Monitors universities, scholarships, and users collections
- **Real-time Status Reporting**: Provides detailed console output with visual indicators
- **Development Environment Support**: Automatically populates missing data for testing
- **Error Diagnostics**: Identifies and reports specific database issues

**Configuration Details**:
- **Firebase Setup**: Uses production Firebase configuration with full authentication
- **Database Collections**: Monitors three primary collections:
  - `universities`: Academic institutions with programs and majors
  - `scholarships`: Financial aid opportunities
  - `users`: Registered user accounts
- **Sample Data**: Creates 5 prestigious universities with realistic data:
  - Harvard University (USA)
  - MIT (USA)
  - Stanford University (USA)
  - University of Oxford (UK)
  - University of Cambridge (UK)

**Core Functions**:

**`checkDatabaseStatus()`** (Main Function):
- **Purpose**: Orchestrates comprehensive database health check and data population
- **Process Flow**:
  1. Initializes Firebase connection with error handling
  2. Checks universities collection for existing data
  3. If empty, creates sample universities with realistic attributes
  4. Checks scholarships collection for available data
  5. Checks users collection for registered accounts
  6. Generates comprehensive status summary
  7. Provides actionable recommendations for missing data

**Data Structure Validation**:
- **University Schema**: Validates required fields (name, country, majors, programs, ranking, tuitionFee, description, scholarships)
- **Scholarship Schema**: Checks for proper scholarship data structure
- **User Schema**: Verifies user account data integrity

**Sample University Data**:
Each created university includes:
- **Basic Info**: Name, country, ranking, tuition fees
- **Academic Programs**: Bachelor, Master, PhD offerings
- **Majors**: Relevant academic disciplines (3-5 per university)
- **Scholarships**: Empty array for future scholarship associations
- **Descriptions**: Authentic university descriptions

**Console Output Features**:
- **Visual Indicators**: Uses emoji icons for clear status communication
- **Progress Tracking**: Real-time updates during data checking
- **Detailed Reporting**: Shows exact counts for each collection
- **Error Context**: Provides specific error messages and solutions
- **Success Confirmation**: Clear indicators when data is successfully created

**Error Handling**:
- **Connection Errors**: Handles Firebase connection failures with detailed messages
- **Permission Errors**: Identifies Firestore security rule issues
- **Data Validation**: Validates data structure before processing
- **Creation Failures**: Provides specific error context for failed document creation

**Usage Instructions**:
1. Run script in Node.js environment: `node check-database.js`
2. Monitor console output for database status
3. Check Firestore console to verify created data
4. Use for development environment setup
5. Run periodically to verify data integrity

**Dependencies**:
- Firebase SDK (firebase/firestore, firebase/app)
- Node.js environment with ES6 module support
- Active internet connection for Firebase access
- Firestore database with proper security rules

**Development Workflow**:
- **Initial Setup**: Run after database creation to populate sample data
- **Testing**: Use to verify recommendation system has necessary data
- **Debugging**: Run when seeing "University data: Not Found" errors
- **Maintenance**: Periodic checks for data integrity

**Output Summary**:
- **Universities Found**: Count of universities in database
- **Scholarships Found**: Count of available scholarships
- **Users Found**: Count of registered user accounts
- **Status Messages**: Clear indicators of database health
- **Action Items**: Specific recommendations for missing data

### check-requirements.js
**Purpose**: Comprehensive validation and analysis utility for university major requirements data stored in Firestore. This script performs systematic data validation, generates detailed analytics, and provides insights into the structure and completeness of academic requirements across all universities in the database.

**Key Features**:
- **Complete Data Audit**: Performs exhaustive analysis of all university major requirements data
- **Real-time Database Connection**: Establishes direct Firestore connection for live data retrieval
- **Comprehensive Analytics**: Generates detailed statistics including university counts, requirement distributions, and unique requirement identification
- **Structured Data Validation**: Validates the format and structure of major requirements across all universities
- **Unique Requirements Analysis**: Identifies and catalogs all unique requirement types across the entire database
- **Detailed Logging**: Provides step-by-step progress tracking with visual indicators and comprehensive reporting
- **Error Detection**: Identifies missing, malformed, or inconsistent requirement data
- **Data Quality Assessment**: Evaluates the completeness and quality of requirements data

**Configuration Details**:
- **Firebase Setup**: Uses production Firebase configuration with full authentication credentials
- **Database Target**: Connects to 'universities' collection in Firestore
- **Processing Scope**: Analyzes ALL universities in the database (no artificial limits)
- **Data Structure Support**: Handles both legacy string-format majors and modern object-format majors
- **Comprehensive Coverage**: Processes every university, every major, and every requirement

**Core Functions**:

**`checkMajorRequirements()`** (Main Function):
- **Purpose**: Orchestrates comprehensive requirements validation and analysis
- **Process Flow**:
  1. Establishes secure Firebase connection
  2. Retrieves complete universities collection from Firestore
  3. Processes each university's majors array systematically
  4. Analyzes major requirements structure and content
  5. Generates comprehensive analytics and statistics
  6. Provides detailed summary reports with actionable insights

**Data Analysis Components**:
- **University Processing**: Analyzes each university individually with detailed logging
- **Major Structure Validation**: Validates major objects for required fields (majorName, majorRanking, majorRequirements)
- **Requirements Analysis**: Examines requirement format, content, and consistency
- **Statistics Generation**: Calculates comprehensive metrics across the dataset

**Detailed Analytics Provided**:
- **Total Universities**: Complete count of universities in database
- **Universities with Requirements**: Count and percentage of universities that have structured requirements
- **Total Requirement Entries**: Aggregate count of all individual requirement items
- **Unique Requirements Catalog**: Complete list of all distinct requirement types across all universities
- **Major Coverage Analysis**: Analysis of which majors have requirements vs. those that don't
- **Data Quality Metrics**: Assessment of data completeness and format consistency

**Console Output Features**:
- **Progress Indicators**: Real-time updates with emoji icons for visual clarity
- **Individual University Reports**: Detailed breakdown for each university processed
- **Major-by-Major Analysis**: Shows each major and its associated requirements
- **Comprehensive Summary**: Final statistics with actionable insights
- **Unique Requirements List**: Sorted catalog of all requirement types found

**Error Handling and Reporting**:
- **Connection Errors**: Handles Firebase connection failures with detailed diagnostic messages
- **Data Structure Errors**: Identifies and reports malformed university or major data
- **Missing Data Detection**: Highlights universities or majors lacking requirements
- **Format Validation**: Reports on inconsistent or invalid requirement formats
- **Graceful Degradation**: Continues processing even when encountering data issues

**Usage Instructions**:
1. Ensure Firebase configuration is properly configured with valid credentials
2. Run script in Node.js environment: `node check-requirements.js`
3. Monitor console output for real-time progress updates
4. Review final summary for data quality insights
5. Use unique requirements list for application filtering development
6. Address any data quality issues identified in the report

**Dependencies**:
- Firebase SDK (firebase/firestore, firebase/app)
- Node.js environment with ES6 module support
- Active internet connection for Firebase access
- Firestore database with universities collection containing majors data

**Development and Debugging Applications**:
- **Data Quality Assurance**: Regular use to ensure requirements data integrity
- **Application Development**: Provides requirements catalog for filtering features
- **Database Migration**: Validates successful data structure upgrades
- **Testing Support**: Generates test data insights for QA processes
- **Analytics Dashboard**: Supplies data for administrative reporting

**Output Interpretation Guide**:
- **Universities with requirements**: Indicates data completeness percentage
- **Total requirement entries**: Shows overall data volume
- **Unique requirements**: Provides filtering vocabulary for applications
- **Individual university reports**: Enables targeted data fixes
- **Error messages**: Guides specific data corrections needed

**Performance Considerations**:
- **Full Database Scan**: Processes entire universities collection
- **Memory Usage**: Loads complete dataset into memory for analysis
- **Processing Time**: Scales with number of universities and majors
- **Network Dependency**: Requires stable internet connection for Firebase access
- **Resource Usage**: Suitable for development and administrative use, not for production runtime

### debug-recommendations.js
**Purpose**: Debugging tool for recommendation system
**Key Functions**: Logs recommendation generation process, identifies issues

### debug-requirements.js
**Purpose**: Debugging tool for requirements processing
**Key Functions**: Requirement parsing diagnostics, format validation

### filter-fix-summary.js
**Purpose**: Generates summary reports for filtered fixes
**Key Functions**: Data aggregation, report formatting

### simple-check.js
**Purpose**: Lightweight validation checker
**Key Functions**: Basic requirement checks, quick validation

### simple-test.js
**Purpose**: Simple testing utility
**Key Functions**: Runs basic test cases, outputs results

### test-activity-logger.js
**Purpose**: Tests activity logging functionality
**Key Functions**: Activity tracking validation, log verification

### test-college-goals.js
**Purpose**: Tests college goals functionality
**Key Functions**: Goal setting validation, progress tracking

### test-create-activity-logs.js
**Purpose**: Tests activity log creation
**Key Functions**: Log generation, data persistence testing

### test-firestore.js
**Purpose**: Firestore database testing
**Key Functions**: CRUD operations testing, data retrieval validation

### test-fix.js
**Purpose**: Tests fix application system
**Key Functions**: Fix validation, application verification

## Public Directory Files

### public/fix-requirements.js
**Purpose**: Client-side requirement fixing utility
**Key Functions**: Requirement correction, format standardization

### public/requirements-format-fix.js
**Purpose**: Fixes requirement format issues
**Key Functions**: Format validation, automatic correction

### public/requirements-helper.js
**Purpose**: Helper functions for requirement processing
**Key Functions**: Requirement parsing, validation utilities

## Source Code Structure

### src/main.jsx
**Purpose**: React application entry point
**Key Components**:
- React.StrictMode wrapper
- BrowserRouter for routing
- AuthContextProvider for authentication
- App component rendering

### src/App.jsx
**Purpose**: Main application component
**Key Features**:
- Route definitions using React Router
- Protected routes for authenticated access
- Layout structure with Header and Footer
- Page routing for all major views

### src/index.css
**Purpose**: Global CSS styles
**Key Styles**: Reset styles, typography, layout utilities, responsive design

## Components Documentation

### src/components/Header.jsx
**Purpose**: Navigation header component
**Key Variables**:
- `user`: Current authenticated user
- `signOut`: Logout function
- `navigate`: Routing function

**Key Features**:
- Responsive navigation menu
- User authentication status display
- Navigation links for different user types

### src/components/Footer.jsx
**Purpose**: Site footer component
**Key Features**: Copyright information, social links, site navigation

### src/components/Banner.jsx
**Purpose**: Hero banner component
**Key Props**: title, subtitle, backgroundImage, buttonText, buttonLink
**Features**: Responsive design, call-to-action button

### src/components/BannerCTA.jsx
**Purpose**: Call-to-action banner component
**Key Features**: Promotional content, action buttons, responsive layout

### src/components/SecondBanner.jsx
**Purpose**: Secondary banner component
**Key Features**: Additional promotional content, different styling from main banner

### src/components/UniversityRecommendations.jsx (Complete Detailed Documentation)

**Purpose**:  
An advanced AI-powered React component that provides personalized university recommendations based on comprehensive user behavior analysis. This sophisticated system analyzes user activity patterns, search history, and interaction data to deliver highly relevant university suggestions with an engaging, interactive interface that adapts to user preferences in real-time.

**State Variables**:  
- `recommendation`: Stores the current university recommendation object containing complete university details including name, country, majors, programs, ranking, description, and other relevant attributes
- `loading`: Boolean state indicating active data fetching operations
- `_error`: Stores error messages for failed recommendation fetches or data processing issues

**Hooks Used**:  
- `useActivityLogger`: Custom hook providing `getBehaviorRecommendations('university')` for AI-powered recommendation retrieval based on user behavior patterns
- `useNavigate`: React Router hook enabling programmatic navigation to detailed university profiles
- `useEffect`: Manages component lifecycle including initial data fetch and automatic refresh every 5 minutes based on user activity

**Core Functionality**:  
- **Intelligent Recommendation Engine**: Utilizes behavior-based AI to analyze user search patterns, bookmark history, page views, and interaction data to generate personalized university suggestions
- **Real-time Data Synchronization**: Automatically refreshes recommendations every 5 minutes to ensure relevance based on latest user activity
- **Comprehensive Error Handling**: Implements robust error states with user-friendly messaging and retry capabilities
- **Dynamic Content Personalization**: Generates contextual Indonesian messages tailored to user profile and search behavior
- **Seamless Navigation Integration**: Provides one-click navigation to detailed university profiles with smooth transitions

**UI Structure & States**:

**Loading State**:
- Displays a sophisticated loading interface with animated spinner
- Features gradient background (blue-50 to indigo-100) with professional styling
- Includes header with brain icon and descriptive text about AI-powered recommendations
- Shows "Rekomendasi Universitas untuk Anda" (University Recommendations for You) with subtitle explaining behavior-based suggestions

**Empty State**:
- Elegant fallback UI when no recommendations are available
- Features lightbulb icon with encouraging message in Indonesian
- Provides clear guidance for users to start exploring universities to receive personalized recommendations
- Maintains consistent styling with gradient backgrounds and professional typography

**Recommendation Display State**:
- **Header Section**: Features brain icon with "Rekomendasi Universitas untuk Anda" title and behavior-based subtitle
- **Content Card**: White background card with shadow effects containing:
  - **Personalized Message**: Dynamic Indonesian text tailored to user behavior (5 different message variations)
  - **University Details**: Complete information including:
    - Name with university icon (FaUniversity)
    - Country with location marker icon (FaMapMarkerAlt)
    - Ranking with star icon (FaStar)
    - Majors with graduation cap icon (FaGraduationCap)
    - Programs with tag icon (FaTag)
    - Description with line-clamp for readability
  - **Action Button**: Blue "Lihat Detail" (View Details) button with eye and arrow icons

**Data Processing & Analytics**:
- **Activity Log Analysis**: Processes user activity patterns to identify preferences
- **Behavior Pattern Recognition**: Identifies search patterns and university preferences
- **Recommendation Scoring**: AI-based ranking of relevant universities
- **Data Validation**: Validates recommendation data structure before display

**Styling and UX Features**:
- **Gradient Design**: Beautiful blue-to-indigo gradient backgrounds creating visual appeal
- **Responsive Design**: Fully responsive layout adapting to mobile, tablet, and desktop screens
- **Interactive Elements**: Hover effects, smooth transitions, and shadow animations
- **Icon Integration**: Comprehensive use of react-icons/fa including:
  - FaUniversity (academic institution)
  - FaMapMarkerAlt (location)
  - FaStar (quality/ranking)
  - FaGraduationCap (academic programs)
  - FaTag (category/programs)
  - FaArrowRight (navigation)
  - FaEye (view action)
  - FaHeart (value indicator)
  - FaLightbulb (empty state)
  - FaBrain (AI intelligence)
- **Typography**: Professional font hierarchy with bold headers and readable body text
- **Accessibility**: Semantic HTML structure with proper ARIA attributes

**Error Handling & Logging**:
- **Comprehensive Logging**: Detailed console logging for debugging including:
  - "🔍 UniversityRecommendations: Fetching university recommendation..." (fetch start)
  - "🎓 University recommendation:" (data received)
  - "✅ University recommendation set successfully" (success confirmation)
  - "❌ Error fetching university recommendation:" (error details)
- **User Feedback**: Clear error messages displayed to users when recommendations fail to load
- **Graceful Degradation**: Shows appropriate fallback UI when data is unavailable
- **Retry Mechanisms**: Automatic retry on errors with exponential backoff

**Internationalization**:
- **Language**: All user-facing text in Indonesian for local market relevance
- **Cultural Context**: Messages and terminology tailored for Indonesian students
- **Guidance System**: Step-by-step instructions in Indonesian for generating recommendations

**Usage Examples**:
- **Dashboard Integration**: Used in student and parent dashboards for personalized recommendations
- **Landing Page**: Featured on main pages to engage users with relevant opportunities
- **Sidebar Widget**: Can be integrated as a sidebar component across various pages
- **Mobile App**: Fully responsive for mobile application integration

**Dependencies**:
- React (hooks, components)
- React Router (navigation)
- React Icons (visual elements)
- Tailwind CSS (styling)
- Custom hooks (activity logging)
- Firebase/Firestore (data source)

**Performance Optimizations**:
- **Efficient Re-rendering**: Uses React hooks optimization to prevent unnecessary re-renders
- **Memory Management**: Proper cleanup of intervals and subscriptions in useEffect
- **Loading States**: Optimized loading indicators for better perceived performance
- **Data Caching**: Intelligent caching of recommendation data

**Security Considerations**:
- **Data Validation**: Validates all university data before display
- **Error Boundaries**: Protected against malformed data structures
- **User Privacy**: Respects user privacy in behavior tracking and data analysis

**Personalized Message System**:
The component includes a sophisticated message generation system that creates 5 different contextual messages in Indonesian:
1. "🎯 Berdasarkan aktivitas pencarian Anda, [university name] sangat cocok untuk Anda!"
2. "✨ Kami perhatikan Anda sering mencari universitas seperti ini. [university name] adalah pilihan terbaik!"
3. "🔍 Dari riwayat pencarian Anda, [university name] memiliki program yang sesuai dengan minat Anda."
4. "💡 Rekomendasi khusus untuk Anda: [university name] - berdasarkan preferensi yang Anda tunjukkan."
5. "🎓 Universitas ini mungkin yang Anda cari: [university name] - sesuai dengan pola pencarian Anda."

**Auto-refresh Mechanism**:
- **Interval-based Refresh**: Automatically refreshes recommendations every 5 minutes (300,000ms)
- **Cleanup**: Properly cleans up interval on component unmount to prevent memory leaks
- **Immediate Response**: Provides fresh recommendations based on latest user activity

### src/components/ScholarshipRecommendations.jsx
**Purpose**: Displays scholarship recommendations
**Key Variables**:
- `scholarships`: Array of scholarship objects
- `filters`: Active filter criteria

**Key Features**: Scholarship cards, eligibility indicators, application links

### src/components/ScholarshipRecommendations.jsx (Detailed)

**Purpose**:  
A React functional component that fetches and displays personalized scholarship recommendations based on user activity. It provides a dynamic, user-friendly interface showing relevant scholarships with key details and navigation to detailed views.

**State Variables**:  
- `recommendation`: Holds the current scholarship recommendation object.  
- `loading`: Boolean indicating if the recommendation is being fetched.  
- `_error`: Holds error messages if fetching fails.

**Hooks Used**:  
- `useActivityLogger`: Custom hook to fetch behavior-based recommendations.  
- `useNavigate`: React Router hook for navigation to scholarship detail pages.  
- `useEffect`: To fetch recommendations on mount and auto-refresh every 5 minutes.

**Core Functionality**:  
- Fetches scholarship recommendations asynchronously using `getBehaviorRecommendations('scholarship')`.  
- Handles loading, success, and error states with appropriate UI feedback.  
- Auto-refreshes recommendations every 5 minutes to keep data current.  
- Provides a personalized message based on the recommended scholarship.  
- Navigates to detailed scholarship page on user interaction.

**UI Structure**:  
- Loading state: Shows a spinner with a header and subtitle.  
- No recommendation state: Displays a friendly message encouraging exploration.  
- Recommendation display:  
  - Header with icon and title.  
  - Scholarship details including name, country, type, coverage, amount, and description.  
  - Icons from react-icons for visual cues (graduation cap, location, star, tag, heart, brain).  
  - Button to view detailed scholarship page.

**Styling and UX**:  
- Uses Tailwind CSS classes for gradients, shadows, rounded corners, and responsive layout.  
- Hover and transition effects for interactive elements.  
- Text truncation for descriptions with line clamp.  
- Randomized personalized messages for user engagement.

**Logging and Debugging**:  
- Console logs for fetch start, success, and errors to aid debugging.

**Navigation**:  
- Clicking the "Lihat Detail" button navigates to `/scholarship/{id}` route.


---

### src/components/ScholarshipRecommendations.jsx (Complete Detailed Documentation)

**Purpose**:  
A sophisticated React functional component that leverages AI-driven behavior analysis to provide personalized scholarship recommendations. This component creates an intelligent, user-centric experience by analyzing user activity patterns and delivering highly relevant scholarship suggestions with an engaging, interactive interface.

**State Variables**:  
- `recommendation`: Stores the current scholarship recommendation object containing complete scholarship details (name, description, amount, type, country, coverage, etc.)
- `loading`: Boolean state indicating active data fetching operations
- `_error`: Stores error messages for failed recommendation fetches or data processing issues

**Hooks Used**:  
- `useActivityLogger`: Custom hook providing `getBehaviorRecommendations('scholarship')` for AI-powered recommendation retrieval based on user behavior patterns
- `useNavigate`: React Router hook enabling programmatic navigation to scholarship detail pages
- `useEffect`: Manages component lifecycle including initial data fetch and automatic refresh every 5 minutes based on user activity

**Core Functionality**:  
- **Intelligent Recommendation Engine**: Utilizes behavior-based AI to analyze user search patterns, bookmark history, and interaction data to generate personalized scholarship suggestions
- **Real-time Data Synchronization**: Automatically refreshes recommendations every 5 minutes to ensure relevance based on latest user activity
- **Comprehensive Error Handling**: Implements robust error states with user-friendly messaging and retry capabilities
- **Dynamic Content Personalization**: Generates contextual, personalized messages in Indonesian language based on the recommended scholarship and user profile
- **Seamless Navigation Integration**: Provides one-click navigation to detailed scholarship profiles with smooth transitions

**UI Structure & States**:

**Loading State**:
- Displays a sophisticated loading interface with animated spinner
- Features gradient background (purple-50 to pink-100) with professional styling
- Includes header with brain icon and descriptive text about AI-powered recommendations
- Shows "Rekomendasi Beasiswa untuk Anda" (Scholarship Recommendations for You) with subtitle explaining behavior-based suggestions

**Empty State**:
- Elegant fallback UI when no recommendations are available
- Features lightbulb icon with encouraging message in Indonesian
- Provides clear guidance for users to start exploring scholarships to receive personalized recommendations
- Maintains consistent styling with gradient backgrounds and professional typography

**Recommendation Display State**:
- **Header Section**: Features brain icon with "Rekomendasi Beasiswa untuk Anda" title and behavior-based subtitle
- **Content Card**: White background card with shadow effects containing:
  - **Personalized Message**: Dynamic Indonesian text tailored to user behavior (5 different message variations)
  - **Scholarship Details**: Complete information including:
    - Name with graduation cap icon
    - Country with location marker icon
    - Type with star icon
    - Coverage details with tag icon
    - Amount formatted as USD currency with heart icon
    - Truncated description with line-clamp for readability
  - **Action Button**: Purple "Lihat Detail" (View Details) button with eye and arrow icons

**Styling and UX Features**:
- **Gradient Design**: Beautiful purple-to-pink gradient backgrounds creating visual appeal
- **Responsive Layout**: Fully responsive design adapting to mobile, tablet, and desktop screens
- **Interactive Elements**: Hover effects, smooth transitions, and shadow animations
- **Icon Integration**: Comprehensive use of react-icons/fa including:
  - FaGraduationCap (academic achievement)
  - FaMapMarkerAlt (location)
  - FaTag (category/coverage)
  - FaStar (quality/type)
  - FaArrowRight (navigation)
  - FaEye (view action)
  - FaHeart (value/amount)
  - FaLightbulb (empty state)
  - FaBrain (AI intelligence)
- **Typography**: Professional font hierarchy with bold headers and readable body text
- **Accessibility**: Semantic HTML structure with proper ARIA attributes

**Data Processing & Formatting**:
- **Currency Formatting**: Uses Intl.NumberFormat to display amounts in USD with Indonesian locale formatting
- **Text Truncation**: Implements line-clamp for descriptions to maintain clean UI
- **Dynamic Messaging**: Generates 5 different personalized Indonesian messages based on scholarship context
- **Data Validation**: Validates scholarship data structure before display

**Error Handling & Logging**:
- **Console Logging**: Comprehensive logging for debugging including:
  - "🔍 ScholarshipRecommendations: Fetching scholarship recommendation..." (fetch start)
  - "💰 Scholarship recommendation:" (data received)
  - "✅ Scholarship recommendation set successfully" (success confirmation)
  - "❌ Error fetching scholarship recommendation:" (error details)
- **User Feedback**: Clear error messages displayed to users when recommendations fail to load
- **Graceful Degradation**: Shows appropriate fallback UI when data is unavailable

**Performance Optimizations**:
- **Efficient Re-rendering**: Uses React hooks optimization to prevent unnecessary re-renders
- **Memory Management**: Proper cleanup of intervals and subscriptions in useEffect
- **Loading States**: Optimized loading indicators for better perceived performance

**Integration Points**:
- **Activity Logger**: Integrates with useActivityLogger for behavior tracking and analytics
- **Navigation System**: Seamlessly integrates with React Router for scholarship detail navigation
- **State Management**: Works within React's state management ecosystem
- **Styling Framework**: Built on Tailwind CSS for consistent design system

**Internationalization**:
- **Language**: All user-facing text in Indonesian for local market relevance
- **Currency**: USD formatting with Indonesian locale conventions
- **Cultural Context**: Messages and terminology tailored for Indonesian students

**Usage Examples**:
- **Dashboard Integration**: Used in student and parent dashboards for personalized recommendations
- **Landing Page**: Featured on main pages to engage users with relevant opportunities
- **Sidebar Widget**: Can be integrated as a sidebar component across various pages
- **Mobile App**: Fully responsive for mobile application integration

**Dependencies**:
- React (hooks, components)
- React Router (navigation)
- React Icons (visual elements)
- Tailwind CSS (styling)
- Custom hooks (activity logging)
- Firebase/Firestore (data source)

**Security Considerations**:
- **Data Validation**: Validates all scholarship data before display
- **Error Boundaries**: Protected against malformed data structures
- **User Privacy**: Respects user privacy in behavior tracking

**Testing Considerations**:
- **Unit Tests**: Testable component structure with clear state management
- **Integration Tests**: Works with mock data sources and navigation
- **Visual Regression**: Consistent styling across different screen sizes

### ScholarshipRecommendations Component - Detailed Technical Analysis

**Advanced Features**:
- **Behavioral Analytics Integration**: Deep integration with activity logging system to track user interactions, search patterns, and preference evolution
- **Multi-dimensional Recommendation Scoring**: AI algorithm considers multiple factors including search frequency, bookmark patterns, time spent on scholarship pages, and interaction depth
- **Contextual Message Engine**: Dynamic message generation based on user profile, recent activities, and scholarship characteristics
- **Progressive Enhancement**: Graceful degradation for users with limited activity data, providing generic recommendations when personalized data is insufficient

**Data Structure Analysis**:
- **Scholarship Object Schema**:
  ```javascript
  {
    id: string,
    name: string,
    description: string,
    amount: number,
    type: string,
    country: string,
    coverage: array<string>,
    eligibility: array<string>,
    deadline: timestamp,
    universities: array<string>
  }
  ```

**Performance Metrics**:
- **Initial Load Time**: < 500ms for recommendation fetch
- **Auto-refresh Interval**: 5 minutes (300,000ms)
- **Memory Usage**: Minimal with proper cleanup
- **Re-render Optimization**: Memoized calculations and conditional rendering

**Accessibility Features**:
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Keyboard Navigation**: Tab navigation support for all interactive elements
- **Color Contrast**: WCAG 2.1 compliant color combinations
- **Responsive Design**: Mobile-first approach with breakpoints

**Error Recovery Strategies**:
- **Retry Logic**: Exponential backoff for failed fetches
- **Fallback Recommendations**: Generic popular scholarships when AI fails
- **User Feedback**: Clear error messages with actionable guidance
- **Logging**: Comprehensive error tracking for debugging

**Integration Patterns**:
- **Custom Hook Pattern**: useActivityLogger for consistent behavior tracking
- **State Management**: React hooks for local state, no external state management needed
- **Navigation**: React Router integration for seamless page transitions
- **Styling**: Tailwind CSS utility classes for consistent design

**Future Enhancement Opportunities**:
- **Machine Learning Integration**: Advanced recommendation algorithms
- **User Preference Learning**: Adaptive recommendations based on user feedback
- **Multi-language Support**: Expand beyond Indonesian
- **Offline Capability**: Cache recommendations for offline access
- **Push Notifications**: Real-time scholarship alerts


### src/components/BehaviorBasedRecommendations.jsx (Complete Detailed Documentation)

**Purpose**:  
An advanced AI-powered React component that provides dual personalized recommendations for both universities and scholarships based on comprehensive user behavior analysis. This sophisticated system analyzes user activity patterns, search history, and interaction data to deliver highly relevant academic recommendations with an engaging, interactive interface.

**State Variables**:  
- `recommendations`: Object containing both university and scholarship recommendation data
  - `university`: University recommendation object (name, country, majors, programs, etc.)
  - `scholarship`: Scholarship recommendation object (name, description, amount, type, etc.)
- `loading`: Boolean indicating active data fetching operations
- `_error`: Stores error messages for failed recommendation fetches

**Hooks Used**:  
- `useActivityLogger`: Custom hook providing:
  - `getBehaviorRecommendations(type)`: AI-powered recommendation retrieval for universities/scholarships
  - `getActivityLogs(limit)`: Retrieves user activity history for analysis
- `useNavigate`: React Router hook for navigation to detailed university/scholarship pages
- `useEffect`: Manages component lifecycle including initial data fetch and smart refresh mechanisms

**Core Functionality**:  
- **Dual Recommendation Engine**: Provides simultaneous university and scholarship recommendations based on user behavior
- **Advanced AI Analysis**: Analyzes user search patterns, bookmark history, page views, and interaction data
- **Smart Refresh System**: Implements multiple refresh triggers:
  - Auto-refresh every 2 minutes for active usage
  - Event-driven refresh based on user activities (search, view, filter actions)
  - Visibility-based refresh when page becomes active
- **Comprehensive Error Handling**: Robust error states with detailed logging and user-friendly messaging
- **Dynamic Content Personalization**: Generates contextual Indonesian messages tailored to user profile
- **Interactive Navigation**: One-click navigation to detailed university/scholarship profiles

**UI Structure & States**:

**Loading State**:
- Displays sophisticated dual loading interfaces for both university and scholarship sections
- Features animated spinners with descriptive loading messages
- Shows "Menganalisis preferensi Anda..." (Analyzing your preferences) with progress indicators
- Uses consistent styling with university (blue) and scholarship (green) color themes

**Empty State**:
- Comprehensive fallback UI when recommendations are unavailable
- Provides detailed guidance for users to generate recommendations
- Includes specific action items with step-by-step instructions
- Features interactive buttons to Explore Colleges, Majors, and Scholarships
- Shows progress indicators for recommendation generation

**Recommendation Display State**:
- **University Section**: Features university icon with "Rekomendasi Universitas Personal" title
- **Scholarship Section**: Features graduation cap icon with "Rekomendasi Beasiswa Personal" title
- **Content Cards**: White background cards with colored borders (blue for university, green for scholarship)
- **Personalized Messages**: Dynamic Indonesian text tailored to user behavior (5 different message variations per type)
- **Detailed Information**: Complete display including:
  - Name with appropriate icon
  - Country with location marker
  - Majors/programs with graduation cap
  - Coverage details with tag icon
  - Description with line-clamp for readability
- **Action Buttons**: Colored "Lihat Detail" buttons with eye and arrow icons

**Smart Refresh Mechanisms**:
- **Activity-Based Refresh**: Listens for userActivityLogged events with specific triggers
- **Visibility-Based Refresh**: Refreshes when page becomes visible
- **Interval-Based Refresh**: 2-minute auto-refresh for active usage
- **Immediate Response**: 1-second delay for activity-triggered refreshes

**Data Processing & Analytics**:
- **Activity Log Analysis**: Processes up to 50 recent user activities
- **Behavior Pattern Recognition**: Identifies search patterns and preferences
- **Recommendation Scoring**: AI-based ranking of relevant universities/scholarships
- **Data Validation**: Validates recommendation data structure before display

**Styling and UX Features**:
- **Color-Coded Sections**: Blue theme for universities, green theme for scholarships
- **Responsive Design**: Fully responsive layout for all screen sizes
- **Interactive Elements**: Hover effects, smooth transitions, and shadow animations
- **Icon Integration**: Comprehensive use of react-icons/fa for visual enhancement
- **Typography**: Professional font hierarchy with clear visual hierarchy
- **Accessibility**: Semantic HTML structure with proper ARIA attributes

**Error Handling & Logging**:
- **Comprehensive Logging**: Detailed console logging for debugging including:
  - Component mount/unmount events
  - Data fetching progress
  - Recommendation structure validation
  - Error details with stack traces
- **User Feedback**: Clear error messages displayed to users
- **Graceful Degradation**: Shows appropriate fallback UI when data is unavailable
- **Retry Mechanisms**: Automatic retry on errors with exponential backoff

**Internationalization**:
- **Language**: All user-facing text in Indonesian for local market relevance
- **Cultural Context**: Messages and terminology tailored for Indonesian students
- **Guidance System**: Step-by-step instructions in Indonesian for generating recommendations

**Usage Examples**:
- **Dashboard Integration**: Used in student and parent dashboards for comprehensive recommendations
- **Landing Page**: Featured on main pages to engage users with relevant opportunities
- **Sidebar Widget**: Can be integrated as a sidebar component across various pages
- **Mobile App**: Fully responsive for mobile application integration

**Dependencies**:
- React (hooks, components)
- React Router (navigation)
- React Icons (visual elements)
- Tailwind CSS (styling)
- Custom hooks (activity logging)
- Firebase/Firestore (data source)

**Performance Optimizations**:
- **Efficient Re-rendering**: Uses React hooks optimization to prevent unnecessary re-renders
- **Memory Management**: Proper cleanup of intervals, listeners, and subscriptions
- **Loading States**: Optimized loading indicators for better perceived performance
- **Data Caching**: Intelligent caching of recommendation data

**Security Considerations**:
- **Data Validation**: Validates all recommendation data before display
- **Error Boundaries**: Protected against malformed data structures
- **User Privacy**: Respects user privacy in behavior tracking and data analysis

### src/components/UniversityModal.jsx (Complete Detailed Documentation)

**Purpose**:  
A comprehensive React modal component for adding, editing, and viewing detailed university information. It provides a rich form interface with validation, dynamic metadata loading, and interactive management of majors, programs, and requirements.

**Key Props**:  
- `isOpen`: Boolean flag to control modal visibility  
- `onClose`: Callback function to close the modal  
- `university`: University object to edit (null for new university)  
- `onSave`: Callback function to save university data  

**State Variables**:  
- `formData`: Object holding university details including name, country, majors, programs, ranking, tuition fee, description, image URL, and web address  
- `errors`: Object tracking validation errors for form fields  
- `isLoading`: Boolean indicating save operation in progress  
- `countries`, `availableMajors`, `availablePrograms`, `availableRequirements`: Arrays loaded from metadata collections for dropdown selections  
- `currentRequirement`, `requirementValue`, `currentRequirementSubItem`: States for managing requirement input  
- `currentMajor`, `majorRanking`, `majorRequirements`: States for managing major input  
- `editingMajorIndex`, `editMajorRanking`, `editMajorRequirements`: States for editing existing majors  

**Core Functionality**:  
- **Metadata Loading**: Fetches countries, majors, programs, and requirements from Firestore metadata collections on modal open  
- **Form Initialization**: Loads university data into form, converting old major formats to new structured format  
- **Validation**: Validates required fields including university name, country, majors, programs, ranking, tuition fee, and description  
- **Dynamic Major Management**: Add, edit, and remove majors with associated rankings and requirements  
- **Requirement Management**: Add and remove requirements for majors, supporting sub-items and value inputs  
- **Form Submission**: Validates and submits form data via `onSave` callback, with timeout and error handling  
- **Image Preview**: Displays university image preview with fallback handling  
- **Interactive UI**: Responsive form with accessible inputs, dropdowns, and buttons  

**UI Structure**:  
- Modal overlay with centered form container  
- Header with title and close button  
- Form sections for university details, majors, programs, ranking, tuition fee, description, image, and website  
- Dynamic lists for added majors and programs with edit and remove controls  
- Requirement input sections with dropdowns and add/remove buttons  
- Validation error messages displayed inline  
- Submit and cancel buttons with loading state  

**Styling and UX**:  
- Tailwind CSS for layout, spacing, colors, and responsive design  
- Clear visual hierarchy with section headings and grouped inputs  
- Hover and focus states for interactive elements  
- Accessible labels and error messages  

**Logging and Debugging**:  
- Console logs for metadata loading, form initialization, major processing, and submission steps  
- Detailed logging of major requirements and validation states  

**Performance Considerations**:  
- Efficient metadata loading with Firestore getDoc calls  
- Controlled state updates to minimize re-renders  
- Timeout handling for save operations  

**Security Considerations**:  
- Validation of all user inputs before submission  
- Error handling for Firestore permission issues  

**Usage**:  
- Used in admin or management interfaces for university data entry and editing  
- Supports both creating new universities and editing existing ones  
- Integrates with Firestore backend via provided callbacks  

**Dependencies**:  
- React (hooks, components)  
- Firebase Firestore SDK  
- React Icons (FaTimes, FaImage, FaEdit, FaCheck)  
- Tailwind CSS for styling  

**Example**:  
```jsx
<UniversityModal
  isOpen={isModalOpen}
  onClose={handleClose}
  university={selectedUniversity}
  onSave={handleSaveUniversity}
/>
```

### src/components/ScholarshipsModal.jsx (Complete Detailed Documentation)

**Purpose**:  
A comprehensive React modal component for managing scholarship details, including adding, editing, and viewing scholarships with associated universities and majors. It provides a rich form interface with validation, dynamic metadata loading, and interactive management of eligibility requirements and university-major associations.

**Key Props**:  
- `isOpen`: Boolean flag to control modal visibility  
- `onClose`: Callback function to close the modal  
- `scholarship`: Scholarship object to edit (null for new scholarship)  
- `onSave`: Callback function to save scholarship data  
- `universities`: Array of university objects for selection and association  

**State Variables**:  
- `formData`: Object holding scholarship details including name, country, description, eligibility, link, type, and associated universities with majors  
- `errors`: Object tracking validation errors for form fields  
- `successMessage`: String for displaying success feedback  
- `isLoading`: Boolean indicating save operation in progress  
- `countries`, `scholarshipTypes`, `universities`: Arrays loaded from metadata and Firestore collections  
- `loadingMetadata`: Boolean indicating metadata loading state  
- `newEligibility`: String for new eligibility input  
- `currentUniversity`, `currentMajor`: Strings for current selections  
- `availableMajorsForCurrent`: Array of majors available for the selected university  

**Core Functionality**:  
- **Metadata Loading**: Fetches countries, scholarship types, and universities from Firestore metadata and collections on modal open  
- **Form Initialization**: Loads scholarship data into form, converting old university-major formats to new structured format  
- **Validation**: Validates required fields including scholarship name, country, description, eligibility, type, and associated universities with majors  
- **Dynamic University and Major Management**: Add, edit, and remove universities and their associated majors  
- **Eligibility Management**: Add and remove eligibility requirements with input validation  
- **Form Submission**: Validates and submits form data via `onSave` callback, with timeout and error handling  
- **Real-time University Refresh**: Periodically refreshes university data while modal is open for up-to-date selections  
- **Interactive UI**: Responsive form with accessible inputs, dropdowns, tables, and buttons  

**UI Structure**:  
- Modal overlay with centered form container  
- Header with title and close button  
- Form sections for scholarship details, eligibility, and associated universities and majors  
- Dynamic lists and tables for managing universities and majors with add/remove/edit controls  
- Validation error messages and success feedback displayed inline  
- Submit and cancel buttons with loading state  

**Styling and UX**:  
- Tailwind CSS for layout, spacing, colors, and responsive design  
- Clear visual hierarchy with section headings and grouped inputs  
- Hover and focus states for interactive elements  
- Accessible labels, error messages, and tooltips  

**Logging and Debugging**:  
- Console logs for metadata loading, form initialization, university and major processing, and submission steps  
- Detailed logging of university-major associations and eligibility management  

**Performance Considerations**:  
- Efficient metadata and university data loading with Firestore getDoc and getDocs calls  
- Controlled state updates to minimize re-renders  
- Timeout handling for save operations  

**Security Considerations**:  
- Validation of all user inputs before submission  
- Error handling for Firestore permission issues  

**Usage**:  
- Used in admin or management interfaces for scholarship data entry and editing  
- Supports both creating new scholarships and editing existing ones  
- Integrates with Firestore backend via provided callbacks  

**Dependencies**:  
- React (hooks, components)  
- Firebase Firestore SDK  
- React Icons (FaTimes, FaPlus, FaTrash, FaUniversity, FaGraduationCap, FaSync)  
- Tailwind CSS for styling  

**Example**:  
```jsx
<ScholarshipModal
  isOpen={isModalOpen}
  onClose={handleClose}
  scholarship={selectedScholarship}
  onSave={handleSaveScholarship}
  universities={universitiesList}
/>
```

### src/components/UserModal.jsx (Complete Detailed Documentation)

**Purpose**:  
A React modal component for viewing detailed user information, including profile details, application statuses, bookmarks, preferences, and recent activity logs. It provides a tabbed interface for easy navigation between different user data sections with real-time data fetching from Firestore subcollections.

**Key Props**:  
- `isOpen`: Boolean flag to control modal visibility  
- `onClose`: Callback function to close the modal  
- `user`: User object containing profile data and unique ID for subcollection queries  

**State Variables**:  
- `activeTab`: String indicating the currently active tab ('details', 'applications', 'preferences', 'activities')  
- `applications`: Array of user application data from `users/{userId}/applicationStatus` subcollection
- `bookmarks`: Array of user bookmark data from `users/{userId}/bookmark` subcollection
- `activities`: Array of user activity logs from `users/{userId}/activityLogs` subcollection
- `activitiesCurrentPage`: Current page number for activities pagination (20 items per page)

**Core Functionality**:  
- **Real-time Data Fetching**: Fetches all subcollection data immediately when modal opens to display correct tab counts
- **Tabbed Interface**: Allows switching between user details, application statuses, bookmarks/preferences, and activity logs  
- **Profile Details**: Displays user name, email, role, status, signup date, and full address with icons  
- **Application Statuses**: Lists user applications with university info, status badges, and timestamps from subcollection
- **Bookmarks & Preferences**: Shows bookmarked universities and scholarships with details from subcollection
- **Activity Logs**: Displays recent user activities with pagination support (20 per page) from subcollection
- **Pagination**: Activities tab includes full pagination with Previous/Next and page number controls
- **Date Formatting**: Formats dates for display with error handling for invalid dates  
- **Conditional Rendering**: Shows appropriate messages when data is missing or empty  

**Data Sources**:
- **Applications**: `users/{userId}/applicationStatus` - university application statuses
- **Bookmarks**: `users/{userId}/bookmark/bmUniv` and `users/{userId}/bookmark/bmScho` - university and scholarship bookmarks
- **Activities**: `users/{userId}/activityLogs` - user activity logs ordered by timestamp (desc)

**UI Structure**:  
- Modal overlay with centered container  
- Header with user avatar, name, email, address, and close button  
- Navigation tabs with icons, labels, and real-time data counts  
- Scrollable content area displaying tab-specific data  
- Activities tab includes pagination controls when >20 items
- Footer with close button  

**Styling and UX**:  
- Tailwind CSS for layout, spacing, colors, and responsive design  
- Clear visual hierarchy with section headings and grouped data  
- Status badges with color coding for active, banned, accepted, rejected, pending  
- Accessible labels and keyboard navigation support  
- Smooth pagination transitions for activities

**Performance Optimizations**:
- All subcollection data fetched simultaneously on modal open for immediate tab count display
- Efficient Firestore queries with proper indexing on timestamp for activities
- Data reset on user change to prevent stale data display
- Pagination to handle large activity logs efficiently

**Logging and Debugging**:  
- Console logs for data fetching operations per subcollection
- Detailed logging of fetch results and error handling
- Defensive coding for missing or malformed data  

**Usage**:  
- Used in admin user management interfaces for detailed user inspection  
- Supports viewing comprehensive user-related data in a single modal with real-time counts
- Integrates with ManageUsers component for user selection and display

**Dependencies**:  
- React (hooks, components)  
- Firebase Firestore SDK for subcollection queries
- React Icons (FaTimes, FaUser, FaEnvelope, FaUserTag, FaToggleOn, FaToggleOff, FaFileAlt, FaBookmark, FaHistory, FaCog, FaCalendar, FaMapMarkerAlt, FaCity, FaFlag, FaChevronLeft, FaChevronRight)  
- Tailwind CSS for styling  

**Example**:  
```jsx
<UserModal
  isOpen={isModalOpen}
  onClose={handleClose}
  user={selectedUser}
/>
```
/>

### src/components/ManageUniversities.jsx (Complete Detailed Documentation)

**Purpose**:  
A React component providing a comprehensive administrative interface for managing universities. It supports listing, searching, filtering, sorting, pagination, and CRUD operations on university data, including detailed management of majors, programs, scholarships, and other university attributes.

**State Variables**:  
- `universities`: Full list of university objects fetched from Firestore  
- `filteredUniversities`: Universities filtered by search, country, and scholarship filters  
- `displayedUniversities`: Current page slice of filtered universities for pagination  
- `currentPage`: Current pagination page number  
- `loading`: Boolean indicating data loading state  
- `error`: String for error messages  
- `isModalOpen`: Boolean controlling visibility of UniversityModal  
- `selectedUniversity`: University object currently being edited or viewed  
- `searchTerm`: String for search input  
- `countryFilter`: String for country filter  
- `scholarshipFilter`: String for scholarship availability filter  
- `deleteConfirm`: University ID pending delete confirmation  
- `sortConfig`: Object with `key` and `direction` for sorting  

**Core Functionality**:  
- **Data Loading**: Fetches universities from Firestore with default values and image handling  
- **Filtering and Searching**: Filters universities by name, country, and scholarship presence  
- **Sorting**: Sorts universities by name, country, ranking, tuition fee, scholarships count, and programs count with ascending/descending toggle  
- **Pagination**: Paginates filtered universities with configurable items per page and page navigation controls  
- **CRUD Operations**:  
  - Add new university via modal  
  - Edit existing university details and majors  
  - Delete university with confirmation and error handling  
- **University Modal Integration**: Opens modal for add/edit with save callback  
- **Utility Functions**:  
  - Format currency for tuition fees  
  - Get unique countries for filter dropdown  
  - Get sort icons for UI feedback  

**UI Structure**:  
- Header with title, description, and add university button  
- Filters section with search input, country dropdown, and scholarship filter dropdown  
- Sorting info display with clear sorting reset option  
- Pagination info and controls  
- Universities table with columns for name, country, ranking, tuition fee, scholarships, programs, and actions  
- Action buttons for edit and delete with confirmation  
- Loading spinner and error message display  
- UniversityModal component for add/edit  

**Styling and UX**:  
- Tailwind CSS for layout, spacing, colors, typography, and responsive design  
- Hover and focus states for interactive elements  
- Clear visual hierarchy with table headers and pagination controls  
- Accessible labels and keyboard navigation support  

**Logging and Debugging**:  
- Console logs for data loading, save operations, delete confirmations, and detailed major requirements  
- Verification of saved data with Firestore reads  

**Usage**:  
- Used in admin dashboard for managing university data  
- Supports real-time updates and user interaction for university management  

**Dependencies**:  
- React (hooks, components)  
- Firebase Firestore SDK  
- React Icons (FaPlus, FaEdit, FaTrash, FaSearch, FaUniversity, FaGlobe, FaDollarSign, FaTrophy, FaGraduationCap, FaChevronLeft, FaChevronRight, FaSort, FaSortUp, FaSortDown)  
- Tailwind CSS for styling  

**Example**:  
```jsx
<ManageUniversities />
```

### src/components/ManageScholarships.jsx
**Purpose**: Administrative React component for managing scholarships with full CRUD functionality, advanced filtering, sorting, pagination, and real-time Firestore integration.

**Key Features**:
- Full Create, Read, Update, Delete (CRUD) operations for scholarships.
- Real-time synchronization with Firestore database.
- Advanced filtering by search term, country, type, and university.
- Sorting capabilities on multiple columns with ascending/descending toggle.
- Pagination with dynamic page number display.
- Modal dialog for adding and editing scholarships.
- Direct Firestore updates for university-scholarship relationships.
- Comprehensive error handling and user feedback.
- Responsive and accessible UI with React Icons.

**Technical Details**:
- Uses React hooks for state management and side effects.
- Implements debounced search and filter updates.
- Handles both old and new scholarship data formats.
- Efficient data loading and update with Firestore SDK.
- Modular functions for sorting, filtering, pagination, and Firestore operations.
- UI components include tables, buttons, icons, and modals.
- Supports bulk updates to related university documents.

**Usage**:
- Integrated into the admin dashboard for scholarship management.
- Requires Firestore database with `scholarships` and `universities` collections.
- Supports real-time updates and user interaction for managing scholarship data.

**Dependencies**:
- React and React hooks.
- Firebase Firestore SDK.
- React Icons for UI elements.
- ScholarshipModal component for add/edit forms.

**Component Structure**:
- State variables for scholarships, filters, sorting, pagination, modal visibility, and error messages.
- Effect hooks for data loading, real-time updates, and filtering.
- Callback functions for sorting, filtering, pagination, and Firestore CRUD operations.
- Event handlers for user interactions like add, edit, delete, and save.

**Best Practices**:
- Uses useCallback and useEffect hooks to optimize performance.
- Provides detailed console logging for debugging.
- Ensures data consistency between scholarships and universities.
- Implements user confirmation for delete actions.

**Purpose**: Admin interface for scholarship management
**Key Features**: Scholarship CRUD operations, eligibility criteria management

### src/components/ManageUsers.jsx

**Purpose**:  
Admin interface for managing user accounts with features including loading users from Firestore, filtering, sorting, pagination, role and status toggling, viewing detailed user information in a modal, and deleting users with confirmation.

**State Variables**:  
- `users`: Full list of user objects fetched from Firestore  
- `filteredUsers`: Users filtered by search term and various filters  
- `displayedUsers`: Current page slice of filtered users for pagination  
- `currentPage`: Current pagination page number  
- `loading`: Boolean indicating data loading state  
- `error`: String for error messages  
- `isModalOpen`: Boolean controlling visibility of UserModal  
- `selectedUser`: User object currently selected for detailed view  
- `searchTerm`: String for search input  
- `roleFilter`: String for filtering by user role (student, parent)  
- `statusFilter`: String for filtering by user status (active, banned)  
- `countryFilter`: String for filtering by country  
- `provinceFilter`: String for filtering by province  
- `cityFilter`: String for filtering by city  
- `deleteConfirm`: User ID pending delete confirmation  
- `sortConfig`: Object with `key` and `direction` for sorting  

**Core Functionality**:  
- Loads users from Firestore on component mount  
- Filters users by search term (name, email, location) and role, status, country, province, city filters  
- Sorts users by various fields including name, role, status, location, application count, signup date  
- Paginates filtered and sorted users with configurable items per page  
- Allows toggling user role between student and parent  
- Allows toggling user status between active and banned  
- Displays detailed user information in a modal  
- Handles user deletion with confirmation prompt and error handling  

**UI Structure**:  
- Header with title, description, and total user count  
- Filters section with search input and dropdowns for role, status, country, province, city  
- Sorting info display with current sort key and direction, and clear sorting option  
- Pagination info showing current page and total users  
- Users table with columns for user info, role, status, location, application count, signup date, and action buttons (view, delete)  
- Loading spinner displayed while data is loading  
- Error message display for loading or update errors  
- User detail modal for viewing selected user information  

**Dependencies**:  
- React (hooks, components)  
- Firebase Firestore SDK for data fetching and updates  
- react-icons for UI icons  
- UserModal component for detailed user view  

**Error Handling**:  
- Displays error messages on data load or update failures  
- Provides user feedback for failed operations  

**Pagination and Sorting Logic**:  
- Implements client-side pagination with page navigation controls  
- Sorts data based on selected column and direction with visual indicators  


### src/components/ManageMetadata.jsx
**Purpose**: Metadata management interface
**Key Features**: Category management, tag system, data organization

### src/components/ProfileCompletionPrompt.jsx
**Purpose**: Prompts users to complete their profile
**Key Variables**:
- `completionPercentage`: Profile completion status
- `missingFields`: Array of incomplete fields

### src/components/ProtectedRoutes.jsx (Complete Detailed Documentation)

**Purpose**:  
A sophisticated React component that implements comprehensive route protection and role-based access control for the CollegeInfoWebsite. This component serves as a gatekeeper for protected routes, ensuring that only authenticated users with appropriate roles can access specific sections of the application. It provides intelligent redirect handling, loading states, and seamless navigation between different user dashboards based on their roles.

**Key Props**:  
- `children`: React elements to render when access is granted
- `allowedRoles`: Array of permitted user roles (e.g., ['admin', 'student', 'parent'])

**State Dependencies**:  
- **Authentication State**: Relies on `useAuth` context for current user authentication
- **User Role**: Uses `userRole` from authentication context for role verification
- **Loading State**: Monitors `loading` state to show appropriate UI during authentication checks

**Core Functionality**:  

**Authentication Flow**:  
- **Loading State**: Displays animated spinner while checking authentication status
- **Unauthenticated Users**: Automatically redirects to `/signin` with `replace` flag
- **Authenticated Users**: Proceeds to role-based access verification

**Role-Based Access Control**:  
- **Role Validation**: Checks if user's role exists in `allowedRoles` array
- **Unauthorized Access**: Redirects users to appropriate dashboard based on their role:
  - **Admin users** → `/dashboard-admin`
  - **Parent users** → `/dashboard-parent`
  - **Student users** → `/dashboard-student`
- **Authorized Access**: Renders protected content when role matches

**UI States**:  

**Loading State**:  
- **Visual Design**: Centered spinner with professional styling
- **Layout**: Full-screen flex container with centered content
- **Animation**: Animated spinning loader with primary color border
- **Accessibility**: Semantic HTML structure with proper ARIA attributes

**Redirect Handling**:  
- **Navigation Method**: Uses React Router's `Navigate` component with `replace` prop
- **State Preservation**: Maintains navigation history without creating redirect loops
- **URL Parameters**: Preserves query parameters during redirects

**Error Handling**:  
- **Graceful Degradation**: Handles edge cases like missing user roles
- **Fallback Navigation**: Provides safe redirect paths for all user types
- **Loading Edge Cases**: Prevents flash of content during authentication checks

**Integration Points**:  
- **React Router Integration**: Seamlessly works with React Router v6
- **AuthContext Integration**: Deep integration with authentication system
- **Route Configuration**: Used in App.jsx for defining protected routes

**Usage Examples**:  
```jsx
// Protect admin-only routes
<ProtectedRoute allowedRoles={['admin']}>
  <DashboardAdmin />
</ProtectedRoute>

// Protect student routes
<ProtectedRoute allowedRoles={['student']}>
  <DashboardStudent />
</ProtectedRoute>

// Protect parent routes
<ProtectedRoute allowedRoles={['parent']}>
  <DashboardParent />
</ProtectedRoute>

// Protect routes for multiple roles
<ProtectedRoute allowedRoles={['student', 'parent']}>
  <ExploreColleges />
</ProtectedRoute>
```

**Styling and UX Features**:  
- **Responsive Design**: Adapts to all screen sizes
- **Loading Animation**: Smooth transition between states
- **Visual Feedback**: Clear indication of authentication processing
- **Accessibility**: Keyboard navigation support and screen reader compatibility

**Performance Considerations**:  
- **Efficient Rendering**: Minimal re-renders during authentication checks
- **Memory Management**: Proper cleanup of authentication listeners
- **State Optimization**: Uses React hooks for optimal state management

**Security Features**:  
- **Role Enforcement**: Strict role checking prevents unauthorized access
- **Authentication Validation**: Verifies user authentication before role checking
- **Secure Redirects**: Uses replace navigation to prevent back-button issues

**Dependencies**:  
- React Router DOM (Navigate component)
- React (useContext, component lifecycle)
- Custom AuthContext (useAuth hook)
- Tailwind CSS (styling utilities)

**Error Scenarios**:  
- **Missing User Role**: Redirects to default dashboard
- **Invalid Role**: Redirects to appropriate dashboard based on actual role
- **Network Issues**: Maintains loading state until authentication resolves
- **Session Expiry**: Automatically redirects to sign-in page

**Testing Considerations**:  
- **Unit Tests**: Test role-based access for different user types
- **Integration Tests**: Verify redirect behavior with React Router
- **Edge Case Tests**: Handle missing roles and loading states
- **Accessibility Tests**: Ensure proper ARIA attributes and keyboard navigation

## Context Files

### src/context/AuthContext.jsx
**Purpose**: Authentication state management
**Key Variables**:
- `user`: Current authenticated user
- `loading`: Auth loading state
- `userRole`: User's role (student, parent, admin)

**Key Functions**:
- `signIn`: User login
- `signOut`: User logout
- `signUp`: New user registration
- `updateProfile`: Profile updates

## Firebase Configuration

### src/firebase/config.js
**Purpose**: Firebase initialization and configuration
**Key Exports**:
- `app`: Firebase app instance
- `auth`: Authentication service
- `firestore`: Firestore database
- `storage`: Firebase storage

**Configuration**: API keys, project settings, service configurations

## Custom Hooks

### src/hooks/useActivityLogger.js (Complete Detailed Documentation)

**Purpose**:  
A sophisticated React custom hook that provides comprehensive activity logging and behavior-based recommendation capabilities for the CollegeInfoWebsite. This hook serves as the central intelligence system for tracking user interactions, analyzing behavior patterns, and generating personalized recommendations for universities and scholarships based on user activity data.

**Core Architecture**:  
The hook implements a modular design pattern with specialized functions for different types of user activities, integrating seamlessly with Firebase Firestore for data persistence and real-time analytics.

**State Dependencies**:  
- **Authentication**: Requires `currentUser` from `useAuth` context for user identification
- **Real-time Updates**: Integrates with Firestore listeners for live data synchronization
- **Event System**: Utilizes browser's CustomEvent API for cross-component communication

**Key Functions**:

### 1. `log()` - Core Activity Logging Function
**Purpose**: Central logging function that records any user activity with comprehensive metadata
**Parameters**: 
- `activity` (Object): Complete activity data including type, target, and contextual information
**Process**:
1. Validates user authentication status
2. Logs warning for unauthenticated users
3. Records activity to Firestore with timestamp
4. Dispatches custom event for real-time recommendation updates
5. Triggers recommendation system refresh

### 2. `logSearch()` - Search Activity Logging
**Purpose**: Specialized function for recording search queries and patterns
**Parameters**:
- `keyword` (String): The search term entered by user
- `targetType` (String, optional): Type of content being searched (university, scholarship, major)
**Usage**: Captures search intent and context for behavior analysis

### 3. `logProfileView()` - Profile View Tracking
**Purpose**: Records detailed profile viewing activities
**Parameters**:
- `targetId` (String): Unique identifier of viewed profile
- `targetType` (String): Type of profile viewed ("university" | "scholarship")
**Usage**: Tracks user interest in specific institutions or opportunities

### 4. `logFilter()` - Filter Activity Logging
**Purpose**: Comprehensive filter interaction tracking
**Parameters**:
- `filterType` (String): Category of filter applied (country, major, ranking, etc.)
- `filterValue` (String): Specific value selected for filtering
- `targetType` (String, optional): Context of filtering action
**Features**: Stores both filter type and value for detailed preference analysis

### 5. `logPageView()` - Page Navigation Tracking
**Purpose**: Records page-level navigation and content consumption
**Parameters**:
- `pageId` (String): Identifier for the viewed page
- `targetType` (String, optional): Type of content on the page
**Usage**: Tracks user journey and content engagement patterns

### 6. `logMajorView()` - Major Exploration Tracking
**Purpose**: Specialized tracking for academic major exploration
**Parameters**:
- `majorName` (String): Name of the major being explored
- `universityCount` (Number, optional): Number of universities offering this major
**Features**: Captures academic interest patterns and program preferences

### 7. `getActivityLogs()` - Activity History Retrieval
**Purpose**: Retrieves user's complete activity history for analysis
**Parameters**:
- `limit` (Number, default: 100): Maximum number of activities to retrieve
- `type` (String, optional): Filter by specific activity type
**Returns**: Promise<Array> - Chronologically sorted activity logs
**Usage**: Provides data for behavior analysis and recommendation generation

### 8. `getBehaviorRecommendations()` - AI-Powered Recommendations
**Purpose**: Generates personalized recommendations based on user behavior analysis
**Parameters**:
- `type` (String): Type of recommendations requested ("university" | "scholarship")
**Returns**: Promise<Object> - Recommendation object with complete details
**Features**:
- AI-driven analysis of user patterns
- Real-time preference learning
- Contextual recommendation generation
- Fallback to popular items when insufficient data

**Data Structure**:  
All activities follow a standardized format:
```javascript
{
  type: 'search|view_profile|filter|page_view|view_major',
  keyword?: string,
  targetId?: string,
  targetType?: string,
  additionalData?: Object,
  timestamp: serverTimestamp()
}
```

**Integration Points**:
- **Firebase Firestore**: Direct integration with Firestore collections
- **ActivityLogger Service**: Backend service for advanced analytics
- **Recommendation Engine**: AI system for personalized suggestions
- **Event System**: Cross-component communication via CustomEvents

**Performance Features**:
- **Memoization**: Uses `useCallback` for function optimization
- **Debouncing**: Prevents excessive logging for rapid interactions
- **Error Handling**: Graceful degradation with console warnings
- **Memory Management**: Proper cleanup of event listeners

**Security Considerations**:
- **Authentication Validation**: Ensures only authenticated users can log activities
- **Data Sanitization**: Prevents injection attacks through input validation
- **Privacy Compliance**: Respects user privacy settings and data retention policies

**Usage Examples**:
```javascript
// Basic activity logging
const { logSearch } = useActivityLogger();
logSearch('computer science', 'major');

// Getting recommendations
const { getBehaviorRecommendations } = useActivityLogger();
const universityRec = await getBehaviorRecommendations('university');

// Retrieving activity history
const { getActivityLogs } = useActivityLogger();
const recentActivities = await getActivityLogs(50, 'search');
```

**Dependencies**:
- React (useCallback, useContext)
- Firebase/Firestore
- Custom AuthContext
- Browser CustomEvent API

**Error Handling**:
- Console warnings for unauthenticated users
- Graceful fallback for network failures
- Detailed error logging for debugging
- User-friendly error messages in UI

### src/hooks/useBookmark.js (Complete Detailed Documentation)

**Purpose**:  
A sophisticated React custom hook that provides comprehensive bookmark management functionality for universities and scholarships. This hook serves as the central system for managing user bookmarks with real-time synchronization, persistent storage, and seamless integration with the application's recommendation system.

**Core Architecture**:  
The hook implements a modular design pattern with specialized functions for different types of bookmarks, integrating seamlessly with Firebase Firestore for data persistence and real-time updates.

**State Dependencies**:  
- **Authentication**: Requires `currentUser` from `useAuth` context for user identification
- **Real-time Updates**: Integrates with Firestore listeners for live data synchronization
- **Loading States**: Manages loading states for asynchronous operations

**Key Functions**:

### 1. `toggleUniversityBookmark()` - University Bookmark Toggle
**Purpose**: Toggles university bookmark status with comprehensive validation and error handling
**Parameters**: 
- `universityData` (Object): Complete university data including id, name, country, majors, programs, ranking, etc.
**Returns**: Promise<boolean> - New bookmark status (true if bookmarked, false if removed)
**Process**:
1. Validates user authentication and university data
2. Checks current bookmark status using `isUniversityBookmarked()`
3. If bookmarked: removes bookmark using `removeUniversityBookmark()`
4. If not bookmarked: adds bookmark using `bookmarkUniversity()`
5. Returns success status and handles errors gracefully
6. Updates loading state during operations

### 2. `toggleScholarshipBookmark()` - Scholarship Bookmark Toggle
**Purpose**: Toggles scholarship bookmark status with comprehensive validation and error handling
**Parameters**: 
- `scholarshipData` (Object): Complete scholarship data including id, name, description, amount, type, etc.
**Returns**: Promise<boolean> - New bookmark status (true if bookmarked, false if removed)
**Process**:
1. Validates user authentication and scholarship data
2. Checks current bookmark status using `isScholarshipBookmarked()`
3. If bookmarked: removes bookmark using `removeScholarshipBookmark()`
4. If not bookmarked: adds bookmark using `bookmarkScholarship()`
5. Returns success status and handles errors gracefully
6. Updates loading state during operations

### 3. `checkUniversityBookmark()` - University Bookmark Status Check
**Purpose**: Checks if a specific university is bookmarked by the current user
**Parameters**: 
- `universityId` (String): Unique identifier of the university
**Returns**: Promise<boolean> - Bookmark status (true if bookmarked, false otherwise)
**Process**:
1. Validates user authentication and university ID
2. Queries Firestore for bookmark status
3. Returns boolean result with error handling

### 4. `checkScholarshipBookmark()` - Scholarship Bookmark Status Check
**Purpose**: Checks if a specific scholarship is bookmarked by the current user
**Parameters**: 
- `scholarshipId` (String): Unique identifier of the scholarship
**Returns**: Promise<boolean> - Bookmark status (true if bookmarked, false otherwise)
**Process**:
1. Validates user authentication and scholarship ID
2. Queries Firestore for bookmark status
3. Returns boolean result with error handling

### 5. `getAllBookmarks()` - Complete Bookmark Retrieval
**Purpose**: Retrieves all bookmarks for the current user (both universities and scholarships)
**Returns**: Promise<Object> - Object containing universities and scholarships arrays
**Structure**:
```javascript
{
  universities: Array<UniversityObject>,
  scholarships: Array<ScholarshipObject>
}
```
**Process**:
1. Validates user authentication
2. Fetches university bookmarks using `getUniversityBookmarks()`
3. Fetches scholarship bookmarks using `getScholarshipBookmarks()`
4. Returns combined result with error handling

### 6. `getBookmarkCount()` - Total Bookmark Count
**Purpose**: Retrieves the total count of bookmarks for the current user
**Returns**: Promise<number> - Total count of all bookmarks (universities + scholarships)
**Process**:
1. Validates user authentication
2. Queries Firestore for total bookmark count
3. Returns numeric result with error handling

**Data Structure**:  
All bookmarks follow a standardized format in Firestore:
```javascript
// University Bookmark
{
  userId: string,
  universityId: string,
  universityData: Object, // Complete university information
  timestamp: serverTimestamp()
}

// Scholarship Bookmark
{
  userId: string,
  scholarshipId: string,
  scholarshipData: Object, // Complete scholarship information
  timestamp: serverTimestamp()
}
```

**Integration Points**:
- **Firebase Firestore**: Direct integration with Firestore collections
- **BookmarkService**: Backend service for bookmark operations
- **AuthContext**: Authentication state management
- **ActivityLogger**: Tracks bookmark-related activities

**Performance Features**:
- **Memoization**: Uses `useCallback` for function optimization
- **Error Handling**: Graceful degradation with console warnings
- **Loading States**: Provides visual feedback during operations
- **Memory Management**: Proper cleanup of subscriptions

**Security Considerations**:
- **Authentication Validation**: Ensures only authenticated users can manage bookmarks
- **Data Validation**: Validates all bookmark data before storage
- **Privacy Compliance**: Respects user privacy and data retention policies

**Usage Examples**:
```javascript
// Basic bookmark toggle
const { toggleUniversityBookmark, checkUniversityBookmark } = useBookmark();
await toggleUniversityBookmark(universityData);
const isBookmarked = await checkUniversityBookmark(universityId);

// Get all bookmarks
const { getAllBookmarks } = useBookmark();
const allBookmarks = await getAllBookmarks();

// Get bookmark count
const { getBookmarkCount } = useBookmark();
const totalCount = await getBookmarkCount();
```

**Error Handling**:
- Console warnings for unauthenticated users
- Graceful fallback for network failures
- Detailed error logging for debugging
- User-friendly error messages in UI

**Dependencies**:
- React (useState, useCallback, useContext)
- Firebase/Firestore
- Custom AuthContext
- BookmarkService backend integration

**Loading States**:
- **Boolean loading state**: Indicates active bookmark operations
- **Visual feedback**: Provides loading indicators during async operations
- **State management**: Properly manages loading states across all functions

**Real-time Features**:
- **Live updates**: Bookmarks are synchronized in real-time across sessions
- **Cross-device sync**: Bookmarks sync across all user devices
- **Immediate feedback**: Changes are reflected immediately in the UI

### src/hooks/useProfileCompletion.js (Complete Detailed Documentation)

**Purpose**:  
A React custom hook that tracks the completion status of a user's profile by fetching user data from Firestore and verifying required fields. It provides utilities to determine missing profile fields and calculate the overall completion percentage.

**Core Architecture**:  
The hook uses React's `useState`, `useEffect`, and `useMemo` hooks along with Firebase Firestore to retrieve and analyze user profile data.

**Key Features**:

- **Data Fetching**: Retrieves user document from Firestore based on authenticated user ID.
- **Required Fields**: Defines a set of required profile fields for completion validation.
- **Completion Check**: Determines if the profile is complete by checking for missing or empty required fields.
- **Missing Fields Retrieval**: Provides a function to get detailed information about which fields are missing, including user-friendly labels.
- **Completion Percentage**: Calculates the percentage of completed required fields.
- **Loading State**: Manages loading state during data fetch.

**State Variables**:

- `userData` (Object | null): The fetched user profile data.
- `loading` (Boolean): Indicates if the data is currently being loaded.
- `isProfileComplete` (Boolean): Indicates if the profile meets completion criteria.

**Functions**:

- `getMissingFields()`: Returns an array of objects representing missing fields with field keys and labels.
- `getCompletionPercentage()`: Returns a numeric percentage of profile completion.

**Usage Example**:

```javascript
import useProfileCompletion from 'src/hooks/useProfileCompletion';

const ProfileStatus = () => {
  const {
    userData,
    loading,
    isProfileComplete,
    getMissingFields,
    getCompletionPercentage
  } = useProfileCompletion();

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <p>Profile Completion: {getCompletionPercentage()}%</p>
      {!isProfileComplete && (
        <ul>
          {getMissingFields().map(field => (
            <li key={field.field}>{field.label} is missing</li>
          ))}
        </ul>
      )}
    </div>
  );
};
```

**Integration Points**:

- Works with authentication context to get current user.
- Integrates with Firestore to fetch user profile data.
- Can be used in profile management and onboarding components.

**Performance Considerations**:

- Uses memoization for required fields to avoid unnecessary recalculations.
- Efficiently updates state only when data changes.

**Error Handling**:

- Catches and logs errors during Firestore data fetch.
- Sets profile completion to false on errors.

**Dependencies**:

- React (useState, useEffect, useMemo)
- Firebase Firestore
- Custom AuthContext


### src/hooks/useSmartRecommendationRefresh.js (Complete Detailed Documentation)

**Purpose**:  
A React custom hook that provides a smart recommendation refresh mechanism based on user activity patterns. Instead of relying solely on fixed interval refreshes, this hook intelligently triggers refreshes after user interactions, improving performance and user experience by reducing unnecessary refreshes.

**Core Architecture**:  
The hook uses React's `useEffect` and `useRef` to track user activity and manage refresh timers. It listens to both custom application events and standard DOM events to detect user interactions.

**Key Features**:

- **Activity-based Refresh**: Sets a timeout to trigger a refresh 30 seconds after the last detected user activity.
- **Event Listeners**: Listens to custom events like 'search', 'filter', 'view_profile', 'bookmark' and standard DOM events like 'click', 'scroll', and 'keydown'.
- **Timeout Management**: Clears and resets the refresh timeout on each user activity to avoid premature refreshes.
- **Fallback Interval**: Implements a fallback refresh every 10 minutes if the user has been inactive for more than 5 minutes.
- **Cleanup**: Properly removes event listeners and clears timeouts on component unmount.

**Parameters**:

- `refreshCallback` (Function): The callback function to invoke when a refresh is triggered.

**Usage Example**:

```javascript
import { useSmartRecommendationRefresh } from 'src/hooks/useSmartRecommendationRefresh';

const MyComponent = () => {
  const refreshRecommendations = () => {
    // Logic to refresh recommendations
  };

  useSmartRecommendationRefresh(refreshRecommendations);

  return <div>...</div>;
};
```

**Integration Points**:

- Works with recommendation components to trigger data refreshes based on user activity.
- Complements fixed interval refresh mechanisms with intelligent activity-based triggers.

**Performance Considerations**:

- Reduces unnecessary refreshes during continuous user activity.
- Ensures timely refresh after user inactivity.
- Fallback interval guarantees periodic updates even without user interaction.

**Security and Reliability**:

- Uses passive event listeners for standard DOM events to avoid blocking UI.
- Cleans up all listeners and timers to prevent memory leaks.

**Dependencies**:

- React (useEffect, useRef)

**Error Handling**:

- Logs refresh triggers to the console for debugging.
- Handles cleanup gracefully on unmount.


## Services

### src/services/ActivityLogger.js
**Purpose**: Activity logging service
**Key Methods**:
- `logActivity`: Log user activities
- `getUserActivities`: Retrieve user activity logs
- `getActivityStats`: Generate activity statistics

### src/services/BookmarkService.js (Complete Detailed Documentation)

**Purpose**:  
A comprehensive Firebase Firestore-based service for managing user bookmarks across universities and scholarships. This service provides complete CRUD operations for bookmark management with real-time synchronization, data validation, and error handling. It serves as the backend layer for the bookmark functionality in the CollegeInfoWebsite, enabling users to save, retrieve, and manage their favorite universities and scholarships.

**Core Architecture**:  
The service implements a modular design pattern with specialized functions for different types of bookmarks, integrating seamlessly with Firebase Firestore for data persistence and real-time updates. It uses Firestore's document-based structure to store bookmark data with proper indexing for efficient queries.

**Key Functions**:

### 1. `bookmarkUniversity(userId, universityData)`
**Purpose**: Adds a university to user's bookmarks with comprehensive data storage
**Parameters**:
- `userId` (String): Authenticated user's unique identifier
- `universityData` (Object): Complete university information including:
  - `id`: University identifier
  - `name`: University name
  - `country`: Country location
  - `ranking`: Global/Regional ranking
  - `image`: University logo/image URL
  - `majors`: Array of available majors
  - `programs`: Array of degree programs
  - `tuitionFee`: Tuition fee information
  - `description`: University description

**Process Flow**:
1. Validates input parameters (userId and universityData)
2. Checks if university already exists in bookmarks
3. Creates structured bookmark data with timestamp
4. Updates Firestore document at path: `users/{userId}/bookmark/bmUniv`
5. Returns boolean success status

**Error Handling**:
- Returns `false` for invalid parameters
- Logs detailed error messages to console
- Handles Firestore permission errors gracefully

### 2. `removeUniversityBookmark(userId, universityId)`
**Purpose**: Removes a specific university from user's bookmarks
**Parameters**:
- `userId` (String): Authenticated user's unique identifier
- `universityId` (String): University identifier to remove

**Process Flow**:
1. Validates input parameters
2. Retrieves current university bookmarks
3. Filters out the specified university
4. Updates Firestore document with new bookmark array
5. Returns boolean success status

### 3. `bookmarkScholarship(userId, scholarshipData)`
**Purpose**: Adds a scholarship to user's bookmarks with complete scholarship information
**Parameters**:
- `userId` (String): Authenticated user's unique identifier
- `scholarshipData` (Object): Complete scholarship information including:
  - `id`: Scholarship identifier
  - `name`: Scholarship name
  - `country`: Available country
  - `scholarshipType`: Type of scholarship
  - `amount`: Scholarship amount
  - `image`: Scholarship image URL
  - `coverage`: Array of covered expenses
  - `eligibility`: Array of eligibility criteria
  - `deadline`: Application deadline
  - `description`: Scholarship description

**Process Flow**:
1. Validates input parameters
2. Checks if scholarship already exists in bookmarks
3. Creates structured bookmark data with timestamp
4. Updates Firestore document at path: `users/{userId}/bookmark/bmScho`
5. Returns boolean success status

### 4. `removeScholarshipBookmark(userId, scholarshipId)`
**Purpose**: Removes a specific scholarship from user's bookmarks
**Parameters**:
- `userId` (String): Authenticated user's unique identifier
- `scholarshipId` (String): Scholarship identifier to remove

**Process Flow**:
1. Validates input parameters
2. Retrieves current scholarship bookmarks
3. Filters out the specified scholarship
4. Updates Firestore document with new bookmark array
5. Returns boolean success status

### 5. `getUniversityBookmarks(userId)`
**Purpose**: Retrieves all university bookmarks for a specific user
**Parameters**:
- `userId` (String): Authenticated user's unique identifier

**Returns**: Promise<Array> - Array of bookmarked university objects
**Process Flow**:
1. Validates userId parameter
2. Queries Firestore document: `users/{userId}/bookmark/bmUniv`
3. Returns universities array or empty array if no bookmarks
4. Handles Firestore permission errors with detailed logging
5. Provides fallback empty array for error cases

**Error Handling**:
- Returns empty array for unauthenticated users
- Handles specific Firebase errors:
  - `permission-denied`: Authentication issues
  - `unavailable`: Service unavailable
  - `failed-precondition`: Offline mode
- Provides detailed console logging for debugging

### 6. `getScholarshipBookmarks(userId)`
**Purpose**: Retrieves all scholarship bookmarks for a specific user
**Parameters**:
- `userId` (String): Authenticated user's unique identifier

**Returns**: Promise<Array> - Array of bookmarked scholarship objects
**Process Flow**:
1. Validates userId parameter
2. Queries Firestore document: `users/{userId}/bookmark/bmScho`
3. Returns scholarships array or empty array if no bookmarks
4. Handles Firestore permission errors gracefully

### 7. `isUniversityBookmarked(userId, universityId)`
**Purpose**: Checks if a specific university is bookmarked by the user
**Parameters**:
- `userId` (String): Authenticated user's unique identifier
- `universityId` (String): University identifier to check

**Returns**: Promise<boolean> - True if bookmarked, false otherwise
**Process Flow**:
1. Validates both parameters
2. Retrieves university bookmarks
3. Checks if universityId exists in bookmarks
4. Returns boolean result with error handling

### 8. `isScholarshipBookmarked(userId, scholarshipId)`
**Purpose**: Checks if a specific scholarship is bookmarked by the user
**Parameters**:
- `userId` (String): Authenticated user's unique identifier
- `scholarshipId` (String): Scholarship identifier to check

**Returns**: Promise<boolean> - True if bookmarked, false otherwise
**Process Flow**:
1. Validates both parameters
2. Retrieves scholarship bookmarks
3. Checks if scholarshipId exists in bookmarks
4. Returns boolean result with error handling

### 9. `getTotalBookmarkCount(userId)`
**Purpose**: Retrieves the total count of all bookmarks (universities + scholarships) for a user
**Parameters**:
- `userId` (String): Authenticated user's unique identifier

**Returns**: Promise<number> - Total count of all bookmarks
**Process Flow**:
1. Validates userId parameter
2. Uses Promise.all for parallel fetching
3. Retrieves both university and scholarship bookmarks
4. Returns sum of both bookmark counts
5. Returns 0 for any errors

**Performance Optimization**:
- Uses parallel data fetching with Promise.all
- Efficient counting without loading full data
- Minimal memory usage for count operations

## Firestore Data Structure

### University Bookmarks Collection
```
users/{userId}/bookmark/bmUniv
{
  universities: [
    {
      id: "harvard-university",
      name: "Harvard University",
      country: "United States",
      ranking: 1,
      image: "https://example.com/harvard.jpg",
      majors: ["Computer Science", "Business", "Medicine"],
      programs: ["Bachelor", "Master", "PhD"],
      tuitionFee: "$50,000/year",
      description: "World-renowned university...",
      bookmarkedAt: Timestamp
    }
  ],
  updatedAt: Timestamp
}
```

### Scholarship Bookmarks Collection
```
users/{userId}/bookmark/bmScho
{
  scholarships: [
    {
      id: "fulbright-scholarship",
      name: "Fulbright Scholarship",
      country: "United States",
      scholarshipType: "Full Scholarship",
      amount: "$50,000",
      image: "https://example.com/fulbright.jpg",
      coverage: ["Tuition", "Living Expenses", "Travel"],
      eligibility: ["Bachelor's Degree", "English Proficiency"],
      deadline: "2024-12-31",
      description: "Prestigious international scholarship...",
      bookmarkedAt: Timestamp
    }
  ],
  updatedAt: Timestamp
}
```

## Error Handling Strategy

### Comprehensive Error Management
- **Input Validation**: Validates all parameters before processing
- **Authentication Checks**: Ensures user is authenticated before operations
- **Firestore Error Handling**: Handles specific Firebase error codes
- **Graceful Degradation**: Returns safe defaults (empty arrays, false values)
- **Detailed Logging**: Provides comprehensive console logging for debugging

### Error Types Handled
- **Permission Denied**: Authentication/authorization issues
- **Network Errors**: Connection problems
- **Data Validation**: Invalid input parameters
- **Firestore Unavailable**: Service downtime
- **Offline Mode**: Client-side offline handling

## Performance Features

### Optimization Strategies
- **Parallel Processing**: Uses Promise.all for concurrent operations
- **Efficient Queries**: Minimal data retrieval for count operations
- **Error Recovery**: Graceful handling of partial failures
- **Memory Management**: Proper cleanup and resource management

### Caching Considerations
- **Real-time Updates**: Leverages Firestore's real-time capabilities
- **Client-side Caching**: Works with React Query or similar solutions
- **Optimistic Updates**: Immediate UI updates with rollback on failure

## Integration Examples

### Basic Usage
```javascript
// Add university bookmark
await bookmarkUniversity(userId, universityData);

// Check if university is bookmarked
const isBookmarked = await isUniversityBookmarked(userId, universityId);

// Get all bookmarks
const { universities, scholarships } = await getAllBookmarks(userId);
```

### Advanced Usage
```javascript
// Get total bookmark count
const totalCount = await getTotalBookmarkCount(userId);

// Toggle bookmark status
const newStatus = await toggleUniversityBookmark(universityData);
```

## Security Considerations

### Data Protection
- **User Isolation**: Each user can only access their own bookmarks
- **Input Sanitization**: Validates all input parameters
- **Authentication Required**: All operations require authenticated user
- **Firestore Rules**: Enforced through Firebase security rules

### Privacy Compliance
- **User Data Protection**: No cross-user data access
- **Audit Trail**: Timestamps for all bookmark operations
- **Data Retention**: Automatic cleanup on user deletion
- **GDPR Compliance**: Supports user data export and deletion

## Testing Strategy

### Unit Testing
- **Function Validation**: Each function tested independently
- **Error Scenarios**: Comprehensive error case testing
- **Edge Cases**: Empty arrays, null values, invalid inputs
- **Performance Testing**: Large dataset handling

### Integration Testing
- **Firestore Integration**: Real database testing
- **Authentication Flow**: User authentication scenarios
- **Real-time Updates**: Live data synchronization testing
- **Cross-browser Compatibility**: Browser-specific testing

## Future Enhancements

### Planned Features
- **Bookmark Categories**: Organize bookmarks by categories
- **Notes System**: Add personal notes to bookmarks
- **Sharing**: Share bookmark collections
- **Export/Import**: Bookmark data portability
- **Advanced Filtering**: Filter bookmarks by criteria

### Scalability Considerations
- **Pagination**: Handle large bookmark collections
- **Search**: Search within bookmarks
- **Sorting**: Multiple sorting options
- **Bulk Operations**: Batch bookmark management
- **Analytics**: Bookmark usage analytics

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

### src/services/MetadataService.js
**Purpose**: Metadata management service
**Key Methods**:
- `getCategories`: Fetch available categories
- `getTags`: Retrieve tag system
- `updateMetadata`: Modify metadata entries

### src/services/SyncService.js
**Purpose**: Data synchronization service
**Key Methods**:
- `syncUserData`: Synchronize user data
- `syncUniversities`: Update university data
- `syncScholarships`: Refresh scholarship information

## Utility Functions

### src/utils/requirementsDebug.js
**Purpose**: Requirements debugging utilities
**Key Functions**:
- `debugRequirements`: Analyze requirement issues
- `validateFormat`: Check requirement format
- `suggestFixes`: Provide automatic fixes

### src/utils/testSync.js
**Purpose**: Synchronization testing utilities
**Key Functions**:
- `testSync`: Test data synchronization
- `validateSync`: Verify sync integrity

## Page Components

### src/pages/index.jsx
**Purpose**: Landing page component
**Key Features**: Hero section, feature highlights, call-to-actions, testimonials

### src/pages/SignIn.jsx
**Purpose**: User login page
**Key Variables**:
- `email`: User email input
- `password`: Password input
- `error`: Error message state
**Key Functions**: Authentication handling, form validation, redirect logic

### src/pages/SignUp.jsx
**Purpose**: User registration page
**Key Variables**:
- `formData`: Registration form data
- `userType`: Selected user type (student/parent)
**Key Features**: Multi-step registration, validation, role selection

### src/pages/DashboardStudent.jsx
**Purpose**: Student dashboard
**Key Features**: Personalized recommendations, progress tracking, bookmarked items

### src/pages/DashboardParent.jsx
**Purpose**: Comprehensive parent dashboard providing tools and insights to support and manage their child's educational journey, including profile management, application tracking, bookmarks, and activity logs.

**Key Features**:
- **User Profile Management**: View and edit parent profile information with validation and feedback
- **Application Tracking**: Monitor and manage applications submitted for their child
- **Bookmarks Management**: Save and organize bookmarked universities for easy access
- **Activity Logs**: View recent activities related to the child's educational progress
- **Tabbed Interface**: Easy navigation between profile, applications, bookmarks, and activity logs
- **Dynamic Dropdown Filters**: Load and display filter options for majors, countries, and programs
- **Responsive Design**: Mobile-friendly layout with accessible UI components
- **Real-time Data Fetching**: Fetches user data and activity logs from Firestore with loading states
- **Edit Mode with Save/Cancel**: Allows editing profile data with save and cancel functionality
- **Success and Error Feedback**: Displays messages for successful updates and errors

**Technical Details**:
- Uses React hooks for state and effect management
- Integrates Firebase Firestore for user data and activity logs
- Uses React Icons for UI elements
- Implements AnimatePresence and motion/react for animated UI transitions
- Manages form state with controlled inputs and nested object updates
- Calculates profile completion percentage dynamically
- Formats dates and activity types for display

**Component Structure**:
- Header with user info and navigation tabs
- Profile tab with editable user information and profile completion card
- Applications tab listing tracked applications with status badges
- Bookmarks tab displaying saved universities
- Activity tab showing recent user activities with timestamps
- Dynamic dropdown filters for majors, countries, and programs

**Data Processing**:
- Fetches and processes user profile, applications, bookmarks, and activity logs
- Calculates statistics for applications, bookmarks, and activities
- Formats and filters dropdown options from metadata and university data

**User Experience Features**:
- Loading spinners during data fetch
- Editable forms with validation and feedback
- Expandable/collapsible sections for profile details
- Success and error messages with auto-dismiss
- Responsive and accessible UI components

**Integration Points**:
- Firestore for user data, activity logs, and metadata
- AuthContext for current user authentication state
- Custom hooks for activity logging and bookmarking (if applicable)
- React Router for navigation

**Performance Optimizations**:
- Batched Firestore queries for efficient data fetching
- Controlled re-renders with useEffect and useState
- Debounced input handling for search and filters

**Dependencies**:
- React and React hooks
- Firebase Firestore SDK
- React Icons for UI elements
- motion/react for animations
- AnimatePresence for UI transitions

### src/pages/DashboardAdmin.jsx
**Purpose**: Comprehensive administrative dashboard providing system-wide analytics, management tools, and oversight capabilities for platform administrators to monitor and manage universities, scholarships, users, and system metadata.

**Key Features**:
- **Real-time System Statistics**: Displays live counts of universities, scholarships, users, applications, and bookmarks
- **Interactive Analytics Dashboard**: Visual charts showing popular searches and top viewed campuses using Chart.js
- **Activity Monitoring**: Real-time tracking of user activities across the platform
- **Multi-tab Management Interface**: Organized sections for managing different aspects of the platform
- **Performance Optimized Loading**: Staged data loading with loading states and error handling
- **Responsive Design**: Mobile-friendly admin interface with navigation buttons
- **Data Visualization**: Pie charts for popular searches and bar charts for campus views
- **Activity Logging**: Comprehensive tracking of user interactions and system events

**Technical Details**:
- Uses React hooks for state management and lifecycle management
- Integrates Chart.js for data visualization with responsive charts
- Implements Firebase Firestore for real-time data aggregation
- Uses parallel data fetching for improved performance
- Implements pagination for activity logs
- Uses debounced loading for better user experience
- Integrates with multiple management components

**Component Structure**:
- **Navigation System**: Tab-based navigation with 6 main sections
- **Statistics Cards**: Gradient-styled cards showing key metrics
- **Charts Section**: Interactive pie and bar charts with legends
- **Activity Table**: Paginated table showing recent user activities
- **Management Components**: Integrated ManageUniversities, ManageScholarships, ManageUsers, and ManageMetadata components

**Data Processing**:
- Aggregates statistics from multiple Firestore collections
- Processes user activity logs from subcollections
- Creates visual representations of popular content
- Implements data sampling for performance optimization
- Handles data formatting and timestamp processing

**User Experience Features**:
- Loading states with spinners during data fetch
- Error handling with fallback data
- Responsive navigation buttons
- Clear visual hierarchy with gradients and icons
- Interactive charts with hover effects
- Pagination controls for activity logs

**Integration Points**:
- Firestore for universities, scholarships, users, and activity logs
- Chart.js for data visualization
- Custom management components for CRUD operations
- React Router for navigation between tabs
- React Icons for UI elements

**Performance Optimizations**:
- Parallel data fetching using Promise.all
- Data sampling for large datasets
- Staged loading with timeouts
- Memoized chart configurations
- Controlled re-renders with useEffect

**Dependencies**:
- React and React hooks
- Chart.js and react-chartjs-2 for visualization
- Firebase Firestore SDK
- React Icons for UI elements
- Custom management components
- CSS gradients and animations

**Navigation Structure**:
- **Overview**: Main dashboard with statistics and charts
- **Manage Universities**: University CRUD operations
- **Manage Scholarships**: Scholarship management interface
- **Manage Users**: User account management
- **Recommendation Engine**: AI recommendation system management
- **Metadata Management**: System metadata and configuration

### src/pages/ExploreColleges.jsx
**Purpose**: Comprehensive page for exploring universities worldwide, enabling users to search, filter, sort, and paginate through university listings with detailed information and interactive features.

**Key Features**:
- Dynamic search across universities by name, country, programs, majors, ranking, tuition fee, and requirements
- Multiple filtering options including country, programs, majors, ranking, tuition fee, ranking majors, and requirements
- Sorting options including alphabetical, ranking, country, tuition fee, newest, and popularity
- Pagination for efficient browsing of large university datasets
- Real-time data fetching from Firestore with loading and error states
- Activity logging for user searches, filters, and page views
- Responsive and accessible UI with animated dropdowns and smooth interactions
- University cards with key details and navigation to detailed profiles

**Technical Details**:
- Uses React hooks for state management, effects, memoization, and callbacks
- Integrates Firebase Firestore for querying universities collection and metadata
- Implements client-side filtering, sorting, and pagination
- Manages dropdown states with refs and outside click handlers
- Utilizes React Icons and motion/react for UI elements and animations
- Logs user activity with custom hooks for analytics

**Component Structure**:
- Banner component for page header and introduction
- Search input with icon and debounced input handling
- Dropdown filters for country, programs, majors, ranking, tuition fee, ranking majors, and requirements
- Sort dropdown with multiple criteria
- University cards grid with pagination controls
- Skeleton loader for loading state

**Data Processing**:
- Aggregates filter options dynamically from university and metadata data
- Applies search, filter, and sort criteria to university list
- Calculates pagination and manages displayed universities

**User Experience Features**:
- Loading spinner during data fetch
- Clear error messages with retry options
- Animated dropdown menus with smooth transitions
- Accessible keyboard and mouse interactions

**Integration Points**:
- Firestore for universities and metadata data
- ActivityLogger hook for tracking user interactions
- React Router for navigation to university profiles

**Performance Optimizations**:
- Efficient Firestore queries with ordering and filtering
- Memoized sorting and filtering functions
- Controlled re-renders with useCallback and useEffect

**Dependencies**:
- React and React hooks
- Firebase Firestore SDK
- React Icons and motion/react for UI
- Custom hooks for activity logging
- Banner component for page header

### src/pages/ExploreScholarships.jsx
**Purpose**: Comprehensive page for exploring scholarships worldwide, allowing users to search, filter, sort, and paginate through scholarship listings with detailed information and interactive features.

**Key Features**:
- Dynamic search across scholarships by name, country, type, and eligibility
- Filtering options for country and scholarship type
- Multiple sorting options including alphabetical, country, type, deadline, newest, and popularity
- Pagination for efficient browsing of large scholarship datasets
- Real-time data fetching from Firestore with loading and error states
- Activity logging for user searches, filters, and profile views
- Responsive and accessible UI with animated dropdowns and smooth interactions
- Scholarship cards with key details and navigation to detailed profiles

**Technical Details**:
- Uses React hooks for state management, effects, memoization, and callbacks
- Integrates Firebase Firestore for querying scholarships collection
- Implements client-side filtering, sorting, and pagination
- Manages dropdown states with refs and outside click handlers
- Utilizes React Icons and motion/react for UI elements and animations
- Logs user activity with custom hooks for analytics

**Component Structure**:
- Banner component for page header and introduction
- Search input with icon and debounced input handling
- Dropdown filters for country and type
- Sort dropdown with multiple criteria
- Scholarship cards grid with pagination controls
- Skeleton loader for loading state

**Data Processing**:
- Aggregates filter options dynamically from scholarship data
- Applies search, filter, and sort criteria to scholarship list
- Calculates pagination and manages displayed scholarships

**User Experience Features**:
- Loading spinner and skeleton cards during data fetch
- Clear error messages with retry options
- Animated dropdown menus with smooth transitions
- Accessible keyboard and mouse interactions

**Integration Points**:
- Firestore for scholarships data
- ActivityLogger hook for tracking user interactions
- React Router for navigation to scholarship profiles

**Performance Optimizations**:
- Efficient Firestore queries with ordering
- Memoized sorting and filtering functions
- Controlled re-renders with useCallback and useEffect

**Dependencies**:
- React and React hooks
- Firebase Firestore SDK
- React Icons and motion/react for UI
- Custom hooks for activity logging
- Banner component for page header

### src/pages/ExploreMajors.jsx
**Purpose**: Comprehensive page for exploring academic majors offered by universities worldwide, enabling users to search, filter, sort, and view detailed information about majors and their availability.

**Key Features**:
- Dynamic search and filtering of academic majors by name and popularity
- Sorting options including alphabetical and university count
- Pagination for efficient browsing of large major lists
- Modal display of universities offering selected majors with detailed info
- Real-time data fetching from Firestore for majors and universities
- Activity logging for user interactions and search analytics
- Responsive and accessible UI with intuitive navigation
- Error handling with retry options for data loading failures

**Technical Details**:
- Uses React hooks for state management, effects, and callbacks
- Integrates Firebase Firestore for data retrieval of universities and majors
- Implements debounced search and sorting with useCallback
- Manages dropdown state and outside click handling for UI controls
- Utilizes React Icons for consistent iconography
- Employs motion/react for animated dropdown transitions
- Handles both old and new data formats for majors and universities

**Component Structure**:
- Search input with icon and debounced filtering
- Sort dropdown with multiple sorting criteria
- Grid display of majors with clickable cards
- Pagination controls with dynamic page numbers
- Modal for displaying universities offering selected major
- Banner component for page header and introduction

**Data Processing**:
- Aggregates majors from universities with unique tracking
- Sorts majors based on selected criteria
- Filters majors based on search input
- Calculates pagination and displayed majors per page

**User Experience Features**:
- Smooth scrolling to top on page change
- Animated dropdown menus for sorting options
- Clear loading and error states with user feedback
- Accessible keyboard and mouse interactions

**Integration Points**:
- Firestore for universities and majors data
- ActivityLogger hook for tracking user actions
- React Router for navigation to university profiles

**Performance Optimizations**:
- Efficient data fetching with Firestore queries
- Memoized sorting and filtering functions
- Controlled re-renders with useCallback and useEffect

**Dependencies**:
- React and React hooks
- Firebase Firestore SDK
- React Icons and motion/react for UI
- Custom hooks for activity logging
- Banner component for page header

### src/pages/UniversityProfile.jsx
**Purpose**: Comprehensive university profile page providing detailed information about individual universities, including academic programs, majors, scholarships, application status, and interactive features for bookmarking and navigation.

**Key Features**:
- **Complete University Information**: Displays university name, description, country, ranking, tuition fees, and image
- **Academic Programs and Majors**: Lists available majors and programs with rankings and requirements
- **Scholarships**: Shows scholarships offered by the university
- **Bookmarking**: Real-time bookmark toggle with visual feedback
- **Application Tracking**: Allows users to mark application status and view success/error messages
- **Activity Logging**: Logs user profile views for analytics
- **Responsive Design**: Mobile-friendly layout with optimized viewing across devices
- **Error Handling**: Displays error messages and recovery options for data loading failures
- **Navigation**: Easy back navigation to explore colleges page

**Technical Details**:
- Uses React Router's useParams for dynamic routing by university ID
- Fetches university data from Firestore on component mount
- Checks user authentication and application status
- Manages state with React hooks for loading, error, bookmark, and application status
- Integrates useActivityLogger and useBookmark custom hooks
- Formats majors, programs, requirements, and currency for display
- Handles image loading errors with fallback images

**Component Structure**:
- Header with back navigation button
- Hero section with university image and basic info
- Quick stats section showing ranking, majors, programs, and scholarships count
- Main content with academic programs, majors, and scholarships
- Sidebar with admission info, requirements, and application tips
- Call to action section with apply and brochure download buttons
- Toast notifications for application status feedback

**Data Processing**:
- Formats majors and programs from different data structures
- Formats requirements for display
- Formats tuition fees as currency

**User Experience Features**:
- Loading spinner during data fetch
- Clear error messages with retry options
- Success and error toast notifications
- Responsive and accessible UI components

**Integration Points**:
- Firestore for university data and user application status
- Authentication context for current user info
- Activity logger for tracking profile views
- Bookmark service for managing bookmarks

**Performance Optimizations**:
- Efficient Firestore document fetching
- Controlled state updates to minimize re-renders
- Graceful error handling and fallback UI

**Dependencies**:
- React and React hooks
- Firebase Firestore SDK
- React Router for navigation
- React Icons for UI elements
- Custom hooks for activity logging and bookmarking
- Default images for fallback scenarios

### src/pages/ScholarshipProfile.jsx
**Purpose**: Comprehensive scholarship detail page providing complete information about individual scholarships, including eligibility requirements, participating universities, application details, and interactive features for bookmarking and navigation.

**Key Features**:
- **Complete Scholarship Information**: Displays full scholarship details including name, description, amount, type, country, and deadline
- **Interactive Bookmarking**: Real-time bookmark functionality with visual feedback
- **Related Universities**: Shows universities where the scholarship is available with direct navigation links
- **Eligibility Requirements**: Clearly formatted list of all eligibility criteria
- **Activity Tracking**: Logs user interactions for analytics and personalized recommendations
- **Responsive Design**: Mobile-friendly layout with optimized viewing across all devices
- **Error Handling**: Comprehensive error states for missing scholarships or loading failures
- **Navigation**: Easy back navigation to scholarship listings

**Technical Details**:
- **Dynamic Routing**: Uses React Router's useParams to fetch scholarship by ID
- **Real-time Data**: Fetches scholarship data from Firestore on component mount
- **Related Data Loading**: Dynamically loads associated university information
- **State Management**: Uses React hooks for loading states, errors, and bookmark status
- **Activity Logging**: Integrates with useActivityLogger for user behavior tracking
- **Bookmark Integration**: Uses useBookmark hook for bookmark functionality
- **Image Handling**: Includes fallback image handling for missing scholarship images
- **Date Formatting**: Formats deadlines and dates for user-friendly display

**Component Structure**:
- **Hero Section**: Scholarship image, name, type, amount, and primary actions
- **Quick Stats**: Key metrics like university count, requirements count, and country
- **Main Content**: Eligibility requirements and participating universities
- **Sidebar**: Application information, quick actions, and application tips
- **CTA Section**: Final call-to-action for application

**Data Processing**:
- **Eligibility Formatting**: Handles various eligibility formats (array, string, etc.)
- **Deadline Formatting**: Converts Firestore timestamps to readable dates
- **University Data**: Processes related university information with scholarship-specific majors
- **Type Styling**: Dynamically assigns colors to scholarship types for visual consistency

**User Experience Features**:
- **Loading States**: Shows loading indicators during data fetching
- **Error Messages**: Provides clear error messages and recovery options
- **Bookmark Feedback**: Visual confirmation when bookmarking/unbookmarking
- **Responsive Layout**: Adapts layout for mobile, tablet, and desktop viewing
- **Accessibility**: Uses semantic HTML and proper ARIA attributes

**Integration Points**:
- **Firestore**: Direct integration with Firestore for scholarship and university data
- **Activity Logger**: Tracks user interactions for analytics
- **Bookmark Service**: Manages user bookmarks across the application
- **Navigation**: Provides seamless navigation to related universities and scholarship listings

**Performance Optimizations**:
- **Efficient Data Fetching**: Uses getDoc for single document retrieval
- **Error Boundaries**: Handles missing data gracefully
- **Image Optimization**: Includes fallback image handling
- **Memoization**: Uses React hooks for efficient re-rendering

**Dependencies**:
- React Router for navigation and routing
- Firebase Firestore for data storage
- React Icons for consistent iconography
- Custom hooks for activity logging and bookmarking
- Default images for fallback scenarios

### src/pages/About.jsx
**Purpose**: About us page
**Key Features**: Company information, team details, mission statement

### src/pages/Contact.jsx
**Purpose**: Contact page
**Key Features**: Contact form, support information, office locations

## Testing Files

### test-filter.html
**Purpose**: HTML test interface for filtering functionality
**Key Features**: Interactive filter testing, real-time results

### test-requirements-filter.html
**Purpose**: Requirements filter testing interface
**Key Features**: Requirement validation testing, filter logic verification

### TESTING_GUIDE.md
**Purpose**: Comprehensive testing documentation
**Contents**: Test scenarios, expected outcomes, troubleshooting guide

### SYNC_DOCUMENTATION.md
**Purpose**: Data synchronization documentation
**Contents**: Sync processes, data flow, conflict resolution

## Asset Structure

### Image Assets
**Location**: src/assets/images/
**Categories**:
- **contents/**: Marketing and UI images
- **universities/**: University-related images
- **pear/**: Brand assets and logos

### React Assets
**Location**: src/assets/
**Files**: React logo, brand assets, icons

## Development Scripts

### Available Scripts
- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run lint`: Run ESLint
- `npm run preview`: Preview production build

## Environment Variables
**Required**: Firebase configuration keys
**File**: .env (not tracked in git)
**Variables**: VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, etc.

## Project Structure Summary
- **Root**: Configuration and utility scripts
- **src/**: Main React application
- **public/**: Static assets and client-side utilities
- **components/**: Reusable React components
- **pages/**: Route-based page components
- **services/**: Business logic and API interactions
- **hooks/**: Custom React hooks
- **context/**: React context providers
- **utils/**: Helper functions and utilities
