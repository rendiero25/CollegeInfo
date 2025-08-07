# 04. User Management

## 📋 **Overview**

The user management system provides comprehensive tools for administrators to manage all platform users, including students, parents, and other administrators. This robust system enables complete user lifecycle management with advanced filtering, bulk operations, detailed user analytics, and sophisticated support tools designed for educational platform administration.

## 👥 **User Management Objectives**

- Provide comprehensive user lifecycle management from registration to account closure
- Enable efficient bulk user operations with sophisticated filtering and search capabilities
- Maintain detailed user profiles with academic, demographic, and engagement data
- Support advanced user analytics and behavior tracking for platform optimization
- Facilitate user support through integrated ticketing and assistance tools
- Ensure compliance with educational privacy regulations (FERPA, COPPA, GDPR)

## 🗂️ **Main User Management Interface**

### **User Management Dashboard**

```jsx
// User Management Dashboard:
const UserManagementDashboard = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [userFilters, setUserFilters] = useState({});
  const [viewMode, setViewMode] = useState('table');

  return (
    <div className="user-management-dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h2>User Management</h2>
          <p>Manage all platform users with comprehensive tools and analytics</p>
        </div>
        
        <div className="header-actions">
          <button 
            className="action-button primary"
            onClick={() => handleCreateUser()}
          >
            <FiUserPlus className="button-icon" />
            Add New User
          </button>
          
          <button 
            className="action-button"
            onClick={() => handleBulkImport()}
          >
            <FiUpload className="button-icon" />
            Bulk Import
          </button>
          
          <button 
            className="action-button"
            onClick={() => handleExportUsers()}
          >
            <FiDownload className="button-icon" />
            Export Users
          </button>
          
          <div className="view-mode-selector">
            <button
              className={`view-button ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <FiList />
            </button>
            <button
              className={`view-button ${viewMode === 'cards' ? 'active' : ''}`}
              onClick={() => setViewMode('cards')}
            >
              <FiGrid />
            </button>
            <button
              className={`view-button ${viewMode === 'analytics' ? 'active' : ''}`}
              onClick={() => setViewMode('analytics')}
            >
              <FiBarChart />
            </button>
          </div>
        </div>
      </div>
      
      {/* User Statistics */}
      <div className="user-statistics">
        <div className="stats-cards">
          <UserStatCard
            title="Total Users"
            value={getTotalUsers()}
            change={getUserGrowth()}
            icon={<FiUsers />}
            color="blue"
          />
          
          <UserStatCard
            title="Active Students"
            value={getActiveStudents()}
            subtitle={`${getStudentRetention()}% retention`}
            icon={<FiBook />}
            color="green"
          />
          
          <UserStatCard
            title="Active Parents"
            value={getActiveParents()}
            subtitle={`${getParentEngagement()}% engaged`}
            icon={<FiHeart />}
            color="purple"
          />
          
          <UserStatCard
            title="New This Month"
            value={getNewUsersThisMonth()}
            change={getMonthlyGrowth()}
            icon={<FiUserPlus />}
            color="orange"
          />
          
          <UserStatCard
            title="Support Tickets"
            value={getOpenSupportTickets()}
            subtitle={`${getAverageResponseTime()}h avg response`}
            icon={<FiHelpCircle />}
            color="red"
          />
        </div>
      </div>
      
      {/* Advanced Filters */}
      <UserFilters
        filters={userFilters}
        onFiltersChange={setUserFilters}
        selectedCount={selectedUsers.length}
        onBulkAction={handleBulkAction}
      />
      
      {/* User List */}
      <div className="user-list-container">
        {viewMode === 'table' && (
          <UserTable
            users={filteredUsers}
            selectedUsers={selectedUsers}
            onSelectionChange={setSelectedUsers}
            onUserUpdate={handleUserUpdate}
            onUserAction={handleUserAction}
          />
        )}
        
        {viewMode === 'cards' && (
          <UserCards
            users={filteredUsers}
            selectedUsers={selectedUsers}
            onSelectionChange={setSelectedUsers}
            onUserUpdate={handleUserUpdate}
          />
        )}
        
        {viewMode === 'analytics' && (
          <UserAnalytics
            users={users}
            filters={userFilters}
          />
        )}
      </div>
    </div>
  );
};

