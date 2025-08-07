# 09. Profile Completion System

## 📋 **Overview**

The profile completion system guides students through building a comprehensive profile that enhances their experience on the platform. A complete profile enables better university and scholarship recommendations, personalized content, and improved application processes.

## 🎯 **Profile Completion Objectives**

- Guide students through comprehensive profile setup
- Increase recommendation accuracy through detailed information
- Improve user engagement and platform value
- Streamline application processes with pre-filled data
- Encourage platform exploration and feature adoption

## 📊 **Profile Completion Structure**

### **Completion Categories & Weightings**

```javascript
// Profile Completion Categories:
const profileCompletionCategories = {
  basicInformation: {
    weight: 25,
    sections: {
      personalDetails: 8,
      contactInformation: 7,
      location: 5,
      profilePicture: 5
    }
  },
  academicInformation: {
    weight: 30,
    sections: {
      currentEducation: 10,
      gpaGrades: 8,
      testScores: 7,
      academicHistory: 5
    }
  },
  preferences: {
    weight: 20,
    sections: {
      studyPreferences: 8,
      careerInterests: 7,
      locationPreferences: 5
    }
  },
  goals: {
    weight: 15,
    sections: {
      collegeGoals: 8,
      scholarshipGoals: 7
    }
  },
  additionalInfo: {
    weight: 10,
    sections: {
      extracurriculars: 4,
      workExperience: 3,
      languageSkills: 3
    }
  }
};
```

### **Profile Completion Dashboard**

```jsx
// Profile Completion Main Component:
const ProfileCompletionDashboard = () => {
  const { user } = useAuth();
  const [completionData, setCompletionData] = useState({});
  const [currentSection, setCurrentSection] = useState(null);

  useEffect(() => {
    calculateCompletionPercentage();
  }, [user]);

  return (
    <div className="profile-completion-dashboard">
      {/* Progress Overview */}
      <div className="completion-overview">
        <div className="progress-header">
          <h2>Complete Your Profile</h2>
          <p>A complete profile helps us provide better recommendations and opportunities</p>
        </div>
        
        <div className="progress-circle">
          <CircularProgress 
            percentage={completionData.totalPercentage || 0}
            size={120}
            strokeWidth={8}
          />
          <div className="progress-details">
            <span className="percentage">{completionData.totalPercentage || 0}%</span>
            <span className="label">Complete</span>
          </div>
        </div>
        
        <div className="completion-benefits">
          <h3>Benefits of a Complete Profile:</h3>
          <ul>
            <li>
              <FiTarget className="benefit-icon" />
              Get personalized university recommendations
            </li>
            <li>
              <FiAward className="benefit-icon" />
              Discover matching scholarships
            </li>
            <li>
              <FiZap className="benefit-icon" />
              Faster application process
            </li>
            <li>
              <FiTrendingUp className="benefit-icon" />
              Better success predictions
            </li>
          </ul>
        </div>
      </div>
      
      {/* Category Progress */}
      <div className="completion-categories">
        <h3>Profile Sections</h3>
        <div className="categories-grid">
          {Object.entries(profileCompletionCategories).map(([categoryKey, category]) => (
            <ProfileCategoryCard
              key={categoryKey}
              category={categoryKey}
              data={category}
              completion={completionData[categoryKey] || {}}
              onCategoryClick={() => setCurrentSection(categoryKey)}
            />
          ))}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <button 
            className="action-card"
            onClick={() => startQuickSetup()}
          >
            <FiPlay className="action-icon" />
            <div className="action-content">
              <h4>Quick Setup</h4>
              <p>Complete essentials in 5 minutes</p>
            </div>
          </button>
          
          <button 
            className="action-card"
            onClick={() => uploadTranscript()}
          >
            <FiUpload className="action-icon" />
            <div className="action-content">
              <h4>Upload Transcript</h4>
              <p>Auto-fill academic information</p>
            </div>
          </button>
          
          <button 
            className="action-card"
            onClick={() => importFromLinkedIn()}
          >
            <FiLinkedin className="action-icon" />
            <div className="action-content">
              <h4>Import from LinkedIn</h4>
              <p>Sync professional information</p>
            </div>
          </button>
          
          <button 
            className="action-card"
            onClick={() => takeProfileQuiz()}
          >
            <FiHelpCircle className="action-icon" />
            <div className="action-content">
              <h4>Profile Quiz</h4>
              <p>Guided profile completion</p>
            </div>
          </button>
        </div>
      </div>
      
      {/* Section Editor Modal */}
      {currentSection && (
        <ProfileSectionEditor
          section={currentSection}
          onClose={() => setCurrentSection(null)}
          onSave={handleSectionSave}
        />
      )}
    </div>
  );
};
```

