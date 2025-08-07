# 05. Child Connection Requests

## 📋 **Overview**

The child connection system enables secure linking between parent and student accounts, allowing parents to monitor their children's educational progress while respecting privacy boundaries. This comprehensive system includes verification processes, permission management, and collaborative features for family educational planning.

## 🎯 **Connection Objectives**

- Establish secure parent-child account relationships
- Implement verification and consent processes
- Enable collaborative educational planning and monitoring
- Provide privacy controls and permission management
- Support multiple children per parent account
- Facilitate secure family communication and data sharing

## 🔗 **Connection Process Flow**

### **Step 1: Initiate Connection Request**

```jsx
// Child Connection Interface:
const ChildConnectionRequest = () => {
  const [connectionMethod, setConnectionMethod] = useState('email');
  const [connectionData, setConnectionData] = useState({
    childEmail: '',
    childName: '',
    relationship: 'parent',
    verificationCode: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [pendingConnections, setPendingConnections] = useState([]);

  return (
    <div className="child-connection-request">
      {/* Connection Header */}
      <div className="connection-header">
        <h2>Connect with Your Child</h2>
        <p>Start monitoring and supporting your child's educational journey</p>
      </div>
      
      {/* Connection Method Selection */}
      <div className="connection-methods">
        <h3>How would you like to connect?</h3>
        
        <div className="method-options">
          <div 
            className={`method-option ${connectionMethod === 'email' ? 'selected' : ''}`}
            onClick={() => setConnectionMethod('email')}
          >
            <div className="method-icon">
              <FiMail />
            </div>
            <div className="method-content">
              <h4>Email Invitation</h4>
              <p>Send a connection request to your child's email address</p>
              <ul className="method-benefits">
                <li>Child receives notification email</li>
                <li>Child can approve or decline request</li>
                <li>Includes verification steps</li>
              </ul>
            </div>
          </div>
          
          <div 
            className={`method-option ${connectionMethod === 'code' ? 'selected' : ''}`}
            onClick={() => setConnectionMethod('code')}
          >
            <div className="method-icon">
              <FiKey />
            </div>
            <div className="method-content">
              <h4>Connection Code</h4>
              <p>Use a verification code from your child's account</p>
              <ul className="method-benefits">
                <li>Child generates code in their account</li>
                <li>Immediate connection if code is valid</li>
                <li>More direct connection process</li>
              </ul>
            </div>
          </div>
          
          <div 
            className={`method-option ${connectionMethod === 'qr' ? 'selected' : ''}`}
            onClick={() => setConnectionMethod('qr')}
          >
            <div className="method-icon">
              <FiCamera />
            </div>
            <div className="method-content">
              <h4>QR Code Scan</h4>
              <p>Scan a QR code from your child's account</p>
              <ul className="method-benefits">
                <li>Quick and secure connection</li>
                <li>Child shows QR code from their dashboard</li>
                <li>Instant verification and connection</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      {/* Connection Form */}
      {connectionMethod === 'email' && (
        <EmailConnectionForm
          connectionData={connectionData}
          setConnectionData={setConnectionData}
          onSubmit={handleEmailConnection}
          loading={loading}
        />
      )}
      
      {connectionMethod === 'code' && (
        <CodeConnectionForm
          connectionData={connectionData}
          setConnectionData={setConnectionData}
          onSubmit={handleCodeConnection}
          loading={loading}
        />
      )}
      
      {connectionMethod === 'qr' && (
        <QRConnectionForm
          onScan={handleQRConnection}
          loading={loading}
        />
      )}
      
      {/* Pending Connections */}
      {pendingConnections.length > 0 && (
        <div className="pending-connections">
          <h3>Pending Connection Requests</h3>
          <div className="pending-list">
            {pendingConnections.map(request => (
              <PendingConnectionCard
                key={request.id}
                request={request}
                onCancel={handleCancelRequest}
                onResend={handleResendRequest}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Email Connection Form:
const EmailConnectionForm = ({ connectionData, setConnectionData, onSubmit, loading }) => {
  return (
    <div className="email-connection-form">
      <h3>Send Email Invitation</h3>
      
      <form onSubmit={onSubmit} className="connection-form">
        <div className="form-group">
          <label htmlFor="childEmail">Child's Email Address *</label>
          <input
            type="email"
            id="childEmail"
            value={connectionData.childEmail}
            onChange={(e) => setConnectionData({...connectionData, childEmail: e.target.value})}
            placeholder="Enter your child's email address"
            required
          />
          <span className="form-help">
            This should be the email address your child used to register their account
          </span>
        </div>
        
        <div className="form-group">
          <label htmlFor="childName">Child's Name (Optional)</label>
          <input
            type="text"
            id="childName"
            value={connectionData.childName}
            onChange={(e) => setConnectionData({...connectionData, childName: e.target.value})}
            placeholder="Enter your child's name"
          />
          <span className="form-help">
            This helps your child identify the connection request
          </span>
        </div>
        
        <div className="form-group">
          <label htmlFor="relationship">Relationship *</label>
          <select
            id="relationship"
            value={connectionData.relationship}
            onChange={(e) => setConnectionData({...connectionData, relationship: e.target.value})}
            required
          >
            <option value="parent">Parent</option>
            <option value="guardian">Guardian</option>
            <option value="step_parent">Step Parent</option>
            <option value="grandparent">Grandparent</option>
            <option value="other_family">Other Family Member</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="message">Personal Message (Optional)</label>
          <textarea
            id="message"
            value={connectionData.message}
            onChange={(e) => setConnectionData({...connectionData, message: e.target.value})}
            placeholder="Add a personal message to help your child identify you..."
            rows="3"
            maxLength="500"
          />
          <span className="character-count">{connectionData.message.length}/500</span>
        </div>
        
        <div className="privacy-notice">
          <FiShield className="privacy-icon" />
          <div className="privacy-content">
            <h4>Privacy & Permissions</h4>
            <p>Your child will be able to:</p>
            <ul>
              <li>Choose what information to share with you</li>
              <li>Set privacy boundaries for their data</li>
              <li>Remove the connection at any time</li>
            </ul>
          </div>
        </div>
        
        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? (
            <>
              <FiLoader className="loading-icon" />
              Sending Invitation...
            </>
          ) : (
            <>
              <FiMail className="submit-icon" />
              Send Connection Request
            </>
          )}
        </button>
      </form>
    </div>
  );
};

// Code Connection Form:
const CodeConnectionForm = ({ connectionData, setConnectionData, onSubmit, loading }) => {
  return (
    <div className="code-connection-form">
      <h3>Enter Connection Code</h3>
      <p>Ask your child to generate a connection code from their account settings</p>
      
      <form onSubmit={onSubmit} className="connection-form">
        <div className="form-group">
          <label htmlFor="verificationCode">6-Digit Connection Code *</label>
          <input
            type="text"
            id="verificationCode"
            value={connectionData.verificationCode}
            onChange={(e) => setConnectionData({...connectionData, verificationCode: e.target.value.replace(/\D/g, '').slice(0, 6)})}
            placeholder="000000"
            className="code-input"
            required
            maxLength="6"
          />
          <span className="form-help">
            The code expires after 10 minutes for security
          </span>
        </div>
        
        <div className="code-instructions">
          <h4>How to get the connection code:</h4>
          <ol>
            <li>Ask your child to log into their account</li>
            <li>Go to Settings → Family Connections</li>
            <li>Click "Generate Parent Connection Code"</li>
            <li>Enter the 6-digit code above</li>
          </ol>
        </div>
        
        <button type="submit" className="submit-button" disabled={loading || connectionData.verificationCode.length !== 6}>
          {loading ? (
            <>
              <FiLoader className="loading-icon" />
              Verifying Code...
            </>
          ) : (
            <>
              <FiKey className="submit-icon" />
              Connect with Code
            </>
          )}
        </button>
      </form>
    </div>
  );
};
```

