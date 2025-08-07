# 18. Student Sharing System

## 📋 **Overview**

The student sharing system enables secure and controlled sharing of academic information, achievements, and application materials between students and their parents, guardians, counselors, and mentors. This comprehensive system provides granular privacy controls, real-time updates, and collaborative tools to support students' educational journey while maintaining appropriate boundaries and oversight.

## 🎯 **Sharing Objectives**

- Enable secure sharing of academic progress and achievements with trusted individuals
- Provide granular privacy controls for different types of information
- Support collaborative decision-making between students and parents/guardians
- Facilitate mentorship and counseling relationships
- Maintain data security and compliance with privacy regulations
- Enable real-time updates and notifications for shared information
- Support temporary and permanent sharing arrangements

## 🔐 **Privacy-First Sharing Architecture**

### **Main Sharing Management Interface**

```jsx
// Student Sharing Management Component:
const StudentSharingManagement = () => {
  const { user } = useAuth();
  const [sharingConnections, setSharingConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [sharedContent, setSharedContent] = useState([]);
  const [privacySettings, setPrivacySettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSharingData();
  }, [user.uid]);

  const loadSharingData = async () => {
    try {
      setLoading(true);
      const [connections, requests, content, settings] = await Promise.all([
        SharingService.getSharingConnections(user.uid),
        SharingService.getPendingRequests(user.uid),
        SharingService.getSharedContent(user.uid),
        SharingService.getPrivacySettings(user.uid)
      ]);
      
      setSharingConnections(connections);
      setPendingRequests(requests);
      setSharedContent(content);
      setPrivacySettings(settings);
    } catch (error) {
      console.error('Error loading sharing data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-sharing-management">
      {/* Sharing Header */}
      <div className="sharing-header">
        <div className="header-content">
          <h1>Sharing & Privacy</h1>
          <p>Manage who can see your academic information and achievements</p>
        </div>
        
        <div className="sharing-stats">
          <div className="stat-card">
            <span className="stat-value">{sharingConnections.length}</span>
            <span className="stat-label">Active Connections</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{pendingRequests.length}</span>
            <span className="stat-label">Pending Requests</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{sharedContent.length}</span>
            <span className="stat-label">Shared Items</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">
              {Object.values(privacySettings).filter(setting => setting.enabled).length}
            </span>
            <span className="stat-label">Privacy Controls</span>
          </div>
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="quick-actions">
        <button 
          className="action-button primary"
          onClick={() => setShowInviteModal(true)}
        >
          <FiUserPlus /> Invite Someone
        </button>
        
        <button 
          className="action-button secondary"
          onClick={() => setShowPrivacyModal(true)}
        >
          <FiSettings /> Privacy Settings
        </button>
        
        <button 
          className="action-button secondary"
          onClick={() => setShowSharedContentModal(true)}
        >
          <FiShare2 /> Manage Shared Content
        </button>
        
        <button 
          className="action-button secondary"
          onClick={() => handleExportSharedData()}
        >
          <FiDownload /> Export Data
        </button>
      </div>
      
      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <div className="pending-requests-section">
          <h3>Pending Connection Requests</h3>
          <div className="requests-list">
            {pendingRequests.map(request => (
              <PendingRequestCard
                key={request.id}
                request={request}
                onApprove={handleApproveRequest}
                onDeny={handleDenyRequest}
                onViewDetails={handleViewRequestDetails}
              />
            ))}
          </div>
        </div>
      )}
      
      {/* Main Content Tabs */}
      <div className="main-content">
        <div className="content-tabs">
          <button 
            className={activeTab === 'connections' ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab('connections')}
          >
            <FiUsers /> Connections
          </button>
          <button 
            className={activeTab === 'shared-content' ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab('shared-content')}
          >
            <FiShare2 /> Shared Content
          </button>
          <button 
            className={activeTab === 'privacy' ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab('privacy')}
          >
            <FiShield /> Privacy Controls
          </button>
          <button 
            className={activeTab === 'activity' ? 'tab-button active' : 'tab-button'}
            onClick={() => setActiveTab('activity')}
          >
            <FiActivity /> Activity Log
          </button>
        </div>
        
        <div className="tab-content">
          {activeTab === 'connections' && (
            <ConnectionsManagement
              connections={sharingConnections}
              onEditConnection={handleEditConnection}
              onRemoveConnection={handleRemoveConnection}
              onInviteNew={handleInviteNew}
            />
          )}
          
          {activeTab === 'shared-content' && (
            <SharedContentManagement
              sharedContent={sharedContent}
              connections={sharingConnections}
              onUpdateSharing={handleUpdateSharing}
              onStopSharing={handleStopSharing}
            />
          )}
          
          {activeTab === 'privacy' && (
            <PrivacyControlsManagement
              privacySettings={privacySettings}
              onUpdateSettings={handleUpdatePrivacySettings}
            />
          )}
          
          {activeTab === 'activity' && (
            <SharingActivityLog
              userId={user.uid}
              onViewDetails={handleViewActivityDetails}
            />
          )}
        </div>
      </div>
    </div>
  );
};
```

