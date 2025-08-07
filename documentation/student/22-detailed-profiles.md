# 22. Detailed University & Scholarship Profiles

## 📋 **Overview**

Detailed profiles provide comprehensive information about universities and scholarships, enabling students to make informed decisions. These profile pages serve as the primary information hub for each educational opportunity, featuring extensive details, multimedia content, and interactive elements.

## 🎯 **Profile Objectives**

- Provide comprehensive institutional information
- Enable detailed research and comparison
- Support informed decision-making
- Facilitate application processes
- Enhance user engagement and understanding

## 🏛️ **University Profile Structure**

### **University Profile Layout**

```jsx
// University Profile Page Structure:
<div className="university-profile">
  {/* Hero Section */}
  <section className="hero-banner">
    <div className="university-header">
      <img src={university.logo} alt="University Logo" />
      <div className="basic-info">
        <h1>{university.name}</h1>
        <div className="location">
          <FiMapPin /> {university.city}, {university.country}
        </div>
        <div className="ranking">
          <BiCrown /> World Ranking: #{university.ranking}
        </div>
      </div>
      <div className="quick-stats">
        <div className="stat">
          <span className="value">{university.studentCount}</span>
          <span className="label">Students</span>
        </div>
        <div className="stat">
          <span className="value">{university.acceptanceRate}%</span>
          <span className="label">Acceptance Rate</span>
        </div>
        <div className="stat">
          <span className="value">{university.tuitionFee}</span>
          <span className="label">Annual Tuition</span>
        </div>
      </div>
    </div>
    
    {/* Action Buttons */}
    <div className="action-buttons">
      <button className="bookmark-btn">
        <FiHeart /> Bookmark
      </button>
      <button className="apply-btn">
        <FiExternalLink /> Apply Now
      </button>
      <button className="share-btn">
        <FiShare /> Share
      </button>
    </div>
  </section>

  {/* Detailed Information Sections */}
  <div className="profile-content">
    {/* Quick Stats Bar */}
    <section className="quick-stats-bar">
      <div className="stat-item">
        <FiUsers className="icon" />
        <span>{university.studentCount} Students</span>
      </div>
      <div className="stat-item">
        <FiGlobe className="icon" />
        <span>{university.internationalStudents}% International</span>
      </div>
      <div className="stat-item">
        <FiCalendar className="icon" />
        <span>Est. {university.establishedYear}</span>
      </div>
      <div className="stat-item">
        <FiDollarSign className="icon" />
        <span>${university.tuitionFee}/year</span>
      </div>
    </section>

    {/* Overview Section */}
    <section className="overview-section">
      <h2>University Overview</h2>
      <p className="description">{university.description}</p>
      
      <div className="highlights-grid">
        <div className="highlight-item">
          <h4>Type</h4>
          <span>{university.type}</span>
        </div>
        <div className="highlight-item">
          <h4>Campus Size</h4>
          <span>{university.campusSize}</span>
        </div>
        <div className="highlight-item">
          <h4>Language of Instruction</h4>
          <span>{university.language}</span>
        </div>
        <div className="highlight-item">
          <h4>Academic Calendar</h4>
          <span>{university.academicCalendar}</span>
        </div>
      </div>
    </section>

    {/* Academic Programs */}
    <section className="programs-section">
      <h2>Academic Programs</h2>
      <div className="programs-grid">
        {university.programs.map(program => (
          <div key={program} className="program-item">
            <FiBook className="icon" />
            <span>{program}</span>
          </div>
        ))}
      </div>
      
      <div className="majors-section">
        <h3>Available Majors ({university.majors.length})</h3>
        <div className="majors-list">
          {university.majors.map(major => (
            <div key={major.majorName} className="major-item">
              <span className="major-name">{major.majorName}</span>
              {major.majorRanking && (
                <span className="major-ranking">
                  Ranking: #{major.majorRanking}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Admission Information */}
    <section className="admission-section">
      <h2>Admission Information</h2>
      <div className="admission-grid">
        <div className="admission-item">
          <h4>Acceptance Rate</h4>
          <span className="percentage">{university.acceptanceRate}%</span>
        </div>
        <div className="admission-item">
          <h4>Application Deadline</h4>
          <span>{formatDate(university.applicationDeadline)}</span>
        </div>
        <div className="admission-item">
          <h4>Application Fee</h4>
          <span>${university.applicationFee}</span>
        </div>
      </div>
      
      <div className="requirements-section">
        <h3>Admission Requirements</h3>
        <ul className="requirements-list">
          {university.requirements.map((requirement, index) => (
            <li key={index} className="requirement-item">
              <FiCheck className="check-icon" />
              <span>{requirement}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* Tuition and Financial Aid */}
    <section className="financial-section">
      <h2>Tuition & Financial Aid</h2>
      <div className="financial-grid">
        <div className="financial-item">
          <h4>Annual Tuition</h4>
          <span className="amount">${university.tuitionFee}</span>
        </div>
        <div className="financial-item">
          <h4>Living Expenses</h4>
          <span className="amount">${university.livingExpenses}</span>
        </div>
        <div className="financial-item">
          <h4>Total Annual Cost</h4>
          <span className="amount">${university.totalCost}</span>
        </div>
      </div>
      
      {university.scholarships && university.scholarships.length > 0 && (
        <div className="scholarships-available">
          <h3>Available Scholarships</h3>
          <div className="scholarship-list">
            {university.scholarships.map(scholarship => (
              <div key={scholarship} className="scholarship-item">
                <FiAward className="icon" />
                <span>{scholarship}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>

    {/* Contact Information */}
    <section className="contact-section">
      <h2>Contact Information</h2>
      <div className="contact-grid">
        <div className="contact-item">
          <FiMail className="icon" />
          <span>{university.contactEmail}</span>
        </div>
        <div className="contact-item">
          <FiPhone className="icon" />
          <span>{university.contactPhone}</span>
        </div>
        <div className="contact-item">
          <FiGlobe className="icon" />
          <a href={university.website} target="_blank" rel="noopener noreferrer">
            Official Website
          </a>
        </div>
        <div className="contact-item">
          <FiMapPin className="icon" />
          <span>{university.address}</span>
        </div>
      </div>
    </section>
  </div>
</div>
```

