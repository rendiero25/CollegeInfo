# 26. Career Planning and Guidance

## 📋 **Overview**

The career planning and guidance system provides comprehensive support for students to explore career paths, understand job market trends, connect their academic choices with career goals, and develop professional skills. This platform combines career assessment tools, industry insights, networking opportunities, and personalized guidance to help students make informed decisions about their future careers.

## 🎯 **Career Planning Objectives**

- Provide comprehensive career exploration and assessment tools
- Connect academic programs with career outcomes and opportunities
- Offer industry insights and job market analysis
- Facilitate networking with professionals and alumni
- Support skill development and professional portfolio building
- Provide internship and job search assistance
- Offer salary and career progression information
- Enable career goal setting and progress tracking

## 🚀 **Comprehensive Career Planning Dashboard**

### **Main Career Planning Interface**

```jsx
// Career Planning Dashboard Component:
const CareerPlanningDashboard = () => {
  const { user } = useAuth();
  const [careerProfile, setCareerProfile] = useState(null);
  const [careerAssessments, setCareerAssessments] = useState([]);
  const [recommendedCareers, setRecommendedCareers] = useState([]);
  const [industryInsights, setIndustryInsights] = useState([]);
  const [networkingOpportunities, setNetworkingOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCareerPlanningData();
  }, [user.uid]);

  const loadCareerPlanningData = async () => {
    try {
      setLoading(true);
      const [profile, assessments, careers, insights, networking] = await Promise.all([
        CareerPlanningService.getCareerProfile(user.uid),
        CareerPlanningService.getCareerAssessments(user.uid),
        CareerPlanningService.getRecommendedCareers(user.uid),
        CareerPlanningService.getIndustryInsights(user.uid),
        CareerPlanningService.getNetworkingOpportunities(user.uid)
      ]);
      
      setCareerProfile(profile);
      setCareerAssessments(assessments);
      setRecommendedCareers(careers);
      setIndustryInsights(insights);
      setNetworkingOpportunities(networking);
    } catch (error) {
      console.error('Error loading career planning data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="career-planning-dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Career Planning & Guidance</h1>
          <p>Explore career paths and plan your professional future</p>
        </div>
        
        <div className="header-actions">
          <button className="action-button primary">
            <FiCompass /> Take Career Assessment
          </button>
          <button className="action-button secondary">
            <FiUsers /> Browse Professionals
          </button>
          <button className="action-button secondary">
            <FiBriefcase /> Explore Careers
          </button>
        </div>
      </div>
      
      {/* Career Profile Summary */}
      <div className="career-profile-summary">
        <h3>Your Career Profile</h3>
        <div className="profile-cards">
          <ProfileCard
            title="Career Interests"
            content={careerProfile?.interests || []}
            icon={<FiHeart />}
            onEdit={() => handleEditInterests()}
          />
          
          <ProfileCard
            title="Key Strengths"
            content={careerProfile?.strengths || []}
            icon={<FiStar />}
            onEdit={() => handleEditStrengths()}
          />
          
          <ProfileCard
            title="Career Goals"
            content={careerProfile?.goals || []}
            icon={<FiTarget />}
            onEdit={() => handleEditGoals()}
          />
          
          <ProfileCard
            title="Preferred Work Environment"
            content={careerProfile?.workEnvironment || []}
            icon={<FiHome />}
            onEdit={() => handleEditWorkEnvironment()}
          />
        </div>
      </div>
      
      {/* Career Assessment Progress */}
      <div className="assessment-progress">
        <h3>Career Assessment Progress</h3>
        <div className="assessments-grid">
          <AssessmentCard
            title="Personality Assessment"
            description="Discover your personality type and work preferences"
            progress={careerAssessments.find(a => a.type === 'personality')?.progress || 0}
            onStart={() => handleStartAssessment('personality')}
            onContinue={() => handleContinueAssessment('personality')}
            completed={careerAssessments.find(a => a.type === 'personality')?.completed}
          />
          
          <AssessmentCard
            title="Skills Assessment"
            description="Identify your current skills and areas for development"
            progress={careerAssessments.find(a => a.type === 'skills')?.progress || 0}
            onStart={() => handleStartAssessment('skills')}
            onContinue={() => handleContinueAssessment('skills')}
            completed={careerAssessments.find(a => a.type === 'skills')?.completed}
          />
          
          <AssessmentCard
            title="Values Assessment"
            description="Understand what matters most to you in a career"
            progress={careerAssessments.find(a => a.type === 'values')?.progress || 0}
            onStart={() => handleStartAssessment('values')}
            onContinue={() => handleContinueAssessment('values')}
            completed={careerAssessments.find(a => a.type === 'values')?.completed}
          />
          
          <AssessmentCard
            title="Interest Inventory"
            description="Explore careers that align with your interests"
            progress={careerAssessments.find(a => a.type === 'interests')?.progress || 0}
            onStart={() => handleStartAssessment('interests')}
            onContinue={() => handleContinueAssessment('interests')}
            completed={careerAssessments.find(a => a.type === 'interests')?.completed}
          />
        </div>
      </div>
      
      {/* Recommended Careers */}
      <div className="recommended-careers">
        <h3>Recommended Career Paths</h3>
        <p>Based on your profile, assessments, and academic interests</p>
        <div className="careers-grid">
          {recommendedCareers.slice(0, 6).map(career => (
            <CareerCard
              key={career.id}
              career={career}
              onExplore={handleExploreCancer}
              onSave={handleSaveCareer}
              onConnect={handleConnectProfessionals}
            />
          ))}
        </div>
        
        <div className="view-all-container">
          <button 
            className="action-button secondary"
            onClick={() => handleViewAllCareers()}
          >
            View All Recommendations ({recommendedCareers.length})
          </button>
        </div>
      </div>
      
      {/* Industry Insights */}
      <div className="industry-insights">
        <h3>Industry Insights</h3>
        <div className="insights-grid">
          {industryInsights.map(insight => (
            <InsightCard
              key={insight.id}
              insight={insight}
              onViewMore={handleViewInsight}
            />
          ))}
        </div>
      </div>
      
      {/* Networking Opportunities */}
      <div className="networking-opportunities">
        <h3>Networking Opportunities</h3>
        <div className="opportunities-list">
          {networkingOpportunities.map(opportunity => (
            <NetworkingOpportunityCard
              key={opportunity.id}
              opportunity={opportunity}
              onJoin={handleJoinNetworking}
              onLearnMore={handleLearnMoreNetworking}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Career Card Component:
const CareerCard = ({ career, onExplore, onSave, onConnect }) => {
  const [isSaved, setIsSaved] = useState(career.isSaved);

  const handleSave = async () => {
    try {
      await onSave(career.id, !isSaved);
      setIsSaved(!isSaved);
    } catch (error) {
      console.error('Error saving career:', error);
    }
  };

  return (
    <div className="career-card">
      <div className="career-header">
        <div className="career-icon">
          <img src={career.icon} alt={career.title} />
        </div>
        
        <div className="career-actions">
          <button 
            className={`save-button ${isSaved ? 'saved' : ''}`}
            onClick={handleSave}
          >
            <FiBookmark />
          </button>
        </div>
      </div>
      
      <div className="career-content">
        <h4 className="career-title">{career.title}</h4>
        <p className="career-description">{career.description}</p>
        
        <div className="career-details">
          <div className="detail-item">
            <FiDollarSign className="detail-icon" />
            <span className="detail-label">Salary Range:</span>
            <span className="detail-value">${career.salaryRange.min}k - ${career.salaryRange.max}k</span>
          </div>
          
          <div className="detail-item">
            <FiTrendingUp className="detail-icon" />
            <span className="detail-label">Job Growth:</span>
            <span className={`detail-value ${career.jobGrowth >= 0 ? 'positive' : 'negative'}`}>
              {career.jobGrowth > 0 ? '+' : ''}{career.jobGrowth}%
            </span>
          </div>
          
          <div className="detail-item">
            <FiGraduationCap className="detail-icon" />
            <span className="detail-label">Education:</span>
            <span className="detail-value">{career.educationRequired}</span>
          </div>
          
          <div className="detail-item">
            <FiTarget className="detail-icon" />
            <span className="detail-label">Match Score:</span>
            <span className="detail-value">{career.matchScore}%</span>
          </div>
        </div>
        
        <div className="career-skills">
          <h5>Key Skills:</h5>
          <div className="skills-list">
            {career.keySkills.slice(0, 4).map(skill => (
              <span key={skill} className="skill-tag">{skill}</span>
            ))}
          </div>
        </div>
      </div>
      
      <div className="career-footer">
        <div className="career-stats">
          <div className="stat">
            <FiBriefcase className="stat-icon" />
            <span>{career.openPositions} open positions</span>
          </div>
          <div className="stat">
            <FiUsers className="stat-icon" />
            <span>{career.professionalsInNetwork} in network</span>
          </div>
        </div>
        
        <div className="career-buttons">
          <button 
            className="action-button secondary"
            onClick={() => onConnect(career)}
          >
            <FiUsers /> Connect
          </button>
          <button 
            className="action-button primary"
            onClick={() => onExplore(career)}
          >
            <FiCompass /> Explore
          </button>
        </div>
      </div>
    </div>
  );
};
```