### **Step 2: Connection Verification Process**

```javascript
// Child Connection Service:
const ChildConnectionService = {
  sendEmailConnectionRequest: async (parentId, connectionData) => {
    try {
      // Find child account by email
      const usersQuery = query(
        collection(db, 'users'),
        where('email', '==', connectionData.childEmail),
        where('role', '==', 'student')
      );
      
      const usersSnapshot = await getDocs(usersQuery);
      
      if (usersSnapshot.empty) {
        throw new Error('No student account found with this email address.');
      }
      
      const childDoc = usersSnapshot.docs[0];
      const childData = childDoc.data();
      const childId = childDoc.id;
      
      // Check if connection already exists
      const existingConnection = await checkExistingConnection(parentId, childId);
      if (existingConnection) {
        throw new Error('A connection already exists with this student.');
      }
      
      // Create connection request
      const connectionRequest = {
        id: generateId(),
        parentId: parentId,
        childId: childId,
        parentEmail: (await getDoc(doc(db, 'parents', parentId))).data().email,
        childEmail: connectionData.childEmail,
        parentName: (await getDoc(doc(db, 'parents', parentId))).data().fullName,
        childName: connectionData.childName || childData.name,
        relationship: connectionData.relationship,
        message: connectionData.message,
        status: 'pending',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        verificationCode: generateConnectionCode()
      };
      
      // Save connection request
      await setDoc(doc(db, 'connection_requests', connectionRequest.id), connectionRequest);
      
      // Add to parent's pending requests
      await updateDoc(doc(db, 'parents', parentId), {
        'familyInfo.childrenInvites': arrayUnion(connectionRequest.id)
      });
      
      // Send email notification to child
      await sendConnectionRequestEmail(connectionRequest);
      
      // Create in-app notification for child
      await createNotification({
        userId: childId,
        type: 'connection_request',
        title: 'Parent Connection Request',
        message: `${connectionRequest.parentName} wants to connect with your account`,
        data: {
          requestId: connectionRequest.id,
          parentName: connectionRequest.parentName,
          relationship: connectionRequest.relationship
        }
      });
      
      logEvent(analytics, 'parent_connection_request_sent', {
        parent_id: parentId,
        child_id: childId,
        method: 'email'
      });
      
      return {
        success: true,
        requestId: connectionRequest.id,
        message: 'Connection request sent successfully!'
      };
      
    } catch (error) {
      console.error('Error sending connection request:', error);
      throw error;
    }
  },

  connectWithCode: async (parentId, verificationCode) => {
    try {
      // Find connection code
      const codesQuery = query(
        collection(db, 'connection_codes'),
        where('code', '==', verificationCode),
        where('used', '==', false),
        where('expiresAt', '>', new Date())
      );
      
      const codesSnapshot = await getDocs(codesQuery);
      
      if (codesSnapshot.empty) {
        throw new Error('Invalid or expired connection code.');
      }
      
      const codeDoc = codesSnapshot.docs[0];
      const codeData = codeDoc.data();
      const childId = codeData.childId;
      
      // Check if connection already exists
      const existingConnection = await checkExistingConnection(parentId, childId);
      if (existingConnection) {
        throw new Error('A connection already exists with this student.');
      }
      
      // Mark code as used
      await updateDoc(doc(db, 'connection_codes', codeDoc.id), {
        used: true,
        usedAt: new Date(),
        usedBy: parentId
      });
      
      // Create immediate connection (child has pre-approved)
      await createFamilyConnection(parentId, childId, {
        relationship: 'parent',
        connectionMethod: 'code',
        approvedAt: new Date()
      });
      
      logEvent(analytics, 'parent_connection_established', {
        parent_id: parentId,
        child_id: childId,
        method: 'code'
      });
      
      return {
        success: true,
        childId: childId,
        message: 'Successfully connected with your child!'
      };
      
    } catch (error) {
      console.error('Error connecting with code:', error);
      throw error;
    }
  },

  handleConnectionResponse: async (requestId, response, childId) => {
    try {
      const requestDoc = await getDoc(doc(db, 'connection_requests', requestId));
      if (!requestDoc.exists()) {
        throw new Error('Connection request not found.');
      }
      
      const requestData = requestDoc.data();
      
      if (response === 'approved') {
        // Create family connection
        await createFamilyConnection(requestData.parentId, childId, {
          relationship: requestData.relationship,
          connectionMethod: 'email',
          approvedAt: new Date(),
          requestId: requestId
        });
        
        // Update request status
        await updateDoc(doc(db, 'connection_requests', requestId), {
          status: 'approved',
          respondedAt: new Date()
        });
        
        // Notify parent
        await createNotification({
          userId: requestData.parentId,
          type: 'connection_approved',
          title: 'Connection Request Approved',
          message: `${requestData.childName} has approved your connection request`,
          data: {
            childId: childId,
            childName: requestData.childName
          }
        });
        
        logEvent(analytics, 'parent_connection_approved', {
          parent_id: requestData.parentId,
          child_id: childId
        });
        
      } else {
        // Update request status to declined
        await updateDoc(doc(db, 'connection_requests', requestId), {
          status: 'declined',
          respondedAt: new Date()
        });
        
        // Notify parent
        await createNotification({
          userId: requestData.parentId,
          type: 'connection_declined',
          title: 'Connection Request Declined',
          message: `Your connection request was declined`,
          data: {
            requestId: requestId
          }
        });
        
        logEvent(analytics, 'parent_connection_declined', {
          parent_id: requestData.parentId,
          child_id: childId
        });
      }
      
      // Remove from parent's pending requests
      await updateDoc(doc(db, 'parents', requestData.parentId), {
        'familyInfo.childrenInvites': arrayRemove(requestId)
      });
      
      return { success: true };
      
    } catch (error) {
      console.error('Error handling connection response:', error);
      throw error;
    }
  }
};

// Create Family Connection:
const createFamilyConnection = async (parentId, childId, connectionData) => {
  try {
    // Create connection document
    const connectionId = generateId();
    const connection = {
      id: connectionId,
      parentId: parentId,
      childId: childId,
      relationship: connectionData.relationship,
      connectionMethod: connectionData.connectionMethod,
      connectedAt: new Date(),
      status: 'active',
      permissions: {
        viewApplications: true,
        viewProgress: true,
        receiveUpdates: true,
        accessGrades: false, // Child controls this
        viewPersonalInfo: true,
        messaging: true
      },
      settings: {
        notificationLevel: 'standard',
        shareRecommendations: true,
        collaborativePlanning: true
      }
    };
    
    await setDoc(doc(db, 'family_connections', connectionId), connection);
    
    // Update parent document
    await updateDoc(doc(db, 'parents', parentId), {
      'familyInfo.connectedChildren': arrayUnion(childId)
    });
    
    // Update child document
    await updateDoc(doc(db, 'users', childId), {
      'familyConnections': arrayUnion({
        parentId: parentId,
        relationship: connectionData.relationship,
        connectedAt: new Date(),
        connectionId: connectionId
      })
    });
    
    // Create welcome notifications
    await createWelcomeNotifications(parentId, childId, connection);
    
    return connection;
    
  } catch (error) {
    console.error('Error creating family connection:', error);
    throw error;
  }
};
```

