# 21. Parent Sharing System

## 📋 **Overview**

The parent sharing system enables parents and guardians to securely access, view, and interact with their student's academic information, college preparation progress, and application status. This comprehensive system provides real-time updates, collaborative tools, and privacy-controlled access to support informed family decision-making while respecting student autonomy and privacy boundaries.

## 🎯 **Sharing Objectives**

- Provide parents with appropriate access to their student's academic and college preparation data
- Enable collaborative family decision-making through shared information
- Support parent involvement while respecting student privacy preferences
- Facilitate real-time updates and notifications for important milestones
- Enable secure communication and feedback between parents and students
- Provide educational resources and guidance for parents
- Maintain compliance with privacy regulations and student consent requirements

## 👥 **Collaborative Family Interface**

### **Main Parent Sharing Dashboard**

```jsx
// Parent Sharing Dashboard Component:
const ParentSharingDashboard = () => {
  const { user } = useAuth();
  const [studentData, setStudentData] = useState(null);
  const [sharedContent, setSharedContent] = useState([]);
  const [accessLevel, setAccessLevel] = useState('limited');
  const [pendingUpdates, setPendingUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadParentSharingData();
  }, [user.uid]);

  const loadParentSharingData = async () => {
    try {
      setLoading(true);
      const [student, content, access, updates] = await Promise.all([
        ParentSharingService.getStudentData(user.uid),
        ParentSharingService.getSharedContent(user.uid),
        ParentSharingService.getAccessLevel(user.uid),
        ParentSharingService.getPendingUpdates(user.uid)
      ]);
      
      setStudentData(student);
      setSharedContent(content);
      setAccessLevel(access);
      setPendingUpdates(updates);
    } catch (error) {
      console.error('Error loading parent sharing data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="parent-sharing-dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>{studentData?.name}'s College Journey</h1>
          <p>Stay informed and support your student's path to higher education</p>
        </div>
        
        <div className="student-overview">
          <div className="student-card">
            <img 
              src={studentData?.avatar} 
              alt={studentData?.name}
              className="student-avatar"
            />
            <div className="student-info">
              <h3>{studentData?.name}</h3>
              <p className="student-grade">{studentData?.grade} • {studentData?.school}</p>
              <div className="connection-status">
                <span className={`status-indicator ${accessLevel}`}></span>
                <span className="status-text">
                  {accessLevel === 'full' ? 'Full Access' : 
                   accessLevel === 'limited' ? 'Limited Access' : 'View Only'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Pending Updates Alert */}
      {pendingUpdates.length > 0 && (
        <div className="pending-updates-alert">
          <div className="alert-header">
            <FiBell className="alert-icon" />
            <span className="alert-title">New Updates Available</span>
            <span className="updates-count">{pendingUpdates.length}</span>
          </div>
          
          <div className="updates-preview">
            {pendingUpdates.slice(0, 3).map(update => (
              <div key={update.id} className="update-preview">
                <span className="update-type">{update.type}</span>
                <span className="update-description">{update.description}</span>
                <span className="update-time">{formatRelativeDate(update.timestamp)}</span>
              </div>
            ))}
          </div>
          
          <button 
            className="view-all-updates"
            onClick={() => setActiveSection('updates')}
          >
            View All Updates
          </button>
        </div>
      )}
      
      {/* Quick Stats */}
      <div className="quick-stats">
        <div className="stats-grid">
          <StatCard
            title="Academic Progress"
            value={`${studentData?.academicProgress?.gpa || 'N/A'}`}
            subtitle={`Current GPA`}
            trend={studentData?.academicProgress?.trend}
            icon={<FiTrendingUp />}
            color="blue"
          />
          
          <StatCard
            title="College Applications"
            value={`${studentData?.applications?.submitted || 0}/${studentData?.applications?.planned || 0}`}
            subtitle="Submitted"
            trend={studentData?.applications?.trend}
            icon={<FiFileText />}
            color="green"
          />
          
          <StatCard
            title="Scholarship Applications"
            value={`${studentData?.scholarships?.applied || 0}`}
            subtitle="Applied"
            trend={studentData?.scholarships?.trend}
            icon={<FiAward />}
            color="purple"
          />
          
          <StatCard
            title="Next Deadline"
            value={studentData?.nextDeadline?.date ? formatDate(studentData.nextDeadline.date) : 'None'}
            subtitle={studentData?.nextDeadline?.type || ''}
            urgent={studentData?.nextDeadline?.urgent}
            icon={<FiCalendar />}
            color="orange"
          />
        </div>
      </div>
      
      {/* Main Content Sections */}
      <div className="main-content">
        <div className="content-navigation">
          <button 
            className={activeSection === 'overview' ? 'nav-button active' : 'nav-button'}
            onClick={() => setActiveSection('overview')}
          >
            <FiHome /> Overview
          </button>
          <button 
            className={activeSection === 'academic' ? 'nav-button active' : 'nav-button'}
            onClick={() => setActiveSection('academic')}
          >
            <FiBook /> Academic Progress
          </button>
          <button 
            className={activeSection === 'applications' ? 'nav-button active' : 'nav-button'}
            onClick={() => setActiveSection('applications')}
          >
            <FiFileText /> Applications
          </button>
          <button 
            className={activeSection === 'timeline' ? 'nav-button active' : 'nav-button'}
            onClick={() => setActiveSection('timeline')}
          >
            <FiCalendar /> Timeline
          </button>
          <button 
            className={activeSection === 'communication' ? 'nav-button active' : 'nav-button'}
            onClick={() => setActiveSection('communication')}
          >
            <FiMessageCircle /> Communication
          </button>
        </div>
        
        <div className="content-area">
          {activeSection === 'overview' && (
            <OverviewSection
              studentData={studentData}
              sharedContent={sharedContent}
              onViewDetails={handleViewDetails}
            />
          )}
          
          {activeSection === 'academic' && (
            <AcademicProgressSection
              academicData={studentData?.academicData}
              accessLevel={accessLevel}
              onRequestMoreAccess={handleRequestAccess}
            />
          )}
          
          {activeSection === 'applications' && (
            <ApplicationsSection
              applicationsData={studentData?.applicationsData}
              accessLevel={accessLevel}
              onSupportStudent={handleSupportStudent}
            />
          )}
          
          {activeSection === 'timeline' && (
            <TimelineSection
              timelineData={studentData?.timeline}
              onAddReminder={handleAddReminder}
            />
          )}
          
          {activeSection === 'communication' && (
            <CommunicationSection
              studentId={studentData?.id}
              communicationHistory={studentData?.communicationHistory}
              onSendMessage={handleSendMessage}
            />
          )}
        </div>
      </div>
    </div>
  );
};
```