### **University Data Structure**

```javascript
// Comprehensive University Profile:
{
  id: string,
  name: string,
  logo: string,
  
  // Location Information
  country: string,
  city: string,
  region: string,
  timezone: string,
  
  // Basic Information
  type: "Public" | "Private" | "Research" | "Liberal Arts",
  establishedYear: number,
  language: string,
  accreditation: [string],
  
  // Academic Information
  programs: [string], // ["Bachelor", "Master", "PhD"]
  majors: [
    {
      majorName: string,
      majorRanking: number,
      department: string,
      duration: string
    }
  ],
  
  // Rankings and Recognition
  ranking: number,
  worldRanking: number,
  nationalRanking: number,
  subjectRankings: {
    engineering: number,
    business: number,
    medicine: number,
    // ... other subjects
  },
  
  // Statistics
  studentCount: number,
  internationalStudents: number,
  facultyCount: number,
  studentToFacultyRatio: string,
  graduationRate: number,
  employmentRate: number,
  
  // Financial Information
  tuitionFee: number,
  livingExpenses: number,
  applicationFee: number,
  financialAidAvailable: boolean,
  scholarships: [string],
  
  // Admission Information
  acceptanceRate: number,
  applicationDeadline: date,
  requirements: [string],
  testScoreRequirements: {
    SAT: { min: number, avg: number },
    ACT: { min: number, avg: number },
    IELTS: { min: number },
    TOEFL: { min: number }
  },
  
  // Campus Information
  campusSize: string,
  dormitories: boolean,
  campusType: "Urban" | "Suburban" | "Rural",
  facilities: [string],
  
  // Contact and Links
  website: string,
  contactEmail: string,
  contactPhone: string,
  address: string,
  socialMedia: {
    facebook: string,
    twitter: string,
    instagram: string,
    linkedin: string
  },
  
  // Media
  images: [string],
  virtualTour: string,
  videos: [string],
  
  // Additional Information
  description: string,
  highlights: [string],
  notableAlumni: [string],
  partnerships: [string],
  
  // System Information
  lastUpdated: timestamp,
  viewCount: number,
  bookmarkCount: number,
  applicationCount: number
}
```

