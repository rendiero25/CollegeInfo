# 02. Parent Login Process

## 📋 **Overview**

The parent login process provides secure access to the College Info Website platform for registered parents and guardians. This comprehensive system includes family-specific authentication, multi-child account management, and enhanced security features tailored for parental oversight and collaboration.

## 🎯 **Login Objectives**

- Secure parent authentication with family verification
- Access to family dashboard and child monitoring tools
- Multi-child account management and switching
- Session persistence for family collaboration
- Enhanced security for sensitive family information
- Role-based access control for parent features

## 🔐 **Parent Login Flow**

### **Step 1: Access Parent Login Page**

```jsx
// Parent Login Interface:
const ParentLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="parent-login-container">
      {/* Login Header */}
      <div className="login-header">
        <div className="logo-section">
          <img src="/assets/pear/PEAR_LOGO.png" alt="PEAR Logo" />
          <h1>Parent Portal</h1>
        </div>
        
        <div className="login-intro">
          <h2>Welcome Back, Parent!</h2>
          <p>Access your family dashboard and support your child's educational journey</p>
        </div>
      </div>
      
      {/* Login Form */}
      <div className="login-form-container">
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <FiMail className="input-icon" />
              <input
                type="email"
                id="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className={error ? 'error' : ''}
                required
              />
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <FiLock className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className={error ? 'error' : ''}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>
          
          <div className="form-options">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.rememberMe}
                onChange={(e) => setFormData({...formData, rememberMe: e.target.checked})}
              />
              <span className="checkmark"></span>
              Remember me for 30 days
            </label>
            
            <Link to="/forgot-password" className="forgot-password-link">
              Forgot your password?
            </Link>
          </div>
          
          {error && (
            <div className="error-message">
              <FiAlertCircle className="error-icon" />
              {error}
            </div>
          )}
          
          <button type="submit" className="login-button" disabled={loading}>
            {loading ? (
              <>
                <FiLoader className="loading-icon" />
                Signing In...
              </>
            ) : (
              <>
                <FiLogIn className="login-icon" />
                Sign In to Family Portal
              </>
            )}
          </button>
          
          <div className="divider">
            <span>or</span>
          </div>
          
          <button
            type="button"
            className="google-login-button"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <FiGoogle className="google-icon" />
            Continue with Google
          </button>
        </form>
        
        {/* Family Features Highlight */}
        <div className="family-features">
          <h3>Family Portal Features</h3>
          <div className="features-list">
            <div className="feature-item">
              <FiUsers className="feature-icon" />
              <span>Monitor multiple children</span>
            </div>
            <div className="feature-item">
              <FiBarChart className="feature-icon" />
              <span>Track academic progress</span>
            </div>
            <div className="feature-item">
              <FiMessageCircle className="feature-icon" />
              <span>Secure family communication</span>
            </div>
            <div className="feature-item">
              <FiDollarSign className="feature-icon" />
              <span>Financial planning tools</span>
            </div>
          </div>
        </div>
        
        {/* Registration Link */}
        <div className="registration-link">
          <p>Don't have a parent account yet?</p>
          <Link to="/register/parent" className="register-link">
            Create Parent Account
          </Link>
        </div>
      </div>
    </div>
  );
};
```

### **Step 2: Authentication Process**

