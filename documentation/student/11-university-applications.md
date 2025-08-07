# 11. University Applications System

## 📋 **Overview**

The university applications system enables students to discover, research, and apply to universities directly through the platform. This comprehensive system manages the entire application lifecycle from initial interest to admission decisions, providing organized tracking, deadline management, and application assistance throughout the process.

## 🎓 **Application Objectives**

- Streamline the university application process
- Provide centralized application tracking and management
- Offer guidance and support throughout applications
- Enable deadline monitoring and reminders
- Support document management and submissions
- Facilitate communication with admissions offices
- Track application status and decisions

## 📊 **Application Management Interface**

### **Applications Dashboard**

```jsx
// University Applications Dashboard Component:
const UniversityApplications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  return (
    <div className="university-applications">
      {/* Applications Header */}
      <div className="applications-header">
        <div className="header-content">
          <h1>University Applications</h1>
          <p>Manage your university applications and track your progress</p>
        </div>
        
        <div className="header-actions">
          <button 
            className="create-application-btn"
            onClick={() => setShowCreateModal(true)}
          >
            <FiPlus /> Start New Application
          </button>
          
          <button className="import-applications-btn">
            <FiDownload /> Import Applications
          </button>
        </div>
      </div>
      
      {/* Applications Overview */}
      <div className="applications-overview">
        <div className="overview-cards">
          <OverviewCard
            title="Total Applications"
            value={applications.length}
            icon={<FiFileText />}
            color="blue"
          />
          <OverviewCard
            title="In Progress"
            value={applications.filter(a => a.status === 'IN_PROGRESS').length}
            icon={<FiEdit />}
            color="orange"
          />
          <OverviewCard
            title="Submitted"
            value={applications.filter(a => a.status === 'SUBMITTED').length}
            icon={<FiCheck />}
            color="green"
          />
          <OverviewCard
            title="Pending Deadlines"
            value={getUpcomingDeadlines(applications).length}
            icon={<FiClock />}
            color="red"
          />
        </div>
        
        <div className="deadlines-summary">
          <h3>Upcoming Deadlines</h3>
          <div className="deadlines-list">
            {getUpcomingDeadlines(applications).slice(0, 3).map(app => (
              <div key={app.id} className="deadline-item">
                <span className="university-name">{app.universityName}</span>
                <span className="deadline-date">{formatDate(app.deadline)}</span>
                <span className="days-remaining">{getDaysUntilDeadline(app.deadline)} days</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Application Tabs */}
      <div className="applications-tabs">
        <div className="tab-buttons">
          <button 
            className={activeTab === 'all' ? 'active' : ''}
            onClick={() => setActiveTab('all')}
          >
            All Applications ({applications.length})
          </button>
          <button 
            className={activeTab === 'draft' ? 'active' : ''}
            onClick={() => setActiveTab('draft')}
          >
            <FiEdit /> Draft ({applications.filter(a => a.status === 'DRAFT').length})
          </button>
          <button 
            className={activeTab === 'in_progress' ? 'active' : ''}
            onClick={() => setActiveTab('in_progress')}
          >
            <FiClock /> In Progress ({applications.filter(a => a.status === 'IN_PROGRESS').length})
          </button>
          <button 
            className={activeTab === 'submitted' ? 'active' : ''}
            onClick={() => setActiveTab('submitted')}
          >
            <FiCheck /> Submitted ({applications.filter(a => a.status === 'SUBMITTED').length})
          </button>
          <button 
            className={activeTab === 'decisions' ? 'active' : ''}
            onClick={() => setActiveTab('decisions')}
          >
            <FiAward /> Decisions ({applications.filter(a => a.decision).length})
          </button>
        </div>
        
        <div className="tab-controls">
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="DEADLINE">Deadline</option>
            <option value="CREATED_DATE">Recently Created</option>
            <option value="UNIVERSITY_NAME">University Name</option>
            <option value="STATUS">Application Status</option>
          </select>
          
          <button className="filter-toggle">
            <FiFilter />
          </button>
        </div>
      </div>
      
      {/* Applications List */}
      <div className="applications-list">
        {filteredApplications.length > 0 ? (
          filteredApplications.map(application => (
            <ApplicationCard
              key={application.id}
              application={application}
              onEdit={() => setSelectedApplication(application)}
              onDelete={handleDeleteApplication}
              onView={handleViewApplication}
              onSubmit={handleSubmitApplication}
            />
          ))
        ) : (
          <div className="empty-applications">
            <FiFileText className="empty-icon" />
            <h3>No applications yet</h3>
            <p>Start your first university application to begin tracking your progress</p>
            <button 
              className="create-first-application"
              onClick={() => setShowCreateModal(true)}
            >
              <FiPlus /> Start Your First Application
            </button>
          </div>
        )}
      </div>
      
      {/* Create Application Modal */}
      {showCreateModal && (
        <CreateApplicationModal
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateApplication}
        />
      )}
      
      {/* Application Details Modal */}
      {selectedApplication && (
        <ApplicationDetailsModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onUpdate={handleUpdateApplication}
        />
      )}
    </div>
  );
};
```