## 🎓 **Scholarship Profile Structure**

### **Scholarship Profile Layout**

```jsx
// Scholarship Profile Page Structure:
<div className="scholarship-profile">
  {/* Hero Section */}
  <section className="scholarship-hero">
    <div className="scholarship-header">
      <div className="scholarship-basic-info">
        <h1>{scholarship.name}</h1>
        <div className="organization">
          <FiAward /> Sponsored by {scholarship.organization}
        </div>
        <div className="location">
          <FiMapPin /> {scholarship.country}
        </div>
      </div>
      
      <div className="scholarship-highlights">
        {scholarship.amount && (
          <div className="highlight-badge amount">
            <FiDollarSign />
            <span>{scholarship.amount}</span>
          </div>
        )}
        {scholarship.deadline && (
          <div className="highlight-badge deadline">
            <FiCalendar />
            <span>{formatDeadline(scholarship.deadline)}</span>
          </div>
        )}
        <div className="highlight-badge type">
          <FiTag />
          <span>{scholarship.type}</span>
        </div>
      </div>
    </div>
    
    {/* Action Buttons */}
    <div className="scholarship-actions">
      <button className="bookmark-btn">
        <FiHeart /> Bookmark
      </button>
      <button className="apply-btn">
        <FiExternalLink /> Apply Now
      </button>
      <button className="share-btn">
        <FiShare /> Share
      </button>
    </div>
  </section>

  {/* Scholarship Details */}
  <div className="scholarship-content">
    {/* Overview Section */}
    <section className="scholarship-overview">
      <h2>Scholarship Overview</h2>
      <p className="description">{scholarship.description}</p>
      
      <div className="overview-grid">
        <div className="overview-item">
          <h4>Scholarship Type</h4>
          <span>{scholarship.type}</span>
        </div>
        <div className="overview-item">
          <h4>Coverage</h4>
          <div className="coverage-list">
            {scholarship.coverage.map(item => (
              <span key={item} className="coverage-item">{item}</span>
            ))}
          </div>
        </div>
        <div className="overview-item">
          <h4>Duration</h4>
          <span>{scholarship.duration}</span>
        </div>
        <div className="overview-item">
          <h4>Renewable</h4>
          <span>{scholarship.renewable ? 'Yes' : 'No'}</span>
        </div>
      </div>
    </section>

    {/* Eligibility Requirements */}
    <section className="eligibility-section">
      <h2>Eligibility Requirements</h2>
      <div className="requirements-grid">
        {scholarship.eligibility.map((requirement, index) => (
          <div key={index} className="requirement-card">
            <FiCheck className="check-icon" />
            <span>{requirement}</span>
          </div>
        ))}
      </div>
      
      {scholarship.academicRequirements && (
        <div className="academic-requirements">
          <h3>Academic Requirements</h3>
          <div className="academic-grid">
            {scholarship.academicRequirements.minimumGPA && (
              <div className="academic-item">
                <span className="label">Minimum GPA:</span>
                <span className="value">{scholarship.academicRequirements.minimumGPA}</span>
              </div>
            )}
            {scholarship.academicRequirements.testScores && (
              <div className="test-scores">
                <h4>Test Score Requirements:</h4>
                {Object.entries(scholarship.academicRequirements.testScores).map(([test, score]) => (
                  <div key={test} className="test-score-item">
                    <span className="test-name">{test}:</span>
                    <span className="score">{score}+</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>

    {/* Available Universities */}
    {scholarship.universities && scholarship.universities.length > 0 && (
      <section className="universities-section">
        <h2>Available at Universities ({scholarship.universities.length})</h2>
        <div className="universities-grid">
          {scholarship.universities.map(university => (
            <div key={university.universityId} className="university-card">
              <h3>{university.universityName}</h3>
              <div className="university-info">
                <div className="location">
                  <FiMapPin /> {university.country}
                </div>
                {university.ranking && (
                  <div className="ranking">
                    <BiCrown /> Ranking: #{university.ranking}
                  </div>
                )}
              </div>
              
              {university.majors && university.majors.length > 0 && (
                <div className="available-majors">
                  <h4>Available Majors for this Scholarship:</h4>
                  <div className="majors-list">
                    {university.majors.map((major, index) => (
                      <span key={index} className="major-tag">{major}</span>
                    ))}
                  </div>
                </div>
              )}
              
              <button 
                onClick={() => navigate(`/university/${university.universityId}`)}
                className="view-university-btn"
              >
                <FiExternalLink /> View University
              </button>
            </div>
          ))}
        </div>
      </section>
    )}

    {/* Application Information */}
    <section className="application-section">
      <h2>Application Information</h2>
      <div className="application-grid">
        <div className="application-item">
          <h4>Application Deadline</h4>
          <span className="deadline">{formatDate(scholarship.deadline)}</span>
          <div className="countdown">
            {calculateDaysUntilDeadline(scholarship.deadline)} days remaining
          </div>
        </div>
        
        <div className="application-item">
          <h4>Application Process</h4>
          <ol className="process-list">
            {scholarship.applicationProcess.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </div>
        
        <div className="application-item">
          <h4>Required Documents</h4>
          <ul className="documents-list">
            {scholarship.requiredDocuments.map((document, index) => (
              <li key={index} className="document-item">
                <FiFileText className="icon" />
                <span>{document}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      {scholarship.link && (
        <div className="apply-section">
          <a 
            href={scholarship.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="apply-button"
          >
            <FiExternalLink /> Apply Now
          </a>
        </div>
      )}
    </section>

    {/* Contact Information */}
    <section className="scholarship-contact">
      <h2>Contact Information</h2>
      <div className="contact-grid">
        <div className="contact-item">
          <FiMail className="icon" />
          <span>{scholarship.contactInfo.email}</span>
        </div>
        <div className="contact-item">
          <FiPhone className="icon" />
          <span>{scholarship.contactInfo.phone}</span>
        </div>
        <div className="contact-item">
          <FiGlobe className="icon" />
          <a href={scholarship.website} target="_blank" rel="noopener noreferrer">
            Official Website
          </a>
        </div>
      </div>
    </section>
  </div>
</div>
```

