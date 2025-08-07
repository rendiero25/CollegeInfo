# 25. Financial Aid and Scholarships

## 📋 **Overview**

The financial aid and scholarships system provides comprehensive support for students and families to navigate the complex world of college financing. This platform offers tools for discovering scholarships, applying for financial aid, managing FAFSA applications, tracking deadlines, and creating personalized funding strategies to make college education affordable and accessible.

## 🎯 **Financial Aid Objectives**

- Simplify the financial aid application process with guided workflows
- Provide comprehensive scholarship discovery and matching services
- Offer FAFSA preparation and submission assistance
- Track financial aid deadlines and requirements across multiple institutions
- Calculate estimated costs and financial need for college planning
- Provide educational resources about different types of financial aid
- Connect families with financial aid counselors and resources
- Generate personalized funding strategies based on individual circumstances

## 💰 **Comprehensive Financial Aid Dashboard**

### **Main Financial Aid Interface**

```jsx
// Financial Aid Dashboard Component:
const FinancialAidDashboard = () => {
  const { user } = useAuth();
  const [financialProfile, setFinancialProfile] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [fafsaStatus, setFafsaStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFinancialAidData();
  }, [user.uid]);

  const loadFinancialAidData = async () => {
    try {
      setLoading(true);
      const [profile, scholarshipData, appData, deadlineData, fafsa] = await Promise.all([
        FinancialAidService.getFinancialProfile(user.uid),
        FinancialAidService.getScholarshipRecommendations(user.uid),
        FinancialAidService.getApplications(user.uid),
        FinancialAidService.getUpcomingDeadlines(user.uid),
        FinancialAidService.getFAFSAStatus(user.uid)
      ]);
      
      setFinancialProfile(profile);
      setScholarships(scholarshipData);
      setApplications(appData);
      setDeadlines(deadlineData);
      setFafsaStatus(fafsa);
    } catch (error) {
      console.error('Error loading financial aid data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="financial-aid-dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Financial Aid & Scholarships</h1>
          <p>Discover funding opportunities and manage your financial aid applications</p>
        </div>
        
        <div className="header-actions">
          <button className="action-button primary">
            <FiSearch /> Find Scholarships
          </button>
          <button className="action-button secondary">
            <FiFileText /> FAFSA Assistance
          </button>
          <button className="action-button secondary">
            <FiCalculator /> Cost Calculator
          </button>
        </div>
      </div>
      
      {/* Financial Overview */}
      <div className="financial-overview">
        <h3>Financial Overview</h3>
        <div className="overview-cards">
          <OverviewCard
            title="Total Scholarships Found"
            value={scholarships.length}
            subtitle="Matching your profile"
            icon={<FiAward />}
            color="blue"
            onClick={() => handleViewScholarships()}
          />
          
          <OverviewCard
            title="Applications Submitted"
            value={applications.filter(app => app.status === 'submitted').length}
            subtitle={`${applications.filter(app => app.status === 'draft').length} in progress`}
            icon={<FiSend />}
            color="green"
            onClick={() => handleViewApplications()}
          />
          
          <OverviewCard
            title="Upcoming Deadlines"
            value={deadlines.filter(d => d.daysUntilDue <= 30).length}
            subtitle="Next 30 days"
            icon={<FiCalendar />}
            color="orange"
            urgent={deadlines.filter(d => d.daysUntilDue <= 7).length > 0}
            onClick={() => handleViewDeadlines()}
          />
          
          <OverviewCard
            title="Awards Received"
            value={`$${(financialProfile?.totalAwards || 0).toLocaleString()}`}
            subtitle="Total amount"
            icon={<FiDollarSign />}
            color="purple"
            onClick={() => handleViewAwards()}
          />
        </div>
      </div>
      
      {/* FAFSA Status */}
      <div className="fafsa-status-section">
        <FAFSAStatusCard
          status={fafsaStatus}
          onStartFAFSA={handleStartFAFSA}
          onContinueFAFSA={handleContinueFAFSA}
          onViewFAFSA={handleViewFAFSA}
        />
      </div>
      
      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <QuickActionCard
            title="Scholarship Search"
            description="Find scholarships matching your profile"
            icon={<FiSearch />}
            onClick={() => handleScholarshipSearch()}
            color="blue"
          />
          
          <QuickActionCard
            title="Net Price Calculator"
            description="Estimate college costs and financial aid"
            icon={<FiCalculator />}
            onClick={() => handleNetPriceCalculator()}
            color="green"
          />
          
          <QuickActionCard
            title="Financial Aid Timeline"
            description="Track important deadlines and requirements"
            icon={<FiCalendar />}
            onClick={() => handleFinancialTimeline()}
            color="purple"
          />
          
          <QuickActionCard
            title="Aid Comparison Tool"
            description="Compare financial aid packages"
            icon={<FiBarChart />}
            onClick={() => handleAidComparison()}
            color="orange"
          />
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="recent-activity">
        <h3>Recent Activity</h3>
        <RecentActivityTimeline
          activities={[
            ...applications.slice(-5).map(app => ({
              type: 'application',
              title: `${app.scholarshipName} Application`,
              status: app.status,
              date: app.lastUpdated
            })),
            ...deadlines.slice(-3).map(deadline => ({
              type: 'deadline',
              title: deadline.title,
              date: deadline.dueDate,
              urgent: deadline.daysUntilDue <= 7
            }))
          ]}
        />
      </div>
      
      {/* Recommended Scholarships */}
      <div className="recommended-scholarships">
        <h3>Recommended for You</h3>
        <p>Based on your academic profile and interests</p>
        <div className="scholarships-grid">
          {scholarships.slice(0, 6).map(scholarship => (
            <ScholarshipCard
              key={scholarship.id}
              scholarship={scholarship}
              onApply={handleApplyScholarship}
              onSave={handleSaveScholarship}
              onViewDetails={handleViewScholarshipDetails}
            />
          ))}
        </div>
        
        <div className="view-all-container">
          <button 
            className="action-button secondary"
            onClick={() => handleViewAllScholarships()}
          >
            View All Scholarships ({scholarships.length})
          </button>
        </div>
      </div>
    </div>
  );
};

// FAFSA Status Card Component:
const FAFSAStatusCard = ({ status, onStartFAFSA, onContinueFAFSA, onViewFAFSA }) => {
  const getStatusColor = (status) => {
    switch (status?.stage) {
      case 'not_started': return '#6B7280';
      case 'in_progress': return '#3B82F6';
      case 'submitted': return '#10B981';
      case 'processed': return '#059669';
      default: return '#6B7280';
    }
  };

  const getStatusMessage = (status) => {
    switch (status?.stage) {
      case 'not_started':
        return {
          title: 'FAFSA Not Started',
          message: 'Start your FAFSA application to be eligible for federal financial aid',
          action: 'Start FAFSA',
          onClick: onStartFAFSA
        };
      case 'in_progress':
        return {
          title: 'FAFSA In Progress',
          message: `${status.completionPercentage}% complete. Continue where you left off.`,
          action: 'Continue FAFSA',
          onClick: onContinueFAFSA
        };
      case 'submitted':
        return {
          title: 'FAFSA Submitted',
          message: `Submitted on ${formatDate(status.submissionDate)}. Processing typically takes 3-5 days.`,
          action: 'View Status',
          onClick: onViewFAFSA
        };
      case 'processed':
        return {
          title: 'FAFSA Processed',
          message: `EFC: $${status.efc?.toLocaleString()}. Your SAR is available.`,
          action: 'View Results',
          onClick: onViewFAFSA
        };
      default:
        return {
          title: 'FAFSA Status Unknown',
          message: 'Check your FAFSA status to ensure you\'re eligible for aid',
          action: 'Check Status',
          onClick: onViewFAFSA
        };
    }
  };

  const statusInfo = getStatusMessage(status);

  return (
    <div className="fafsa-status-card">
      <div className="fafsa-header">
        <div className="fafsa-icon">
          <FiFileText />
        </div>
        <div className="fafsa-info">
          <h4>{statusInfo.title}</h4>
          <p>{statusInfo.message}</p>
        </div>
        <div 
          className="fafsa-status-indicator"
          style={{ backgroundColor: getStatusColor(status) }}
        ></div>
      </div>
      
      {status?.stage === 'in_progress' && (
        <div className="fafsa-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${status.completionPercentage}%` }}
            ></div>
          </div>
          <span className="progress-text">{status.completionPercentage}% Complete</span>
        </div>
      )}
      
      <div className="fafsa-actions">
        <button 
          className="action-button primary"
          onClick={statusInfo.onClick}
        >
          {statusInfo.action}
        </button>
        
        {status?.stage !== 'not_started' && (
          <button className="action-button secondary">
            <FiDownload /> Download Forms
          </button>
        )}
      </div>
      
      {status?.deadlines && (
        <div className="fafsa-deadlines">
          <h5>Important Deadlines:</h5>
          <div className="deadlines-list">
            {status.deadlines.map(deadline => (
              <div key={deadline.id} className="deadline-item">
                <span className="deadline-title">{deadline.title}</span>
                <span className={`deadline-date ${deadline.urgent ? 'urgent' : ''}`}>
                  {formatDate(deadline.date)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
```

### **Scholarship Search and Discovery**

```jsx
// Scholarship Search Component:
const ScholarshipSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    amount: 'all',
    deadline: 'all',
    level: 'all',
    category: 'all',
    gpaRequirement: 'all'
  });
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');

  const searchScholarships = async () => {
    try {
      setLoading(true);
      const results = await FinancialAidService.searchScholarships({
        query: searchQuery,
        filters,
        sortBy
      });
      setScholarships(results);
    } catch (error) {
      console.error('Error searching scholarships:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="scholarship-search">
      {/* Search Header */}
      <div className="search-header">
        <h2>Find Scholarships</h2>
        <p>Discover funding opportunities that match your profile</p>
      </div>
      
      {/* Search Bar */}
      <div className="search-bar">
        <div className="search-input">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by keyword, field of study, or organization..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && searchScholarships()}
          />
          <button 
            className="search-button"
            onClick={searchScholarships}
          >
            Search
          </button>
        </div>
      </div>
      
      {/* Filters */}
      <div className="search-filters">
        <div className="filters-row">
          <FilterSelect
            label="Award Amount"
            value={filters.amount}
            onChange={(value) => setFilters({...filters, amount: value})}
            options={[
              { value: 'all', label: 'Any Amount' },
              { value: 'under_1000', label: 'Under $1,000' },
              { value: '1000_5000', label: '$1,000 - $5,000' },
              { value: '5000_10000', label: '$5,000 - $10,000' },
              { value: 'over_10000', label: 'Over $10,000' }
            ]}
          />
          
          <FilterSelect
            label="Application Deadline"
            value={filters.deadline}
            onChange={(value) => setFilters({...filters, deadline: value})}
            options={[
              { value: 'all', label: 'Any Deadline' },
              { value: 'this_month', label: 'This Month' },
              { value: 'next_month', label: 'Next Month' },
              { value: 'this_quarter', label: 'This Quarter' },
              { value: 'rolling', label: 'Rolling Deadline' }
            ]}
          />
          
          <FilterSelect
            label="Academic Level"
            value={filters.level}
            onChange={(value) => setFilters({...filters, level: value})}
            options={[
              { value: 'all', label: 'Any Level' },
              { value: 'high_school', label: 'High School' },
              { value: 'undergraduate', label: 'Undergraduate' },
              { value: 'graduate', label: 'Graduate' }
            ]}
          />
          
          <FilterSelect
            label="Category"
            value={filters.category}
            onChange={(value) => setFilters({...filters, category: value})}
            options={[
              { value: 'all', label: 'All Categories' },
              { value: 'merit', label: 'Merit-Based' },
              { value: 'need', label: 'Need-Based' },
              { value: 'athletic', label: 'Athletic' },
              { value: 'demographic', label: 'Demographic' },
              { value: 'field_of_study', label: 'Field of Study' }
            ]}
          />
        </div>
        
        <div className="sort-controls">
          <label>Sort by:</label>
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="relevance">Relevance</option>
            <option value="deadline">Deadline</option>
            <option value="amount">Award Amount</option>
            <option value="gpa_requirement">GPA Requirement</option>
          </select>
        </div>
      </div>
      
      {/* Search Results */}
      <div className="search-results">
        {loading ? (
          <div className="loading-state">
            <FiLoader className="loading-icon" />
            <p>Searching scholarships...</p>
          </div>
        ) : scholarships.length === 0 ? (
          <div className="empty-results">
            <FiSearch className="empty-icon" />
            <h3>No scholarships found</h3>
            <p>Try adjusting your search criteria or filters</p>
          </div>
        ) : (
          <>
            <div className="results-header">
              <span className="results-count">
                {scholarships.length} scholarship{scholarships.length !== 1 ? 's' : ''} found
              </span>
            </div>
            
            <div className="scholarships-list">
              {scholarships.map(scholarship => (
                <ScholarshipSearchCard
                  key={scholarship.id}
                  scholarship={scholarship}
                  onApply={handleApplyScholarship}
                  onSave={handleSaveScholarship}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Scholarship Search Card Component:
const ScholarshipSearchCard = ({ scholarship, onApply, onSave, onViewDetails }) => {
  const [isSaved, setIsSaved] = useState(scholarship.isSaved);

  const handleSave = async () => {
    try {
      await onSave(scholarship.id, !isSaved);
      setIsSaved(!isSaved);
    } catch (error) {
      console.error('Error saving scholarship:', error);
    }
  };

  return (
    <div className="scholarship-search-card">
      <div className="scholarship-header">
        <div className="scholarship-title">
          <h4>{scholarship.name}</h4>
          <span className="scholarship-organization">{scholarship.organization}</span>
        </div>
        
        <div className="scholarship-actions">
          <button 
            className={`save-button ${isSaved ? 'saved' : ''}`}
            onClick={handleSave}
          >
            <FiBookmark />
          </button>
          <button className="share-button">
            <FiShare2 />
          </button>
        </div>
      </div>
      
      <div className="scholarship-details">
        <div className="scholarship-amount">
          <FiDollarSign className="amount-icon" />
          <span className="amount-value">
            {scholarship.amount ? `$${scholarship.amount.toLocaleString()}` : 'Varies'}
          </span>
          <span className="amount-type">{scholarship.amountType}</span>
        </div>
        
        <div className="scholarship-deadline">
          <FiCalendar className="deadline-icon" />
          <span className={`deadline-date ${scholarship.urgent ? 'urgent' : ''}`}>
            Due: {formatDate(scholarship.deadline)}
          </span>
          <span className="days-remaining">
            ({scholarship.daysRemaining} days)
          </span>
        </div>
        
        <div className="scholarship-match">
          <FiTarget className="match-icon" />
          <span className="match-percentage">{scholarship.matchPercentage}% match</span>
        </div>
      </div>
      
      <div className="scholarship-description">
        <p>{scholarship.description}</p>
      </div>
      
      <div className="scholarship-requirements">
        <h5>Requirements:</h5>
        <div className="requirements-list">
          {scholarship.requirements?.slice(0, 3).map((req, index) => (
            <div key={index} className="requirement-item">
              <FiCheck className="requirement-icon" />
              <span>{req}</span>
            </div>
          ))}
          {scholarship.requirements?.length > 3 && (
            <span className="more-requirements">
              +{scholarship.requirements.length - 3} more
            </span>
          )}
        </div>
      </div>
      
      <div className="scholarship-tags">
        {scholarship.tags?.map(tag => (
          <span key={tag} className="scholarship-tag">{tag}</span>
        ))}
      </div>
      
      <div className="scholarship-footer">
        <div className="scholarship-stats">
          <div className="stat">
            <FiUsers className="stat-icon" />
            <span>{scholarship.applicants || 'N/A'} applicants</span>
          </div>
          <div className="stat">
            <FiTrendingUp className="stat-icon" />
            <span>{scholarship.competitiveness}</span>
          </div>
        </div>
        
        <div className="scholarship-buttons">
          <button 
            className="action-button secondary"
            onClick={() => onViewDetails(scholarship)}
          >
            View Details
          </button>
          <button 
            className="action-button primary"
            onClick={() => onApply(scholarship)}
          >
            Apply Now
          </button>
        </div>
      </div>
    </div>
  );
};
```

### **Net Price Calculator**

```jsx
// Net Price Calculator Component:
const NetPriceCalculator = () => {
  const [calculatorStep, setCalculatorStep] = useState(1);
  const [formData, setFormData] = useState({
    // Student Information
    studentInfo: {
      academicYear: 'freshman',
      residency: 'in_state',
      livingArrangement: 'on_campus'
    },
    // Financial Information
    financialInfo: {
      familyIncome: '',
      familySize: '',
      parentsMaritalStatus: 'married',
      studentIncome: '',
      parentAssets: '',
      studentAssets: ''
    },
    // Academic Information
    academicInfo: {
      gpa: '',
      testScores: {
        sat: '',
        act: ''
      },
      classRank: ''
    }
  });
  const [calculations, setCalculations] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculateNetPrice = async () => {
    try {
      setLoading(true);
      const results = await FinancialAidService.calculateNetPrice(formData);
      setCalculations(results);
    } catch (error) {
      console.error('Error calculating net price:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (calculatorStep) {
      case 1:
        return (
          <StudentInfoStep
            data={formData.studentInfo}
            onChange={(data) => setFormData({...formData, studentInfo: data})}
            onNext={() => setCalculatorStep(2)}
          />
        );
      case 2:
        return (
          <FinancialInfoStep
            data={formData.financialInfo}
            onChange={(data) => setFormData({...formData, financialInfo: data})}
            onNext={() => setCalculatorStep(3)}
            onBack={() => setCalculatorStep(1)}
          />
        );
      case 3:
        return (
          <AcademicInfoStep
            data={formData.academicInfo}
            onChange={(data) => setFormData({...formData, academicInfo: data})}
            onCalculate={calculateNetPrice}
            onBack={() => setCalculatorStep(2)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="net-price-calculator">
      <div className="calculator-header">
        <h2>Net Price Calculator</h2>
        <p>Get an estimate of your college costs and potential financial aid</p>
      </div>
      
      {/* Progress Indicator */}
      <div className="calculator-progress">
        <div className="progress-steps">
          <div className={`step ${calculatorStep >= 1 ? 'active' : ''} ${calculatorStep > 1 ? 'completed' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Student Info</span>
          </div>
          
          <div className={`step ${calculatorStep >= 2 ? 'active' : ''} ${calculatorStep > 2 ? 'completed' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Financial Info</span>
          </div>
          
          <div className={`step ${calculatorStep >= 3 ? 'active' : ''}`}>
            <span className="step-number">3</span>
            <span className="step-label">Academic Info</span>
          </div>
        </div>
      </div>
      
      {/* Calculator Form */}
      <div className="calculator-form">
        {renderStep()}
      </div>
      
      {/* Results */}
      {calculations && (
        <div className="calculator-results">
          <NetPriceResults
            calculations={calculations}
            formData={formData}
            onRecalculate={() => setCalculations(null)}
          />
        </div>
      )}
    </div>
  );
};

// Net Price Results Component:
const NetPriceResults = ({ calculations, formData, onRecalculate }) => {
  return (
    <div className="net-price-results">
      <div className="results-header">
        <h3>Your Estimated Costs</h3>
        <button 
          className="action-button secondary"
          onClick={onRecalculate}
        >
          <FiEdit /> Recalculate
        </button>
      </div>
      
      {/* Cost Breakdown */}
      <div className="cost-breakdown">
        <div className="breakdown-section">
          <h4>Total Cost of Attendance</h4>
          <div className="cost-items">
            <CostItem
              label="Tuition & Fees"
              amount={calculations.tuitionAndFees}
              description="Academic costs for the year"
            />
            
            <CostItem
              label="Room & Board"
              amount={calculations.roomAndBoard}
              description="Housing and meal plan costs"
            />
            
            <CostItem
              label="Books & Supplies"
              amount={calculations.booksAndSupplies}
              description="Educational materials"
            />
            
            <CostItem
              label="Personal Expenses"
              amount={calculations.personalExpenses}
              description="Transportation and other costs"
            />
          </div>
          
          <div className="total-cost">
            <span className="total-label">Total Cost:</span>
            <span className="total-amount">${calculations.totalCost.toLocaleString()}</span>
          </div>
        </div>
        
        <div className="breakdown-section">
          <h4>Estimated Financial Aid</h4>
          <div className="aid-items">
            <AidItem
              label="Federal Pell Grant"
              amount={calculations.pellGrant}
              type="grant"
            />
            
            <AidItem
              label="State Grants"
              amount={calculations.stateGrants}
              type="grant"
            />
            
            <AidItem
              label="Institutional Aid"
              amount={calculations.institutionalAid}
              type="scholarship"
            />
            
            <AidItem
              label="Federal Work-Study"
              amount={calculations.workStudy}
              type="work"
            />
          </div>
          
          <div className="total-aid">
            <span className="total-label">Total Aid:</span>
            <span className="total-amount">${calculations.totalAid.toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      {/* Net Price Summary */}
      <div className="net-price-summary">
        <div className="summary-card">
          <div className="summary-content">
            <h4>Your Estimated Net Price</h4>
            <div className="net-price-amount">
              ${calculations.netPrice.toLocaleString()}
            </div>
            <p className="net-price-description">
              This is what you would pay after financial aid
            </p>
          </div>
          
          <div className="summary-visual">
            <NetPriceChart
              totalCost={calculations.totalCost}
              totalAid={calculations.totalAid}
              netPrice={calculations.netPrice}
            />
          </div>
        </div>
      </div>
      
      {/* Additional Information */}
      <div className="additional-info">
        <div className="info-section">
          <h4>Financing Options</h4>
          <FinancingOptions
            netPrice={calculations.netPrice}
            expectedFamilyContribution={calculations.efc}
          />
        </div>
        
        <div className="info-section">
          <h4>Important Notes</h4>
          <ImportantNotes />
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="results-actions">
        <button className="action-button secondary">
          <FiDownload /> Download Report
        </button>
        <button className="action-button secondary">
          <FiShare2 /> Share Results
        </button>
        <button className="action-button primary">
          <FiBookmark /> Save Calculation
        </button>
      </div>
    </div>
  );
};
```

## 🔧 **Technical Implementation**

### **Financial Aid Service**

```javascript
// Financial Aid Service:
const FinancialAidService = {
  getScholarshipRecommendations: async (userId) => {
    try {
      // Get user profile for matching
      const userDoc = await getDoc(doc(db, 'users', userId));
      const userProfile = userDoc.data();
      
      // Get all scholarships
      const scholarshipsQuery = query(
        collection(db, 'scholarships'),
        where('active', '==', true),
        where('deadline', '>', new Date())
      );
      
      const snapshot = await getDocs(scholarshipsQuery);
      let scholarships = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Calculate match scores
      scholarships = scholarships.map(scholarship => ({
        ...scholarship,
        matchPercentage: calculateScholarshipMatch(userProfile, scholarship),
        daysRemaining: Math.ceil((scholarship.deadline.toDate() - new Date()) / (1000 * 60 * 60 * 24)),
        urgent: Math.ceil((scholarship.deadline.toDate() - new Date()) / (1000 * 60 * 60 * 24)) <= 30
      }));
      
      // Sort by match percentage
      scholarships.sort((a, b) => b.matchPercentage - a.matchPercentage);
      
      // Get user's saved scholarships
      const savedQuery = query(
        collection(db, 'saved_scholarships'),
        where('userId', '==', userId)
      );
      const savedSnapshot = await getDocs(savedQuery);
      const savedIds = savedSnapshot.docs.map(doc => doc.data().scholarshipId);
      
      // Mark saved scholarships
      scholarships = scholarships.map(scholarship => ({
        ...scholarship,
        isSaved: savedIds.includes(scholarship.id)
      }));
      
      return scholarships;
    } catch (error) {
      console.error('Error getting scholarship recommendations:', error);
      throw error;
    }
  },

  calculateScholarshipMatch: (userProfile, scholarship) => {
    let matchScore = 0;
    let totalCriteria = 0;
    
    // GPA requirement
    if (scholarship.minGPA) {
      totalCriteria++;
      if (userProfile.gpa >= scholarship.minGPA) {
        matchScore += 30;
      }
    }
    
    // Academic level
    if (scholarship.academicLevel) {
      totalCriteria++;
      if (userProfile.academicLevel === scholarship.academicLevel) {
        matchScore += 20;
      }
    }
    
    // Field of study
    if (scholarship.fieldOfStudy && userProfile.intendedMajor) {
      totalCriteria++;
      if (scholarship.fieldOfStudy.includes(userProfile.intendedMajor)) {
        matchScore += 25;
      }
    }
    
    // Demographics
    if (scholarship.demographics) {
      totalCriteria++;
      const demographicMatch = checkDemographicMatch(userProfile, scholarship.demographics);
      if (demographicMatch) {
        matchScore += 15;
      }
    }
    
    // Financial need
    if (scholarship.needBased && userProfile.financialNeed) {
      totalCriteria++;
      matchScore += 10;
    }
    
    return totalCriteria > 0 ? Math.round(matchScore) : 0;
  },

  calculateNetPrice: async (formData) => {
    try {
      // This would typically call an external API or use institutional data
      // For now, we'll simulate the calculation
      
      const baseAmounts = {
        tuitionAndFees: 45000,
        roomAndBoard: 15000,
        booksAndSupplies: 1500,
        personalExpenses: 2500
      };
      
      const totalCost = Object.values(baseAmounts).reduce((sum, amount) => sum + amount, 0);
      
      // Calculate EFC (Expected Family Contribution)
      const efc = calculateEFC(formData.financialInfo);
      
      // Calculate financial aid
      const pellGrant = calculatePellGrant(efc);
      const stateGrants = calculateStateGrants(formData, efc);
      const institutionalAid = calculateInstitutionalAid(formData, totalCost);
      const workStudy = 2000; // Typical work-study amount
      
      const totalAid = pellGrant + stateGrants + institutionalAid + workStudy;
      const netPrice = Math.max(0, totalCost - totalAid);
      
      return {
        ...baseAmounts,
        totalCost,
        pellGrant,
        stateGrants,
        institutionalAid,
        workStudy,
        totalAid,
        netPrice,
        efc
      };
    } catch (error) {
      console.error('Error calculating net price:', error);
      throw error;
    }
  },

  getFAFSAStatus: async (userId) => {
    try {
      const fafsaDoc = await getDoc(doc(db, 'fafsa_status', userId));
      
      if (!fafsaDoc.exists()) {
        return {
          stage: 'not_started',
          completionPercentage: 0
        };
      }
      
      const fafsaData = fafsaDoc.data();
      
      // Get important deadlines
      const deadlines = await getFAFSADeadlines(userId);
      
      return {
        ...fafsaData,
        deadlines
      };
    } catch (error) {
      console.error('Error getting FAFSA status:', error);
      throw error;
    }
  },

  submitScholarshipApplication: async (userId, scholarshipId, applicationData) => {
    try {
      const applicationRef = await addDoc(collection(db, 'scholarship_applications'), {
        userId,
        scholarshipId,
        applicationData,
        status: 'submitted',
        submittedAt: new Date()
      });
      
      // Update user's application count
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        scholarshipApplications: increment(1)
      });
      
      // Send notification
      await sendNotification(userId, {
        type: 'scholarship_application_submitted',
        title: 'Scholarship Application Submitted',
        body: `Your application for ${applicationData.scholarshipName} has been submitted successfully.`
      });
      
      logEvent(analytics, 'scholarship_application_submitted', {
        user_id: userId,
        scholarship_id: scholarshipId
      });
      
      return applicationRef.id;
    } catch (error) {
      console.error('Error submitting scholarship application:', error);
      throw error;
    }
  }
};

// EFC Calculation Functions:
const calculateEFC = (financialInfo) => {
  // Simplified EFC calculation
  const income = parseInt(financialInfo.familyIncome) || 0;
  const familySize = parseInt(financialInfo.familySize) || 1;
  
  // Basic EFC formula (simplified)
  const incomeProtectionAllowance = 25000 + (familySize - 2) * 4000;
  const availableIncome = Math.max(0, income - incomeProtectionAllowance);
  
  let efc = Math.round(availableIncome * 0.22); // 22% assessment rate
  
  // Add parent assets contribution (simplified)
  const parentAssets = parseInt(financialInfo.parentAssets) || 0;
  const assetProtectionAllowance = 15000;
  const availableAssets = Math.max(0, parentAssets - assetProtectionAllowance);
  efc += Math.round(availableAssets * 0.056); // 5.6% assessment rate
  
  return Math.max(0, efc);
};

const calculatePellGrant = (efc) => {
  const maxPellGrant = 7395; // 2023-24 maximum
  
  if (efc >= 6000) return 0;
  if (efc === 0) return maxPellGrant;
  
  // Linear decrease based on EFC
  return Math.round(maxPellGrant * (1 - efc / 6000));
};
```

## 🔗 **Related Documentation**

- [College Cost Planning](./college-cost-planning.md)
- [Application Management](./10-application-management.md)
- [Student Dashboard](./08-dashboard-overview.md)
- [Financial Planning Tools](./financial-planning-tools.md)
- [Scholarship Management](./scholarship-management.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