```javascript
// Parent Authentication Service:
const ParentAuthService = {
  login: async (email, password, rememberMe = false) => {
    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Verify this is a parent account
      const parentDoc = await getDoc(doc(db, 'parents', user.uid));
      if (!parentDoc.exists()) {
        throw new Error('Parent account not found. Please check your credentials or register as a parent.');
      }
      
      const parentData = parentDoc.data();
      
      // Check account status
      if (parentData.status === 'suspended') {
        throw new Error('Your account has been suspended. Please contact support.');
      }
      
      if (parentData.status === 'pending') {
        throw new Error('Your account is pending verification. Please check your email.');
      }
      
      // Update login analytics
      await updateDoc(doc(db, 'parents', user.uid), {
        'analytics.lastLogin': new Date(),
        'analytics.loginCount': increment(1),
        updatedAt: new Date()
      });
      
      // Set persistence based on remember me
      if (rememberMe) {
        await setPersistence(auth, browserLocalPersistence);
      } else {
        await setPersistence(auth, browserSessionPersistence);
      }
      
      // Log successful login
      logEvent(analytics, 'parent_login', {
        login_method: 'email',
        remember_me: rememberMe,
        has_connected_children: parentData.familyInfo.connectedChildren.length > 0
      });
      
      return {
        success: true,
        user: user,
        parentData: parentData,
        hasConnectedChildren: parentData.familyInfo.connectedChildren.length > 0
      };
      
    } catch (error) {
      console.error('Parent login error:', error);
      throw new Error(getLoginErrorMessage(error.code || error.message));
    }
  },

  loginWithGoogle: async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if parent account exists
      const parentDoc = await getDoc(doc(db, 'parents', user.uid));
      if (!parentDoc.exists()) {
        throw new Error('No parent account found with this Google account. Please register first.');
      }
      
      const parentData = parentDoc.data();
      
      // Update login analytics
      await updateDoc(doc(db, 'parents', user.uid), {
        'analytics.lastLogin': new Date(),
        'analytics.loginCount': increment(1),
        updatedAt: new Date()
      });
      
      logEvent(analytics, 'parent_login', {
        login_method: 'google',
        has_connected_children: parentData.familyInfo.connectedChildren.length > 0
      });
      
      return {
        success: true,
        user: user,
        parentData: parentData,
        hasConnectedChildren: parentData.familyInfo.connectedChildren.length > 0
      };
      
    } catch (error) {
      console.error('Google parent login error:', error);
      throw error;
    }
  },

  getCurrentParent: async (userId) => {
    try {
      const parentDoc = await getDoc(doc(db, 'parents', userId));
      if (!parentDoc.exists()) {
        return null;
      }
      
      const parentData = parentDoc.data();
      
      // Load connected children data
      const connectedChildren = await Promise.all(
        parentData.familyInfo.connectedChildren.map(async (childId) => {
          const childDoc = await getDoc(doc(db, 'users', childId));
          return childDoc.exists() ? { id: childDoc.id, ...childDoc.data() } : null;
        })
      );
      
      return {
        ...parentData,
        connectedChildrenData: connectedChildren.filter(child => child !== null)
      };
      
    } catch (error) {
      console.error('Error fetching parent data:', error);
      return null;
    }
  }
};

// Login Error Messages:
const getLoginErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'No account found with this email address. Please check your email or register as a parent.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again or reset your password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    default:
      return errorCode.includes('Parent account not found') ? errorCode : 'Login failed. Please try again.';
  }
};
```

### **Step 3: Multi-Child Account Switching**

```jsx
// Child Account Switcher:
const ChildAccountSwitcher = () => {
  const { parentData, currentChildView, setCurrentChildView } = useParentAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <div className="child-account-switcher">
      <div className="switcher-header">
        <span className="switcher-label">Viewing:</span>
        <button
          className="current-child-button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        >
          {currentChildView === 'all' ? (
            <>
              <FiUsers className="child-icon" />
              <span>All Children</span>
            </>
          ) : (
            <>
              <FiUser className="child-icon" />
              <span>{getCurrentChildName(currentChildView)}</span>
            </>
          )}
          <FiChevronDown className={`dropdown-icon ${isDropdownOpen ? 'open' : ''}`} />
        </button>
      </div>
      
      {isDropdownOpen && (
        <div className="child-dropdown">
          <div className="dropdown-header">
            <h4>Switch Child View</h4>
            <button
              className="close-dropdown"
              onClick={() => setIsDropdownOpen(false)}
            >
              <FiX />
            </button>
          </div>
          
          <div className="child-options">
            <button
              className={`child-option ${currentChildView === 'all' ? 'active' : ''}`}
              onClick={() => handleChildSwitch('all')}
            >
              <div className="child-info">
                <FiUsers className="child-avatar" />
                <div className="child-details">
                  <span className="child-name">All Children</span>
                  <span className="child-description">Combined view of all your children</span>
                </div>
              </div>
              {currentChildView === 'all' && <FiCheck className="selected-icon" />}
            </button>
            
            {parentData.connectedChildrenData.map(child => (
              <button
                key={child.id}
                className={`child-option ${currentChildView === child.id ? 'active' : ''}`}
                onClick={() => handleChildSwitch(child.id)}
              >
                <div className="child-info">
                  <div className="child-avatar">
                    {child.profilePicture ? (
                      <img src={child.profilePicture} alt={child.name} />
                    ) : (
                      <FiUser />
                    )}
                  </div>
                  <div className="child-details">
                    <span className="child-name">{child.name}</span>
                    <span className="child-description">
                      {child.education.currentLevel} • {getApplicationCount(child.id)} applications
                    </span>
                  </div>
                </div>
                {currentChildView === child.id && <FiCheck className="selected-icon" />}
              </button>
            ))}
          </div>
          
          <div className="dropdown-footer">
            <Link to="/parent/children/connect" className="connect-child-link">
              <FiUserPlus className="connect-icon" />
              Connect Another Child
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
```

## 🔐 **Security Features**

### **Enhanced Parent Security**

