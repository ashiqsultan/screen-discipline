import { useState, useEffect, useMemo } from 'react';
import { blockedSitesStorage, disciplineMessageStorage, generateTimeOptions, BlockedSite, DAYS_OF_WEEK } from '@/utils/storage';
import './App.css';

// URL validation regex - matches domain names with optional protocol
const URL_REGEX = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/[\w.-]*)*\/?$/i;

// Default to all days selected
const ALL_DAYS = DAYS_OF_WEEK.map(d => d.value);

function App() {
  const [inputUrl, setInputUrl] = useState('');
  const [blockedSites, setBlockedSites] = useState<BlockedSite[]>([]);
  const [error, setError] = useState('');
  const [disciplineMessage, setDisciplineMessage] = useState('');
  const [messageSaved, setMessageSaved] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('21:00');
  const [selectedDays, setSelectedDays] = useState<number[]>(ALL_DAYS);
  const [showDaysDropdown, setShowDaysDropdown] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showDisciplineMessage, setShowDisciplineMessage] = useState(false);
  const [showBlockedSites, setShowBlockedSites] = useState(true);
  const [editingUrl, setEditingUrl] = useState<string | null>(null);

  const timeOptions = useMemo(() => generateTimeOptions(), []);

  useEffect(() => {
    // Load blocked sites from storage on mount
    blockedSitesStorage.getValue().then((sites) => {
      setBlockedSites(sites);
    });

    // Load discipline message from storage
    disciplineMessageStorage.getValue().then((message) => {
      setDisciplineMessage(message);
    });

    // Watch for storage changes
    const unwatchSites = blockedSitesStorage.watch((newSites) => {
      setBlockedSites(newSites);
    });

    const unwatchMessage = disciplineMessageStorage.watch((newMessage) => {
      setDisciplineMessage(newMessage);
    });

    return () => {
      unwatchSites();
      unwatchMessage();
    };
  }, []);

  const validateUrl = (url: string): boolean => {
    return URL_REGEX.test(url.trim());
  };

  const normalizeUrl = (url: string): string => {
    let normalized = url.trim().toLowerCase();
    // Remove protocol if present for consistent storage
    normalized = normalized.replace(/^https?:\/\//, '');
    // Remove trailing slash
    normalized = normalized.replace(/\/$/, '');
    return normalized;
  };

  // Format time for display (convert 24h to 12h format)
  const formatTimeDisplay = (time: string): string => {
    const [hour, minute] = time.split(':').map(Number);
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    const amPm = hour < 12 ? 'AM' : 'PM';
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${amPm}`;
  };

  // Format days for display in the list
  const formatDaysDisplay = (days: number[]): string => {
    if (!days || days.length === 0) return 'No days';
    if (days.length === 7) return 'Every day';
    
    // Sort days starting from Sunday
    const sortedDays = [...days].sort((a, b) => a - b);
    return sortedDays.map(d => DAYS_OF_WEEK.find(day => day.value === d)?.label).join(', ');
  };

  // Get display text for selected days in dropdown button
  const getSelectedDaysText = (): string => {
    if (selectedDays.length === 0) return 'Select days';
    if (selectedDays.length === 7) return 'Every day';
    if (selectedDays.length <= 3) {
      const sortedDays = [...selectedDays].sort((a, b) => a - b);
      return sortedDays.map(d => DAYS_OF_WEEK.find(day => day.value === d)?.label).join(', ');
    }
    return `${selectedDays.length} days selected`;
  };

  // Toggle a day in selection
  const toggleDay = (dayValue: number) => {
    setSelectedDays(prev => 
      prev.includes(dayValue)
        ? prev.filter(d => d !== dayValue)
        : [...prev, dayValue]
    );
  };

  const handleAddOrUpdateSite = async () => {
    const trimmedUrl = inputUrl.trim();
    
    if (!trimmedUrl) {
      setError('Please enter a URL');
      return;
    }

    if (!validateUrl(trimmedUrl)) {
      setError('Please enter a valid URL (e.g., example.com or https://example.com)');
      return;
    }

    const normalizedUrl = normalizeUrl(trimmedUrl);

    // Check for duplicate only if not editing or if URL changed
    if (!editingUrl && blockedSites.some(site => site.url === normalizedUrl)) {
      setError('This site is already in the blocked list');
      return;
    }

    if (editingUrl && normalizedUrl !== editingUrl && blockedSites.some(site => site.url === normalizedUrl)) {
      setError('This site is already in the blocked list');
      return;
    }

    if (selectedDays.length === 0) {
      setError('Please select at least one day');
      return;
    }

    const blockedSite: BlockedSite = {
      url: normalizedUrl,
      startTime,
      endTime,
      blockedDays: selectedDays,
    };

    let newBlockedSites: BlockedSite[];
    if (editingUrl) {
      // Update existing site
      newBlockedSites = blockedSites.map(site => 
        site.url === editingUrl ? blockedSite : site
      );
    } else {
      // Add new site
      newBlockedSites = [...blockedSites, blockedSite];
    }

    await blockedSitesStorage.setValue(newBlockedSites);
    resetForm();
  };

  const resetForm = () => {
    setInputUrl('');
    setStartTime('09:00');
    setEndTime('21:00');
    setSelectedDays(ALL_DAYS);
    setError('');
    setShowForm(false);
    setEditingUrl(null);
  };

  const handleAddNew = () => {
    resetForm();
    setShowForm(true);
  };

  const handleEditSite = (site: BlockedSite) => {
    setInputUrl(site.url);
    setStartTime(site.startTime);
    setEndTime(site.endTime);
    setSelectedDays(site.blockedDays);
    setEditingUrl(site.url);
    setShowForm(true);
    setError('');
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleRemoveSite = async (siteToRemove: string) => {
    const newBlockedSites = blockedSites.filter((site) => site.url !== siteToRemove);
    await blockedSitesStorage.setValue(newBlockedSites);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddOrUpdateSite();
    }
  };

  const handleSaveMessage = async () => {
    await disciplineMessageStorage.setValue(disciplineMessage);
    setMessageSaved(true);
    setTimeout(() => setMessageSaved(false), 2000);
  };

  return (
    <div className="container">
      <p className='brand-name'>Screen Time Discipline</p>
      
      {!showForm && (
        <div className="add-new-section">
          <button onClick={handleAddNew} className="add-new-btn">
            + Add New Site
          </button>
        </div>
      )}

      {showForm && (
        <div className="add-site-form">
          <h2>{editingUrl ? 'Edit Website' : 'Block a Website'}</h2>
          <div className="input-group">
            <input
              type="text"
              placeholder="Enter website URL (e.g., example.com)"
              value={inputUrl}
              onChange={(e) => {
                setInputUrl(e.target.value);
                setError('');
              }}
              onKeyDown={handleKeyDown}
              className={error ? 'input-error' : ''}
              disabled={!!editingUrl}
            />
          </div>
          <div className="time-range-group">
            <div className="time-select">
              <label>Block From</label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="time-dropdown"
              >
                {timeOptions.map((option) => (
                  <option key={`start-${option.value}`} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="time-select">
              <label>Block Until</label>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="time-dropdown"
              >
                {timeOptions.map((option) => (
                  <option key={`end-${option.value}`} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="days-select-group">
            <label>Block on days</label>
            <div className="days-dropdown-container">
              <button 
                type="button"
                className="days-dropdown-btn"
                onClick={() => setShowDaysDropdown(!showDaysDropdown)}
              >
                {getSelectedDaysText()}
                <span className="dropdown-arrow">{showDaysDropdown ? '▲' : '▼'}</span>
              </button>
              {showDaysDropdown && (
                <div className="days-dropdown-menu">
                  {DAYS_OF_WEEK.map((day) => (
                    <label key={day.value} className="day-checkbox-item">
                      <input
                        type="checkbox"
                        checked={selectedDays.includes(day.value)}
                        onChange={() => toggleDay(day.value)}
                      />
                      <span>{day.label}</span>
                    </label>
                  ))}
                  <div className="days-dropdown-actions">
                    <button type="button" onClick={() => setSelectedDays(ALL_DAYS)}>All</button>
                    <button type="button" onClick={() => setSelectedDays([])}>None</button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="form-actions">
            <button onClick={handleAddOrUpdateSite} className="add-btn">
              {editingUrl ? 'Update Site' : 'Add Site'}
            </button>
            <button onClick={handleCancelEdit} className="cancel-btn">
              Cancel
            </button>
          </div>
          {error && <p className="error-message">{error}</p>}
        </div>
      )}
      
      <div className="discipline-message-form">
        <div 
          className="accordion-header" 
          onClick={() => setShowDisciplineMessage(!showDisciplineMessage)}
        >
          <h2>Message to show</h2>
          <span className="dropdown-arrow">{showDisciplineMessage ? '▲' : '▼'}</span>
        </div>
        
        {showDisciplineMessage && (
          <div className="accordion-content">
            <textarea
              placeholder="Enter your discipline message..."
              value={disciplineMessage}
              onChange={(e) => setDisciplineMessage(e.target.value)}
              rows={3}
            />
            <button onClick={handleSaveMessage} className="save-btn">
              {messageSaved ? '✓ Saved' : 'Save Message'}
            </button>
          </div>
        )}
      </div>

      <div className="blocked-sites-list">
        <div 
          className="accordion-header" 
          onClick={() => setShowBlockedSites(!showBlockedSites)}
        >
          <h2>Blocked Sites ({blockedSites.length})</h2>
          <span className="dropdown-arrow">{showBlockedSites ? '▲' : '▼'}</span>
        </div>
        
        {showBlockedSites && (
          <div className="accordion-content">
            {blockedSites.length === 0 ? (
              <p className="empty-message">No sites blocked yet</p>
            ) : (
              <ul>
                {blockedSites.map((site) => (
                  <li key={site.url}>
                    <div className="site-info">
                      <span className="site-name">{site.url}</span>
                      <span className="site-time">
                        {formatTimeDisplay(site.startTime)} - {formatTimeDisplay(site.endTime)}
                      </span>
                      <span className="site-days">
                        {formatDaysDisplay(site.blockedDays)}
                      </span>
                    </div>
                    <div className="site-actions">
                      <button
                        onClick={() => handleEditSite(site)}
                        className="edit-btn"
                        title="Edit site"
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => handleRemoveSite(site.url)}
                        className="remove-btn"
                        title="Remove from blocked list"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