### **Connections Management Component**

```jsx
// Connections Management Interface:
const ConnectionsManagement = ({ 
  connections, 
  onEditConnection, 
  onRemoveConnection, 
  onInviteNew 
}) => {
  const [groupedConnections, setGroupedConnections] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    const grouped = groupConnectionsByType(connections);
    setGroupedConnections(grouped);
  }, [connections]);

  const filteredConnections = useMemo(() => {
    const filtered = connections.filter(connection =>
      connection.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      connection.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return sortConnections(filtered, sortBy);
  }, [connections, searchTerm, sortBy]);

  return (
    <div className="connections-management">
      {/* Management Controls */}
      <div className="management-controls">
        <div className="search-controls">
          <div className="search-input">
            <FiSearch />
            <input
              type="text"
              placeholder="Search connections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Sort by Name</option>
            <option value="type">Sort by Type</option>
            <option value="added">Sort by Date Added</option>
            <option value="activity">Sort by Activity</option>
          </select>
        </div>
        
        <button 
          className="invite-button primary"
          onClick={onInviteNew}
        >
          <FiUserPlus /> Invite New Connection
        </button>
      </div>
      
      {/* Connection Types Overview */}
      <div className="connection-types-overview">
        {Object.entries(groupedConnections).map(([type, connectionList]) => (
          <div key={type} className="connection-type-card">
            <div className="type-header">
              <div className="type-icon">
                {getConnectionTypeIcon(type)}
              </div>
              <div className="type-info">
                <h4>{formatConnectionType(type)}</h4>
                <span className="connection-count">
                  {connectionList.length} connection{connectionList.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
            
            <div className="type-connections">
              {connectionList.slice(0, 3).map(connection => (
                <div key={connection.id} className="mini-connection-card">
                  <img 
                    src={connection.avatar} 
                    alt={connection.name}
                    className="connection-avatar"
                  />
                  <span className="connection-name">{connection.name}</span>
                </div>
              ))}
              {connectionList.length > 3 && (
                <span className="more-connections">
                  +{connectionList.length - 3} more
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {/* Detailed Connections List */}
      <div className="detailed-connections-list">
        <h3>All Connections</h3>
        <div className="connections-grid">
          {filteredConnections.map(connection => (
            <ConnectionCard
              key={connection.id}
              connection={connection}
              onEdit={onEditConnection}
              onRemove={onRemoveConnection}
              onViewSharedContent={handleViewSharedContent}
              onUpdatePermissions={handleUpdatePermissions}
            />
          ))}
        </div>
        
        {filteredConnections.length === 0 && (
          <div className="empty-connections">
            <FiUsers className="empty-icon" />
            <h4>No connections found</h4>
            <p>
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Start by inviting someone to connect with you'
              }
            </p>
            {!searchTerm && (
              <button 
                className="invite-button primary"
                onClick={onInviteNew}
              >
                <FiUserPlus /> Invite Your First Connection
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Individual Connection Card:
const ConnectionCard = ({ 
  connection, 
  onEdit, 
  onRemove, 
  onViewSharedContent, 
  onUpdatePermissions 
}) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="connection-card">
      {/* Connection Header */}
      <div className="connection-header">
        <div className="connection-info">
          <img 
            src={connection.avatar} 
            alt={connection.name}
            className="connection-avatar"
          />
          <div className="connection-details">
            <h4>{connection.name}</h4>
            <p className="connection-email">{connection.email}</p>
            <div className="connection-meta">
              <span className={`connection-type ${connection.type}`}>
                {getConnectionTypeIcon(connection.type)}
                {formatConnectionType(connection.type)}
              </span>
              <span className="connection-status">
                <div className={`status-indicator ${connection.status}`}></div>
                {connection.status}
              </span>
            </div>
          </div>
        </div>
        
        <div className="connection-actions">
          <button 
            className="action-button"
            onClick={() => setShowDetails(!showDetails)}
            title="View Details"
          >
            <FiEye />
          </button>
          <button 
            className="action-button"
            onClick={() => onEdit(connection)}
            title="Edit Connection"
          >
            <FiEdit />
          </button>
          <button 
            className="action-button danger"
            onClick={() => onRemove(connection)}
            title="Remove Connection"
          >
            <FiUserMinus />
          </button>
        </div>
      </div>
      
      {/* Quick Stats */}
      <div className="connection-stats">
        <div className="stat">
          <FiShare2 className="stat-icon" />
          <span className="stat-value">{connection.sharedItemsCount}</span>
          <span className="stat-label">Shared Items</span>
        </div>
        <div className="stat">
          <FiClock className="stat-icon" />
          <span className="stat-value">{formatRelativeDate(connection.lastActivity)}</span>
          <span className="stat-label">Last Activity</span>
        </div>
        <div className="stat">
          <FiCalendar className="stat-icon" />
          <span className="stat-value">{formatRelativeDate(connection.connectedAt)}</span>
          <span className="stat-label">Connected</span>
        </div>
      </div>
      
      {/* Expanded Details */}
      {showDetails && (
        <div className="connection-details-expanded">
          <div className="permissions-overview">
            <h5>Current Permissions:</h5>
            <div className="permissions-list">
              {Object.entries(connection.permissions).map(([permission, enabled]) => (
                <div key={permission} className={`permission-item ${enabled ? 'enabled' : 'disabled'}`}>
                  <span className="permission-icon">
                    {enabled ? <FiCheck /> : <FiX />}
                  </span>
                  <span className="permission-name">
                    {formatPermissionName(permission)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="shared-content-summary">
            <h5>Shared Content Types:</h5>
            <div className="content-types">
              {connection.sharedContentTypes.map(type => (
                <span key={type} className="content-type-tag">
                  {formatContentType(type)}
                </span>
              ))}
            </div>
          </div>
          
          <div className="connection-controls">
            <button 
              className="control-button"
              onClick={() => onViewSharedContent(connection)}
            >
              <FiEye /> View Shared Content
            </button>
            <button 
              className="control-button"
              onClick={() => onUpdatePermissions(connection)}
            >
              <FiSettings /> Update Permissions
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
```