### **Career Assessment Tool**

```jsx
// Career Assessment Component:
const CareerAssessment = ({ assessmentType, onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssessmentQuestions();
  }, [assessmentType]);

  const loadAssessmentQuestions = async () => {
    try {
      setLoading(true);
      const questionsData = await CareerAssessmentService.getQuestions(assessmentType);
      setQuestions(questionsData);
    } catch (error) {
      console.error('Error loading assessment questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer
    });
  };

  const navigateQuestion = (direction) => {
    if (direction === 'next' && currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else if (direction === 'previous' && currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const completeAssessment = async () => {
    try {
      const results = await CareerAssessmentService.submitAssessment(assessmentType, answers);
      onComplete(results);
    } catch (error) {
      console.error('Error completing assessment:', error);
    }
  };

  if (loading) {
    return (
      <div className="assessment-loading">
        <FiLoader className="loading-icon" />
        <p>Loading assessment...</p>
      </div>
    );
  }

  const currentQuestionData = questions[currentQuestion];
  const progressPercentage = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="career-assessment">
      {/* Assessment Header */}
      <div className="assessment-header">
        <h2>{getAssessmentTitle(assessmentType)}</h2>
        <p>{getAssessmentDescription(assessmentType)}</p>
      </div>
      
      {/* Progress Indicator */}
      <div className="assessment-progress">
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        <span className="progress-text">
          Question {currentQuestion + 1} of {questions.length}
        </span>
      </div>
      
      {/* Question Display */}
      <div className="question-container">
        <div className="question-header">
          <h3>Question {currentQuestion + 1}</h3>
        </div>
        
        <div className="question-content">
          <p className="question-text">{currentQuestionData.question}</p>
          
          <div className="answer-options">
            {currentQuestionData.options.map((option, index) => (
              <div 
                key={index}
                className={`answer-option ${
                  answers[currentQuestionData.id] === option.value ? 'selected' : ''
                }`}
                onClick={() => handleAnswerSelect(currentQuestionData.id, option.value)}
              >
                <div className="option-indicator">
                  {answers[currentQuestionData.id] === option.value && <FiCheck />}
                </div>
                
                <div className="option-content">
                  <span className="option-text">{option.text}</span>
                  {option.description && (
                    <span className="option-description">{option.description}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <div className="assessment-navigation">
        <button 
          className="nav-button secondary"
          onClick={() => navigateQuestion('previous')}
          disabled={currentQuestion === 0}
        >
          <FiChevronLeft /> Previous
        </button>
        
        <div className="question-indicators">
          {questions.map((_, index) => (
            <div 
              key={index}
              className={`question-indicator ${
                index === currentQuestion ? 'current' : ''
              } ${
                answers[questions[index].id] ? 'answered' : ''
              }`}
              onClick={() => setCurrentQuestion(index)}
            >
              {index + 1}
            </div>
          ))}
        </div>
        
        {currentQuestion === questions.length - 1 ? (
          <button 
            className="nav-button primary"
            onClick={completeAssessment}
            disabled={!answers[currentQuestionData.id]}
          >
            Complete Assessment
          </button>
        ) : (
          <button 
            className="nav-button primary"
            onClick={() => navigateQuestion('next')}
            disabled={!answers[currentQuestionData.id]}
          >
            Next <FiChevronRight />
          </button>
        )}
      </div>
    </div>
  );
};

// Assessment Results Component:
const AssessmentResults = ({ assessmentType, results, onSaveResults, onRetake }) => {
  return (
    <div className="assessment-results">
      <div className="results-header">
        <h2>Your {getAssessmentTitle(assessmentType)} Results</h2>
        <p>Discover insights about your career preferences and potential paths</p>
      </div>
      
      {/* Primary Results */}
      <div className="primary-results">
        <div className="result-summary">
          <h3>Your Profile Type</h3>
          <div className="profile-type-card">
            <div className="profile-icon">
              <img src={results.primaryType.icon} alt={results.primaryType.name} />
            </div>
            
            <div className="profile-content">
              <h4>{results.primaryType.name}</h4>
              <p>{results.primaryType.description}</p>
              
              <div className="profile-traits">
                <h5>Key Traits:</h5>
                <div className="traits-list">
                  {results.primaryType.traits.map(trait => (
                    <span key={trait} className="trait-tag">{trait}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="strengths-chart">
          <h3>Your Strengths Profile</h3>
          <StrengthsRadarChart data={results.strengths} />
        </div>
      </div>
      
      {/* Detailed Insights */}
      <div className="detailed-insights">
        <div className="insights-grid">
          <InsightSection
            title="Work Style Preferences"
            insights={results.workStyleInsights}
            icon={<FiBriefcase />}
          />
          
          <InsightSection
            title="Ideal Work Environment"
            insights={results.environmentInsights}
            icon={<FiHome />}
          />
          
          <InsightSection
            title="Career Motivators"
            insights={results.motivatorInsights}
            icon={<FiTarget />}
          />
          
          <InsightSection
            title="Development Areas"
            insights={results.developmentInsights}
            icon={<FiTrendingUp />}
          />
        </div>
      </div>
      
      {/* Recommended Careers */}
      <div className="recommended-careers-section">
        <h3>Recommended Careers for Your Type</h3>
        <div className="careers-list">
          {results.recommendedCareers.map(career => (
            <RecommendedCareerItem
              key={career.id}
              career={career}
              matchReason={career.matchReason}
              onExplore={handleExploreCareer}
            />
          ))}
        </div>
      </div>
      
      {/* Action Items */}
      <div className="action-items">
        <h3>Next Steps</h3>
        <div className="action-items-list">
          {results.actionItems.map((item, index) => (
            <ActionItem
              key={index}
              item={item}
              onComplete={handleCompleteAction}
            />
          ))}
        </div>
      </div>
      
      {/* Results Actions */}
      <div className="results-actions">
        <button 
          className="action-button secondary"
          onClick={onRetake}
        >
          <FiRotateCcw /> Retake Assessment
        </button>
        <button 
          className="action-button secondary"
          onClick={() => handleShareResults()}
        >
          <FiShare2 /> Share Results
        </button>
        <button 
          className="action-button primary"
          onClick={() => onSaveResults(results)}
        >
          <FiSave /> Save Results
        </button>
      </div>
    </div>
  );
};
```