### **Application Card Component**

```jsx
// Individual Application Card Component:
const ApplicationCard = ({ application, onEdit, onDelete, onView, onSubmit }) => {
  const progressPercentage = calculateApplicationProgress(application);
  const daysUntilDeadline = calculateDaysUntilDeadline(application.deadline);
  const isOverdue = daysUntilDeadline < 0;

  return (
    <div className={`application-card ${application.status.toLowerCase()}`}>
      <div className="application-header">
        <div className="university-info">
          <div className="university-logo">
            <img 
              src={application.universityLogo || '/assets/images/universities/default-logo.png'}
              alt={`${application.universityName} logo`}
              onError={(e) => e.target.src = '/assets/images/universities/default-logo.png'}
            />
          </div>
          <div className="university-details">
            <h3 className="university-name">{application.universityName}</h3>
            <p className="program-info">
              {application.program} • {application.degree}
            </p>
            <span className="application-type">{application.applicationType}</span>
          </div>
        </div>
        
        <div className="application-status">
          <span className={`status-badge ${application.status.toLowerCase()}`}>
            {formatApplicationStatus(application.status)}
          </span>
          {application.decision && (
            <span className={`decision-badge ${application.decision.toLowerCase()}`}>
              {formatDecision(application.decision)}
            </span>
          )}
        </div>
      </div>
      
      <div className="application-content">
        {/* Progress Section */}
        <div className="application-progress">
          <div className="progress-header">
            <span className="progress-label">Application Progress</span>
            <span className="progress-percentage">{progressPercentage}%</span>
          </div>
          
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          
          <div className="progress-sections">
            {application.sections.map((section, index) => (
              <div 
                key={index}
                className={`section-indicator ${section.completed ? 'completed' : ''} ${section.current ? 'current' : ''}`}
                title={section.title}
              >
                {section.completed ? <FiCheck /> : <div className="section-dot"></div>}
              </div>
            ))}
          </div>
        </div>
        
        {/* Important Dates */}
        <div className="application-dates">
          <div className="date-item">
            <FiCalendar className="date-icon" />
            <div className="date-info">
              <span className="date-label">Application Deadline</span>
              <span className={`date-value ${isOverdue ? 'overdue' : ''}`}>
                {formatDate(application.deadline)}
              </span>
            </div>
          </div>
          
          {application.earlyActionDeadline && (
            <div className="date-item">
              <FiClock className="date-icon" />
              <div className="date-info">
                <span className="date-label">Early Action</span>
                <span className="date-value">
                  {formatDate(application.earlyActionDeadline)}
                </span>
              </div>
            </div>
          )}
          
          {application.submittedAt && (
            <div className="date-item">
              <FiCheck className="date-icon" />
              <div className="date-info">
                <span className="date-label">Submitted</span>
                <span className="date-value">
                  {formatDate(application.submittedAt)}
                </span>
              </div>
            </div>
          )}
        </div>
        
        {/* Requirements Checklist */}
        <div className="requirements-checklist">
          <h4>Required Documents</h4>
          <div className="requirements-grid">
            {application.requirements.map((req, index) => (
              <div 
                key={index}
                className={`requirement-item ${req.completed ? 'completed' : ''}`}
              >
                <div className="requirement-status">
                  {req.completed ? (
                    <FiCheck className="completed-icon" />
                  ) : (
                    <div className="pending-dot"></div>
                  )}
                </div>
                <span className="requirement-title">{req.title}</span>
                {req.deadline && (
                  <span className="requirement-deadline">
                    Due: {formatDate(req.deadline)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="application-footer">
        <div className="deadline-warning">
          {daysUntilDeadline > 0 ? (
            <span className="days-remaining">
              <FiClock /> {daysUntilDeadline} days remaining
            </span>
          ) : isOverdue ? (
            <span className="overdue-warning">
              <FiAlertTriangle /> Overdue by {Math.abs(daysUntilDeadline)} days
            </span>
          ) : (
            <span className="due-today">
              <FiAlertCircle /> Due today
            </span>
          )}
        </div>
        
        <div className="application-actions">
          <button 
            className="view-button"
            onClick={() => onView(application)}
          >
            <FiEye /> View Details
          </button>
          
          {application.status !== 'SUBMITTED' && (
            <button 
              className="edit-button"
              onClick={() => onEdit(application)}
            >
              <FiEdit2 /> Continue Application
            </button>
          )}
          
          {application.status === 'READY_TO_SUBMIT' && (
            <button 
              className="submit-button"
              onClick={() => onSubmit(application)}
            >
              <FiSend /> Submit Application
            </button>
          )}
          
          <button 
            className="delete-button"
            onClick={() => onDelete(application.id)}
          >
            <FiTrash2 />
          </button>
        </div>
      </div>
    </div>
  );
};
```