// User Statistics Card:
const UserStatCard = ({ title, value, change, subtitle, icon, color }) => {
  return (
    <div className={`user-stat-card ${color}`}>
      <div className="stat-header">
        <div className="stat-icon">
          {icon}
        </div>
        <h3 className="stat-title">{title}</h3>
      </div>
      
      <div className="stat-content">
        <div className="stat-value">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        
        {change && (
          <div className={`stat-change ${change.direction}`}>
            {change.direction === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
            <span>{change.percentage}% {change.period}</span>
          </div>
        )}
        
        {subtitle && (
          <div className="stat-subtitle">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};
```

### **Advanced User Filters**

```jsx
// User Filters Component:
const UserFilters = ({ filters, onFiltersChange, selectedCount, onBulkAction }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [filterPresets, setFilterPresets] = useState([]);

  return (
    <div className="user-filters">
      {/* Quick Search */}
      <div className="quick-search">
        <div className="search-input">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search users by name, email, or ID..."
            value={filters.search || ''}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          {filters.search && (
            <button
              className="clear-search"
              onClick={() => handleFilterChange('search', '')}
            >
              <FiX />
            </button>
          )}
        </div>
      </div>
      
      {/* Basic Filters */}
      <div className="basic-filters">
        <FilterDropdown
          label="User Type"
          value={filters.userType}
          options={[
            { value: 'all', label: 'All Users' },
            { value: 'student', label: 'Students' },
            { value: 'parent', label: 'Parents' },
            { value: 'admin', label: 'Administrators' }
          ]}
          onChange={(value) => handleFilterChange('userType', value)}
        />
        
        <FilterDropdown
          label="Status"
          value={filters.status}
          options={[
            { value: 'all', label: 'All Statuses' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
            { value: 'suspended', label: 'Suspended' },
            { value: 'pending', label: 'Pending Verification' }
          ]}
          onChange={(value) => handleFilterChange('status', value)}
        />
        
        <FilterDropdown
          label="Registration Date"
          value={filters.registrationDate}
          options={[
            { value: 'all', label: 'All Time' },
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This Week' },
            { value: 'month', label: 'This Month' },
            { value: 'quarter', label: 'This Quarter' },
            { value: 'year', label: 'This Year' },
            { value: 'custom', label: 'Custom Range' }
          ]}
          onChange={(value) => handleFilterChange('registrationDate', value)}
        />
        
        <FilterDropdown
          label="Last Activity"
          value={filters.lastActivity}
          options={[
            { value: 'all', label: 'All Time' },
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This Week' },
            { value: 'month', label: 'This Month' },
            { value: 'inactive_30', label: 'Inactive 30+ days' },
            { value: 'inactive_90', label: 'Inactive 90+ days' }
          ]}
          onChange={(value) => handleFilterChange('lastActivity', value)}
        />
        
        <button
          className="advanced-toggle"
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          <FiSettings className="toggle-icon" />
          Advanced Filters
          {showAdvanced ? <FiChevronUp /> : <FiChevronDown />}
        </button>
      </div>
      
      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="advanced-filters">
          <div className="filter-grid">
            <FilterDropdown
              label="Grade Level"
              value={filters.gradeLevel}
              options={[
                { value: 'all', label: 'All Grades' },
                { value: '9', label: '9th Grade' },
                { value: '10', label: '10th Grade' },
                { value: '11', label: '11th Grade' },
                { value: '12', label: '12th Grade' },
                { value: 'college', label: 'College' },
                { value: 'graduate', label: 'Graduate' }
              ]}
              onChange={(value) => handleFilterChange('gradeLevel', value)}
            />
            
            <FilterDropdown
              label="Location"
              value={filters.location}
              options={getLocationOptions()}
              onChange={(value) => handleFilterChange('location', value)}
            />
            
            <FilterDropdown
              label="Engagement Level"
              value={filters.engagement}
              options={[
                { value: 'all', label: 'All Levels' },
                { value: 'high', label: 'High Engagement' },
                { value: 'medium', label: 'Medium Engagement' },
                { value: 'low', label: 'Low Engagement' },
                { value: 'at_risk', label: 'At Risk' }
              ]}
              onChange={(value) => handleFilterChange('engagement', value)}
            />
            
            <FilterDropdown
              label="Support Tickets"
              value={filters.supportTickets}
              options={[
                { value: 'all', label: 'All Users' },
                { value: 'has_tickets', label: 'Has Open Tickets' },
                { value: 'no_tickets', label: 'No Open Tickets' },
                { value: 'frequent', label: 'Frequent Support' }
              ]}
              onChange={(value) => handleFilterChange('supportTickets', value)}
            />
          </div>
          
          {/* Custom Date Range */}
          {filters.registrationDate === 'custom' && (
            <div className="date-range-picker">
              <div className="date-input">
                <label>From Date</label>
                <input
                  type="date"
                  value={filters.dateFrom || ''}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                />
              </div>
              <div className="date-input">
                <label>To Date</label>
                <input
                  type="date"
                  value={filters.dateTo || ''}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                />
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Filter Presets */}
      <div className="filter-presets">
        <div className="preset-buttons">
          <button
            className="preset-button"
            onClick={() => applyFilterPreset('new_users')}
          >
            New Users (7 days)
          </button>
          <button
            className="preset-button"
            onClick={() => applyFilterPreset('inactive_users')}
          >
            Inactive Users (30+ days)
          </button>
          <button
            className="preset-button"
            onClick={() => applyFilterPreset('at_risk_students')}
          >
            At-Risk Students
          </button>
          <button
            className="preset-button"
            onClick={() => applyFilterPreset('high_engagement')}
          >
            High Engagement
          </button>
        </div>
        
        <div className="filter-actions">
          <button
            className="action-button"
            onClick={() => handleSaveFilterPreset()}
          >
            <FiBookmark className="button-icon" />
            Save Preset
          </button>
          
          <button
            className="action-button"
            onClick={() => handleClearFilters()}
          >
            <FiX className="button-icon" />
            Clear All
          </button>
        </div>
      </div>
      
      {/* Bulk Actions */}
      {selectedCount > 0 && (
        <div className="bulk-actions">
          <div className="selection-info">
            <span className="selected-count">
              {selectedCount} users selected
            </span>
            <button
              className="clear-selection"
              onClick={() => onSelectionChange([])}
            >
              Clear Selection
            </button>
          </div>
          
          <div className="bulk-action-buttons">
            <button
              className="bulk-button primary"
              onClick={() => onBulkAction('send_message')}
            >
              <FiMail className="button-icon" />
              Send Message
            </button>
            
            <button
              className="bulk-button"
              onClick={() => onBulkAction('update_status')}
            >
              <FiEdit className="button-icon" />
              Update Status
            </button>
            
            <button
              className="bulk-button"
              onClick={() => onBulkAction('export_selected')}
            >
              <FiDownload className="button-icon" />
              Export Selected
            </button>
            
            <button
              className="bulk-button warning"
              onClick={() => onBulkAction('suspend_users')}
            >
              <FiUserX className="button-icon" />
              Suspend Users
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Filter Dropdown Component:
const FilterDropdown = ({ label, value, options, onChange }) => {
  return (
    <div className="filter-dropdown">
      <label className="filter-label">{label}</label>
      <select
        value={value || 'all'}
        onChange={(e) => onChange(e.target.value)}
        className="filter-select"
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};
```

### **User Table Interface**

```jsx
// User Table Component:
const UserTable = ({ users, selectedUsers, onSelectionChange, onUserUpdate, onUserAction }) => {
  const [sortConfig, setSortConfig] = useState({ key: 'registeredAt', direction: 'desc' });
  const [columnConfig, setColumnConfig] = useState(getDefaultColumns());

  return (
    <div className="user-table">
      {/* Table Header */}
      <div className="table-header">
        <div className="table-controls">
          <div className="results-info">
            Showing {users.length} users
          </div>
          
          <div className="table-actions">
            <button
              className="action-button"
              onClick={() => handleColumnConfig()}
            >
              <FiColumns className="button-icon" />
              Customize Columns
            </button>
            
            <button
              className="action-button"
              onClick={() => handleTableExport()}
            >
              <FiDownload className="button-icon" />
              Export Table
            </button>
          </div>
        </div>
      </div>
      
      {/* Data Table */}
      <div className="table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th className="select-column">
                <label className="checkbox-wrapper">
                  <input
                    type="checkbox"
                    checked={selectedUsers.length === users.length && users.length > 0}
                    onChange={handleSelectAll}
                  />
                  <span className="checkbox-mark"></span>
                </label>
              </th>
              
              {columnConfig.map(column => (
                <th
                  key={column.key}
                  className={`sortable ${sortConfig.key === column.key ? sortConfig.direction : ''}`}
                  onClick={() => handleSort(column.key)}
                >
                  <div className="column-header">
                    <span>{column.label}</span>
                    {column.sortable && (
                      <div className="sort-indicator">
                        <FiChevronUp className="sort-up" />
                        <FiChevronDown className="sort-down" />
                      </div>
                    )}
                  </div>
                </th>
              ))}
              
              <th className="actions-column">Actions</th>
            </tr>
          </thead>
          
          <tbody>
            {users.map(user => (
              <UserTableRow
                key={user.id}
                user={user}
                isSelected={selectedUsers.includes(user.id)}
                onSelect={handleUserSelect}
                onUpdate={onUserUpdate}
                onAction={onUserAction}
                columnConfig={columnConfig}
              />
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Table Pagination */}
      <TablePagination
        totalItems={users.length}
        itemsPerPage={50}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

// User Table Row Component:
const UserTableRow = ({ user, isSelected, onSelect, onUpdate, onAction, columnConfig }) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
      <tr className={`user-row ${isSelected ? 'selected' : ''} ${user.status}`}>
        <td className="select-column">
          <label className="checkbox-wrapper">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onSelect(user.id)}
            />
            <span className="checkbox-mark"></span>
          </label>
        </td>
        
        {columnConfig.map(column => (
          <td key={column.key} className={`column-${column.key}`}>
            {renderCellContent(user, column)}
          </td>
        ))}
        
        <td className="actions-column">
          <div className="action-buttons">
            <button
              className="action-button view"
              onClick={() => handleViewUser(user.id)}
              title="View Profile"
            >
              <FiEye />
            </button>
            
            <button
              className="action-button edit"
              onClick={() => handleEditUser(user.id)}
              title="Edit User"
            >
              <FiEdit />
            </button>
            
            <button
              className="action-button message"
              onClick={() => handleMessageUser(user.id)}
              title="Send Message"
            >
              <FiMail />
            </button>
            
            <div className="action-menu">
              <button
                className="action-button menu"
                onClick={() => handleUserMenu(user.id)}
                title="More Actions"
              >
                <FiMoreHorizontal />
              </button>
            </div>
          </div>
        </td>
      </tr>
      
      {showDetails && (
        <tr className="user-details-row">
          <td colSpan={columnConfig.length + 2}>
            <UserDetailsPanel
              user={user}
              onClose={() => setShowDetails(false)}
              onUpdate={onUpdate}
            />
          </td>
        </tr>
      )}
    </>
  );
};

// Cell Content Renderer:
const renderCellContent = (user, column) => {
  switch (column.key) {
    case 'avatar':
      return (
        <div className="user-avatar">
          <img src={user.profilePicture || '/default-avatar.png'} alt={user.name} />
          <div className={`status-indicator ${user.isOnline ? 'online' : 'offline'}`}></div>
        </div>
      );
      
    case 'name':
      return (
        <div className="user-name-cell">
          <div className="name-primary">{user.name}</div>
          <div className="name-secondary">{user.email}</div>
        </div>
      );
      
    case 'userType':
      return (
        <span className={`user-type-badge ${user.userType}`}>
          {user.userType}
        </span>
      );
      
    case 'status':
      return (
        <span className={`status-badge ${user.status}`}>
          {getStatusLabel(user.status)}
        </span>
      );
      
    case 'registeredAt':
      return (
        <div className="date-cell">
          <div className="date-primary">{formatDate(user.registeredAt)}</div>
          <div className="date-secondary">{formatRelativeTime(user.registeredAt)}</div>
        </div>
      );
      
    case 'lastActivity':
      return (
        <div className="activity-cell">
          <div className="activity-primary">{formatDate(user.lastActivity)}</div>
          <div className="activity-secondary">{formatRelativeTime(user.lastActivity)}</div>
        </div>
      );
      
    case 'engagement':
      return (
        <div className="engagement-cell">
          <div className="engagement-score">
            {user.engagementScore}%
          </div>
          <div className="engagement-bar">
            <div 
              className="engagement-fill"
              style={{ width: `${user.engagementScore}%` }}
            ></div>
          </div>
        </div>
      );
      
    case 'location':
      return (
        <div className="location-cell">
          {user.location?.city}, {user.location?.state}
        </div>
      );
      
    default:
      return user[column.key] || '-';
  }
};
```

## 🔧 **Advanced User Management Features**

### **User Profile Management**

```jsx
// User Profile Editor:
const UserProfileEditor = ({ userId, onSave, onCancel }) => {
  const [userData, setUserData] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  return (
    <div className="user-profile-editor">
      <div className="editor-header">
        <h3>User Profile</h3>
        <div className="header-actions">
          {editMode ? (
            <>
              <button
                className="action-button primary"
                onClick={() => handleSaveProfile()}
              >
                <FiSave className="button-icon" />
                Save Changes
              </button>
              <button
                className="action-button"
                onClick={() => handleCancelEdit()}
              >
                <FiX className="button-icon" />
                Cancel
              </button>
            </>
          ) : (
            <button
              className="action-button"
              onClick={() => setEditMode(true)}
            >
              <FiEdit className="button-icon" />
              Edit Profile
            </button>
          )}
        </div>
      </div>
      
      <div className="profile-sections">
        {/* Basic Information */}
        <ProfileSection
          title="Basic Information"
          editMode={editMode}
        >
          <div className="profile-fields">
            <ProfileField
              label="Full Name"
              value={userData.name}
              editable={editMode}
              required
              onChange={(value) => handleFieldChange('name', value)}
              error={validationErrors.name}
            />
            
            <ProfileField
              label="Email Address"
              value={userData.email}
              editable={editMode}
              type="email"
              required
              onChange={(value) => handleFieldChange('email', value)}
              error={validationErrors.email}
            />
            
            <ProfileField
              label="Phone Number"
              value={userData.phone}
              editable={editMode}
              type="tel"
              onChange={(value) => handleFieldChange('phone', value)}
              error={validationErrors.phone}
            />
            
            <ProfileField
              label="Date of Birth"
              value={userData.dateOfBirth}
              editable={editMode}
              type="date"
              onChange={(value) => handleFieldChange('dateOfBirth', value)}
            />
          </div>
        </ProfileSection>
        
        {/* Account Information */}
        <ProfileSection
          title="Account Information"
          editMode={editMode}
        >
          <div className="profile-fields">
            <ProfileField
              label="User Type"
              value={userData.userType}
              editable={editMode}
              type="select"
              options={[
                { value: 'student', label: 'Student' },
                { value: 'parent', label: 'Parent' },
                { value: 'admin', label: 'Administrator' }
              ]}
              onChange={(value) => handleFieldChange('userType', value)}
            />
            
            <ProfileField
              label="Account Status"
              value={userData.status}
              editable={editMode}
              type="select"
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'suspended', label: 'Suspended' },
                { value: 'pending', label: 'Pending Verification' }
              ]}
              onChange={(value) => handleFieldChange('status', value)}
            />
            
            <ProfileField
              label="Registration Date"
              value={userData.registeredAt}
              editable={false}
              type="datetime"
            />
            
            <ProfileField
              label="Email Verified"
              value={userData.emailVerified}
              editable={editMode}
              type="boolean"
              onChange={(value) => handleFieldChange('emailVerified', value)}
            />
          </div>
        </ProfileSection>
        
        {/* Academic Information (for students) */}
        {userData.userType === 'student' && (
          <ProfileSection
            title="Academic Information"
            editMode={editMode}
          >
            <div className="profile-fields">
              <ProfileField
                label="Grade Level"
                value={userData.gradeLevel}
                editable={editMode}
                type="select"
                options={getGradeLevelOptions()}
                onChange={(value) => handleFieldChange('gradeLevel', value)}
              />
              
              <ProfileField
                label="Graduation Year"
                value={userData.graduationYear}
                editable={editMode}
                type="number"
                onChange={(value) => handleFieldChange('graduationYear', value)}
              />
              
              <ProfileField
                label="Current GPA"
                value={userData.gpa}
                editable={editMode}
                type="number"
                step="0.01"
                min="0"
                max="4.0"
                onChange={(value) => handleFieldChange('gpa', value)}
              />
              
              <ProfileField
                label="School Name"
                value={userData.schoolName}
                editable={editMode}
                onChange={(value) => handleFieldChange('schoolName', value)}
              />
            </div>
          </ProfileSection>
        )}
        
        {/* Privacy Settings */}
        <ProfileSection
          title="Privacy & Security"
          editMode={editMode}
        >
          <div className="profile-fields">
            <ProfileField
              label="Two-Factor Authentication"
              value={userData.mfaEnabled}
              editable={editMode}
              type="boolean"
              onChange={(value) => handleFieldChange('mfaEnabled', value)}
            />
            
            <ProfileField
              label="Profile Visibility"
              value={userData.profileVisibility}
              editable={editMode}
              type="select"
              options={[
                { value: 'public', label: 'Public' },
                { value: 'limited', label: 'Limited' },
                { value: 'private', label: 'Private' }
              ]}
              onChange={(value) => handleFieldChange('profileVisibility', value)}
            />
            
            <ProfileField
              label="Data Processing Consent"
              value={userData.dataProcessingConsent}
              editable={editMode}
              type="boolean"
              onChange={(value) => handleFieldChange('dataProcessingConsent', value)}
            />
          </div>
        </ProfileSection>
      </div>
    </div>
  );
};

// Profile Section Component:
const ProfileSection = ({ title, editMode, children }) => {
  return (
    <div className={`profile-section ${editMode ? 'edit-mode' : ''}`}>
      <h4 className="section-title">{title}</h4>
      <div className="section-content">
        {children}
      </div>
    </div>
  );
};

// Profile Field Component:
const ProfileField = ({ label, value, editable, type = 'text', required, options, onChange, error, ...props }) => {
  const renderInput = () => {
    if (!editable) {
      return (
        <div className="field-value readonly">
          {formatFieldValue(value, type)}
        </div>
      );
    }

    switch (type) {
      case 'select':
        return (
          <select
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={`field-input ${error ? 'error' : ''}`}
            {...props}
          >
            <option value="">Select {label}</option>
            {options.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
        
      case 'boolean':
        return (
          <label className="checkbox-wrapper">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => onChange(e.target.checked)}
              className={`field-input ${error ? 'error' : ''}`}
            />
            <span className="checkbox-mark"></span>
          </label>
        );
        
      case 'textarea':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={`field-input ${error ? 'error' : ''}`}
            rows="3"
            {...props}
          />
        );
        
      default:
        return (
          <input
            type={type}
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            className={`field-input ${error ? 'error' : ''}`}
            required={required}
            {...props}
          />
        );
    }
  };

  return (
    <div className="profile-field">
      <label className="field-label">
        {label}
        {required && <span className="required-indicator">*</span>}
      </label>
      {renderInput()}
      {error && (
        <div className="field-error">
          <FiAlertCircle className="error-icon" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
```

### **Bulk User Operations**

```javascript
// Bulk User Operations System:
const BulkUserOperations = {
  processUsers: async (userIds, operation, options = {}) => {
    const results = {
      successful: [],
      failed: [],
      total: userIds.length
    };

    // Create batch operation
    const batchId = generateBatchId();
    await logBatchOperation({
      batchId: batchId,
      operation: operation,
      userIds: userIds,
      options: options,
      startedAt: new Date(),
      adminId: getCurrentAdmin().uid
    });

    // Process users in chunks
    const chunks = chunkArray(userIds, 50);
    
    for (const chunk of chunks) {
      try {
        const chunkResults = await processBatch(chunk, operation, options);
        results.successful.push(...chunkResults.successful);
        results.failed.push(...chunkResults.failed);
        
        // Update progress
        await updateBatchProgress(batchId, {
          processed: results.successful.length + results.failed.length,
          total: results.total
        });
        
      } catch (error) {
        console.error('Batch processing error:', error);
        results.failed.push(...chunk.map(id => ({ id, error: error.message })));
      }
    }

    // Complete batch operation
    await completeBatchOperation(batchId, results);
    
    return results;
  },

  sendBulkMessage: async (userIds, messageData) => {
    const message = {
      subject: messageData.subject,
      content: messageData.content,
      type: messageData.type || 'admin_message',
      priority: messageData.priority || 'normal',
      sentAt: new Date(),
      sentBy: getCurrentAdmin().uid
    };

    const results = await BulkUserOperations.processUsers(
      userIds,
      'send_message',
      { message }
    );

    return results;
  },

  updateUserStatus: async (userIds, newStatus, reason) => {
    const statusUpdate = {
      status: newStatus,
      reason: reason,
      updatedAt: new Date(),
      updatedBy: getCurrentAdmin().uid
    };

    const results = await BulkUserOperations.processUsers(
      userIds,
      'update_status',
      { statusUpdate }
    );

    return results;
  },

  exportUsers: async (userIds, exportOptions) => {
    const exportData = {
      format: exportOptions.format || 'csv',
      fields: exportOptions.fields || getDefaultExportFields(),
      includePrivateData: exportOptions.includePrivateData || false,
      dateRange: exportOptions.dateRange
    };

    // Get user data
    const users = await getUsersByIds(userIds);
    
    // Filter and format data
    const formattedData = users.map(user => 
      formatUserForExport(user, exportData.fields, exportData.includePrivateData)
    );

    // Generate export file
    const exportFile = await generateExportFile(formattedData, exportData.format);
    
    // Log export
    await logDataExport({
      userIds: userIds,
      exportedBy: getCurrentAdmin().uid,
      exportedAt: new Date(),
      fields: exportData.fields,
      format: exportData.format
    });

    return exportFile;
  }
};
```

## 🔗 **Related Documentation**

- [Student Administration](./05-student-administration.md)
- [Parent Administration](./06-parent-administration.md)
- [User Verification](./07-user-verification.md)
- [User Support](./08-user-support.md)
- [Audit Logging](./18-audit-logging.md)

---

**Last Updated**: August 2025  
**Version**: 1.0  
**Maintained by**: Development Team