### **Professional Networking Interface**

```jsx
// Professional Networking Component:
const ProfessionalNetworking = () => {
  const [professionals, setProfessionals] = useState([]);
  const [filters, setFilters] = useState({
    industry: 'all',
    experience: 'all',
    location: 'all',
    availability: 'all'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [connectionRequests, setConnectionRequests] = useState([]);

  const searchProfessionals = async () => {
    try {
      const results = await NetworkingService.searchProfessionals({
        query: searchQuery,
        filters
      });
      setProfessionals(results);
    } catch (error) {
      console.error('Error searching professionals:', error);
    }
  };

  return (
    <div className="professional-networking">
      {/* Networking Header */}
      <div className="networking-header">
        <h2>Professional Networking</h2>
        <p>Connect with industry professionals and expand your network</p>
      </div>
      
      {/* Search and Filters */}
      <div className="search-section">
        <div className="search-bar">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search professionals by name, company, or expertise..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && searchProfessionals()}
          />
          <button 
            className="search-button"
            onClick={searchProfessionals}
          >
            Search
          </button>
        </div>
        
        <div className="filters-row">
          <FilterSelect
            label="Industry"
            value={filters.industry}
            onChange={(value) => setFilters({...filters, industry: value})}
            options={industryOptions}
          />
          
          <FilterSelect
            label="Experience Level"
            value={filters.experience}
            onChange={(value) => setFilters({...filters, experience: value})}
            options={experienceOptions}
          />
          
          <FilterSelect
            label="Location"
            value={filters.location}
            onChange={(value) => setFilters({...filters, location: value})}
            options={locationOptions}
          />
          
          <FilterSelect
            label="Availability"
            value={filters.availability}
            onChange={(value) => setFilters({...filters, availability: value})}
            options={availabilityOptions}
          />
        </div>
      </div>
      
      {/* Professionals Grid */}
      <div className="professionals-grid">
        {professionals.map(professional => (
          <ProfessionalCard
            key={professional.id}
            professional={professional}
            onConnect={handleConnect}
            onMessage={handleMessage}
            onViewProfile={handleViewProfile}
          />
        ))}
      </div>
      
      {/* Connection Requests */}
      <div className="connection-requests">
        <h3>Connection Requests</h3>
        <div className="requests-list">
          {connectionRequests.map(request => (
            <ConnectionRequestCard
              key={request.id}
              request={request}
              onAccept={handleAcceptConnection}
              onDecline={handleDeclineConnection}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Professional Card Component:
const ProfessionalCard = ({ professional, onConnect, onMessage, onViewProfile }) => {
  const [connectionStatus, setConnectionStatus] = useState(professional.connectionStatus);

  return (
    <div className="professional-card">
      <div className="professional-header">
        <div className="professional-avatar">
          <img src={professional.avatar} alt={professional.name} />
          <div className={`status-indicator ${professional.onlineStatus}`}></div>
        </div>
        
        <div className="professional-basic-info">
          <h4>{professional.name}</h4>
          <p className="professional-title">{professional.title}</p>
          <p className="professional-company">{professional.company}</p>
        </div>
      </div>
      
      <div className="professional-details">
        <div className="detail-item">
          <FiMapPin className="detail-icon" />
          <span>{professional.location}</span>
        </div>
        
        <div className="detail-item">
          <FiBriefcase className="detail-icon" />
          <span>{professional.experienceYears} years experience</span>
        </div>
        
        <div className="detail-item">
          <FiUsers className="detail-icon" />
          <span>{professional.connectionsCount} connections</span>
        </div>
      </div>
      
      <div className="professional-expertise">
        <h5>Expertise:</h5>
        <div className="expertise-tags">
          {professional.expertise.slice(0, 3).map(skill => (
            <span key={skill} className="expertise-tag">{skill}</span>
          ))}
        </div>
      </div>
      
      <div className="professional-mentoring">
        {professional.mentoringAvailable && (
          <div className="mentoring-indicator">
            <FiStar className="mentoring-icon" />
            <span>Available for mentoring</span>
          </div>
        )}
      </div>
      
      <div className="professional-actions">
        <button 
          className="action-button secondary"
          onClick={() => onViewProfile(professional)}
        >
          <FiUser /> View Profile
        </button>
        
        {connectionStatus === 'not_connected' && (
          <button 
            className="action-button primary"
            onClick={() => onConnect(professional)}
          >
            <FiUserPlus /> Connect
          </button>
        )}
        
        {connectionStatus === 'connected' && (
          <button 
            className="action-button primary"
            onClick={() => onMessage(professional)}
          >
            <FiMessageCircle /> Message
          </button>
        )}
        
        {connectionStatus === 'pending' && (
          <button className="action-button disabled">
            <FiClock /> Pending
          </button>
        )}
      </div>
    </div>
  );
};
```