## 🆕 **Application Creation System**

### **Create Application Modal**

```jsx
// Application Creation Modal Component:
const CreateApplicationModal = ({ onClose, onSave }) => {
  const [applicationData, setApplicationData] = useState({
    universityId: '',
    universityName: '',
    program: '',
    degree: '',
    applicationType: 'REGULAR',
    deadline: '',
    earlyActionDeadline: '',
    applicationFee: 0,
    requirements: []
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [suggestedUniversities, setSuggestedUniversities] = useState([]);

  const steps = [
    { title: "Select University", component: UniversitySelector },
    { title: "Program & Degree", component: ProgramSelector },
    { title: "Application Type", component: ApplicationTypeSelector },
    { title: "Requirements", component: RequirementsSetup },
    { title: "Review", component: ApplicationReview }
  ];

  return (
    <div className="create-application-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Start New University Application</h2>
          <button className="close-modal" onClick={onClose}>
            <FiX />
          </button>
        </div>
        
        <div className="application-creation-wizard">
          {/* Step Indicator */}
          <div className="step-indicator">
            {steps.map((step, index) => (
              <div 
                key={index}
                className={`step ${index <= currentStep ? 'active' : ''} ${index === currentStep ? 'current' : ''}`}
              >
                <div className="step-number">{index + 1}</div>
                <span className="step-title">{step.title}</span>
              </div>
            ))}
          </div>
          
          {/* Step Content */}
          <div className="step-content">
            <steps[currentStep].component
              applicationData={applicationData}
              onChange={setApplicationData}
              suggestedUniversities={suggestedUniversities}
            />
          </div>
          
          {/* Navigation */}
          <div className="wizard-navigation">
            <button 
              className="back-button"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              <FiArrowLeft /> Back
            </button>
            
            <div className="nav-info">
              Step {currentStep + 1} of {steps.length}
            </div>
            
            <button 
              className="next-button"
              onClick={handleNext}
              disabled={!isStepValid(currentStep, applicationData)}
            >
              {currentStep === steps.length - 1 ? (
                <>
                  <FiCheck /> Create Application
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
    </div>
  );
};
```