### **Shared Content Management**

```jsx
// Shared Content Management Component:
const SharedContentManagement = ({ 
  sharedContent, 
  connections, 
  onUpdateSharing, 
  onStopSharing 
}) => {
  const [groupedContent, setGroupedContent] = useState({});
  const [selectedContent, setSelectedContent] = useState([]);
  const [bulkActionMode, setBulkActionMode] = useState(false);

  useEffect(() => {
    const grouped = groupContentByType(sharedContent);
    setGroupedContent(grouped);
  }, [sharedContent]);

  return (
    <div className="shared-content-management">
      {/* Content Management Controls */}
      <div className="content-controls">
        <div className="view-controls">
          <button 
            className={bulkActionMode ? 'view-toggle active' : 'view-toggle'}
            onClick={() => setBulkActionMode(!bulkActionMode)}
          >
            <FiCheckSquare /> Bulk Actions
          </button>
          
          <select onChange={(e) => handleFilterByConnection(e.target.value)}>
            <option value="">All Connections</option>
            {connections.map(connection => (
              <option key={connection.id} value={connection.id}>
                {connection.name}
              </option>
            ))}
          </select>
          
          <select onChange={(e) => handleFilterByType(e.target.value)}>
            <option value="">All Content Types</option>
            <option value="academic_progress">Academic Progress</option>
            <option value="applications">Applications</option>
            <option value="achievements">Achievements</option>
            <option value="test_scores">Test Scores</option>
            <option value="recommendations">Recommendations</option>
          </select>
        </div>
        
        {bulkActionMode && selectedContent.length > 0 && (
          <div className="bulk-actions">
            <span className="selection-count">
              {selectedContent.length} items selected
            </span>
            <button onClick={() => handleBulkUpdateSharing(selectedContent)}>
              <FiEdit /> Update Sharing
            </button>
            <button onClick={() => handleBulkStopSharing(selectedContent)}>
              <FiEyeOff /> Stop Sharing
            </button>
            <button onClick={() => setSelectedContent([])}>
              <FiX /> Clear Selection
            </button>
          </div>
        )}
      </div>
      
      {/* Content Type Overview */}
      <div className="content-type-overview">
        {Object.entries(groupedContent).map(([type, items]) => (
          <div key={type} className="content-type-card">
            <div className="type-header">
              <div className="type-icon">
                {getContentTypeIcon(type)}
              </div>
              <div className="type-info">
                <h4>{formatContentType(type)}</h4>
                <span className="item-count">
                  {items.length} item{items.length !== 1 ? 's' : ''} shared
                </span>
              </div>
            </div>
            
            <div className="type-stats">
              <div className="stat">
                <span className="stat-value">
                  {[...new Set(items.flatMap(item => item.sharedWith))].length}
                </span>
                <span className="stat-label">People</span>
              </div>
              <div className="stat">
                <span className="stat-value">
                  {items.filter(item => item.lastViewed).length}
                </span>
                <span className="stat-label">Recently Viewed</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Detailed Content List */}
      <div className="detailed-content-list">
        <h3>Shared Content Details</h3>
        <div className="content-items">
          {sharedContent.map(item => (
            <SharedContentItem
              key={item.id}
              item={item}
              connections={connections}
              bulkActionMode={bulkActionMode}
              isSelected={selectedContent.includes(item.id)}
              onSelect={handleContentSelect}
              onUpdateSharing={onUpdateSharing}
              onStopSharing={onStopSharing}
              onViewActivity={handleViewActivity}
            />
          ))}
        </div>
        
        {sharedContent.length === 0 && (
          <div className="empty-shared-content">
            <FiShare2 className="empty-icon" />
            <h4>No content shared yet</h4>
            <p>Start sharing your achievements and progress with your connections</p>
            <button 
              className="share-button primary"
              onClick={() => handleStartSharing()}
            >
              <FiShare2 /> Share Something
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Individual Shared Content Item:
const SharedContentItem = ({ 
  item, 
  connections, 
  bulkActionMode, 
  isSelected, 
  onSelect, 
  onUpdateSharing, 
  onStopSharing, 
  onViewActivity 
}) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className={`shared-content-item ${isSelected ? 'selected' : ''}`}>
      {/* Selection Checkbox */}
      {bulkActionMode && (
        <div className="item-selection">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => onSelect(item.id, e.target.checked)}
          />
        </div>
      )}
      
      {/* Content Header */}
      <div className="content-header">
        <div className="content-info">
          <div className="content-icon">
            {getContentTypeIcon(item.type)}
          </div>
          <div className="content-details">
            <h4>{item.title}</h4>
            <p className="content-description">{item.description}</p>
            <div className="content-meta">
              <span className="content-type">{formatContentType(item.type)}</span>
              <span className="share-date">
                Shared {formatRelativeDate(item.sharedAt)}
              </span>
            </div>
          </div>
        </div>
        
        <div className="sharing-info">
          <div className="shared-with">
            <span className="shared-with-label">Shared with:</span>
            <div className="connection-avatars">
              {item.sharedWith.slice(0, 3).map(connectionId => {
                const connection = connections.find(c => c.id === connectionId);
                return connection ? (
                  <img
                    key={connectionId}
                    src={connection.avatar}
                    alt={connection.name}
                    className="connection-avatar small"
                    title={connection.name}
                  />
                ) : null;
              })}
              {item.sharedWith.length > 3 && (
                <span className="more-connections">
                  +{item.sharedWith.length - 3}
                </span>
              )}
            </div>
          </div>
          
          <div className="sharing-status">
            <span className={`status-indicator ${item.status}`}></span>
            <span className="status-text">{item.status}</span>
          </div>
        </div>
      </div>
      
      {/* Activity Summary */}
      <div className="activity-summary">
        <div className="activity-stat">
          <FiEye className="activity-icon" />
          <span className="activity-value">{item.viewCount}</span>
          <span className="activity-label">Views</span>
        </div>
        <div className="activity-stat">
          <FiClock className="activity-icon" />
          <span className="activity-value">
            {item.lastViewed ? formatRelativeDate(item.lastViewed) : 'Never'}
          </span>
          <span className="activity-label">Last Viewed</span>
        </div>
        <div className="activity-stat">
          <FiMessageCircle className="activity-icon" />
          <span className="activity-value">{item.commentCount || 0}</span>
          <span className="activity-label">Comments</span>
        </div>
      </div>
      
      {/* Expanded Details */}
      {showDetails && (
        <div className="content-details-expanded">
          <div className="sharing-permissions">
            <h5>Sharing Permissions:</h5>
            <div className="permissions-grid">
              {Object.entries(item.permissions).map(([permission, enabled]) => (
                <div key={permission} className={`permission-item ${enabled ? 'enabled' : 'disabled'}`}>
                  <span className="permission-icon">
                    {enabled ? <FiCheck /> : <FiX />}
                  </span>
                  <span className="permission-name">
                    {formatPermissionName(permission)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="recent-activity">
            <h5>Recent Activity:</h5>
            <div className="activity-list">
              {item.recentActivity?.map((activity, index) => (
                <div key={index} className="activity-item">
                  <span className="activity-time">
                    {formatRelativeDate(activity.timestamp)}
                  </span>
                  <span className="activity-description">{activity.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Item Actions */}
      <div className="item-actions">
        <button 
          className="action-button"
          onClick={() => setShowDetails(!showDetails)}
        >
          {showDetails ? <FiChevronUp /> : <FiChevronDown />}
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
        
        <button 
          className="action-button"
          onClick={() => onViewActivity(item)}
        >
          <FiActivity /> View Activity
        </button>
        
        <button 
          className="action-button"
          onClick={() => onUpdateSharing(item)}
        >
          <FiEdit /> Edit Sharing
        </button>
        
        <button 
          className="action-button danger"
          onClick={() => onStopSharing(item)}
        >
          <FiEyeOff /> Stop Sharing
        </button>
      </div>
    </div>
  );
};
```