```jsx
// Parent Security Dashboard:
const ParentSecurityDashboard = () => {
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorEnabled: false,
    loginAlerts: true,
    sessionTimeout: 60, // minutes
    familyDataAccess: 'full',
    emergencyContacts: []
  });

  return (
    <div className="parent-security-dashboard">
      <div className="security-header">
        <h2>Family Security Settings</h2>
        <p>Protect your family's educational information and privacy</p>
      </div>
      
      <div className="security-sections">
        {/* Two-Factor Authentication */}
        <div className="security-section">
          <div className="section-header">
            <h3>Two-Factor Authentication</h3>
            <span className={`status-badge ${securitySettings.twoFactorEnabled ? 'enabled' : 'disabled'}`}>
              {securitySettings.twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          
          <p>Add an extra layer of security to protect your family's information</p>
          
          <button
            className={`toggle-button ${securitySettings.twoFactorEnabled ? 'enabled' : 'disabled'}`}
            onClick={() => handleToggle2FA()}
          >
            {securitySettings.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
          </button>
        </div>
        
        {/* Login Notifications */}
        <div className="security-section">
          <div className="section-header">
            <h3>Login Notifications</h3>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={securitySettings.loginAlerts}
                onChange={(e) => updateSetting('loginAlerts', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
          
          <p>Get notified when someone accesses your parent account</p>
        </div>
        
        {/* Session Management */}
        <div className="security-section">
          <div className="section-header">
            <h3>Session Timeout</h3>
            <select
              value={securitySettings.sessionTimeout}
              onChange={(e) => updateSetting('sessionTimeout', parseInt(e.target.value))}
            >
              <option value={30}>30 minutes</option>
              <option value={60}>1 hour</option>
              <option value={120}>2 hours</option>
              <option value={480}>8 hours</option>
            </select>
          </div>
          
          <p>Automatically sign out after period of inactivity</p>
        </div>
        
        {/* Family Data Access */}
        <div className="security-section">
          <div className="section-header">
            <h3>Family Data Access Level</h3>
            <select
              value={securitySettings.familyDataAccess}
              onChange={(e) => updateSetting('familyDataAccess', e.target.value)}
            >
              <option value="basic">Basic (Applications & Progress only)</option>
              <option value="standard">Standard (Includes Communications)</option>
              <option value="full">Full Access (All Family Data)</option>
            </select>
          </div>
          
          <p>Control what family information you can access</p>
        </div>
      </div>
      
      {/* Active Sessions */}
      <div className="active-sessions">
        <h3>Active Sessions</h3>
        <div className="sessions-list">
          {activeSessions.map(session => (
            <div key={session.id} className="session-item">
              <div className="session-info">
                <div className="session-device">
                  {getDeviceIcon(session.device)}
                  <span>{session.device}</span>
                </div>
                <div className="session-details">
                  <span className="session-location">{session.location}</span>
                  <span className="session-time">{formatLastActive(session.lastActive)}</span>
                </div>
              </div>
              
              {session.isCurrent ? (
                <span className="current-session">Current Session</span>
              ) : (
                <button
                  className="revoke-session"
                  onClick={() => handleRevokeSession(session.id)}
                >
                  Sign Out
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

## 📱 **Parent Mobile Experience**

### **Mobile-Optimized Login**

```jsx
// Mobile Parent Login:
const MobileParentLogin = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  return (
    <div className={`parent-login-mobile ${isMobile ? 'mobile-view' : ''}`}>
      {/* Mobile Header */}
      <div className="mobile-header">
        <img src="/assets/pear/PEAR_LOGO.png" alt="PEAR" className="mobile-logo" />
        <h1>Parent Portal</h1>
      </div>
      
      {/* Quick Stats */}
      <div className="mobile-quick-stats">
        <div className="stat-item">
          <FiUsers className="stat-icon" />
          <span>Family Dashboard</span>
        </div>
        <div className="stat-item">
          <FiBell className="stat-icon" />
          <span>Real-time Alerts</span>
        </div>
        <div className="stat-item">
          <FiMessageCircle className="stat-icon" />
          <span>Secure Messaging</span>
        </div>
      </div>
      
      {/* Mobile Login Form */}
      <div className="mobile-login-form">
        <div className="form-container">
          <h2>Welcome Back!</h2>
          <p>Monitor your children's progress on the go</p>
          
          {/* Simplified Mobile Form */}
          <form onSubmit={handleMobileLogin}>
            <div className="mobile-input-group">
              <input
                type="email"
                placeholder="Email address"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="mobile-input"
                required
              />
              <FiMail className="input-icon" />
            </div>
            
            <div className="mobile-input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="mobile-input"
                required
              />
              <button
                type="button"
                className="password-toggle-mobile"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            
            <button type="submit" className="mobile-login-button">
              {loading ? <FiLoader className="loading" /> : 'Sign In'}
            </button>
          </form>
          
          <div className="mobile-divider">
            <span>or</span>
          </div>
          
          <button className="mobile-google-button" onClick={handleGoogleLogin}>
            <FiGoogle className="google-icon" />
            Continue with Google
          </button>
          
          <div className="mobile-links">
            <Link to="/forgot-password">Forgot Password?</Link>
            <Link to="/register/parent">Create Parent Account</Link>
          </div>
        </div>
      </div>
      
      {/* Mobile Features Preview */}
      <div className="mobile-features-preview">
        <h3>What You Can Do</h3>
        <div className="mobile-features-list">
          <div className="mobile-feature">
            <FiBarChart className="feature-icon" />
            <span>Track academic progress</span>
          </div>
          <div className="mobile-feature">
            <FiCalendar className="feature-icon" />
            <span>Monitor application deadlines</span>
          </div>
          <div className="mobile-feature">
            <FiDollarSign className="feature-icon" />
            <span>Plan education finances</span>
          </div>
          <div className="mobile-feature">
            <FiHeart className="feature-icon" />
            <span>Support your child's goals</span>
          </div>
        </div>
      </div>
    </div>
  );
};
```

## 🔄 **Parent Session Management**

### **Family Context Management**

```javascript
// Parent Session Context:
const ParentSessionContext = createContext();