### **Step 3: Connection Management Interface**

```jsx
// Connected Children Management:
const ConnectedChildrenManagement = () => {
  const { parentData } = useParentSession();
  const [connectedChildren, setConnectedChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  return (
    <div className="connected-children-management">
      <div className="management-header">
        <h2>Family Connections</h2>
        <p>Manage your connections with your children's accounts</p>
        
        <button 
          className="add-child-button"
          onClick={() => navigate('/parent/children/connect')}
        >
          <FiUserPlus className="button-icon" />
          Connect Another Child
        </button>
      </div>
      
      {connectedChildren.length === 0 ? (
        <EmptyConnectionsState />
      ) : (
        <div className="children-grid">
          {connectedChildren.map(child => (
            <ConnectedChildCard
              key={child.id}
              child={child}
              onManagePermissions={handleManagePermissions}
              onViewProgress={handleViewProgress}
              onSendMessage={handleSendMessage}
              onManageConnection={handleManageConnection}
            />
          ))}
        </div>
      )}
      
      <div className="connection-stats">
        <h3>Connection Statistics</h3>
        <div className="stats-grid">
          <StatCard
            title="Total Connections"
            value={connectedChildren.length}
            icon={<FiUsers />}
          />
          <StatCard
            title="Active This Week"
            value={getActiveChildrenCount()}
            icon={<FiActivity />}
          />
          <StatCard
            title="Messages Exchanged"
            value={getTotalMessages()}
            icon={<FiMessageCircle />}
          />
          <StatCard
            title="Progress Updates"
            value={getProgressUpdates()}
            icon={<FiBell />}
          />
        </div>
      </div>
    </div>
  );
};

// Connected Child Card:
const ConnectedChildCard = ({ child, onManagePermissions, onViewProgress, onSendMessage, onManageConnection }) => {
  const [lastActivity, setLastActivity] = useState('');
  const [permissions, setPermissions] = useState(child.permissions);

  return (
    <div className="connected-child-card">
      <div className="child-header">
        <div className="child-avatar">
          {child.profilePicture ? (
            <img src={child.profilePicture} alt={child.name} />
          ) : (
            <FiUser className="default-avatar" />
          )}
          <div className={`activity-indicator ${child.isActive ? 'active' : 'inactive'}`}></div>
        </div>
        
        <div className="child-info">
          <h3>{child.name}</h3>
          <p className="child-details">
            {child.education.currentLevel} • {getAge(child.dateOfBirth)} years old
          </p>
          <p className="connection-info">
            Connected {formatRelativeTime(child.connectionDate)} • {child.relationship}
          </p>
        </div>
        
        <div className="child-actions">
          <button
            className="action-button secondary"
            onClick={() => onSendMessage(child.id)}
          >
            <FiMessageCircle />
          </button>
          <button
            className="action-button secondary"
            onClick={() => onManageConnection(child.id)}
          >
            <FiSettings />
          </button>
        </div>
      </div>
      
      <div className="child-quick-stats">
        <div className="stat-item">
          <FiBook className="stat-icon" />
          <div className="stat-info">
            <span className="stat-value">{child.stats.totalApplications}</span>
            <span className="stat-label">Applications</span>
          </div>
        </div>
        
        <div className="stat-item">
          <FiAward className="stat-icon" />
          <div className="stat-info">
            <span className="stat-value">{child.stats.scholarshipsApplied}</span>
            <span className="stat-label">Scholarships</span>
          </div>
        </div>
        
        <div className="stat-item">
          <FiTrendingUp className="stat-icon" />
          <div className="stat-info">
            <span className="stat-value">{child.stats.gpa}</span>
            <span className="stat-label">GPA</span>
          </div>
        </div>
      </div>
      
      <div className="permissions-summary">
        <h4>Data Access Permissions</h4>
        <div className="permissions-grid">
          <PermissionIndicator
            icon={<FiEye />}
            label="Applications"
            granted={permissions.viewApplications}
          />
          <PermissionIndicator
            icon={<FiBarChart />}
            label="Progress"
            granted={permissions.viewProgress}
          />
          <PermissionIndicator
            icon={<FiBell />}
            label="Updates"
            granted={permissions.receiveUpdates}
          />
          <PermissionIndicator
            icon={<FiMessageCircle />}
            label="Messaging"
            granted={permissions.messaging}
          />
        </div>
        
        <button
          className="manage-permissions-button"
          onClick={() => onManagePermissions(child.id)}
        >
          <FiSettings className="button-icon" />
          Manage Permissions
        </button>
      </div>
      
      <div className="recent-activity">
        <h4>Recent Activity</h4>
        <div className="activity-list">
          {child.recentActivity.slice(0, 3).map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon">
                {getActivityIcon(activity.type)}
              </div>
              <div className="activity-content">
                <span className="activity-description">{activity.description}</span>
                <span className="activity-time">{formatRelativeTime(activity.timestamp)}</span>
              </div>
            </div>
          ))}
        </div>
        
        <button
          className="view-all-activity"
          onClick={() => onViewProgress(child.id)}
        >
          View Full Progress
        </button>
      </div>
    </div>
  );
};
```