### **Privacy Controls Management**

```jsx
// Privacy Controls Management Component:
const PrivacyControlsManagement = ({ privacySettings, onUpdateSettings }) => {
  const [settings, setSettings] = useState(privacySettings);
  const [hasChanges, setHasChanges] = useState(false);

  const privacyCategories = [
    {
      id: 'academic_progress',
      name: 'Academic Progress',
      description: 'GPA, grades, course progress, and academic achievements',
      icon: <FiBook />,
      options: [
        { key: 'share_gpa', label: 'Share GPA', description: 'Allow connections to view your current GPA' },
        { key: 'share_grades', label: 'Share Individual Grades', description: 'Allow connections to view specific course grades' },
        { key: 'share_transcripts', label: 'Share Transcripts', description: 'Allow connections to view official transcripts' },
        { key: 'auto_update_progress', label: 'Auto-Update Progress', description: 'Automatically share new academic achievements' }
      ]
    },
    {
      id: 'applications',
      name: 'College Applications',
      description: 'Application status, deadlines, and college choices',
      icon: <FiFileText />,
      options: [
        { key: 'share_app_status', label: 'Share Application Status', description: 'Allow connections to view application progress' },
        { key: 'share_college_list', label: 'Share College List', description: 'Allow connections to view your target colleges' },
        { key: 'share_deadlines', label: 'Share Deadlines', description: 'Allow connections to view important deadlines' },
        { key: 'notify_app_updates', label: 'Notify on Updates', description: 'Send notifications when applications are updated' }
      ]
    },
    {
      id: 'test_scores',
      name: 'Test Scores',
      description: 'SAT, ACT, and other standardized test results',
      icon: <FiAward />,
      options: [
        { key: 'share_sat_scores', label: 'Share SAT Scores', description: 'Allow connections to view SAT test results' },
        { key: 'share_act_scores', label: 'Share ACT Scores', description: 'Allow connections to view ACT test results' },
        { key: 'share_ap_scores', label: 'Share AP Scores', description: 'Allow connections to view AP exam results' },
        { key: 'auto_update_scores', label: 'Auto-Update Scores', description: 'Automatically share new test scores' }
      ]
    },
    {
      id: 'achievements',
      name: 'Achievements & Awards',
      description: 'Academic honors, extracurricular achievements, and awards',
      icon: <FiStar />,
      options: [
        { key: 'share_honors', label: 'Share Academic Honors', description: 'Allow connections to view academic honors and awards' },
        { key: 'share_extracurriculars', label: 'Share Extracurriculars', description: 'Allow connections to view extracurricular activities' },
        { key: 'share_volunteer_work', label: 'Share Volunteer Work', description: 'Allow connections to view community service' },
        { key: 'celebrate_achievements', label: 'Celebrate Achievements', description: 'Allow connections to celebrate your achievements' }
      ]
    },
    {
      id: 'financial',
      name: 'Financial Information',
      description: 'Scholarship applications, financial aid, and funding',
      icon: <FiDollarSign />,
      options: [
        { key: 'share_scholarship_apps', label: 'Share Scholarship Applications', description: 'Allow connections to view scholarship applications' },
        { key: 'share_financial_aid', label: 'Share Financial Aid Status', description: 'Allow connections to view financial aid information' },
        { key: 'share_funding_goals', label: 'Share Funding Goals', description: 'Allow connections to view funding targets and progress' },
        { key: 'request_financial_advice', label: 'Request Financial Advice', description: 'Allow connections to provide financial guidance' }
      ]
    }
  ];

  return (
    <div className="privacy-controls-management">
      {/* Privacy Overview */}
      <div className="privacy-overview">
        <div className="overview-header">
          <h3>Privacy Control Center</h3>
          <p>Manage what information you share and with whom</p>
        </div>
        
        <div className="privacy-stats">
          <div className="privacy-stat">
            <FiShield className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">
                {Object.values(settings).filter(category => 
                  Object.values(category).some(setting => setting)
                ).length}
              </span>
              <span className="stat-label">Active Categories</span>
            </div>
          </div>
          
          <div className="privacy-stat">
            <FiUsers className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">
                {privacySettings.defaultSharingLevel || 'Selective'}
              </span>
              <span className="stat-label">Default Sharing</span>
            </div>
          </div>
          
          <div className="privacy-stat">
            <FiClock className="stat-icon" />
            <div className="stat-content">
              <span className="stat-value">
                {formatRelativeDate(privacySettings.lastUpdated)}
              </span>
              <span className="stat-label">Last Updated</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Global Privacy Settings */}
      <div className="global-privacy-settings">
        <h4>Global Settings</h4>
        <div className="global-settings-grid">
          <div className="setting-group">
            <label>Default Sharing Level</label>
            <select 
              value={settings.defaultSharingLevel || 'selective'}
              onChange={(e) => handleGlobalSettingChange('defaultSharingLevel', e.target.value)}
            >
              <option value="private">Private (No sharing by default)</option>
              <option value="selective">Selective (Manual approval required)</option>
              <option value="open">Open (Share with approved connections)</option>
            </select>
          </div>
          
          <div className="setting-group">
            <label>Auto-Accept Connection Requests</label>
            <div className="toggle-setting">
              <input
                type="checkbox"
                checked={settings.autoAcceptConnections || false}
                onChange={(e) => handleGlobalSettingChange('autoAcceptConnections', e.target.checked)}
              />
              <span className="toggle-label">
                {settings.autoAcceptConnections ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
          
          <div className="setting-group">
            <label>Data Retention Period</label>
            <select 
              value={settings.dataRetentionPeriod || '1year'}
              onChange={(e) => handleGlobalSettingChange('dataRetentionPeriod', e.target.value)}
            >
              <option value="6months">6 Months</option>
              <option value="1year">1 Year</option>
              <option value="2years">2 Years</option>
              <option value="indefinite">Indefinite</option>
            </select>
          </div>
        </div>
      </div>
      
      {/* Category-Specific Settings */}
      <div className="category-settings">
        <h4>Category-Specific Privacy Controls</h4>
        <div className="categories-list">
          {privacyCategories.map(category => (
            <PrivacyCategoryCard
              key={category.id}
              category={category}
              settings={settings[category.id] || {}}
              onUpdateCategorySettings={(categoryId, newSettings) => 
                handleCategorySettingsChange(categoryId, newSettings)
              }
            />
          ))}
        </div>
      </div>
      
      {/* Action Buttons */}
      {hasChanges && (
        <div className="privacy-actions">
          <button 
            className="action-button secondary"
            onClick={() => handleResetChanges()}
          >
            <FiRotateCcw /> Reset Changes
          </button>
          
          <button 
            className="action-button primary"
            onClick={() => handleSaveSettings()}
          >
            <FiSave /> Save Privacy Settings
          </button>
        </div>
      )}
    </div>
  );
};

// Individual Privacy Category Card:
const PrivacyCategoryCard = ({ category, settings, onUpdateCategorySettings }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [categorySettings, setCategorySettings] = useState(settings);

  return (
    <div className="privacy-category-card">
      <div className="category-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="category-info">
          <div className="category-icon">{category.icon}</div>
          <div className="category-details">
            <h5>{category.name}</h5>
            <p>{category.description}</p>
          </div>
        </div>
        
        <div className="category-status">
          <span className="enabled-count">
            {Object.values(categorySettings).filter(Boolean).length} of {category.options.length} enabled
          </span>
          <FiChevronDown className={`expand-icon ${isExpanded ? 'expanded' : ''}`} />
        </div>
      </div>
      
      {isExpanded && (
        <div className="category-content">
          <div className="category-options">
            {category.options.map(option => (
              <div key={option.key} className="privacy-option">
                <div className="option-info">
                  <h6>{option.label}</h6>
                  <p>{option.description}</p>
                </div>
                
                <div className="option-control">
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={categorySettings[option.key] || false}
                      onChange={(e) => handleOptionChange(option.key, e.target.checked)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            ))}
          </div>
          
          <div className="category-actions">
            <button 
              className="category-action"
              onClick={() => handleEnableAll(category)}
            >
              <FiCheck /> Enable All
            </button>
            <button 
              className="category-action"
              onClick={() => handleDisableAll(category)}
            >
              <FiX /> Disable All
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
```