### **Profile Category Card**

```jsx
// Individual Category Card Component:
const ProfileCategoryCard = ({ category, data, completion, onCategoryClick }) => {
  const percentage = completion.percentage || 0;
  const completedSections = completion.completedSections || [];
  const totalSections = Object.keys(data.sections).length;

  return (
    <div 
      className={`profile-category-card ${percentage === 100 ? 'completed' : ''}`}
      onClick={onCategoryClick}
    >
      <div className="category-header">
        <div className="category-info">
          <h4>{formatCategoryName(category)}</h4>
          <span className="section-count">
            {completedSections.length}/{totalSections} sections
          </span>
        </div>
        
        <div className="category-progress">
          <CircularProgress 
            percentage={percentage}
            size={50}
            strokeWidth={4}
          />
        </div>
      </div>
      
      <div className="category-sections">
        {Object.entries(data.sections).map(([sectionKey, weight]) => (
          <div 
            key={sectionKey}
            className={`section-item ${completedSections.includes(sectionKey) ? 'completed' : ''}`}
          >
            <div className="section-indicator">
              {completedSections.includes(sectionKey) ? (
                <FiCheck className="completed-icon" />
              ) : (
                <div className="incomplete-dot"></div>
              )}
            </div>
            <span className="section-name">{formatSectionName(sectionKey)}</span>
            <span className="section-weight">{weight}%</span>
          </div>
        ))}
      </div>
      
      <div className="category-footer">
        <button className="edit-category">
          <FiEdit2 /> Edit Sections
        </button>
        
        {percentage < 100 && (
          <div className="missing-sections">
            <FiAlertCircle className="warning-icon" />
            <span>{totalSections - completedSections.length} sections remaining</span>
          </div>
        )}
      </div>
    </div>
  );
};
```

## 📝 **Profile Section Editors**

### **Basic Information Editor**

