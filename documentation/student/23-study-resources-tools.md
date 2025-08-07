# 23. Study Resources and Tools

## 📋 **Overview**

The study resources and tools system provides students with comprehensive academic support materials, interactive learning tools, and personalized study resources to enhance their educational experience and improve academic performance. This integrated platform combines traditional study methods with modern technology to create an optimal learning environment tailored to individual student needs.

## 🎯 **Resource Objectives**

- Provide curated, high-quality study materials for various subjects and academic levels
- Offer interactive learning tools that adapt to different learning styles
- Enable personalized resource recommendations based on academic needs and goals
- Support collaborative study through shared resources and study groups
- Track study progress and effectiveness of different resources
- Integrate with academic planning and goal-setting features
- Provide preparation materials for standardized tests and college entrance exams
- Connect students with tutoring and additional academic support services

## 📚 **Comprehensive Resource Library**

### **Main Study Resources Interface**

```jsx
// Study Resources Dashboard Component:
const StudyResourcesDashboard = () => {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [resourceType, setResourceType] = useState('all');
  const [difficultyLevel, setDifficultyLevel] = useState('all');
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 'all', name: 'All Resources', icon: FiBookOpen },
    { id: 'notes', name: 'Study Notes', icon: FiEdit3 },
    { id: 'practice', name: 'Practice Tests', icon: FiCheckSquare },
    { id: 'videos', name: 'Video Lessons', icon: FiPlayCircle },
    { id: 'flashcards', name: 'Flashcards', icon: FiLayers },
    { id: 'textbooks', name: 'Textbooks', icon: FiBook },
    { id: 'tools', name: 'Study Tools', icon: FiTool },
    { id: 'prep', name: 'Test Prep', icon: FiTarget }
  ];

  useEffect(() => {
    loadStudyResources();
  }, [activeCategory, resourceType, difficultyLevel]);

  const loadStudyResources = async () => {
    try {
      setLoading(true);
      const data = await StudyResourcesService.getResources(user.uid, {
        category: activeCategory,
        type: resourceType,
        difficulty: difficultyLevel,
        search: searchQuery
      });
      setResources(data);
    } catch (error) {
      console.error('Error loading study resources:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="study-resources-dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Study Resources & Tools</h1>
          <p>Access curated materials and interactive tools to enhance your learning</p>
        </div>
        
        <div className="header-actions">
          <button className="action-button primary">
            <FiPlus /> Upload Resource
          </button>
          <button className="action-button secondary">
            <FiUsers /> Study Groups
          </button>
          <button className="action-button secondary">
            <FiStar /> My Favorites
          </button>
        </div>
      </div>
      
      {/* Quick Access Tools */}
      <div className="quick-access-tools">
        <h3>Quick Access Tools</h3>
        <div className="tools-grid">
          <QuickAccessTool
            title="Flash Card Creator"
            description="Create and study with custom flashcards"
            icon={<FiLayers />}
            onClick={() => handleOpenTool('flashcards')}
            color="#3B82F6"
          />
          
          <QuickAccessTool
            title="Study Timer"
            description="Pomodoro timer for focused study sessions"
            icon={<FiClock />}
            onClick={() => handleOpenTool('timer')}
            color="#10B981"
          />
          
          <QuickAccessTool
            title="Grade Calculator"
            description="Calculate your current and needed grades"
            icon={<FiCalculator />}
            onClick={() => handleOpenTool('calculator')}
            color="#8B5CF6"
          />
          
          <QuickAccessTool
            title="Study Planner"
            description="Plan and schedule your study sessions"
            icon={<FiCalendar />}
            onClick={() => handleOpenTool('planner')}
            color="#F59E0B"
          />
          
          <QuickAccessTool
            title="Note Templates"
            description="Structured templates for effective note-taking"
            icon={<FiEdit3 />}
            onClick={() => handleOpenTool('templates')}
            color="#EF4444"
          />
          
          <QuickAccessTool
            title="Citation Generator"
            description="Generate properly formatted citations"
            icon={<FiFileText />}
            onClick={() => handleOpenTool('citations')}
            color="#6B7280"
          />
        </div>
      </div>
      
      {/* Resource Filters */}
      <div className="resource-filters">
        <div className="filter-section">
          <div className="search-bar">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && loadStudyResources()}
            />
            <button 
              className="search-button"
              onClick={loadStudyResources}
            >
              Search
            </button>
          </div>
          
          <div className="filter-controls">
            <select 
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="pdf">PDF Documents</option>
              <option value="video">Videos</option>
              <option value="interactive">Interactive</option>
              <option value="audio">Audio</option>
              <option value="quiz">Quizzes</option>
            </select>
            
            <select 
              value={difficultyLevel}
              onChange={(e) => setDifficultyLevel(e.target.value)}
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
            
            <button className="filter-button">
              <FiFilter /> More Filters
            </button>
          </div>
        </div>
      </div>
      
      {/* Category Navigation */}
      <div className="category-navigation">
        <div className="categories-list">
          {categories.map(category => (
            <button
              key={category.id}
              className={`category-button ${activeCategory === category.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.id)}
            >
              <category.icon className="category-icon" />
              <span className="category-name">{category.name}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Resources Grid */}
      <div className="resources-content">
        {loading ? (
          <div className="loading-state">
            <FiLoader className="loading-icon" />
            <p>Loading resources...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="empty-state">
            <FiBookOpen className="empty-icon" />
            <h3>No resources found</h3>
            <p>Try adjusting your filters or search terms</p>
            <button className="action-button primary">
              Browse All Resources
            </button>
          </div>
        ) : (
          <div className="resources-grid">
            {resources.map(resource => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                onAccess={handleAccessResource}
                onFavorite={handleFavoriteResource}
                onShare={handleShareResource}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Recommended Resources */}
      <div className="recommended-resources">
        <h3>Recommended for You</h3>
        <p>Based on your courses and study patterns</p>
        <div className="recommendations-slider">
          <RecommendedResourcesSlider
            recommendations={resources.filter(r => r.isRecommended)}
            onViewAll={handleViewAllRecommendations}
          />
        </div>
      </div>
    </div>
  );
};

// Resource Card Component:
const ResourceCard = ({ resource, onAccess, onFavorite, onShare }) => {
  const [isFavorited, setIsFavorited] = useState(resource.isFavorited);

  const handleFavorite = async () => {
    try {
      await onFavorite(resource.id, !isFavorited);
      setIsFavorited(!isFavorited);
    } catch (error) {
      console.error('Error favoriting resource:', error);
    }
  };

  return (
    <div className={`resource-card ${resource.type}`}>
      {/* Resource Thumbnail */}
      <div className="resource-thumbnail">
        {resource.thumbnail ? (
          <img src={resource.thumbnail} alt={resource.title} />
        ) : (
          <div className={`default-thumbnail ${resource.type}`}>
            {getResourceTypeIcon(resource.type)}
          </div>
        )}
        
        <div className="resource-actions">
          <button 
            className={`action-button ${isFavorited ? 'favorited' : ''}`}
            onClick={handleFavorite}
          >
            <FiHeart />
          </button>
          <button 
            className="action-button"
            onClick={() => onShare(resource)}
          >
            <FiShare2 />
          </button>
        </div>
        
        <div className="resource-badges">
          {resource.isPremium && <span className="badge premium">Premium</span>}
          {resource.isNew && <span className="badge new">New</span>}
          {resource.isPopular && <span className="badge popular">Popular</span>}
        </div>
      </div>
      
      {/* Resource Information */}
      <div className="resource-info">
        <div className="resource-header">
          <h4 className="resource-title">{resource.title}</h4>
          <div className="resource-rating">
            <StarRating rating={resource.rating} />
            <span className="rating-count">({resource.ratingCount})</span>
          </div>
        </div>
        
        <p className="resource-description">{resource.description}</p>
        
        <div className="resource-metadata">
          <div className="metadata-item">
            <FiUser className="metadata-icon" />
            <span>{resource.author}</span>
          </div>
          
          <div className="metadata-item">
            <FiClock className="metadata-icon" />
            <span>{resource.duration || resource.pages || 'N/A'}</span>
          </div>
          
          <div className="metadata-item">
            <FiBarChart className="metadata-icon" />
            <span className={`difficulty ${resource.difficulty}`}>
              {resource.difficulty}
            </span>
          </div>
        </div>
        
        <div className="resource-subjects">
          {resource.subjects?.map(subject => (
            <span key={subject} className="subject-tag">{subject}</span>
          ))}
        </div>
        
        <div className="resource-progress">
          {resource.progress > 0 && (
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${resource.progress}%` }}
              ></div>
              <span className="progress-text">{resource.progress}% Complete</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Resource Footer */}
      <div className="resource-footer">
        <div className="resource-stats">
          <div className="stat">
            <FiEye className="stat-icon" />
            <span>{resource.views}</span>
          </div>
          <div className="stat">
            <FiDownload className="stat-icon" />
            <span>{resource.downloads}</span>
          </div>
          <div className="stat">
            <FiThumbsUp className="stat-icon" />
            <span>{resource.likes}</span>
          </div>
        </div>
        
        <button 
          className="access-button primary"
          onClick={() => onAccess(resource)}
        >
          {resource.type === 'video' ? 'Watch' : 
           resource.type === 'quiz' ? 'Take Quiz' : 
           resource.type === 'interactive' ? 'Launch' : 'Open'}
        </button>
      </div>
    </div>
  );
};
```

### **Interactive Study Tools**

```jsx
// Interactive Study Tools Component:
const InteractiveStudyTools = () => {
  const [activeTool, setActiveTool] = useState(null);
  const [toolData, setToolData] = useState(null);

  const studyTools = [
    {
      id: 'flashcards',
      name: 'Flashcard Creator',
      description: 'Create and study with interactive flashcards',
      icon: FiLayers,
      component: FlashcardTool
    },
    {
      id: 'timer',
      name: 'Study Timer',
      description: 'Pomodoro technique timer for focused sessions',
      icon: FiClock,
      component: StudyTimerTool
    },
    {
      id: 'calculator',
      name: 'Grade Calculator',
      description: 'Calculate current and required grades',
      icon: FiCalculator,
      component: GradeCalculatorTool
    },
    {
      id: 'planner',
      name: 'Study Planner',
      description: 'Plan and schedule study sessions',
      icon: FiCalendar,
      component: StudyPlannerTool
    },
    {
      id: 'templates',
      name: 'Note Templates',
      description: 'Structured templates for effective note-taking',
      icon: FiEdit3,
      component: NoteTemplatesTool
    },
    {
      id: 'citations',
      name: 'Citation Generator',
      description: 'Generate properly formatted citations',
      icon: FiFileText,
      component: CitationTool
    }
  ];

  return (
    <div className="interactive-study-tools">
      {activeTool ? (
        <div className="tool-container">
          <div className="tool-header">
            <button 
              className="back-button"
              onClick={() => setActiveTool(null)}
            >
              <FiArrowLeft /> Back to Tools
            </button>
            <h3>{studyTools.find(t => t.id === activeTool)?.name}</h3>
          </div>
          
          <div className="tool-content">
            {React.createElement(
              studyTools.find(t => t.id === activeTool)?.component,
              { data: toolData, onDataChange: setToolData }
            )}
          </div>
        </div>
      ) : (
        <div className="tools-overview">
          <h3>Interactive Study Tools</h3>
          <div className="tools-grid">
            {studyTools.map(tool => (
              <ToolCard
                key={tool.id}
                tool={tool}
                onLaunch={(toolId) => setActiveTool(toolId)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Flashcard Tool Component:
const FlashcardTool = ({ data, onDataChange }) => {
  const [flashcards, setFlashcards] = useState(data?.flashcards || []);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyMode, setStudyMode] = useState('review');

  const createNewCard = () => {
    const newCard = {
      id: Date.now(),
      front: '',
      back: '',
      difficulty: 'medium',
      category: '',
      tags: []
    };
    setFlashcards([...flashcards, newCard]);
  };

  const updateCard = (cardId, updates) => {
    setFlashcards(flashcards.map(card => 
      card.id === cardId ? { ...card, ...updates } : card
    ));
  };

  const deleteCard = (cardId) => {
    setFlashcards(flashcards.filter(card => card.id !== cardId));
  };

  return (
    <div className="flashcard-tool">
      {/* Tool Navigation */}
      <div className="tool-navigation">
        <div className="mode-selector">
          <button 
            className={studyMode === 'create' ? 'active' : ''}
            onClick={() => setStudyMode('create')}
          >
            <FiEdit /> Create
          </button>
          <button 
            className={studyMode === 'review' ? 'active' : ''}
            onClick={() => setStudyMode('review')}
          >
            <FiEye /> Review
          </button>
          <button 
            className={studyMode === 'test' ? 'active' : ''}
            onClick={() => setStudyMode('test')}
          >
            <FiCheckSquare /> Test
          </button>
        </div>
        
        <div className="tool-actions">
          <button className="action-button secondary">
            <FiDownload /> Export
          </button>
          <button className="action-button secondary">
            <FiUpload /> Import
          </button>
          <button 
            className="action-button primary"
            onClick={createNewCard}
          >
            <FiPlus /> New Card
          </button>
        </div>
      </div>
      
      {studyMode === 'create' && (
        <div className="create-mode">
          <div className="cards-list">
            <h4>Your Flashcards ({flashcards.length})</h4>
            <div className="cards-grid">
              {flashcards.map(card => (
                <FlashcardEditor
                  key={card.id}
                  card={card}
                  onUpdate={(updates) => updateCard(card.id, updates)}
                  onDelete={() => deleteCard(card.id)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      
      {studyMode === 'review' && flashcards.length > 0 && (
        <div className="review-mode">
          <div className="flashcard-viewer">
            <div className="card-navigation">
              <button 
                onClick={() => setCurrentCard(Math.max(0, currentCard - 1))}
                disabled={currentCard === 0}
              >
                <FiChevronLeft /> Previous
              </button>
              
              <span className="card-counter">
                {currentCard + 1} of {flashcards.length}
              </span>
              
              <button 
                onClick={() => setCurrentCard(Math.min(flashcards.length - 1, currentCard + 1))}
                disabled={currentCard === flashcards.length - 1}
              >
                Next <FiChevronRight />
              </button>
            </div>
            
            <div 
              className={`flashcard ${isFlipped ? 'flipped' : ''}`}
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div className="flashcard-front">
                <div className="card-content">
                  {flashcards[currentCard]?.front}
                </div>
                <div className="flip-hint">Click to flip</div>
              </div>
              
              <div className="flashcard-back">
                <div className="card-content">
                  {flashcards[currentCard]?.back}
                </div>
                <div className="flip-hint">Click to flip back</div>
              </div>
            </div>
            
            <div className="study-controls">
              <button 
                className="difficulty-button easy"
                onClick={() => handleDifficultyRating('easy')}
              >
                <FiThumbsUp /> Easy
              </button>
              <button 
                className="difficulty-button medium"
                onClick={() => handleDifficultyRating('medium')}
              >
                <FiMinus /> Medium
              </button>
              <button 
                className="difficulty-button hard"
                onClick={() => handleDifficultyRating('hard')}
              >
                <FiThumbsDown /> Hard
              </button>
            </div>
          </div>
        </div>
      )}
      
      {studyMode === 'test' && (
        <div className="test-mode">
          <FlashcardQuiz
            flashcards={flashcards}
            onComplete={handleQuizComplete}
          />
        </div>
      )}
    </div>
  );
};

// Study Timer Tool Component:
const StudyTimerTool = ({ data, onDataChange }) => {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [sessionType, setSessionType] = useState('work');

  const sessionTypes = {
    work: { duration: 25 * 60, label: 'Work Session' },
    shortBreak: { duration: 5 * 60, label: 'Short Break' },
    longBreak: { duration: 15 * 60, label: 'Long Break' }
  };

  useEffect(() => {
    let interval = null;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleSessionComplete();
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const handleSessionComplete = () => {
    setIsRunning(false);
    
    if (sessionType === 'work') {
      setCompletedSessions(completedSessions + 1);
      // Auto-start break
      const nextBreak = completedSessions % 4 === 3 ? 'longBreak' : 'shortBreak';
      setSessionType(nextBreak);
      setTimeLeft(sessionTypes[nextBreak].duration);
    } else {
      // Break completed, back to work
      setSessionType('work');
      setTimeLeft(sessionTypes.work.duration);
    }
    
    // Notification
    new Notification(`${sessionTypes[sessionType].label} completed!`);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="study-timer-tool">
      <div className="timer-container">
        <div className={`timer-circle ${sessionType} ${isRunning ? 'running' : ''}`}>
          <div className="timer-display">
            <div className="time-remaining">{formatTime(timeLeft)}</div>
            <div className="session-label">{sessionTypes[sessionType].label}</div>
          </div>
          
          <svg className="timer-progress" viewBox="0 0 100 100">
            <circle
              className="timer-background"
              cx="50"
              cy="50"
              r="45"
            />
            <circle
              className="timer-foreground"
              cx="50"
              cy="50"
              r="45"
              style={{
                strokeDasharray: `${(timeLeft / sessionTypes[sessionType].duration) * 283} 283`
              }}
            />
          </svg>
        </div>
        
        <div className="timer-controls">
          <button 
            className={`control-button ${isRunning ? 'pause' : 'play'}`}
            onClick={() => setIsRunning(!isRunning)}
          >
            {isRunning ? <FiPause /> : <FiPlay />}
            {isRunning ? 'Pause' : 'Start'}
          </button>
          
          <button 
            className="control-button reset"
            onClick={() => {
              setIsRunning(false);
              setTimeLeft(sessionTypes[sessionType].duration);
            }}
          >
            <FiRotateCcw /> Reset
          </button>
          
          <button 
            className="control-button skip"
            onClick={handleSessionComplete}
          >
            <FiSkipForward /> Skip
          </button>
        </div>
        
        <div className="session-info">
          <div className="completed-sessions">
            <FiCheckCircle className="info-icon" />
            <span>Completed Sessions: {completedSessions}</span>
          </div>
          
          <div className="session-selector">
            <label>Session Type:</label>
            <select 
              value={sessionType}
              onChange={(e) => {
                setSessionType(e.target.value);
                setTimeLeft(sessionTypes[e.target.value].duration);
                setIsRunning(false);
              }}
            >
              <option value="work">Work Session (25 min)</option>
              <option value="shortBreak">Short Break (5 min)</option>
              <option value="longBreak">Long Break (15 min)</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="timer-statistics">
        <h4>Today's Statistics</h4>
        <div className="stats-grid">
          <div className="stat-card">
            <FiClock className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">{completedSessions * 25}</span>
              <span className="stat-label">Minutes Studied</span>
            </div>
          </div>
          
          <div className="stat-card">
            <FiTarget className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">{completedSessions}</span>
              <span className="stat-label">Sessions Completed</span>
            </div>
          </div>
          
          <div className="stat-card">
            <FiTrendingUp className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">{Math.floor((completedSessions / 8) * 100)}%</span>
              <span className="stat-label">Daily Goal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Grade Calculator Tool Component:
const GradeCalculatorTool = ({ data, onDataChange }) => {
  const [assignments, setAssignments] = useState(data?.assignments || []);
  const [gradeScale, setGradeScale] = useState('percent');
  const [targetGrade, setTargetGrade] = useState(90);

  const addAssignment = () => {
    const newAssignment = {
      id: Date.now(),
      name: '',
      category: 'homework',
      earnedPoints: 0,
      totalPoints: 100,
      weight: 1,
      completed: false
    };
    setAssignments([...assignments, newAssignment]);
  };

  const updateAssignment = (id, updates) => {
    setAssignments(assignments.map(assignment => 
      assignment.id === id ? { ...assignment, ...updates } : assignment
    ));
  };

  const calculateCurrentGrade = () => {
    const completedAssignments = assignments.filter(a => a.completed);
    if (completedAssignments.length === 0) return 0;
    
    const totalWeightedPoints = completedAssignments.reduce(
      (sum, a) => sum + (a.earnedPoints / a.totalPoints) * a.weight, 0
    );
    const totalWeight = completedAssignments.reduce((sum, a) => sum + a.weight, 0);
    
    return totalWeight > 0 ? (totalWeightedPoints / totalWeight) * 100 : 0;
  };

  const calculateRequiredGrade = () => {
    const remainingAssignments = assignments.filter(a => !a.completed);
    if (remainingAssignments.length === 0) return null;
    
    const currentGrade = calculateCurrentGrade();
    const completedWeight = assignments
      .filter(a => a.completed)
      .reduce((sum, a) => sum + a.weight, 0);
    const remainingWeight = remainingAssignments.reduce((sum, a) => sum + a.weight, 0);
    const totalWeight = completedWeight + remainingWeight;
    
    const requiredPoints = (targetGrade / 100 * totalWeight) - (currentGrade / 100 * completedWeight);
    const requiredGrade = remainingWeight > 0 ? (requiredPoints / remainingWeight) * 100 : 0;
    
    return Math.max(0, Math.min(100, requiredGrade));
  };

  return (
    <div className="grade-calculator-tool">
      {/* Calculator Header */}
      <div className="calculator-header">
        <div className="grade-display">
          <div className="current-grade">
            <span className="grade-label">Current Grade</span>
            <span className="grade-value">{calculateCurrentGrade().toFixed(1)}%</span>
          </div>
          
          <div className="target-grade">
            <label>Target Grade:</label>
            <input
              type="number"
              value={targetGrade}
              onChange={(e) => setTargetGrade(Number(e.target.value))}
              min="0"
              max="100"
            />
            <span>%</span>
          </div>
          
          <div className="required-grade">
            <span className="grade-label">Required Grade</span>
            <span className="grade-value">
              {calculateRequiredGrade()?.toFixed(1) || 'N/A'}%
            </span>
          </div>
        </div>
      </div>
      
      {/* Assignments List */}
      <div className="assignments-section">
        <div className="section-header">
          <h4>Assignments</h4>
          <button 
            className="action-button primary"
            onClick={addAssignment}
          >
            <FiPlus /> Add Assignment
          </button>
        </div>
        
        <div className="assignments-list">
          {assignments.map(assignment => (
            <AssignmentEditor
              key={assignment.id}
              assignment={assignment}
              onUpdate={(updates) => updateAssignment(assignment.id, updates)}
              onDelete={() => setAssignments(assignments.filter(a => a.id !== assignment.id))}
            />
          ))}
          
          {assignments.length === 0 && (
            <div className="empty-assignments">
              <FiCalculator className="empty-icon" />
              <p>No assignments added yet</p>
              <button 
                className="action-button primary"
                onClick={addAssignment}
              >
                Add Your First Assignment
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Grade Analysis */}
      <div className="grade-analysis">
        <h4>Grade Analysis</h4>
        <div className="analysis-grid">
          <div className="analysis-card">
            <h5>Grade Breakdown</h5>
            <GradeBreakdownChart assignments={assignments} />
          </div>
          
          <div className="analysis-card">
            <h5>What-If Scenarios</h5>
            <WhatIfScenarios
              assignments={assignments}
              currentGrade={calculateCurrentGrade()}
              onScenarioChange={handleScenarioChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
```

## 🔧 **Technical Implementation**

### **Study Resources Service**

```javascript
// Study Resources Service:
const StudyResourcesService = {
  getResources: async (userId, filters = {}) => {
    try {
      let resourceQuery = collection(db, 'study_resources');
      
      // Apply filters
      if (filters.category && filters.category !== 'all') {
        resourceQuery = query(resourceQuery, where('category', '==', filters.category));
      }
      
      if (filters.type && filters.type !== 'all') {
        resourceQuery = query(resourceQuery, where('type', '==', filters.type));
      }
      
      if (filters.difficulty && filters.difficulty !== 'all') {
        resourceQuery = query(resourceQuery, where('difficulty', '==', filters.difficulty));
      }
      
      // Get user's course subjects for personalization
      const userDoc = await getDoc(doc(db, 'users', userId));
      const userSubjects = userDoc.data()?.courses?.map(c => c.subject) || [];
      
      const snapshot = await getDocs(resourceQuery);
      let resources = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Apply search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        resources = resources.filter(resource =>
          resource.title.toLowerCase().includes(searchTerm) ||
          resource.description.toLowerCase().includes(searchTerm) ||
          resource.subjects?.some(subject => 
            subject.toLowerCase().includes(searchTerm)
          )
        );
      }
      
      // Add personalization
      resources = await addPersonalizationData(resources, userId, userSubjects);
      
      // Sort by relevance
      resources.sort((a, b) => b.relevanceScore - a.relevanceScore);
      
      return resources;
    } catch (error) {
      console.error('Error fetching study resources:', error);
      throw error;
    }
  },

  addPersonalizationData: async (resources, userId, userSubjects) => {
    try {
      // Get user's favorites
      const favoritesQuery = query(
        collection(db, 'user_favorites'),
        where('userId', '==', userId),
        where('type', '==', 'resource')
      );
      const favoritesSnapshot = await getDocs(favoritesQuery);
      const favoriteIds = favoritesSnapshot.docs.map(doc => doc.data().itemId);
      
      // Get user's progress
      const progressQuery = query(
        collection(db, 'resource_progress'),
        where('userId', '==', userId)
      );
      const progressSnapshot = await getDocs(progressQuery);
      const progressMap = new Map(
        progressSnapshot.docs.map(doc => [doc.data().resourceId, doc.data().progress])
      );
      
      return resources.map(resource => {
        // Calculate relevance score
        let relevanceScore = 0;
        
        // Subject match
        const subjectMatch = resource.subjects?.some(subject => 
          userSubjects.includes(subject)
        );
        if (subjectMatch) relevanceScore += 50;
        
        // Rating weight
        relevanceScore += (resource.rating || 0) * 10;
        
        // Popularity weight
        relevanceScore += Math.log(resource.views || 1);
        
        // Recency weight
        const daysSinceCreated = (Date.now() - resource.createdAt.toDate()) / (1000 * 60 * 60 * 24);
        if (daysSinceCreated < 30) relevanceScore += 20;
        
        return {
          ...resource,
          isFavorited: favoriteIds.includes(resource.id),
          progress: progressMap.get(resource.id) || 0,
          isRecommended: relevanceScore > 60,
          relevanceScore
        };
      });
    } catch (error) {
      console.error('Error adding personalization data:', error);
      return resources;
    }
  },

  accessResource: async (userId, resourceId) => {
    try {
      // Record access event
      await addDoc(collection(db, 'resource_access'), {
        userId,
        resourceId,
        timestamp: new Date(),
        sessionId: generateSessionId()
      });
      
      // Increment view count
      const resourceRef = doc(db, 'study_resources', resourceId);
      await updateDoc(resourceRef, {
        views: increment(1)
      });
      
      logEvent(analytics, 'resource_accessed', {
        resource_id: resourceId,
        user_id: userId
      });
      
    } catch (error) {
      console.error('Error recording resource access:', error);
      throw error;
    }
  },

  updateResourceProgress: async (userId, resourceId, progress) => {
    try {
      const progressRef = doc(db, 'resource_progress', `${userId}_${resourceId}`);
      
      await setDoc(progressRef, {
        userId,
        resourceId,
        progress,
        lastAccessed: new Date(),
        completed: progress >= 100
      }, { merge: true });
      
      logEvent(analytics, 'resource_progress_updated', {
        resource_id: resourceId,
        user_id: userId,
        progress
      });
      
    } catch (error) {
      console.error('Error updating resource progress:', error);
      throw error;
    }
  },

  favoriteResource: async (userId, resourceId, isFavorited) => {
    try {
      const favoriteRef = doc(db, 'user_favorites', `${userId}_${resourceId}`);
      
      if (isFavorited) {
        await setDoc(favoriteRef, {
          userId,
          itemId: resourceId,
          type: 'resource',
          timestamp: new Date()
        });
      } else {
        await deleteDoc(favoriteRef);
      }
      
      logEvent(analytics, 'resource_favorited', {
        resource_id: resourceId,
        user_id: userId,
        favorited: isFavorited
      });
      
    } catch (error) {
      console.error('Error updating resource favorite:', error);
      throw error;
    }
  }
};

// Study Tools Service:
const StudyToolsService = {
  saveFlashcards: async (userId, flashcards) => {
    try {
      const flashcardsRef = doc(db, 'user_flashcards', userId);
      
      await setDoc(flashcardsRef, {
        flashcards,
        updatedAt: new Date()
      }, { merge: true });
      
    } catch (error) {
      console.error('Error saving flashcards:', error);
      throw error;
    }
  },

  getFlashcards: async (userId) => {
    try {
      const flashcardsDoc = await getDoc(doc(db, 'user_flashcards', userId));
      return flashcardsDoc.exists() ? flashcardsDoc.data().flashcards || [] : [];
    } catch (error) {
      console.error('Error getting flashcards:', error);
      return [];
    }
  },

  saveStudySession: async (userId, sessionData) => {
    try {
      await addDoc(collection(db, 'study_sessions'), {
        userId,
        ...sessionData,
        timestamp: new Date()
      });
      
      logEvent(analytics, 'study_session_completed', {
        user_id: userId,
        session_type: sessionData.type,
        duration: sessionData.duration
      });
      
    } catch (error) {
      console.error('Error saving study session:', error);
      throw error;
    }
  }
};
```

## 🔗 **Related Documentation**

- [Academic Progress Tracking](./09-academic-progress.md)
- [Study Groups](./study-groups.md)
- [Note-Taking System](./note-taking.md)
- [Test Preparation](./test-preparation.md)
- [Learning Analytics](./learning-analytics.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
