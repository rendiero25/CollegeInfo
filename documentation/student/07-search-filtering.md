# 07. Search & Filtering System

## 📋 **Overview**

The search and filtering system provides powerful tools for students to discover universities and scholarships that match their specific criteria. This comprehensive system includes advanced filtering options, intelligent search algorithms, and personalized suggestions to help students find the most relevant educational opportunities.

## 🎯 **Search Objectives**

- Enable precise discovery of universities and scholarships
- Provide multiple filtering criteria for refined results
- Deliver fast and relevant search results
- Support both basic and advanced search modes
- Offer personalized search suggestions
- Maintain search history and preferences

## 🔍 **Search Interface Components**

### **Main Search Bar**

```jsx
// Primary Search Component:
const MainSearchBar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('ALL');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  return (
    <div className="main-search-container">
      <div className="search-header">
        <h1>Find Your Perfect Educational Opportunity</h1>
        <p>Search through thousands of universities and scholarships worldwide</p>
      </div>
      
      <div className="search-bar-container">
        {/* Search Type Selector */}
        <div className="search-type-selector">
          <button 
            className={searchType === 'ALL' ? 'active' : ''}
            onClick={() => setSearchType('ALL')}
          >
            <FiSearch /> All
          </button>
          <button 
            className={searchType === 'UNIVERSITIES' ? 'active' : ''}
            onClick={() => setSearchType('UNIVERSITIES')}
          >
            <FiBook /> Universities
          </button>
          <button 
            className={searchType === 'SCHOLARSHIPS' ? 'active' : ''}
            onClick={() => setSearchType('SCHOLARSHIPS')}
          >
            <FiAward /> Scholarships
          </button>
        </div>
        
        {/* Main Search Input */}
        <div className="search-input-container">
          <div className="search-input-wrapper">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder={getPlaceholderText(searchType)}
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyPress={handleKeyPress}
              className="search-input"
            />
            {searchQuery && (
              <button 
                className="clear-search"
                onClick={clearSearch}
              >
                <FiX />
              </button>
            )}
          </div>
          
          <button 
            className="search-button"
            onClick={performSearch}
            disabled={isSearching}
          >
            {isSearching ? <FiLoader className="spinning" /> : <FiSearch />}
            Search
          </button>
        </div>
        
        {/* Search Suggestions */}
        {suggestions.length > 0 && (
          <div className="search-suggestions">
            {suggestions.map((suggestion, index) => (
              <div 
                key={index}
                className="suggestion-item"
                onClick={() => selectSuggestion(suggestion)}
              >
                <div className="suggestion-icon">
                  {suggestion.type === 'UNIVERSITY' ? <FiBook /> : <FiAward />}
                </div>
                <div className="suggestion-content">
                  <span className="suggestion-title">{suggestion.title}</span>
                  <span className="suggestion-subtitle">{suggestion.subtitle}</span>
                </div>
                <div className="suggestion-type">
                  {suggestion.type}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Quick Search Tags */}
        <div className="quick-search-tags">
          <span className="tags-label">Popular searches:</span>
          {popularSearches.map((tag, index) => (
            <button 
              key={index}
              className="search-tag"
              onClick={() => performQuickSearch(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
```

### **Advanced Filter Panel**