### **Academic Progress Section**

```jsx
// Academic Progress Sharing Component:
const AcademicProgressSection = ({ academicData, accessLevel, onRequestMoreAccess }) => {
  const [selectedSemester, setSelectedSemester] = useState('current');
  const [viewMode, setViewMode] = useState('summary');

  return (
    <div className="academic-progress-section">
      {/* Section Header */}
      <div className="section-header">
        <h3>Academic Progress</h3>
        <p>Track your student's academic performance and achievements</p>
        
        <div className="section-controls">
          <select 
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
          >
            <option value="current">Current Semester</option>
            <option value="previous">Previous Semester</option>
            <option value="year">Full Academic Year</option>
            <option value="all">All Time</option>
          </select>
          
          <div className="view-mode-toggle">
            <button 
              className={viewMode === 'summary' ? 'active' : ''}
              onClick={() => setViewMode('summary')}
            >
              Summary
            </button>
            <button 
              className={viewMode === 'detailed' ? 'active' : ''}
              onClick={() => setViewMode('detailed')}
            >
              Detailed
            </button>
          </div>
        </div>
      </div>
      
      {/* Access Level Check */}
      {accessLevel === 'none' ? (
        <div className="access-denied">
          <FiLock className="access-icon" />
          <h4>Access Not Available</h4>
          <p>Your student hasn't shared academic progress information with you yet.</p>
          <button 
            className="request-access-btn"
            onClick={onRequestMoreAccess}
          >
            Request Access
          </button>
        </div>
      ) : (
        <div className="academic-content">
          {/* GPA Overview */}
          <div className="gpa-overview">
            <div className="gpa-card main">
              <h4>Current GPA</h4>
              <div className="gpa-display">
                <span className="gpa-value">{academicData?.currentGPA || 'N/A'}</span>
                <span className="gpa-scale">/ 4.0</span>
              </div>
              <div className="gpa-trend">
                {academicData?.gpaTrend && (
                  <>
                    <span className={`trend-indicator ${academicData.gpaTrend.direction}`}>
                      {academicData.gpaTrend.direction === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
                      {academicData.gpaTrend.change}
                    </span>
                    <span className="trend-label">vs. last semester</span>
                  </>
                )}
              </div>
            </div>
            
            <div className="gpa-card">
              <h5>Cumulative GPA</h5>
              <span className="gpa-value secondary">{academicData?.cumulativeGPA || 'N/A'}</span>
            </div>
            
            <div className="gpa-card">
              <h5>Class Rank</h5>
              <span className="rank-value">
                {academicData?.classRank ? 
                  `${academicData.classRank} of ${academicData.classSize}` : 'N/A'
                }
              </span>
            </div>
          </div>
          
          {/* Course Performance */}
          {viewMode === 'detailed' && accessLevel !== 'limited' && (
            <div className="course-performance">
              <h4>Course Performance</h4>
              <div className="courses-grid">
                {academicData?.courses?.map(course => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    showGrade={accessLevel === 'full'}
                    onViewDetails={handleViewCourseDetails}
                  />
                ))}
              </div>
            </div>
          )}
          
          {/* Academic Achievements */}
          <div className="achievements-section">
            <h4>Recent Achievements</h4>
            <div className="achievements-list">
              {academicData?.achievements?.map(achievement => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  onCelebrate={handleCelebrateAchievement}
                />
              ))}
            </div>
            
            {academicData?.achievements?.length === 0 && (
              <div className="no-achievements">
                <FiStar className="no-achievements-icon" />
                <p>No recent achievements to display</p>
              </div>
            )}
          </div>
          
          {/* Progress Charts */}
          {viewMode === 'detailed' && (
            <div className="progress-charts">
              <div className="chart-container">
                <h4>GPA Trend</h4>
                <GPATrendChart data={academicData?.gpaHistory} />
              </div>
              
              <div className="chart-container">
                <h4>Grade Distribution</h4>
                <GradeDistributionChart data={academicData?.gradeDistribution} />
              </div>
            </div>
          )}
          
          {/* Study Insights */}
          <div className="study-insights">
            <h4>Study Patterns & Insights</h4>
            <div className="insights-grid">
              <InsightCard
                title="Study Time"
                value={`${academicData?.weeklyStudyHours || 0} hrs/week`}
                trend={academicData?.studyTimeTrend}
                icon={<FiClock />}
              />
              
              <InsightCard
                title="Assignment Completion"
                value={`${academicData?.assignmentCompletionRate || 0}%`}
                trend={academicData?.completionTrend}
                icon={<FiCheckCircle />}
              />
              
              <InsightCard
                title="Test Performance"
                value={`${academicData?.averageTestScore || 0}%`}
                trend={academicData?.testScoreTrend}
                icon={<FiBarChart />}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Individual Course Card:
const CourseCard = ({ course, showGrade, onViewDetails }) => {
  return (
    <div className={`course-card ${course.status}`}>
      <div className="course-header">
        <h5>{course.name}</h5>
        <span className="course-code">{course.code}</span>
      </div>
      
      <div className="course-details">
        <div className="course-info">
          <span className="teacher">Teacher: {course.teacher}</span>
          <span className="credits">{course.credits} credits</span>
        </div>
        
        {showGrade && (
          <div className="grade-info">
            <span className={`current-grade grade-${course.currentGrade?.letter?.toLowerCase()}`}>
              {course.currentGrade?.letter || 'N/A'}
            </span>
            <span className="grade-percentage">
              {course.currentGrade?.percentage || 'N/A'}%
            </span>
          </div>
        )}
      </div>
      
      <div className="course-progress">
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${course.progressPercentage || 0}%` }}
          ></div>
        </div>
        <span className="progress-text">
          {course.progressPercentage || 0}% complete
        </span>
      </div>
      
      {course.recentAssignments && (
        <div className="recent-assignments">
          <h6>Recent Assignments:</h6>
          <div className="assignments-list">
            {course.recentAssignments.slice(0, 3).map(assignment => (
              <div key={assignment.id} className="assignment-item">
                <span className="assignment-name">{assignment.name}</span>
                <span className={`assignment-grade ${assignment.status}`}>
                  {assignment.grade || assignment.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <button 
        className="view-details-btn"
        onClick={() => onViewDetails(course)}
      >
        View Details
      </button>
    </div>
  );
};
```

### **Applications Section**

```jsx
// Applications Sharing Component:
const ApplicationsSection = ({ applicationsData, accessLevel, onSupportStudent }) => {
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('deadline');

  const filteredApplications = useMemo(() => {
    let apps = applicationsData?.applications || [];
    
    if (filterStatus !== 'all') {
      apps = apps.filter(app => app.status === filterStatus);
    }
    
    return apps.sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          return new Date(a.deadline) - new Date(b.deadline);
        case 'priority':
          return b.priority - a.priority;
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });
  }, [applicationsData, filterStatus, sortBy]);

  return (
    <div className="applications-section">
      {/* Section Header */}
      <div className="section-header">
        <h3>College Applications</h3>
        <p>Track application progress and upcoming deadlines</p>
        
        <div className="section-controls">
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Applications</option>
            <option value="draft">Draft</option>
            <option value="in_progress">In Progress</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="decision_received">Decision Received</option>
          </select>
          
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="deadline">Sort by Deadline</option>
            <option value="priority">Sort by Priority</option>
            <option value="status">Sort by Status</option>
          </select>
        </div>
      </div>
      
      {/* Applications Overview */}
      <div className="applications-overview">
        <div className="overview-stats">
          <div className="stat-card">
            <span className="stat-value">{applicationsData?.totalApplications || 0}</span>
            <span className="stat-label">Total Applications</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{applicationsData?.submittedApplications || 0}</span>
            <span className="stat-label">Submitted</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{applicationsData?.pendingApplications || 0}</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{applicationsData?.acceptances || 0}</span>
            <span className="stat-label">Acceptances</span>
          </div>
        </div>
        
        <div className="deadlines-alert">
          {applicationsData?.upcomingDeadlines?.length > 0 && (
            <div className="alert-content">
              <FiAlertTriangle className="alert-icon" />
              <div className="alert-text">
                <span className="alert-title">Upcoming Deadlines</span>
                <span className="alert-count">
                  {applicationsData.upcomingDeadlines.length} deadline(s) in the next 2 weeks
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Applications List */}
      <div className="applications-list">
        {filteredApplications.length === 0 ? (
          <div className="no-applications">
            <FiFileText className="no-apps-icon" />
            <h4>No applications found</h4>
            <p>
              {filterStatus === 'all' 
                ? "Your student hasn't started any applications yet."
                : `No applications with status: ${filterStatus}`
              }
            </p>
          </div>
        ) : (
          <div className="applications-grid">
            {filteredApplications.map(application => (
              <ApplicationCard
                key={application.id}
                application={application}
                accessLevel={accessLevel}
                onSupportStudent={onSupportStudent}
                onViewDetails={handleViewApplicationDetails}
                onOfferHelp={handleOfferHelp}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Parent Support Tools */}
      <div className="parent-support-tools">
        <h4>How You Can Help</h4>
        <div className="support-suggestions">
          <SupportSuggestionCard
            title="Review Application Essays"
            description="Offer to proofread essays and provide feedback"
            icon={<FiEdit />}
            actionText="Offer Essay Review"
            onClick={() => onSupportStudent('essay_review')}
          />
          
          <SupportSuggestionCard
            title="Help with Documentation"
            description="Assist with gathering required documents and forms"
            icon={<FiFolder />}
            actionText="Help with Docs"
            onClick={() => onSupportStudent('documentation')}
          />
          
          <SupportSuggestionCard
            title="Financial Aid Support"
            description="Help complete FAFSA and scholarship applications"
            icon={<FiDollarSign />}
            actionText="Financial Aid Help"
            onClick={() => onSupportStudent('financial_aid')}
          />
          
          <SupportSuggestionCard
            title="Deadline Reminders"
            description="Set up reminders for important deadlines"
            icon={<FiCalendar />}
            actionText="Set Reminders"
            onClick={() => onSupportStudent('deadline_reminders')}
          />
        </div>
      </div>
    </div>
  );
};

// Individual Application Card:
const ApplicationCard = ({ 
  application, 
  accessLevel, 
  onSupportStudent, 
  onViewDetails, 
  onOfferHelp 
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'submitted': return '#10B981';
      case 'in_progress': return '#3B82F6';
      case 'draft': return '#6B7280';
      case 'under_review': return '#F59E0B';
      case 'accepted': return '#059669';
      case 'rejected': return '#DC2626';
      case 'waitlisted': return '#D97706';
      default: return '#6B7280';
    }
  };

  return (
    <div className={`application-card ${application.status}`}>
      {/* University Information */}
      <div className="university-info">
        <img 
          src={application.university.logo} 
          alt={application.university.name}
          className="university-logo"
        />
        <div className="university-details">
          <h4>{application.university.name}</h4>
          <p className="university-location">
            {application.university.city}, {application.university.state}
          </p>
          <div className="application-type">
            <span className="app-type-badge">{application.type}</span>
            <span className="priority-indicator">
              Priority: {application.priority}
            </span>
          </div>
        </div>
      </div>
      
      {/* Application Status */}
      <div className="application-status">
        <div 
          className="status-indicator"
          style={{ backgroundColor: getStatusColor(application.status) }}
        ></div>
        <span className="status-text">{application.status.replace('_', ' ')}</span>
        
        {application.submittedDate && (
          <span className="submission-date">
            Submitted: {formatDate(application.submittedDate)}
          </span>
        )}
      </div>
      
      {/* Progress Information */}
      <div className="progress-information">
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${application.completionPercentage}%` }}
          ></div>
        </div>
        <span className="progress-text">
          {application.completionPercentage}% complete
        </span>
        
        {application.deadline && (
          <div className="deadline-info">
            <FiCalendar className="deadline-icon" />
            <span className="deadline-date">
              Due: {formatDate(application.deadline)}
            </span>
            <span className={`days-remaining ${application.daysRemaining <= 7 ? 'urgent' : ''}`}>
              {application.daysRemaining} days left
            </span>
          </div>
        )}
      </div>
      
      {/* Required Items */}
      {accessLevel !== 'none' && (
        <div className="required-items">
          <h5>Required Items:</h5>
          <div className="items-checklist">
            {application.requiredItems?.map(item => (
              <div key={item.id} className={`checklist-item ${item.status}`}>
                <span className="item-icon">
                  {item.status === 'completed' ? <FiCheck /> : 
                   item.status === 'in_progress' ? <FiClock /> : <FiCircle />}
                </span>
                <span className="item-name">{item.name}</span>
                {item.parentCanHelp && (
                  <button 
                    className="help-button"
                    onClick={() => onOfferHelp(application, item)}
                    title="Offer to help with this item"
                  >
                    <FiHeart />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Card Actions */}
      <div className="card-actions">
        <button 
          className="action-button secondary"
          onClick={() => onViewDetails(application)}
        >
          <FiEye /> View Details
        </button>
        
        {application.status !== 'submitted' && (
          <button 
            className="action-button primary"
            onClick={() => onSupportStudent(application)}
          >
            <FiHeart /> Offer Support
          </button>
        )}
      </div>
    </div>
  );
};
```

### **Communication Section**

```jsx
// Parent-Student Communication Component:
const CommunicationSection = ({ 
  studentId, 
  communicationHistory, 
  onSendMessage 
}) => {
  const [messageText, setMessageText] = useState('');
  const [selectedConversationType, setSelectedConversationType] = useState('general');
  const [showTemplates, setShowTemplates] = useState(false);

  const conversationTypes = {
    general: 'General Check-in',
    academic: 'Academic Discussion',
    college_planning: 'College Planning',
    deadlines: 'Deadline Reminders',
    support: 'Emotional Support',
    celebration: 'Celebration & Encouragement'
  };

  const messageTemplates = {
    general: [
      "How are you feeling about your college applications progress?",
      "Is there anything you need help with this week?",
      "I'm here if you want to talk about anything.",
    ],
    academic: [
      "How are your classes going this semester?",
      "Do you need any help with studying or homework?",
      "I noticed your grades in [subject]. Want to talk about it?",
    ],
    college_planning: [
      "Have you thought more about which colleges you're most excited about?",
      "Do you want to review your application timeline together?",
      "How can I best support you during this application process?",
    ],
    deadlines: [
      "Just a friendly reminder about the [deadline] coming up on [date].",
      "Do you have everything you need for the upcoming deadline?",
      "Let me know if you need help organizing your application materials.",
    ],
    support: [
      "I know this process can be stressful. You're doing great!",
      "Remember, I'm proud of you no matter what happens.",
      "Take breaks when you need them. Your mental health is important.",
    ],
    celebration: [
      "Congratulations on [achievement]! I'm so proud of you!",
      "You've been working so hard. I'm amazed by your dedication!",
      "This is such great progress. Keep up the excellent work!",
    ]
  };

  return (
    <div className="communication-section">
      {/* Section Header */}
      <div className="section-header">
        <h3>Communication</h3>
        <p>Stay connected and offer support through meaningful conversations</p>
      </div>
      
      {/* Communication Guidelines */}
      <div className="communication-guidelines">
        <h4>💡 Communication Tips</h4>
        <div className="guidelines-grid">
          <div className="guideline-card">
            <FiHeart className="guideline-icon" />
            <h5>Be Supportive</h5>
            <p>Focus on encouragement and understanding rather than pressure</p>
          </div>
          <div className="guideline-card">
            <FiEar className="guideline-icon" />
            <h5>Listen First</h5>
            <p>Give your student space to express their thoughts and feelings</p>
          </div>
          <div className="guideline-card">
            <FiCalendar className="guideline-icon" />
            <h5>Respect Timing</h5>
            <p>Choose appropriate times for important conversations</p>
          </div>
          <div className="guideline-card">
            <FiShield className="guideline-icon" />
            <h5>Maintain Trust</h5>
            <p>Respect their privacy and independence in decision-making</p>
          </div>
        </div>
      </div>
      
      {/* Message Composer */}
      <div className="message-composer">
        <h4>Send a Message</h4>
        
        <div className="composer-controls">
          <div className="conversation-type">
            <label>Message Type:</label>
            <select 
              value={selectedConversationType}
              onChange={(e) => setSelectedConversationType(e.target.value)}
            >
              {Object.entries(conversationTypes).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          
          <button 
            className="templates-toggle"
            onClick={() => setShowTemplates(!showTemplates)}
          >
            <FiList /> {showTemplates ? 'Hide' : 'Show'} Templates
          </button>
        </div>
        
        {/* Message Templates */}
        {showTemplates && (
          <div className="message-templates">
            <h5>Suggested Messages:</h5>
            <div className="templates-list">
              {messageTemplates[selectedConversationType]?.map((template, index) => (
                <button
                  key={index}
                  className="template-option"
                  onClick={() => setMessageText(template)}
                >
                  {template}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Message Input */}
        <div className="message-input">
          <textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type your message here..."
            rows={4}
          />
          
          <div className="message-actions">
            <button 
              className="action-button secondary"
              onClick={() => setMessageText('')}
            >
              Clear
            </button>
            <button 
              className="action-button primary"
              onClick={() => handleSendMessage()}
              disabled={!messageText.trim()}
            >
              <FiSend /> Send Message
            </button>
          </div>
        </div>
      </div>
      
      {/* Communication History */}
      <div className="communication-history">
        <h4>Recent Conversations</h4>
        
        {communicationHistory?.length === 0 ? (
          <div className="no-history">
            <FiMessageCircle className="no-history-icon" />
            <h5>No conversations yet</h5>
            <p>Start a conversation with your student using the message composer above</p>
          </div>
        ) : (
          <div className="history-list">
            {communicationHistory?.map(conversation => (
              <ConversationCard
                key={conversation.id}
                conversation={conversation}
                onReply={handleReplyToConversation}
                onViewFull={handleViewFullConversation}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Communication Insights */}
      <div className="communication-insights">
        <h4>Communication Insights</h4>
        <div className="insights-grid">
          <div className="insight-card">
            <FiMessageCircle className="insight-icon" />
            <div className="insight-content">
              <span className="insight-value">
                {communicationHistory?.length || 0}
              </span>
              <span className="insight-label">Total Conversations</span>
            </div>
          </div>
          
          <div className="insight-card">
            <FiClock className="insight-icon" />
            <div className="insight-content">
              <span className="insight-value">
                {communicationHistory?.filter(c => 
                  new Date(c.timestamp) > new Date(Date.now() - 7*24*60*60*1000)
                ).length || 0}
              </span>
              <span className="insight-label">This Week</span>
            </div>
          </div>
          
          <div className="insight-card">
            <FiTrendingUp className="insight-icon" />
            <div className="insight-content">
              <span className="insight-value">
                {calculateResponseRate(communicationHistory)}%
              </span>
              <span className="insight-label">Response Rate</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Individual Conversation Card:
const ConversationCard = ({ conversation, onReply, onViewFull }) => {
  return (
    <div className={`conversation-card ${conversation.type} ${conversation.read ? 'read' : 'unread'}`}>
      <div className="conversation-header">
        <div className="conversation-meta">
          <span className="conversation-type">{conversation.type}</span>
          <span className="conversation-date">
            {formatRelativeDate(conversation.timestamp)}
          </span>
        </div>
        
        {!conversation.read && (
          <div className="unread-indicator">
            <FiBell />
          </div>
        )}
      </div>
      
      <div className="conversation-content">
        <div className="message-preview">
          <span className="sender">You:</span>
          <span className="message-text">{conversation.lastMessage}</span>
        </div>
        
        {conversation.studentResponse && (
          <div className="response-preview">
            <span className="sender">{conversation.studentName}:</span>
            <span className="message-text">{conversation.studentResponse}</span>
          </div>
        )}
      </div>
      
      <div className="conversation-actions">
        <button 
          className="action-button secondary"
          onClick={() => onViewFull(conversation)}
        >
          <FiEye /> View Full
        </button>
        
        {!conversation.studentResponse && (
          <button 
            className="action-button primary"
            onClick={() => onReply(conversation)}
          >
            <FiMessageCircle /> Follow Up
          </button>
        )}
      </div>
    </div>
  );
};
```

## 🔧 **Technical Implementation**

### **Parent Sharing Service**

```javascript
// Parent Sharing Service:
const ParentSharingService = {
  getStudentData: async (parentId) => {
    try {
      // Get parent-student connection
      const connectionQuery = query(
        collection(db, 'parent_student_connections'),
        where('parentId', '==', parentId),
        where('status', '==', 'active')
      );
      
      const connectionSnapshot = await getDocs(connectionQuery);
      
      if (connectionSnapshot.empty) {
        throw new Error('No active student connection found');
      }
      
      const connection = connectionSnapshot.docs[0].data();
      const studentId = connection.studentId;
      const accessLevel = connection.accessLevel;
      
      // Get student data based on access level
      const studentData = await getFilteredStudentData(studentId, accessLevel);
      
      return {
        ...studentData,
        accessLevel,
        connectionId: connectionSnapshot.docs[0].id
      };
    } catch (error) {
      console.error('Error fetching student data for parent:', error);
      throw error;
    }
  },

  getFilteredStudentData: async (studentId, accessLevel) => {
    try {
      const studentDoc = await getDoc(doc(db, 'users', studentId));
      
      if (!studentDoc.exists()) {
        throw new Error('Student not found');
      }
      
      const studentData = studentDoc.data();
      
      // Apply access level filtering
      let filteredData = {
        id: studentId,
        name: studentData.name,
        avatar: studentData.avatar,
        grade: studentData.grade,
        school: studentData.school
      };
      
      if (accessLevel !== 'none') {
        // Get shared academic data
        const academicData = await getSharedAcademicData(studentId, accessLevel);
        filteredData.academicData = academicData;
        
        // Get shared application data
        const applicationsData = await getSharedApplicationsData(studentId, accessLevel);
        filteredData.applicationsData = applicationsData;
        
        // Get timeline data
        const timelineData = await getTimelineData(studentId, accessLevel);
        filteredData.timeline = timelineData;
      }
      
      return filteredData;
    } catch (error) {
      console.error('Error getting filtered student data:', error);
      throw error;
    }
  },

  sendParentMessage: async (parentId, studentId, messageData) => {
    try {
      const messageRef = await addDoc(collection(db, 'parent_student_messages'), {
        parentId,
        studentId,
        type: messageData.type,
        content: messageData.content,
        timestamp: new Date(),
        read: false,
        parentRead: true
      });
      
      // Send notification to student
      await sendNotification(studentId, {
        type: 'parent_message',
        title: 'Message from Parent',
        body: messageData.content.substring(0, 100) + '...',
        data: {
          messageId: messageRef.id,
          parentId
        }
      });
      
      logEvent(analytics, 'parent_message_sent', {
        parent_id: parentId,
        student_id: studentId,
        message_type: messageData.type
      });
      
      return messageRef.id;
    } catch (error) {
      console.error('Error sending parent message:', error);
      throw error;
    }
  },

  updateAccessLevel: async (connectionId, newAccessLevel) => {
    try {
      const connectionRef = doc(db, 'parent_student_connections', connectionId);
      
      await updateDoc(connectionRef, {
        accessLevel: newAccessLevel,
        updatedAt: new Date()
      });
      
      logEvent(analytics, 'parent_access_level_updated', {
        connection_id: connectionId,
        new_access_level: newAccessLevel
      });
      
    } catch (error) {
      console.error('Error updating access level:', error);
      throw error;
    }
  }
};
```

## 🔗 **Related Documentation**

- [Parent Connections](./19-parent-connections.md)
- [Parent Recommendations](./20-parent-recommendations.md)
- [Student Sharing](./18-student-sharing.md)
- [Dashboard Overview](./08-dashboard-overview.md)
- [Communication Features](./communication-features.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