```jsx
// Basic Information Section Editor:
const BasicInformationEditor = ({ userData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    firstName: userData.firstName || '',
    lastName: userData.lastName || '',
    dateOfBirth: userData.dateOfBirth || '',
    gender: userData.gender || '',
    phoneNumber: userData.phoneNumber || '',
    email: userData.email || '',
    country: userData.country || '',
    state: userData.state || '',
    city: userData.city || '',
    zipCode: userData.zipCode || '',
    profilePicture: userData.profilePicture || '',
    bio: userData.bio || ''
  });

  const [errors, setErrors] = useState({});
  const [uploadProgress, setUploadProgress] = useState(0);

  return (
    <div className="profile-section-editor">
      <div className="editor-header">
        <h3>Basic Information</h3>
        <p>Tell us about yourself to personalize your experience</p>
      </div>
      
      <form className="profile-form" onSubmit={handleSubmit}>
        {/* Personal Details */}
        <div className="form-section">
          <h4>Personal Details</h4>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="firstName">First Name *</label>
              <input
                type="text"
                id="firstName"
                value={formData.firstName}
                onChange={(e) => updateField('firstName', e.target.value)}
                className={errors.firstName ? 'error' : ''}
                required
              />
              {errors.firstName && <span className="error-message">{errors.firstName}</span>}
            </div>
            
            <div className="form-group">
              <label htmlFor="lastName">Last Name *</label>
              <input
                type="text"
                id="lastName"
                value={formData.lastName}
                onChange={(e) => updateField('lastName', e.target.value)}
                className={errors.lastName ? 'error' : ''}
                required
              />
              {errors.lastName && <span className="error-message">{errors.lastName}</span>}
            </div>
            
            <div className="form-group">
              <label htmlFor="dateOfBirth">Date of Birth *</label>
              <input
                type="date"
                id="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
                className={errors.dateOfBirth ? 'error' : ''}
                required
              />
              {errors.dateOfBirth && <span className="error-message">{errors.dateOfBirth}</span>}
            </div>
            
            <div className="form-group">
              <label htmlFor="gender">Gender</label>
              <select
                id="gender"
                value={formData.gender}
                onChange={(e) => updateField('gender', e.target.value)}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Contact Information */}
        <div className="form-section">
          <h4>Contact Information</h4>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => updateField('email', e.target.value)}
                className={errors.email ? 'error' : ''}
                required
                disabled
              />
              <small>Email cannot be changed here. Contact support if needed.</small>
            </div>
            
            <div className="form-group">
              <label htmlFor="phoneNumber">Phone Number</label>
              <input
                type="tel"
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={(e) => updateField('phoneNumber', e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        </div>
        
        {/* Location Information */}
        <div className="form-section">
          <h4>Location</h4>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="country">Country *</label>
              <CountrySelector
                value={formData.country}
                onChange={(country) => updateField('country', country)}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="state">State/Province</label>
              <input
                type="text"
                id="state"
                value={formData.state}
                onChange={(e) => updateField('state', e.target.value)}
                placeholder="State or Province"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                value={formData.city}
                onChange={(e) => updateField('city', e.target.value)}
                placeholder="City"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="zipCode">ZIP/Postal Code</label>
              <input
                type="text"
                id="zipCode"
                value={formData.zipCode}
                onChange={(e) => updateField('zipCode', e.target.value)}
                placeholder="ZIP or Postal Code"
              />
            </div>
          </div>
        </div>
        
        {/* Profile Picture */}
        <div className="form-section">
          <h4>Profile Picture</h4>
          <div className="profile-picture-upload">
            <div className="current-picture">
              {formData.profilePicture ? (
                <img src={formData.profilePicture} alt="Profile" />
              ) : (
                <div className="placeholder-picture">
                  <FiUser className="placeholder-icon" />
                </div>
              )}
            </div>
            
            <div className="upload-controls">
              <button 
                type="button"
                className="upload-button"
                onClick={() => document.getElementById('profilePictureInput').click()}
              >
                <FiUpload /> Choose Photo
              </button>
              
              <input
                type="file"
                id="profilePictureInput"
                accept="image/*"
                onChange={handleProfilePictureUpload}
                style={{ display: 'none' }}
              />
              
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="upload-progress">
                  <div 
                    className="progress-bar"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
              )}
              
              <small>Recommended: Square image, at least 200x200 pixels</small>
            </div>
          </div>
        </div>
        
        {/* Bio */}
        <div className="form-section">
          <h4>About You</h4>
          <div className="form-group">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              value={formData.bio}
              onChange={(e) => updateField('bio', e.target.value)}
              placeholder="Tell us a bit about yourself, your interests, and goals..."
              rows={4}
              maxLength={500}
            />
            <div className="character-count">
              {formData.bio.length}/500 characters
            </div>
          </div>
        </div>
        
        {/* Form Actions */}
        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="save-button">
            <FiSave /> Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};
```

### **Academic Information Editor**