## 🔒 **Permission Management System**

### **Granular Permission Controls**

```jsx
// Permission Management Interface:
const PermissionManagement = ({ childId, onSave, onCancel }) => {
  const [permissions, setPermissions] = useState({
    viewApplications: true,
    viewProgress: true,
    receiveUpdates: true,
    accessGrades: false,
    viewPersonalInfo: true,
    messaging: true,
    financialInfo: false,
    scheduleAccess: false,
    emergencyContact: true
  });

  const [notificationSettings, setNotificationSettings] = useState({
    applicationUpdates: true,
    deadlineReminders: true,
    progressReports: true,
    emergencyAlerts: true,
    weeklyDigest: true
  });

  return (
    <div className="permission-management">
      <div className="permission-header">
        <h2>Manage Data Sharing Permissions</h2>
        <p>Control what information your parent can access and when they receive notifications</p>
      </div>
      
      <div className="permission-sections">
        {/* Academic Information */}
        <div className="permission-section">
          <h3>Academic Information</h3>
          <div className="permission-items">
            <PermissionToggle
              id="viewApplications"
              label="University & Scholarship Applications"
              description="View application status, deadlines, and requirements"
              checked={permissions.viewApplications}
              onChange={(checked) => updatePermission('viewApplications', checked)}
            />
            
            <PermissionToggle
              id="viewProgress"
              label="Academic Progress"
              description="Track GPA, course performance, and academic goals"
              checked={permissions.viewProgress}
              onChange={(checked) => updatePermission('viewProgress', checked)}
            />
            
            <PermissionToggle
              id="accessGrades"
              label="Detailed Grade Information"
              description="Access individual assignment and test scores"
              checked={permissions.accessGrades}
              onChange={(checked) => updatePermission('accessGrades', checked)}
            />
            
            <PermissionToggle
              id="scheduleAccess"
              label="Class Schedule & Calendar"
              description="View class schedules and important academic dates"
              checked={permissions.scheduleAccess}
              onChange={(checked) => updatePermission('scheduleAccess', checked)}
            />
          </div>
        </div>
        
        {/* Personal Information */}
        <div className="permission-section">
          <h3>Personal Information</h3>
          <div className="permission-items">
            <PermissionToggle
              id="viewPersonalInfo"
              label="Basic Profile Information"
              description="Name, contact information, and basic profile details"
              checked={permissions.viewPersonalInfo}
              onChange={(checked) => updatePermission('viewPersonalInfo', checked)}
              required={true}
            />
            
            <PermissionToggle
              id="financialInfo"
              label="Financial Information"
              description="View scholarship awards, financial aid, and education costs"
              checked={permissions.financialInfo}
              onChange={(checked) => updatePermission('financialInfo', checked)}
            />
          </div>
        </div>
        
        {/* Communication */}
        <div className="permission-section">
          <h3>Communication & Updates</h3>
          <div className="permission-items">
            <PermissionToggle
              id="messaging"
              label="Direct Messaging"
              description="Send and receive messages through the platform"
              checked={permissions.messaging}
              onChange={(checked) => updatePermission('messaging', checked)}
            />
            
            <PermissionToggle
              id="receiveUpdates"
              label="Progress Updates"
              description="Receive notifications about important changes and milestones"
              checked={permissions.receiveUpdates}
              onChange={(checked) => updatePermission('receiveUpdates', checked)}
            />
            
            <PermissionToggle
              id="emergencyContact"
              label="Emergency Notifications"
              description="Receive critical alerts and deadline notifications"
              checked={permissions.emergencyContact}
              onChange={(checked) => updatePermission('emergencyContact', checked)}
              required={true}
            />
          </div>
        </div>
      </div>
      
      {/* Notification Preferences */}
      <div className="notification-preferences">
        <h3>Notification Preferences</h3>
        <p>Choose when and how your parent receives notifications</p>
        
        <div className="notification-items">
          <NotificationToggle
            id="applicationUpdates"
            label="Application Status Changes"
            description="When applications are submitted, accepted, or require action"
            checked={notificationSettings.applicationUpdates}
            onChange={(checked) => updateNotificationSetting('applicationUpdates', checked)}
            disabled={!permissions.receiveUpdates}
          />
          
          <NotificationToggle
            id="deadlineReminders"
            label="Deadline Reminders"
            description="Upcoming application and scholarship deadlines"
            checked={notificationSettings.deadlineReminders}
            onChange={(checked) => updateNotificationSetting('deadlineReminders', checked)}
            disabled={!permissions.receiveUpdates}
          />
          
          <NotificationToggle
            id="progressReports"
            label="Weekly Progress Reports"
            description="Summary of academic progress and activities"
            checked={notificationSettings.progressReports}
            onChange={(checked) => updateNotificationSetting('progressReports', checked)}
            disabled={!permissions.receiveUpdates}
          />
          
          <NotificationToggle
            id="emergencyAlerts"
            label="Emergency Alerts"
            description="Critical notifications requiring immediate attention"
            checked={notificationSettings.emergencyAlerts}
            onChange={(checked) => updateNotificationSetting('emergencyAlerts', checked)}
            disabled={!permissions.emergencyContact}
          />
        </div>
      </div>
      
      <div className="permission-actions">
        <button className="cancel-button" onClick={onCancel}>
          Cancel
        </button>
        <button className="save-button" onClick={() => handleSavePermissions()}>
          Save Permissions
        </button>
      </div>
    </div>
  );
};
```

## 🔗 **Related Documentation**

- [Parent Registration](./01-parent-registration.md)
- [Family Dashboard Overview](./08-family-dashboard-overview.md)
- [Parent-Child Messaging](./13-parent-child-messaging.md)
- [Privacy Controls](./25-privacy-controls.md)
- [Multiple Children Management](./07-multiple-children-management.md)

---

**Last Updated**: August 2025  
**Version**: 1.0  
**Maintained by**: Development Team