```jsx
// Advanced Filtering Component:
const AdvancedFilterPanel = ({ onFiltersChange, currentFilters }) => {
  const [filters, setFilters] = useState(currentFilters);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="advanced-filter-panel">
      <div className="filter-header">
        <button 
          className="toggle-filters"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <FiFilter />
          Advanced Filters
          <FiChevronDown className={isExpanded ? 'rotated' : ''} />
        </button>
        
        {hasActiveFilters(filters) && (
          <div className="active-filters-count">
            {getActiveFilterCount(filters)} filters applied
          </div>
        )}
        
        <button 
          className="clear-filters"
          onClick={clearAllFilters}
        >
          Clear All
        </button>
      </div>
      
      {isExpanded && (
        <div className="filter-content">
          <div className="filter-grid">
            {/* Location Filters */}
            <div className="filter-section">
              <h3>
                <FiMapPin className="section-icon" />
                Location
              </h3>
              <div className="filter-controls">
                <div className="filter-group">
                  <label>Country</label>
                  <MultiSelectDropdown
                    options={countries}
                    selected={filters.countries}
                    onChange={(countries) => updateFilter('countries', countries)}
                    placeholder="Select countries"
                  />
                </div>
                
                <div className="filter-group">
                  <label>Region</label>
                  <MultiSelectDropdown
                    options={regions}
                    selected={filters.regions}
                    onChange={(regions) => updateFilter('regions', regions)}
                    placeholder="Select regions"
                  />
                </div>
              </div>
            </div>
            
            {/* Academic Filters */}
            <div className="filter-section">
              <h3>
                <FiBook className="section-icon" />
                Academic
              </h3>
              <div className="filter-controls">
                <div className="filter-group">
                  <label>Program Level</label>
                  <CheckboxGroup
                    options={[
                      { value: 'BACHELOR', label: 'Bachelor\'s' },
                      { value: 'MASTER', label: 'Master\'s' },
                      { value: 'PHD', label: 'PhD' },
                      { value: 'CERTIFICATE', label: 'Certificate' }
                    ]}
                    selected={filters.programLevels}
                    onChange={(levels) => updateFilter('programLevels', levels)}
                  />
                </div>
                
                <div className="filter-group">
                  <label>Field of Study</label>
                  <MultiSelectDropdown
                    options={fieldsOfStudy}
                    selected={filters.fieldsOfStudy}
                    onChange={(fields) => updateFilter('fieldsOfStudy', fields)}
                    placeholder="Select fields"
                    searchable={true}
                  />
                </div>
                
                <div className="filter-group">
                  <label>Language of Instruction</label>
                  <CheckboxGroup
                    options={instructionLanguages}
                    selected={filters.languages}
                    onChange={(languages) => updateFilter('languages', languages)}
                  />
                </div>
              </div>
            </div>
            
            {/* Financial Filters */}
            <div className="filter-section">
              <h3>
                <FiDollarSign className="section-icon" />
                Financial
              </h3>
              <div className="filter-controls">
                <div className="filter-group">
                  <label>Tuition Range (Annual)</label>
                  <RangeSlider
                    min={0}
                    max={100000}
                    step={5000}
                    value={filters.tuitionRange}
                    onChange={(range) => updateFilter('tuitionRange', range)}
                    formatValue={(value) => `$${value.toLocaleString()}`}
                  />
                </div>
                
                <div className="filter-group">
                  <label>Scholarship Amount</label>
                  <RangeSlider
                    min={0}
                    max={100000}
                    step={5000}
                    value={filters.scholarshipAmount}
                    onChange={(range) => updateFilter('scholarshipAmount', range)}
                    formatValue={(value) => `$${value.toLocaleString()}`}
                  />
                </div>
                
                <div className="filter-group">
                  <label>Financial Aid Available</label>
                  <CheckboxGroup
                    options={[
                      { value: 'NEED_BASED', label: 'Need-based Aid' },
                      { value: 'MERIT_BASED', label: 'Merit-based Aid' },
                      { value: 'SCHOLARSHIPS', label: 'Scholarships Available' },
                      { value: 'WORK_STUDY', label: 'Work-study Programs' }
                    ]}
                    selected={filters.financialAid}
                    onChange={(aid) => updateFilter('financialAid', aid)}
                  />
                </div>
              </div>
            </div>
            
            {/* University-Specific Filters */}
            {(searchType === 'ALL' || searchType === 'UNIVERSITIES') && (
              <div className="filter-section">
                <h3>
                  <FiHome className="section-icon" />
                  University Features
                </h3>
                <div className="filter-controls">
                  <div className="filter-group">
                    <label>University Type</label>
                    <CheckboxGroup
                      options={[
                        { value: 'PUBLIC', label: 'Public' },
                        { value: 'PRIVATE', label: 'Private' },
                        { value: 'RESEARCH', label: 'Research University' },
                        { value: 'LIBERAL_ARTS', label: 'Liberal Arts' }
                      ]}
                      selected={filters.universityTypes}
                      onChange={(types) => updateFilter('universityTypes', types)}
                    />
                  </div>
                  
                  <div className="filter-group">
                    <label>Campus Setting</label>
                    <CheckboxGroup
                      options={[
                        { value: 'URBAN', label: 'Urban' },
                        { value: 'SUBURBAN', label: 'Suburban' },
                        { value: 'RURAL', label: 'Rural' }
                      ]}
                      selected={filters.campusSettings}
                      onChange={(settings) => updateFilter('campusSettings', settings)}
                    />
                  </div>
                  
                  <div className="filter-group">
                    <label>Student Body Size</label>
                    <RadioGroup
                      options={[
                        { value: 'SMALL', label: 'Small (< 5,000)' },
                        { value: 'MEDIUM', label: 'Medium (5,000 - 15,000)' },
                        { value: 'LARGE', label: 'Large (15,000 - 30,000)' },
                        { value: 'VERY_LARGE', label: 'Very Large (> 30,000)' }
                      ]}
                      selected={filters.studentBodySize}
                      onChange={(size) => updateFilter('studentBodySize', size)}
                    />
                  </div>
                  
                  <div className="filter-group">
                    <label>Acceptance Rate</label>
                    <RangeSlider
                      min={0}
                      max={100}
                      step={5}
                      value={filters.acceptanceRate}
                      onChange={(range) => updateFilter('acceptanceRate', range)}
                      formatValue={(value) => `${value}%`}
                    />
                  </div>
                </div>
              </div>
            )}
            
            {/* Scholarship-Specific Filters */}
            {(searchType === 'ALL' || searchType === 'SCHOLARSHIPS') && (
              <div className="filter-section">
                <h3>
                  <FiAward className="section-icon" />
                  Scholarship Criteria
                </h3>
                <div className="filter-controls">
                  <div className="filter-group">
                    <label>Scholarship Type</label>
                    <CheckboxGroup
                      options={[
                        { value: 'MERIT_BASED', label: 'Merit-based' },
                        { value: 'NEED_BASED', label: 'Need-based' },
                        { value: 'SPORTS', label: 'Athletic' },
                        { value: 'ARTS', label: 'Arts & Creative' },
                        { value: 'MINORITY', label: 'Minority' },
                        { value: 'WOMEN', label: 'Women' },
                        { value: 'RESEARCH', label: 'Research' }
                      ]}
                      selected={filters.scholarshipTypes}
                      onChange={(types) => updateFilter('scholarshipTypes', types)}
                    />
                  </div>
                  
                  <div className="filter-group">
                    <label>Application Deadline</label>
                    <div className="deadline-filters">
                      <button 
                        className={filters.deadlineRange === 'NEXT_MONTH' ? 'active' : ''}
                        onClick={() => updateFilter('deadlineRange', 'NEXT_MONTH')}
                      >
                        Next Month
                      </button>
                      <button 
                        className={filters.deadlineRange === 'NEXT_3_MONTHS' ? 'active' : ''}
                        onClick={() => updateFilter('deadlineRange', 'NEXT_3_MONTHS')}
                      >
                        Next 3 Months
                      </button>
                      <button 
                        className={filters.deadlineRange === 'NEXT_6_MONTHS' ? 'active' : ''}
                        onClick={() => updateFilter('deadlineRange', 'NEXT_6_MONTHS')}
                      >
                        Next 6 Months
                      </button>
                    </div>
                  </div>
                  
                  <div className="filter-group">
                    <label>Eligibility Requirements</label>
                    <div className="eligibility-filters">
                      <div className="gpa-filter">
                        <label>Minimum GPA</label>
                        <input
                          type="number"
                          min="0"
                          max="4"
                          step="0.1"
                          value={filters.minimumGPA}
                          onChange={(e) => updateFilter('minimumGPA', parseFloat(e.target.value))}
                        />
                      </div>
                      
                      <div className="nationality-filter">
                        <label>Nationality Requirements</label>
                        <MultiSelectDropdown
                          options={nationalities}
                          selected={filters.nationalities}
                          onChange={(nationalities) => updateFilter('nationalities', nationalities)}
                          placeholder="Any nationality"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Rankings and Recognition */}
            <div className="filter-section">
              <h3>
                <FiTrendingUp className="section-icon" />
                Rankings & Recognition
              </h3>
              <div className="filter-controls">
                <div className="filter-group">
                  <label>World Ranking</label>
                  <RangeSlider
                    min={1}
                    max={1000}
                    step={10}
                    value={filters.worldRanking}
                    onChange={(range) => updateFilter('worldRanking', range)}
                    formatValue={(value) => `#${value}`}
                  />
                </div>
                
                <div className="filter-group">
                  <label>Recognition</label>
                  <CheckboxGroup
                    options={[
                      { value: 'TOP_100', label: 'Top 100 Worldwide' },
                      { value: 'TOP_500', label: 'Top 500 Worldwide' },
                      { value: 'ACCREDITED', label: 'Internationally Accredited' },
                      { value: 'RESEARCH_INTENSIVE', label: 'Research Intensive' }
                    ]}
                    selected={filters.recognition}
                    onChange={(recognition) => updateFilter('recognition', recognition)}
                  />
                </div>
              </div>
            </div>
          </div>
          
          <div className="filter-actions">
            <button 
              className="apply-filters"
              onClick={applyFilters}
            >
              <FiCheck /> Apply Filters ({getResultCount(filters)} results)
            </button>
            <button 
              className="save-filters"
              onClick={saveFilterPreset}
            >
              <FiSave /> Save as Preset
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
```

## 🎛️ **Filter Components**

### **Multi-Select Dropdown**

```jsx
// Reusable Multi-Select Component:
const MultiSelectDropdown = ({ options, selected, onChange, placeholder, searchable }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOptions = searchable 
    ? options.filter(option => 
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : options;

  return (
    <div className="multi-select-dropdown">
      <div 
        className="dropdown-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="selected-display">
          {selected.length === 0 ? (
            <span className="placeholder">{placeholder}</span>
          ) : (
            <div className="selected-items">
              {selected.slice(0, 2).map((item, index) => (
                <span key={index} className="selected-item">
                  {item}
                </span>
              ))}
              {selected.length > 2 && (
                <span className="more-count">+{selected.length - 2} more</span>
              )}
            </div>
          )}
        </div>
        <FiChevronDown className={`dropdown-arrow ${isOpen ? 'open' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="dropdown-menu">
          {searchable && (
            <div className="search-box">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search options..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          )}
          
          <div className="options-list">
            {filteredOptions.map((option, index) => (
              <label key={index} className="option-item">
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      onChange([...selected, option.value]);
                    } else {
                      onChange(selected.filter(item => item !== option.value));
                    }
                  }}
                />
                <span className="option-label">{option.label}</span>
              </label>
            ))}
          </div>
          
          {filteredOptions.length === 0 && (
            <div className="no-options">No options found</div>
          )}
        </div>
      )}
    </div>
  );
};
```

### **Range Slider Component**

```jsx
// Range Slider for Numeric Filters:
const RangeSlider = ({ min, max, step, value, onChange, formatValue }) => {
  const [localValue, setLocalValue] = useState(value);

  return (
    <div className="range-slider">
      <div className="range-display">
        <span className="range-min">{formatValue(localValue[0])}</span>
        <span className="range-separator">-</span>
        <span className="range-max">{formatValue(localValue[1])}</span>
      </div>
      
      <div className="slider-container">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localValue[0]}
          onChange={(e) => {
            const newValue = [parseInt(e.target.value), localValue[1]];
            setLocalValue(newValue);
            onChange(newValue);
          }}
          className="slider slider-min"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localValue[1]}
          onChange={(e) => {
            const newValue = [localValue[0], parseInt(e.target.value)];
            setLocalValue(newValue);
            onChange(newValue);
          }}
          className="slider slider-max"
        />
        <div className="slider-track"></div>
        <div 
          className="slider-range"
          style={{
            left: `${((localValue[0] - min) / (max - min)) * 100}%`,
            width: `${((localValue[1] - localValue[0]) / (max - min)) * 100}%`
          }}
        ></div>
      </div>
    </div>
  );
};
```

## 🔍 **Search Algorithm Implementation**

### **Search Service**

```javascript
// Advanced Search Service:
const SearchService = {
  // Main search function
  performSearch: async (query, filters, searchType) => {
    const searchParams = {
      query: query.trim(),
      filters,
      type: searchType,
      userId: getCurrentUserId()
    };

    // Log search for analytics
    await logSearchEvent(searchParams);

    // Perform search based on type
    switch (searchType) {
      case 'UNIVERSITIES':
        return await searchUniversities(searchParams);
      case 'SCHOLARSHIPS':
        return await searchScholarships(searchParams);
      case 'ALL':
        return await searchAll(searchParams);
      default:
        return { universities: [], scholarships: [] };
    }
  },

  // University search
  searchUniversities: async ({ query, filters }) => {
    let universitiesQuery = collection(db, 'universities');
    
    // Apply filters
    if (filters.countries && filters.countries.length > 0) {
      universitiesQuery = query(universitiesQuery, 
        where('country', 'in', filters.countries)
      );
    }
    
    if (filters.programLevels && filters.programLevels.length > 0) {
      universitiesQuery = query(universitiesQuery,
        where('programs', 'array-contains-any', filters.programLevels)
      );
    }
    
    if (filters.tuitionRange) {
      universitiesQuery = query(universitiesQuery,
        where('financial.tuitionFee.international.undergraduate', '>=', filters.tuitionRange[0]),
        where('financial.tuitionFee.international.undergraduate', '<=', filters.tuitionRange[1])
      );
    }

    const snapshot = await getDocs(universitiesQuery);
    let universities = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Apply text search if query provided
    if (query) {
      universities = universities.filter(uni => 
        matchesSearchQuery(uni, query)
      );
    }

    // Apply additional filters that require client-side filtering
    universities = applyClientSideFilters(universities, filters);

    // Sort results by relevance
    universities = sortByRelevance(universities, query, filters);

    return universities;
  },

  // Scholarship search
  searchScholarships: async ({ query, filters }) => {
    let scholarshipsQuery = collection(db, 'scholarships');
    
    // Apply filters
    if (filters.countries && filters.countries.length > 0) {
      scholarshipsQuery = query(scholarshipsQuery,
        where('targetCountries', 'array-contains-any', filters.countries)
      );
    }
    
    if (filters.scholarshipTypes && filters.scholarshipTypes.length > 0) {
      scholarshipsQuery = query(scholarshipsQuery,
        where('type', 'in', filters.scholarshipTypes)
      );
    }
    
    if (filters.deadlineRange) {
      const deadlineDate = getDeadlineFilterDate(filters.deadlineRange);
      scholarshipsQuery = query(scholarshipsQuery,
        where('application.deadline', '>=', new Date()),
        where('application.deadline', '<=', deadlineDate)
      );
    }

    const snapshot = await getDocs(scholarshipsQuery);
    let scholarships = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    // Apply text search
    if (query) {
      scholarships = scholarships.filter(scholarship => 
        matchesSearchQuery(scholarship, query)
      );
    }

    // Apply additional filters
    scholarships = applyClientSideFilters(scholarships, filters);

    // Sort by relevance and deadline proximity
    scholarships = sortScholarshipsByRelevance(scholarships, query, filters);

    return scholarships;
  },

  // Generate search suggestions
  generateSuggestions: async (query) => {
    if (query.length < 2) return [];

    const suggestions = [];
    
    // University name suggestions
    const universitySnapshot = await getDocs(
      query(
        collection(db, 'universities'),
        where('searchKeywords', 'array-contains-any', 
          query.toLowerCase().split(' ')
        ),
        limit(5)
      )
    );
    
    universitySnapshot.forEach(doc => {
      const uni = doc.data();
      suggestions.push({
        type: 'UNIVERSITY',
        title: uni.name,
        subtitle: `${uni.city}, ${uni.country}`,
        id: doc.id
      });
    });

    // Scholarship name suggestions
    const scholarshipSnapshot = await getDocs(
      query(
        collection(db, 'scholarships'),
        where('searchKeywords', 'array-contains-any',
          query.toLowerCase().split(' ')
        ),
        limit(5)
      )
    );
    
    scholarshipSnapshot.forEach(doc => {
      const scholarship = doc.data();
      suggestions.push({
        type: 'SCHOLARSHIP',
        title: scholarship.name,
        subtitle: scholarship.organization,
        id: doc.id
      });
    });

    return suggestions.slice(0, 8);
  }
};

// Helper functions for search matching
const matchesSearchQuery = (item, query) => {
  const searchTerms = query.toLowerCase().split(' ');
  const searchableText = [
    item.name,
    item.description,
    item.searchKeywords?.join(' '),
    item.country,
    item.city
  ].join(' ').toLowerCase();

  return searchTerms.every(term => searchableText.includes(term));
};

const sortByRelevance = (items, query, filters) => {
  return items.sort((a, b) => {
    let scoreA = calculateRelevanceScore(a, query, filters);
    let scoreB = calculateRelevanceScore(b, query, filters);
    return scoreB - scoreA;
  });
};

const calculateRelevanceScore = (item, query, filters) => {
  let score = 0;
  
  // Name match gets highest score
  if (item.name.toLowerCase().includes(query.toLowerCase())) {
    score += 100;
  }
  
  // Description match
  if (item.description?.toLowerCase().includes(query.toLowerCase())) {
    score += 50;
  }
  
  // Keyword match
  if (item.searchKeywords?.some(keyword => 
    keyword.toLowerCase().includes(query.toLowerCase())
  )) {
    score += 30;
  }
  
  // Popularity bonus
  score += (item.analytics?.viewCount || 0) * 0.01;
  
  // Featured items bonus
  if (item.featured) {
    score += 25;
  }
  
  return score;
};
```

## 📱 **Mobile Search Interface**

### **Mobile-Optimized Search**

```jsx
// Mobile Search Component:
const MobileSearchInterface = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  return (
    <div className="mobile-search-interface">
      {/* Search Header */}
      <div className="mobile-search-header">
        <button 
          className="search-trigger"
          onClick={() => setIsSearchOpen(true)}
        >
          <FiSearch />
          <span>Search universities and scholarships...</span>
        </button>
        
        <button 
          className="filter-trigger"
          onClick={() => setIsFiltersOpen(true)}
        >
          <FiFilter />
          {getActiveFilterCount(filters) > 0 && (
            <span className="filter-badge">{getActiveFilterCount(filters)}</span>
          )}
        </button>
      </div>
      
      {/* Full-Screen Search Modal */}
      {isSearchOpen && (
        <div className="mobile-search-modal">
          <div className="search-modal-header">
            <button 
              className="back-button"
              onClick={() => setIsSearchOpen(false)}
            >
              <FiArrowLeft />
            </button>
            <div className="search-input-container">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search..."
                autoFocus
                value={searchQuery}
                onChange={handleSearchChange}
              />
            </div>
          </div>
          
          <div className="search-modal-content">
            {/* Search suggestions, recent searches, etc. */}
          </div>
        </div>
      )}
      
      {/* Mobile Filter Modal */}
      {isFiltersOpen && (
        <div className="mobile-filter-modal">
          <div className="filter-modal-header">
            <button 
              className="back-button"
              onClick={() => setIsFiltersOpen(false)}
            >
              <FiArrowLeft />
            </button>
            <h2>Filters</h2>
            <button className="clear-filters">Clear All</button>
          </div>
          
          <div className="filter-modal-content">
            {/* Condensed filter options for mobile */}
          </div>
          
          <div className="filter-modal-footer">
            <button 
              className="apply-filters"
              onClick={applyMobileFilters}
            >
              Show {getResultCount(filters)} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
```

## 💾 **Search Preferences & History**

### **Search History Management**

```jsx
// Search History Component:
const SearchHistory = () => {
  const [searchHistory, setSearchHistory] = useState([]);
  const [savedSearches, setSavedSearches] = useState([]);

  return (
    <div className="search-history">
      <div className="history-section">
        <h3>Recent Searches</h3>
        <div className="recent-searches">
          {searchHistory.slice(0, 5).map((search, index) => (
            <button 
              key={index}
              className="history-item"
              onClick={() => performSearch(search.query, search.filters)}
            >
              <FiClock className="history-icon" />
              <div className="search-details">
                <span className="search-query">{search.query}</span>
                <span className="search-time">{formatRelativeTime(search.timestamp)}</span>
              </div>
              <button 
                className="remove-history"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromHistory(search.id);
                }}
              >
                <FiX />
              </button>
            </button>
          ))}
        </div>
      </div>
      
      <div className="saved-section">
        <h3>Saved Searches</h3>
        <div className="saved-searches">
          {savedSearches.map((search, index) => (
            <div key={index} className="saved-search-item">
              <div className="search-info">
                <h4>{search.name}</h4>
                <p>{search.description}</p>
                <span className="result-count">{search.resultCount} results</span>
              </div>
              <div className="search-actions">
                <button 
                  className="run-search"
                  onClick={() => performSearch(search.query, search.filters)}
                >
                  <FiPlay /> Run
                </button>
                <button 
                  className="delete-search"
                  onClick={() => deleteSavedSearch(search.id)}
                >
                  <FiTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

## 🎨 **Search Results Display**

### **Results Layout Component**

```jsx
// Search Results Component:
const SearchResults = ({ results, searchQuery, filters, searchType }) => {
  const [viewMode, setViewMode] = useState('GRID');
  const [sortBy, setSortBy] = useState('RELEVANCE');

  return (
    <div className="search-results">
      <div className="results-header">
        <div className="results-info">
          <h2>
            {results.total > 0 ? (
              <>Found {results.total} results for "{searchQuery}"</>
            ) : (
              <>No results found for "{searchQuery}"</>
            )}
          </h2>
          <p>{formatResultsSummary(results, filters)}</p>
        </div>
        
        <div className="results-controls">
          <div className="view-mode-toggle">
            <button 
              className={viewMode === 'GRID' ? 'active' : ''}
              onClick={() => setViewMode('GRID')}
            >
              <FiGrid />
            </button>
            <button 
              className={viewMode === 'LIST' ? 'active' : ''}
              onClick={() => setViewMode('LIST')}
            >
              <FiList />
            </button>
          </div>
          
          <div className="sort-dropdown">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="RELEVANCE">Most Relevant</option>
              <option value="NAME">Name A-Z</option>
              <option value="RANKING">Highest Ranked</option>
              <option value="DEADLINE">Deadline (Soon)</option>
              <option value="AMOUNT">Amount (High-Low)</option>
            </select>
          </div>
        </div>
      </div>
      
      {results.total > 0 ? (
        <div className={`results-grid ${viewMode.toLowerCase()}`}>
          {/* University Results */}
          {results.universities?.length > 0 && (
            <div className="universities-section">
              <h3>Universities ({results.universities.length})</h3>
              <div className="results-list">
                {results.universities.map(university => (
                  <UniversityCard 
                    key={university.id}
                    university={university}
                    viewMode={viewMode}
                    searchQuery={searchQuery}
                  />
                ))}
              </div>
            </div>
          )}
          
          {/* Scholarship Results */}
          {results.scholarships?.length > 0 && (
            <div className="scholarships-section">
              <h3>Scholarships ({results.scholarships.length})</h3>
              <div className="results-list">
                {results.scholarships.map(scholarship => (
                  <ScholarshipCard 
                    key={scholarship.id}
                    scholarship={scholarship}
                    viewMode={viewMode}
                    searchQuery={searchQuery}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="no-results">
          <FiSearch className="no-results-icon" />
          <h3>No results found</h3>
          <p>Try adjusting your search terms or filters</p>
          <div className="search-suggestions">
            <h4>Suggestions:</h4>
            <ul>
              <li>Check your spelling</li>
              <li>Use broader search terms</li>
              <li>Remove some filters</li>
              <li>Try searching for similar terms</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
```

## 🔧 **Technical Implementation**

### **Search State Management**

```javascript
// Search Context:
const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
  const [searchState, setSearchState] = useState({
    query: '',
    filters: getDefaultFilters(),
    results: { universities: [], scholarships: [], total: 0 },
    loading: false,
    searchType: 'ALL',
    searchHistory: [],
    savedSearches: []
  });

  const performSearch = async (query, filters, searchType) => {
    setSearchState(prev => ({ ...prev, loading: true }));
    
    try {
      const results = await SearchService.performSearch(query, filters, searchType);
      
      setSearchState(prev => ({
        ...prev,
        query,
        filters,
        results,
        searchType,
        loading: false,
        searchHistory: addToHistory(prev.searchHistory, { query, filters, timestamp: new Date() })
      }));
    } catch (error) {
      console.error('Search failed:', error);
      setSearchState(prev => ({ ...prev, loading: false }));
    }
  };

  return (
    <SearchContext.Provider value={{
      ...searchState,
      performSearch,
      updateFilters: (filters) => setSearchState(prev => ({ ...prev, filters })),
      clearSearch: () => setSearchState(prev => ({ ...prev, query: '', results: { universities: [], scholarships: [], total: 0 } }))
    }}>
      {children}
    </SearchContext.Provider>
  );
};
```

## 🔗 **Related Documentation**

- [University Exploration](./05-explore-universities.md)
- [Scholarship Exploration](./06-explore-scholarships.md)
- [Dashboard Overview](./08-dashboard-overview.md)
- [Activity Logging](./24-activity-logging.md)
- [Data Structure](./25-data-structure.md)

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Maintained by**: Development Team