```jsx
// Academic Information Section Editor:
const AcademicInformationEditor = ({ userData, onSave, onCancel }) => {
  const [academicData, setAcademicData] = useState({
    currentEducationLevel: userData.academicInfo?.currentEducationLevel || '',
    graduationYear: userData.academicInfo?.graduationYear || '',
    currentSchool: userData.academicInfo?.currentSchool || '',
    gpa: userData.academicInfo?.gpa || '',
    gpaScale: userData.academicInfo?.gpaScale || '4.0',
    testScores: userData.academicInfo?.testScores || {},
    intendedMajor: userData.academicInfo?.intendedMajor || '',
    careerInterests: userData.academicInfo?.careerInterests || [],
    academicHistory: userData.academicInfo?.academicHistory || []
  });

  return (
    <div className="academic-section-editor">
      <div className="editor-header">
        <h3>Academic Information</h3>
        <p>Your academic background helps us find the best opportunities for you</p>
      </div>
      
      <form className="academic-form" onSubmit={handleAcademicSave}>
        {/* Current Education */}
        <div className="form-section">
          <h4>Current Education</h4>
          <div className="form-grid">
            <div className="form-group">
              <label>Education Level *</label>
              <select
                value={academicData.currentEducationLevel}
                onChange={(e) => updateAcademicField('currentEducationLevel', e.target.value)}
                required
              >
                <option value="">Select Level</option>
                <option value="HIGH_SCHOOL">High School</option>
                <option value="UNDERGRADUATE">Undergraduate</option>
                <option value="GRADUATE">Graduate</option>
                <option value="POSTGRADUATE">Postgraduate</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Expected Graduation Year *</label>
              <input
                type="number"
                min={new Date().getFullYear()}
                max={new Date().getFullYear() + 10}
                value={academicData.graduationYear}
                onChange={(e) => updateAcademicField('graduationYear', e.target.value)}
                required
              />
            </div>
            
            <div className="form-group full-width">
              <label>Current School/Institution *</label>
              <input
                type="text"
                value={academicData.currentSchool}
                onChange={(e) => updateAcademicField('currentSchool', e.target.value)}
                placeholder="Name of your current school or institution"
                required
              />
            </div>
          </div>
        </div>
        
        {/* GPA and Grades */}
        <div className="form-section">
          <h4>GPA and Grades</h4>
          <div className="form-grid">
            <div className="form-group">
              <label>Current GPA</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={academicData.gpa}
                onChange={(e) => updateAcademicField('gpa', e.target.value)}
                placeholder="3.75"
              />
            </div>
            
            <div className="form-group">
              <label>GPA Scale</label>
              <select
                value={academicData.gpaScale}
                onChange={(e) => updateAcademicField('gpaScale', e.target.value)}
              >
                <option value="4.0">4.0 Scale</option>
                <option value="5.0">5.0 Scale</option>
                <option value="10.0">10.0 Scale</option>
                <option value="100">100 Point Scale</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Test Scores */}
        <div className="form-section">
          <h4>Test Scores</h4>
          <div className="test-scores-grid">
            <TestScoreInput
              testName="SAT"
              scores={academicData.testScores.SAT}
              onScoreChange={(scores) => updateTestScore('SAT', scores)}
              sections={['math', 'verbal', 'total']}
              maxScores={{ math: 800, verbal: 800, total: 1600 }}
            />
            
            <TestScoreInput
              testName="ACT"
              scores={academicData.testScores.ACT}
              onScoreChange={(scores) => updateTestScore('ACT', scores)}
              sections={['composite', 'english', 'math', 'reading', 'science']}
              maxScores={{ composite: 36, english: 36, math: 36, reading: 36, science: 36 }}
            />
            
            <TestScoreInput
              testName="IELTS"
              scores={academicData.testScores.IELTS}
              onScoreChange={(scores) => updateTestScore('IELTS', scores)}
              sections={['overall', 'listening', 'reading', 'writing', 'speaking']}
              maxScores={{ overall: 9, listening: 9, reading: 9, writing: 9, speaking: 9 }}
            />
            
            <TestScoreInput
              testName="TOEFL"
              scores={academicData.testScores.TOEFL}
              onScoreChange={(scores) => updateTestScore('TOEFL', scores)}
              sections={['total', 'reading', 'listening', 'speaking', 'writing']}
              maxScores={{ total: 120, reading: 30, listening: 30, speaking: 30, writing: 30 }}
            />
          </div>
        </div>
        
        {/* Academic Interests */}
        <div className="form-section">
          <h4>Academic Interests</h4>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Intended Major/Field of Study</label>
              <MajorSelector
                value={academicData.intendedMajor}
                onChange={(major) => updateAcademicField('intendedMajor', major)}
                placeholder="Search for your intended major..."
              />
            </div>
            
            <div className="form-group full-width">
              <label>Career Interests</label>
              <CareerInterestSelector
                selected={academicData.careerInterests}
                onChange={(interests) => updateAcademicField('careerInterests', interests)}
                maxSelections={5}
              />
            </div>
          </div>
        </div>
        
        {/* Academic History */}
        <div className="form-section">
          <h4>Academic History</h4>
          <div className="academic-history">
            <AcademicHistoryManager
              history={academicData.academicHistory}
              onChange={(history) => updateAcademicField('academicHistory', history)}
            />
          </div>
        </div>
        
        {/* Form Actions */}
        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="save-button">
            <FiSave /> Save Academic Information
          </button>
        </div>
      </form>
    </div>
  );
};
```