## 🔧 **Technical Implementation**

### **Sharing Service**

```javascript
// Student Sharing Service:
const SharingService = {
  getSharingConnections: async (userId) => {
    try {
      const connectionsQuery = query(
        collection(db, 'sharing_connections'),
        where('studentId', '==', userId),
        where('status', '==', 'active')
      );
      
      const snapshot = await getDocs(connectionsQuery);
      const connections = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return connections;
    } catch (error) {
      console.error('Error fetching sharing connections:', error);
      throw error;
    }
  },

  createSharingInvitation: async (studentId, inviteeEmail, connectionType, permissions) => {
    try {
      const invitationData = {
        studentId,
        inviteeEmail,
        connectionType,
        permissions,
        status: 'pending',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      };
      
      const invitationRef = await addDoc(collection(db, 'sharing_invitations'), invitationData);
      
      // Send invitation email
      await sendSharingInvitationEmail(inviteeEmail, studentId, invitationRef.id);
      
      logEvent(analytics, 'sharing_invitation_sent', {
        student_id: studentId,
        connection_type: connectionType,
        permissions_count: Object.keys(permissions).length
      });
      
      return invitationRef.id;
    } catch (error) {
      console.error('Error creating sharing invitation:', error);
      throw error;
    }
  },

  updateSharingPermissions: async (connectionId, newPermissions) => {
    try {
      const connectionRef = doc(db, 'sharing_connections', connectionId);
      
      await updateDoc(connectionRef, {
        permissions: newPermissions,
        updatedAt: new Date()
      });
      
      // Update all shared content items for this connection
      const sharedContentQuery = query(
        collection(db, 'shared_content'),
        where('connectionId', '==', connectionId)
      );
      
      const sharedContentSnapshot = await getDocs(sharedContentQuery);
      const batch = writeBatch(db);
      
      sharedContentSnapshot.docs.forEach(docSnapshot => {
        const contentRef = doc(db, 'shared_content', docSnapshot.id);
        batch.update(contentRef, {
          permissions: newPermissions,
          updatedAt: new Date()
        });
      });
      
      await batch.commit();
      
      logEvent(analytics, 'sharing_permissions_updated', {
        connection_id: connectionId,
        permissions_count: Object.keys(newPermissions).length
      });
      
    } catch (error) {
      console.error('Error updating sharing permissions:', error);
      throw error;
    }
  },

  shareContent: async (studentId, contentType, contentId, connectionIds, permissions) => {
    try {
      const batch = writeBatch(db);
      
      connectionIds.forEach(connectionId => {
        const sharedContentRef = doc(collection(db, 'shared_content'));
        const sharedContentData = {
          studentId,
          connectionId,
          contentType,
          contentId,
          permissions,
          sharedAt: new Date(),
          status: 'active',
          viewCount: 0,
          lastViewed: null
        };
        
        batch.set(sharedContentRef, sharedContentData);
      });
      
      await batch.commit();
      
      // Send notifications to connections
      await Promise.all(
        connectionIds.map(connectionId => 
          sendContentSharedNotification(connectionId, studentId, contentType)
        )
      );
      
      logEvent(analytics, 'content_shared', {
        student_id: studentId,
        content_type: contentType,
        connections_count: connectionIds.length
      });
      
    } catch (error) {
      console.error('Error sharing content:', error);
      throw error;
    }
  }
};
```

## 🔗 **Related Documentation**

- [Parent Connections](./19-parent-connections.md)
- [Parent Recommendations](./20-parent-recommendations.md)
- [Parent Sharing](./21-parent-sharing.md)
- [Student Dashboard](./08-dashboard-overview.md)
- [Privacy & Security](./privacy-security.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