### **University Selection Component**

```jsx
// University Selection Step Component:
const UniversitySelector = ({ applicationData, onChange, suggestedUniversities }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUniversity, setSelectedUniversity] = useState(null);

  return (
    <div className="university-selector">
      <div className="selector-header">
        <h3>Which university would you like to apply to?</h3>
        <p>Search for universities or select from your bookmarked institutions</p>
      </div>
      
      {/* Suggested Universities */}
      {suggestedUniversities.length > 0 && (
        <div className="suggested-universities">
          <h4>Suggested Universities</h4>
          <p>Based on your profile and interests</p>
          <div className="suggestions-grid">
            {suggestedUniversities.map((university, index) => (
              <div 
                key={index}
                className="suggestion-card"
                onClick={() => handleUniversitySelect(university)}
              >
                <div className="university-logo">
                  <img 
                    src={university.logo || '/assets/images/universities/default-logo.png'}
                    alt={`${university.name} logo`}
                  />
                </div>
                <div className="university-info">
                  <h5>{university.name}</h5>
                  <p>{university.location}</p>
                  <span className="match-reason">{university.matchReason}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* University Search */}
      <div className="university-search">
        <h4>Search Universities</h4>
        <div className="search-container">
          <div className="search-input">
            <FiSearch className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search universities by name, location, or program..."
            />
          </div>
        </div>
        
        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map(university => (
              <div 
                key={university.id}
                className={`university-result ${selectedUniversity?.id === university.id ? 'selected' : ''}`}
                onClick={() => handleUniversitySelect(university)}
              >
                <div className="university-logo">
                  <img 
                    src={university.logo || '/assets/images/universities/default-logo.png'}
                    alt={`${university.name} logo`}
                  />
                </div>
                <div className="university-details">
                  <h5>{university.name}</h5>
                  <p className="university-location">{university.location}</p>
                  <div className="university-stats">
                    <span>Acceptance Rate: {university.acceptanceRate}%</span>
                    <span>Tuition: ${university.tuition?.toLocaleString()}</span>
                  </div>
                </div>
                <div className="selection-indicator">
                  {selectedUniversity?.id === university.id && (
                    <FiCheck className="selected-icon" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Bookmarked Universities */}
      <BookmarkedUniversities
        onSelect={handleUniversitySelect}
        selectedId={selectedUniversity?.id}
      />
    </div>
  );
};
```

## 📝 **Application Form Management**

### **Application Editor Interface**