## 🎯 **Profile Completion Logic**

### **Completion Calculation Service**

```javascript
// Profile Completion Calculator:
const ProfileCompletionService = {
  calculateCompletion: (userData) => {
    const completion = {
      totalPercentage: 0,
      basicInformation: calculateBasicInfoCompletion(userData),
      academicInformation: calculateAcademicCompletion(userData),
      preferences: calculatePreferencesCompletion(userData),
      goals: calculateGoalsCompletion(userData),
      additionalInfo: calculateAdditionalInfoCompletion(userData)
    };

    // Calculate weighted total
    completion.totalPercentage = Math.round(
      (completion.basicInformation.percentage * 0.25) +
      (completion.academicInformation.percentage * 0.30) +
      (completion.preferences.percentage * 0.20) +
      (completion.goals.percentage * 0.15) +
      (completion.additionalInfo.percentage * 0.10)
    );

    return completion;
  },

  calculateBasicInfoCompletion: (userData) => {
    const sections = {
      personalDetails: checkPersonalDetails(userData),
      contactInformation: checkContactInfo(userData),
      location: checkLocation(userData),
      profilePicture: checkProfilePicture(userData)
    };

    const completedSections = Object.entries(sections)
      .filter(([_, completed]) => completed)
      .map(([section, _]) => section);

    const percentage = Math.round(
      (completedSections.length / Object.keys(sections).length) * 100
    );

    return {
      percentage,
      completedSections,
      sections
    };
  },

  calculateAcademicCompletion: (userData) => {
    const academicInfo = userData.academicInfo || {};
    
    const sections = {
      currentEducation: !!(academicInfo.currentEducationLevel && 
                         academicInfo.graduationYear && 
                         academicInfo.currentSchool),
      gpaGrades: !!(academicInfo.gpa && academicInfo.gpaScale),
      testScores: hasTestScores(academicInfo.testScores),
      academicHistory: hasAcademicHistory(academicInfo.academicHistory)
    };

    const completedSections = Object.entries(sections)
      .filter(([_, completed]) => completed)
      .map(([section, _]) => section);

    const percentage = Math.round(
      (completedSections.length / Object.keys(sections).length) * 100
    );

    return {
      percentage,
      completedSections,
      sections
    };
  },

  // Get completion recommendations
  getCompletionRecommendations: (completionData) => {
    const recommendations = [];

    if (completionData.basicInformation.percentage < 100) {
      recommendations.push({
        category: 'basicInformation',
        priority: 'high',
        title: 'Complete Basic Information',
        description: 'Add missing personal details to improve your profile',
        estimatedTime: '3 minutes',
        sections: getMissingSections(completionData.basicInformation)
      });
    }

    if (completionData.academicInformation.percentage < 70) {
      recommendations.push({
        category: 'academicInformation',
        priority: 'high',
        title: 'Add Academic Information',
        description: 'Academic details help us find better matches',
        estimatedTime: '5 minutes',
        sections: getMissingSections(completionData.academicInformation)
      });
    }

    if (completionData.goals.percentage < 50) {
      recommendations.push({
        category: 'goals',
        priority: 'medium',
        title: 'Set Your Goals',
        description: 'Define your college and scholarship goals',
        estimatedTime: '4 minutes',
        sections: getMissingSections(completionData.goals)
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }
};

// Helper functions for completion checking
const checkPersonalDetails = (userData) => {
  return !!(userData.firstName && 
           userData.lastName && 
           userData.dateOfBirth && 
           userData.gender);
};

const checkContactInfo = (userData) => {
  return !!(userData.email && userData.phoneNumber);
};

const checkLocation = (userData) => {
  return !!(userData.country && userData.city);
};

const checkProfilePicture = (userData) => {
  return !!userData.profilePicture;
};

const hasTestScores = (testScores) => {
  if (!testScores) return false;
  
  return Object.values(testScores).some(test => 
    test && Object.keys(test).length > 0
  );
};

const hasAcademicHistory = (history) => {
  return history && history.length > 0;
};
```