export const ParentSessionProvider = ({ children }) => {
  const [parentData, setParentData] = useState(null);
  const [currentChildView, setCurrentChildView] = useState('all');
  const [familyData, setFamilyData] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Load parent data
          const parent = await ParentAuthService.getCurrentParent(user.uid);
          setParentData(parent);
          
          if (parent && parent.connectedChildrenData.length > 0) {
            // Load family data for all connected children
            const familyInfo = await loadFamilyData(parent.familyInfo.connectedChildren);
            setFamilyData(familyInfo);
            
            // Set up real-time listeners for children's data
            setupChildrenListeners(parent.familyInfo.connectedChildren);
            
            // Load notifications
            const parentNotifications = await loadParentNotifications(user.uid);
            setNotifications(parentNotifications);
          }
        } catch (error) {
          console.error('Error loading parent session:', error);
        }
      } else {
        setParentData(null);
        setFamilyData({});
        setNotifications([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const switchChildView = (childId) => {
    setCurrentChildView(childId);
    
    // Log child view switch
    logEvent(analytics, 'parent_switch_child_view', {
      parent_id: parentData.uid,
      child_id: childId,
      view_type: childId === 'all' ? 'all_children' : 'single_child'
    });
  };

  const loadFamilyData = async (childrenIds) => {
    const familyInfo = {};
    
    for (const childId of childrenIds) {
      try {
        const [applications, scholarships, progress] = await Promise.all([
          getChildApplications(childId),
          getChildScholarships(childId),
          getChildProgress(childId)
        ]);
        
        familyInfo[childId] = {
          applications,
          scholarships,
          progress,
          lastUpdated: new Date()
        };
      } catch (error) {
        console.error(`Error loading data for child ${childId}:`, error);
      }
    }
    
    return familyInfo;
  };

  const setupChildrenListeners = (childrenIds) => {
    childrenIds.forEach(childId => {
      // Listen to child's application updates
      const applicationsListener = onSnapshot(
        query(collection(db, 'user_applications'), where('userId', '==', childId)),
        (snapshot) => {
          const applications = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          setFamilyData(prev => ({
            ...prev,
            [childId]: {
              ...prev[childId],
              applications,
              lastUpdated: new Date()
            }
          }));
        }
      );
      
      // Store listener for cleanup
      window.childListeners = window.childListeners || {};
      window.childListeners[childId] = applicationsListener;
    });
  };

  return (
    <ParentSessionContext.Provider value={{
      parentData,
      currentChildView,
      familyData,
      notifications,
      loading,
      switchChildView,
      setCurrentChildView,
      setParentData,
      setFamilyData,
      setNotifications
    }}>
      {children}
    </ParentSessionContext.Provider>
  );
};

export const useParentSession = () => {
  const context = useContext(ParentSessionContext);
  if (!context) {
    throw new Error('useParentSession must be used within ParentSessionProvider');
  }
  return context;
};
```

## 🔗 **Related Documentation**

- [Parent Registration Process](./01-parent-registration.md)
- [Parent Email Verification](./03-parent-email-verification.md)
- [Family Dashboard Overview](./08-family-dashboard-overview.md)
- [Child Connection System](./05-child-connection-requests.md)
- [Privacy Controls](./25-privacy-controls.md)

---

**Last Updated**: August 2025  
**Version**: 1.0  
**Maintained by**: Development Team