```jsx
// Application Editor Component:
const ApplicationEditor = ({ application, onSave, onClose }) => {
  const [formData, setFormData] = useState(application);
  const [activeSection, setActiveSection] = useState('personal_info');
  const [unsavedChanges, setUnsavedChanges] = useState(false);

  const sections = [
    { id: 'personal_info', title: 'Personal Information', icon: FiUser },
    { id: 'academic_info', title: 'Academic Information', icon: FiBook },
    { id: 'essays', title: 'Essays & Statements', icon: FiFileText },
    { id: 'activities', title: 'Activities & Achievements', icon: FiAward },
    { id: 'recommendations', title: 'Recommendations', icon: FiUsers },
    { id: 'documents', title: 'Documents', icon: FiPaperclip },
    { id: 'review', title: 'Review & Submit', icon: FiCheck }
  ];

  return (
    <div className="application-editor">
      <div className="editor-header">
        <div className="application-info">
          <h2>{application.universityName} Application</h2>
          <p>{application.program} • {application.degree}</p>
        </div>
        
        <div className="editor-actions">
          <button 
            className="save-draft"
            onClick={handleSaveDraft}
            disabled={!unsavedChanges}
          >
            <FiSave /> Save Draft
          </button>
          <button className="close-editor" onClick={onClose}>
            <FiX /> Close
          </button>
        </div>
      </div>
      
      <div className="editor-content">
        {/* Section Navigation */}
        <div className="section-navigation">
          {sections.map(section => (
            <button
              key={section.id}
              className={`section-nav-item ${activeSection === section.id ? 'active' : ''} ${getSectionStatus(formData, section.id)}`}
              onClick={() => setActiveSection(section.id)}
            >
              <section.icon className="section-icon" />
              <span className="section-title">{section.title}</span>
              <div className="section-status">
                {getSectionStatus(formData, section.id) === 'completed' ? (
                  <FiCheck className="completed-icon" />
                ) : getSectionStatus(formData, section.id) === 'in-progress' ? (
                  <div className="in-progress-dot"></div>
                ) : null}
              </div>
            </button>
          ))}
        </div>
        
        {/* Section Content */}
        <div className="section-content">
          {activeSection === 'personal_info' && (
            <PersonalInformationSection
              data={formData.personalInfo}
              onChange={(data) => updateSection('personalInfo', data)}
              requirements={application.requirements.filter(r => r.section === 'personal_info')}
            />
          )}
          
          {activeSection === 'academic_info' && (
            <AcademicInformationSection
              data={formData.academicInfo}
              onChange={(data) => updateSection('academicInfo', data)}
              requirements={application.requirements.filter(r => r.section === 'academic_info')}
            />
          )}
          
          {activeSection === 'essays' && (
            <EssaysSection
              data={formData.essays}
              onChange={(data) => updateSection('essays', data)}
              prompts={application.essayPrompts}
              requirements={application.requirements.filter(r => r.section === 'essays')}
            />
          )}
          
          {activeSection === 'activities' && (
            <ActivitiesSection
              data={formData.activities}
              onChange={(data) => updateSection('activities', data)}
              requirements={application.requirements.filter(r => r.section === 'activities')}
            />
          )}
          
          {activeSection === 'recommendations' && (
            <RecommendationsSection
              data={formData.recommendations}
              onChange={(data) => updateSection('recommendations', data)}
              requirements={application.requirements.filter(r => r.section === 'recommendations')}
            />
          )}
          
          {activeSection === 'documents' && (
            <DocumentsSection
              data={formData.documents}
              onChange={(data) => updateSection('documents', data)}
              requirements={application.requirements.filter(r => r.section === 'documents')}
            />
          )}
          
          {activeSection === 'review' && (
            <ReviewSection
              data={formData}
              application={application}
              onSubmit={handleSubmitApplication}
            />
          )}
        </div>
      </div>
      
      {/* Section Navigation Footer */}
      <div className="editor-footer">
        <button 
          className="prev-section"
          onClick={() => navigateSection(-1)}
          disabled={activeSection === sections[0].id}
        >
          <FiArrowLeft /> Previous
        </button>
        
        <div className="section-progress">
          {sections.findIndex(s => s.id === activeSection) + 1} of {sections.length}
        </div>
        
        <button 
          className="next-section"
          onClick={() => navigateSection(1)}
          disabled={activeSection === sections[sections.length - 1].id}
        >
          Next <FiArrowRight />
        </button>
      </div>
    </div>
  );
};
```

### **Personal Information Section**