### **Scholarship Data Structure**

```javascript
// Comprehensive Scholarship Profile:
{
  id: string,
  name: string,
  organization: string,
  logo: string,
  
  // Basic Information
  country: string,
  type: string,
  category: string,
  level: "Undergraduate" | "Graduate" | "Postgraduate" | "All",
  
  // Financial Information
  amount: string,
  coverage: [string], // ["Tuition", "Living expenses", "Books", "Travel"]
  duration: string,
  renewable: boolean,
  renewalCriteria: [string],
  
  // Eligibility Criteria
  eligibility: [string],
  academicRequirements: {
    minimumGPA: number,
    academicLevel: string,
    testScores: {
      SAT: number,
      ACT: number,
      IELTS: number,
      TOEFL: number,
      GRE: number,
      GMAT: number
    },
    fieldOfStudy: [string]
  },
  
  // Demographics and Special Criteria
  targetDemographics: {
    nationality: [string],
    gender: string,
    age: { min: number, max: number },
    economicBackground: string,
    minority: boolean,
    disability: boolean
  },
  
  // Application Information
  deadline: date,
  applicationOpenDate: date,
  applicationProcess: [string],
  requiredDocuments: [string],
  link: string,
  selectionCriteria: [string],
  
  // University Partnerships
  universities: [
    {
      universityId: string,
      universityName: string,
      country: string,
      ranking: number,
      majors: [string] // Available majors for this scholarship
    }
  ],
  
  // Additional Information
  description: string,
  benefits: [string],
  obligations: [string],
  successStories: [string],
  
  // Statistics
  applicationCount: number,
  successRate: number,
  competitiveness: "Low" | "Medium" | "High" | "Very High",
  
  // Contact Information
  contactInfo: {
    email: string,
    phone: string,
    address: string
  },
  website: string,
  
  // Media
  images: [string],
  documents: [string],
  videos: [string],
  
  // System Information
  lastUpdated: timestamp,
  viewCount: number,
  bookmarkCount: number,
  applicationCount: number
}
```