## 🔧 **Technical Implementation**

### **Career Planning Service**

```javascript
// Career Planning Service:
const CareerPlanningService = {
  getRecommendedCareers: async (userId) => {
    try {
      // Get user profile and assessment results
      const userDoc = await getDoc(doc(db, 'users', userId));
      const userProfile = userDoc.data();
      
      const assessmentResults = await getDoc(doc(db, 'career_assessments', userId));
      const assessments = assessmentResults.exists() ? assessmentResults.data() : {};
      
      // Get career database
      const careersQuery = query(collection(db, 'careers'));
      const careersSnapshot = await getDocs(careersQuery);
      
      let careers = careersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Calculate match scores
      careers = careers.map(career => ({
        ...career,
        matchScore: calculateCareerMatch(userProfile, assessments, career)
      }));
      
      // Sort by match score
      careers.sort((a, b) => b.matchScore - a.matchScore);
      
      // Add market data
      careers = await enrichWithMarketData(careers);
      
      return careers.slice(0, 20); // Return top 20 matches
    } catch (error) {
      console.error('Error getting recommended careers:', error);
      throw error;
    }
  },

  calculateCareerMatch: (userProfile, assessments, career) => {
    let matchScore = 0;
    let totalWeight = 0;
    
    // Academic interest match (30% weight)
    if (userProfile.intendedMajor && career.relatedMajors) {
      const weight = 30;
      totalWeight += weight;
      
      if (career.relatedMajors.includes(userProfile.intendedMajor)) {
        matchScore += weight;
      } else {
        // Partial match for related fields
        const relatedMatch = calculateMajorRelatedness(userProfile.intendedMajor, career.relatedMajors);
        matchScore += weight * relatedMatch;
      }
    }
    
    // Skills match (25% weight)
    if (userProfile.skills && career.requiredSkills) {
      const weight = 25;
      totalWeight += weight;
      
      const skillsMatch = calculateSkillsMatch(userProfile.skills, career.requiredSkills);
      matchScore += weight * skillsMatch;
    }
    
    // Interests match (20% weight)
    if (assessments.interests && career.interests) {
      const weight = 20;
      totalWeight += weight;
      
      const interestsMatch = calculateInterestsMatch(assessments.interests, career.interests);
      matchScore += weight * interestsMatch;
    }
    
    // Values match (15% weight)
    if (assessments.values && career.values) {
      const weight = 15;
      totalWeight += weight;
      
      const valuesMatch = calculateValuesMatch(assessments.values, career.values);
      matchScore += weight * valuesMatch;
    }
    
    // Personality match (10% weight)
    if (assessments.personality && career.personalityFit) {
      const weight = 10;
      totalWeight += weight;
      
      const personalityMatch = calculatePersonalityMatch(assessments.personality, career.personalityFit);
      matchScore += weight * personalityMatch;
    }
    
    return totalWeight > 0 ? Math.round(matchScore / totalWeight * 100) : 0;
  },

  submitCareerAssessment: async (userId, assessmentType, answers) => {
    try {
      // Process assessment answers
      const results = processAssessmentAnswers(assessmentType, answers);
      
      // Save results
      const assessmentRef = doc(db, 'career_assessments', userId);
      await setDoc(assessmentRef, {
        [assessmentType]: {
          results,
          completedAt: new Date(),
          version: '1.0'
        }
      }, { merge: true });
      
      // Update user progress
      await updateDoc(doc(db, 'users', userId), {
        [`careerAssessments.${assessmentType}`]: true
      });
      
      logEvent(analytics, 'career_assessment_completed', {
        user_id: userId,
        assessment_type: assessmentType
      });
      
      return results;
    } catch (error) {
      console.error('Error submitting career assessment:', error);
      throw error;
    }
  },

  getIndustryInsights: async (userId) => {
    try {
      // Get user's career interests
      const userDoc = await getDoc(doc(db, 'users', userId));
      const userProfile = userDoc.data();
      
      // Get relevant industry data
      const industriesQuery = query(
        collection(db, 'industry_insights'),
        where('relevantMajors', 'array-contains', userProfile.intendedMajor)
      );
      
      const snapshot = await getDocs(industriesQuery);
      const insights = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Enrich with real-time data
      return await enrichWithRealTimeData(insights);
    } catch (error) {
      console.error('Error getting industry insights:', error);
      throw error;
    }
  }
};

// Assessment Processing Functions:
const processAssessmentAnswers = (assessmentType, answers) => {
  switch (assessmentType) {
    case 'personality':
      return processPersonalityAssessment(answers);
    case 'skills':
      return processSkillsAssessment(answers);
    case 'values':
      return processValuesAssessment(answers);
    case 'interests':
      return processInterestsAssessment(answers);
    default:
      throw new Error(`Unknown assessment type: ${assessmentType}`);
  }
};

const processPersonalityAssessment = (answers) => {
  // Big Five personality model scoring
  const traits = {
    openness: 0,
    conscientiousness: 0,
    extraversion: 0,
    agreeableness: 0,
    neuroticism: 0
  };
  
  // Process answers and calculate trait scores
  Object.entries(answers).forEach(([questionId, answer]) => {
    const question = personalityQuestions.find(q => q.id === questionId);
    if (question) {
      traits[question.trait] += answer * question.weight;
    }
  });
  
  // Normalize scores to 0-100 scale
  Object.keys(traits).forEach(trait => {
    traits[trait] = Math.max(0, Math.min(100, traits[trait]));
  });
  
  // Determine primary personality type
  const primaryType = determinePersonalityType(traits);
  
  return {
    traits,
    primaryType,
    description: generatePersonalityDescription(traits),
    careerImplications: generateCareerImplications(traits)
  };
};

// Skills Match Calculation:
const calculateSkillsMatch = (userSkills, requiredSkills) => {
  if (!userSkills.length || !requiredSkills.length) return 0;
  
  let matchCount = 0;
  let totalWeight = 0;
  
  requiredSkills.forEach(reqSkill => {
    const weight = reqSkill.importance || 1;
    totalWeight += weight;
    
    const userSkill = userSkills.find(skill => 
      skill.name.toLowerCase() === reqSkill.name.toLowerCase()
    );
    
    if (userSkill) {
      // Consider skill level in match calculation
      const levelMatch = Math.min(userSkill.level, reqSkill.minimumLevel) / reqSkill.minimumLevel;
      matchCount += weight * levelMatch;
    }
  });
  
  return totalWeight > 0 ? matchCount / totalWeight : 0;
};

// Real-time Data Enrichment:
const enrichWithRealTimeData = async (insights) => {
  try {
    // This would typically call external APIs for current market data
    // For now, we'll simulate with cached data
    
    return insights.map(insight => ({
      ...insight,
      jobGrowthRate: getJobGrowthRate(insight.industry),
      averageSalary: getAverageSalary(insight.industry),
      topCompanies: getTopCompanies(insight.industry),
      emergingRoles: getEmergingRoles(insight.industry),
      skillsInDemand: getSkillsInDemand(insight.industry)
    }));
  } catch (error) {
    console.error('Error enriching with real-time data:', error);
    return insights;
  }
};
```

## 🔗 **Related Documentation**

- [Student Profile Management](./04-profile-management.md)
- [Academic Progress Tracking](./09-profile-completion.md)
- [Goal Setting](./10-goal-setting.md)
- [University Exploration](./05-explore-universities.md)
- [Professional Development](./professional-development.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