```jsx
// Personal Information Form Section:
const PersonalInformationSection = ({ data, onChange, requirements }) => {
  const [formData, setFormData] = useState(data || {});

  return (
    <div className="personal-info-section">
      <div className="section-header">
        <h3>Personal Information</h3>
        <p>Provide your basic personal details for the application</p>
      </div>
      
      <div className="form-content">
        <div className="form-group">
          <label>Legal Name *</label>
          <div className="name-fields">
            <input
              type="text"
              value={formData.firstName || ''}
              onChange={(e) => updateField('firstName', e.target.value)}
              placeholder="First Name"
              required
            />
            <input
              type="text"
              value={formData.middleName || ''}
              onChange={(e) => updateField('middleName', e.target.value)}
              placeholder="Middle Name"
            />
            <input
              type="text"
              value={formData.lastName || ''}
              onChange={(e) => updateField('lastName', e.target.value)}
              placeholder="Last Name"
              required
            />
          </div>
        </div>
        
        <div className="form-group">
          <label>Preferred Name</label>
          <input
            type="text"
            value={formData.preferredName || ''}
            onChange={(e) => updateField('preferredName', e.target.value)}
            placeholder="Name you prefer to go by"
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Date of Birth *</label>
            <input
              type="date"
              value={formData.dateOfBirth || ''}
              onChange={(e) => updateField('dateOfBirth', e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label>Gender *</label>
            <select
              value={formData.gender || ''}
              onChange={(e) => updateField('gender', e.target.value)}
              required
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="non-binary">Non-binary</option>
              <option value="prefer-not-to-answer">Prefer not to answer</option>
            </select>
          </div>
        </div>
        
        <div className="form-group">
          <label>Email Address *</label>
          <input
            type="email"
            value={formData.email || ''}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="your.email@example.com"
            required
          />
        </div>
        
        <div className="form-group">
          <label>Phone Number *</label>
          <input
            type="tel"
            value={formData.phone || ''}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder="+1 (555) 123-4567"
            required
          />
        </div>
        
        <div className="form-group">
          <label>Current Address *</label>
          <div className="address-fields">
            <input
              type="text"
              value={formData.address?.street || ''}
              onChange={(e) => updateAddressField('street', e.target.value)}
              placeholder="Street Address"
              required
            />
            <div className="address-row">
              <input
                type="text"
                value={formData.address?.city || ''}
                onChange={(e) => updateAddressField('city', e.target.value)}
                placeholder="City"
                required
              />
              <input
                type="text"
                value={formData.address?.state || ''}
                onChange={(e) => updateAddressField('state', e.target.value)}
                placeholder="State/Province"
                required
              />
              <input
                type="text"
                value={formData.address?.zipCode || ''}
                onChange={(e) => updateAddressField('zipCode', e.target.value)}
                placeholder="ZIP/Postal Code"
                required
              />
            </div>
            <input
              type="text"
              value={formData.address?.country || ''}
              onChange={(e) => updateAddressField('country', e.target.value)}
              placeholder="Country"
              required
            />
          </div>
        </div>
        
        <div className="form-group">
          <label>Citizenship Status *</label>
          <select
            value={formData.citizenshipStatus || ''}
            onChange={(e) => updateField('citizenshipStatus', e.target.value)}
            required
          >
            <option value="">Select Status</option>
            <option value="us-citizen">U.S. Citizen</option>
            <option value="permanent-resident">Permanent Resident</option>
            <option value="international">International Student</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        {formData.citizenshipStatus === 'international' && (
          <div className="form-group">
            <label>Country of Citizenship *</label>
            <input
              type="text"
              value={formData.countryOfCitizenship || ''}
              onChange={(e) => updateField('countryOfCitizenship', e.target.value)}
              placeholder="Country of Citizenship"
              required
            />
          </div>
        )}
        
        {/* Emergency Contact */}
        <div className="form-section">
          <h4>Emergency Contact</h4>
          <div className="form-row">
            <div className="form-group">
              <label>Contact Name *</label>
              <input
                type="text"
                value={formData.emergencyContact?.name || ''}
                onChange={(e) => updateEmergencyContactField('name', e.target.value)}
                placeholder="Full Name"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Relationship *</label>
              <input
                type="text"
                value={formData.emergencyContact?.relationship || ''}
                onChange={(e) => updateEmergencyContactField('relationship', e.target.value)}
                placeholder="e.g., Parent, Guardian"
                required
              />
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>Phone Number *</label>
              <input
                type="tel"
                value={formData.emergencyContact?.phone || ''}
                onChange={(e) => updateEmergencyContactField('phone', e.target.value)}
                placeholder="+1 (555) 123-4567"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={formData.emergencyContact?.email || ''}
                onChange={(e) => updateEmergencyContactField('email', e.target.value)}
                placeholder="emergency.contact@example.com"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Requirements Checklist */}
      <div className="requirements-checklist">
        <h4>Section Requirements</h4>
        <ul>
          {requirements.map((req, index) => (
            <li key={index} className={req.completed ? 'completed' : 'pending'}>
              {req.completed ? <FiCheck /> : <FiCircle />}
              {req.title}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
```