## 🎨 **Interactive Features**

### **User Interaction Elements**

#### **Bookmark Functionality**
```javascript
// Bookmark State Management:
- Real-time bookmark status display
- One-click bookmark toggle
- Visual feedback on bookmark action
- Bookmark count display
- Integration with dashboard bookmarks
```

#### **Application Tracking**
```javascript
// Application Integration:
- Direct application links
- Application status tracking
- Deadline countdown timers
- Required document checklists
- Progress indicators
```

#### **Sharing Capabilities**
```javascript
// Sharing Features:
- Social media sharing
- Email sharing with custom message
- Copy link to clipboard
- Parent sharing (for connected students)
- Export profile information
```

### **Responsive Design Elements**

```css
/* Mobile Optimizations: */
.university-profile, .scholarship-profile {
  /* Adaptive layout for mobile screens */
  @media (max-width: 768px) {
    .hero-banner {
      flex-direction: column;
      text-align: center;
    }
    
    .quick-stats {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .profile-content {
      padding: 1rem;
    }
    
    .action-buttons {
      position: fixed;
      bottom: 20px;
      left: 20px;
      right: 20px;
      display: flex;
      gap: 10px;
    }
  }
}
```

## 📊 **Analytics & Tracking**

### **Profile View Analytics**

```javascript
// Tracked Metrics:
- Profile view duration
- Section engagement rates
- Click-through rates on action buttons
- Bookmark conversion rates
- Application initiation rates
- Sharing activity
- Return visit patterns
```

### **User Behavior Insights**

```javascript
// Behavioral Analytics:
- Most viewed profile sections
- Common user flow patterns
- Exit points and bounce rates
- Mobile vs desktop usage patterns
- Time-of-day access patterns
- Seasonal viewing trends
```

## 🔧 **Technical Implementation**

### **Frontend Components**

```jsx
// Key Components:
- UniversityProfile.jsx: Complete university profile page
- ScholarshipProfile.jsx: Complete scholarship profile page
- ProfileHero.jsx: Header section with key information
- ProfileStats.jsx: Statistics and quick facts
- ProfileSections.jsx: Detailed information sections
- ActionButtons.jsx: Bookmark, apply, share functionality
- ContactInfo.jsx: Contact information display
```

### **State Management**

```javascript
// Profile State:
{
  profileData: {}, // University or scholarship data
  loading: boolean,
  error: string,
  isBookmarked: boolean,
  hasApplied: boolean,
  userRole: string,
  connectedChildren: [], // For parent sharing
  viewCount: number
}
```

### **Data Loading Strategy**

```javascript
// Performance Optimization:
- Initial profile data loading
- Lazy loading of detailed sections
- Image optimization and lazy loading
- Caching for frequently viewed profiles
- Background prefetching of related content
```

## 🔔 **Notification Integration**

### **Profile-Based Notifications**

```javascript
// Notification Types:
- Application deadline reminders
- Profile information updates
- New scholarship availability
- University admission announcements
- Parent sharing notifications
- Related opportunity alerts
```

## 🛡️ **Security & Privacy**

### **Data Protection**

```javascript
// Security Measures:
- Secure profile data transmission
- Privacy-compliant analytics
- User consent for data tracking
- Secure bookmark and application data
- Protected sharing mechanisms
```

## 🔗 **Related Documentation**

- [University Exploration](./05-explore-universities.md)
- [Scholarship Exploration](./06-explore-scholarships.md)
- [Bookmark System](./14-bookmark-system.md)
- [University Applications](./11-university-applications.md)
- [Parent Sharing](./21-parent-sharing.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