## 🚀 **Profile Enhancement Features**

### **Quick Setup Wizard**

```jsx
// Quick Setup Wizard Component:
const QuickSetupWizard = ({ onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [wizardData, setWizardData] = useState({});

  const steps = [
    {
      title: "Tell us about yourself",
      component: QuickBasicInfo,
      fields: ['firstName', 'lastName', 'dateOfBirth', 'country']
    },
    {
      title: "Your education",
      component: QuickEducationInfo,
      fields: ['currentEducationLevel', 'graduationYear', 'intendedMajor']
    },
    {
      title: "Your goals",
      component: QuickGoalsInfo,
      fields: ['studyCountries', 'fieldOfInterest', 'scholarshipInterest']
    },
    {
      title: "Almost done!",
      component: QuickSummary,
      fields: []
    }
  ];

  return (
    <div className="quick-setup-wizard">
      <div className="wizard-header">
        <h2>Quick Setup</h2>
        <p>Let's get you started in just a few steps</p>
        
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          ></div>
        </div>
        
        <div className="step-indicator">
          Step {currentStep + 1} of {steps.length}
        </div>
      </div>
      
      <div className="wizard-content">
        <div className="step-content">
          <h3>{steps[currentStep].title}</h3>
          <steps[currentStep].component
            data={wizardData}
            onChange={setWizardData}
          />
        </div>
      </div>
      
      <div className="wizard-actions">
        <button 
          className="skip-button"
          onClick={onSkip}
        >
          Skip for now
        </button>
        
        <div className="navigation-buttons">
          {currentStep > 0 && (
            <button 
              className="back-button"
              onClick={() => setCurrentStep(currentStep - 1)}
            >
              <FiArrowLeft /> Back
            </button>
          )}
          
          <button 
            className="next-button"
            onClick={handleNext}
            disabled={!isStepValid(currentStep, wizardData)}
          >
            {currentStep === steps.length - 1 ? (
              <>
                <FiCheck /> Complete Setup
              </>
            ) : (
              <>
                Next <FiArrowRight />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
```

### **Profile Import Features**