## 📊 **Application Status Tracking**

### **Status Management System**

```javascript
// Application Status Service:
const ApplicationStatusService = {
  statusTypes: {
    DRAFT: {
      label: 'Draft',
      description: 'Application saved but not started',
      color: 'gray',
      actions: ['edit', 'delete']
    },
    IN_PROGRESS: {
      label: 'In Progress',
      description: 'Application is being completed',
      color: 'blue',
      actions: ['edit', 'save', 'delete']
    },
    READY_TO_SUBMIT: {
      label: 'Ready to Submit',
      description: 'All requirements completed',
      color: 'green',
      actions: ['edit', 'submit', 'delete']
    },
    SUBMITTED: {
      label: 'Submitted',
      description: 'Application submitted to university',
      color: 'orange',
      actions: ['view', 'track']
    },
    UNDER_REVIEW: {
      label: 'Under Review',
      description: 'Application being reviewed by admissions',
      color: 'yellow',
      actions: ['view', 'track']
    },
    DECISION_MADE: {
      label: 'Decision Made',
      description: 'Admissions decision available',
      color: 'purple',
      actions: ['view', 'respond']
    }
  },

  updateApplicationStatus: async (applicationId, newStatus, additionalData = {}) => {
    try {
      const updateData = {
        status: newStatus,
        updatedAt: new Date(),
        ...additionalData
      };

      // Add status-specific data
      switch (newStatus) {
        case 'SUBMITTED':
          updateData.submittedAt = new Date();
          updateData.confirmationNumber = generateConfirmationNumber();
          break;
        case 'UNDER_REVIEW':
          updateData.reviewStartedAt = new Date();
          break;
        case 'DECISION_MADE':
          updateData.decisionDate = new Date();
          break;
      }

      await updateDoc(doc(db, 'user_applications', applicationId), updateData);
      
      // Send notification
      await NotificationService.createNotification({
        type: 'APPLICATION_STATUS_UPDATE',
        title: `Application Status Updated`,
        message: `Your ${updateData.universityName} application status changed to ${this.statusTypes[newStatus].label}`,
        applicationId: applicationId
      });

      // Log status change
      logEvent(analytics, 'application_status_changed', {
        application_id: applicationId,
        new_status: newStatus,
        previous_status: additionalData.previousStatus
      });

      return updateData;
    } catch (error) {
      console.error('Error updating application status:', error);
      throw error;
    }
  },

  getApplicationProgress: (application) => {
    const totalSections = application.sections.length;
    const completedSections = application.sections.filter(s => s.completed).length;
    return Math.round((completedSections / totalSections) * 100);
  },

  validateApplicationReadiness: (application) => {
    const validationResults = {
      isReady: false,
      completedSections: 0,
      totalSections: application.sections.length,
      missingRequirements: []
    };

    // Check each section
    application.sections.forEach(section => {
      if (section.completed) {
        validationResults.completedSections++;
      } else {
        validationResults.missingRequirements.push(section.title);
      }
    });

    // Check required documents
    application.requirements.forEach(req => {
      if (req.required && !req.completed) {
        validationResults.missingRequirements.push(req.title);
      }
    });

    validationResults.isReady = validationResults.missingRequirements.length === 0;
    
    return validationResults;
  }
};
```

## 🔗 **Integration with University Data**

### **University Application Requirements**