```jsx
// Profile Import Component:
const ProfileImportOptions = () => {
  const [importProgress, setImportProgress] = useState(null);

  return (
    <div className="profile-import-options">
      <h3>Import Profile Data</h3>
      <p>Save time by importing information from other sources</p>
      
      <div className="import-options">
        <div className="import-option">
          <div className="import-icon">
            <FiFileText />
          </div>
          <div className="import-content">
            <h4>Upload Transcript</h4>
            <p>Automatically extract academic information from your transcript</p>
            <button 
              className="import-button"
              onClick={handleTranscriptUpload}
            >
              <FiUpload /> Upload Transcript
            </button>
          </div>
        </div>
        
        <div className="import-option">
          <div className="import-icon">
            <FiLinkedin />
          </div>
          <div className="import-content">
            <h4>LinkedIn Import</h4>
            <p>Import professional and educational information from LinkedIn</p>
            <button 
              className="import-button"
              onClick={handleLinkedInImport}
            >
              <FiLinkedin /> Connect LinkedIn
            </button>
          </div>
        </div>
        
        <div className="import-option">
          <div className="import-icon">
            <FiDatabase />
          </div>
          <div className="import-content">
            <h4>Previous Application</h4>
            <p>Import data from a previous college application</p>
            <button 
              className="import-button"
              onClick={handleApplicationImport}
            >
              <FiDownload /> Import Application
            </button>
          </div>
        </div>
      </div>
      
      {importProgress && (
        <div className="import-progress">
          <h4>Importing Data...</h4>
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${importProgress.percentage}%` }}
            ></div>
          </div>
          <p>{importProgress.message}</p>
        </div>
      )}
    </div>
  );
};
```

## 🔔 **Profile Completion Notifications**

### **Completion Reminder System**

```javascript
// Profile Completion Reminders:
const ProfileCompletionReminders = {
  scheduleReminders: (userId, completionData) => {
    // Schedule reminders based on completion percentage
    if (completionData.totalPercentage < 50) {
      scheduleNotification(userId, {
        type: 'PROFILE_COMPLETION',
        priority: 'MEDIUM',
        title: 'Complete Your Profile',
        message: 'A complete profile helps us provide better recommendations',
        scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        data: { completionPercentage: completionData.totalPercentage }
      });
    }
    
    // Schedule section-specific reminders
    if (completionData.academicInformation.percentage < 70) {
      scheduleNotification(userId, {
        type: 'ACADEMIC_INFO_REMINDER',
        priority: 'HIGH',
        title: 'Add Your Academic Information',
        message: 'Academic details help us find better university matches',
        scheduledFor: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
        data: { section: 'academicInformation' }
      });
    }
  },

  sendCompletionMilestones: (userId, oldPercentage, newPercentage) => {
    const milestones = [25, 50, 75, 100];
    
    milestones.forEach(milestone => {
      if (oldPercentage < milestone && newPercentage >= milestone) {
        sendNotification(userId, {
          type: 'COMPLETION_MILESTONE',
          priority: 'LOW',
          title: `Profile ${milestone}% Complete! 🎉`,
          message: getMilestoneMessage(milestone),
          data: { milestone, percentage: newPercentage }
        });
      }
    });
  }
};
```

## 🔧 **Technical Implementation**

### **Profile Completion Hook**

```javascript
// Profile Completion Custom Hook:
const useProfileCompletion = () => {
  const { user } = useAuth();
  const [completion, setCompletion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    if (user) {
      calculateCompletion();
    }
  }, [user]);

  const calculateCompletion = async () => {
    setLoading(true);
    
    try {
      const completionData = ProfileCompletionService.calculateCompletion(user);
      const recs = ProfileCompletionService.getCompletionRecommendations(completionData);
      
      setCompletion(completionData);
      setRecommendations(recs);
      
      // Update user document with completion percentage
      await updateDoc(doc(db, 'users', user.id), {
        'profileCompletionStatus.percentage': completionData.totalPercentage,
        'profileCompletionStatus.lastCalculated': new Date()
      });
      
    } catch (error) {
      console.error('Error calculating profile completion:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSection = async (section, data) => {
    try {
      await updateDoc(doc(db, 'users', user.id), data);
      
      // Recalculate completion
      await calculateCompletion();
      
      // Track completion improvement
      logEvent(analytics, 'profile_section_completed', {
        section,
        completion_percentage: completion?.totalPercentage
      });
      
    } catch (error) {
      console.error('Error updating profile section:', error);
      throw error;
    }
  };

  return {
    completion,
    recommendations,
    loading,
    updateSection,
    refreshCompletion: calculateCompletion
  };
};
```

## 🔗 **Related Documentation**

- [Student Registration](./01-student-registration.md)
- [Profile Management](./04-profile-management.md)
- [Goal Setting](./10-goal-setting.md)
- [Dashboard Overview](./08-dashboard-overview.md)
- [User Analytics](./24-activity-logging.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