```javascript
// University Requirements Service:
const UniversityRequirementsService = {
  getApplicationRequirements: async (universityId, program) => {
    try {
      const universityDoc = await getDoc(doc(db, 'universities', universityId));
      const universityData = universityDoc.data();
      
      const baseRequirements = [
        {
          id: 'personal_info',
          title: 'Personal Information',
          section: 'personal_info',
          required: true,
          description: 'Basic personal and contact information'
        },
        {
          id: 'academic_transcript',
          title: 'Official Transcript',
          section: 'documents',
          required: true,
          description: 'Official high school or college transcript'
        },
        {
          id: 'standardized_tests',
          title: 'Standardized Test Scores',
          section: 'academic_info',
          required: true,
          description: 'SAT, ACT, or other required test scores'
        },
        {
          id: 'personal_statement',
          title: 'Personal Statement',
          section: 'essays',
          required: true,
          description: 'Main personal statement or essay'
        },
        {
          id: 'recommendation_letters',
          title: 'Letters of Recommendation',
          section: 'recommendations',
          required: true,
          description: 'Letters from teachers or counselors',
          count: universityData.requirementsConfig?.recommendationLetters || 2
        }
      ];

      // Add program-specific requirements
      if (universityData.programRequirements?.[program]) {
        baseRequirements.push(...universityData.programRequirements[program]);
      }

      // Add optional requirements
      if (universityData.optionalRequirements) {
        baseRequirements.push(...universityData.optionalRequirements.map(req => ({
          ...req,
          required: false
        })));
      }

      return baseRequirements;
    } catch (error) {
      console.error('Error fetching application requirements:', error);
      return defaultRequirements;
    }
  },

  getEssayPrompts: async (universityId, program) => {
    try {
      const universityDoc = await getDoc(doc(db, 'universities', universityId));
      const universityData = universityDoc.data();
      
      return universityData.essayPrompts || [
        {
          id: 'main_essay',
          title: 'Personal Statement',
          prompt: 'Please write a personal statement describing your academic and career goals.',
          wordLimit: 650,
          required: true
        }
      ];
    } catch (error) {
      console.error('Error fetching essay prompts:', error);
      return [];
    }
  }
};
```

## 🔧 **Technical Implementation**

### **Application State Management**

```javascript
// Applications Context Provider:
const ApplicationsContext = createContext();

export const ApplicationsProvider = ({ children }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const createApplication = async (applicationData) => {
    try {
      const newApplication = {
        ...applicationData,
        id: generateId(),
        userId: user.uid,
        status: 'DRAFT',
        progress: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        sections: generateApplicationSections(applicationData),
        requirements: await UniversityRequirementsService.getApplicationRequirements(
          applicationData.universityId, 
          applicationData.program
        )
      };

      await addDoc(collection(db, 'user_applications'), newApplication);
      setApplications(prev => [...prev, newApplication]);
      
      // Log application creation
      logEvent(analytics, 'application_created', {
        university_id: applicationData.universityId,
        program: applicationData.program,
        application_type: applicationData.applicationType
      });
      
      return newApplication;
    } catch (error) {
      console.error('Error creating application:', error);
      throw error;
    }
  };

  const updateApplication = async (applicationId, updates) => {
    try {
      await updateDoc(doc(db, 'user_applications', applicationId), {
        ...updates,
        updatedAt: new Date()
      });
      
      setApplications(prev => 
        prev.map(app => 
          app.id === applicationId 
            ? { ...app, ...updates }
            : app
        )
      );
    } catch (error) {
      console.error('Error updating application:', error);
      throw error;
    }
  };

  const deleteApplication = async (applicationId) => {
    try {
      await deleteDoc(doc(db, 'user_applications', applicationId));
      setApplications(prev => prev.filter(app => app.id !== applicationId));
    } catch (error) {
      console.error('Error deleting application:', error);
      throw error;
    }
  };

  return (
    <ApplicationsContext.Provider value={{
      applications,
      loading,
      createApplication,
      updateApplication,
      deleteApplication
    }}>
      {children}
    </ApplicationsContext.Provider>
  );
};
```

## 🔗 **Related Documentation**

- [Goal Setting & Tracking](./10-goal-setting.md)
- [University Exploration](./05-university-exploration.md)
- [Scholarship Applications](./12-scholarship-applications.md)
- [Application Management](./13-application-management.md)
- [Document Upload System](./15-document-management.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
