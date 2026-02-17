import { useMemo } from 'react';
import { generateTimeOptions, DAYS_OF_WEEK } from '@/utils/storage';
import { useBlockedSitesStore, getSelectedDaysText } from '../store/useBlockedSitesStore';
import './BlockedSiteForm.css';

const ALL_DAYS = DAYS_OF_WEEK.map(d => d.value);

export function BlockedSiteForm() {
  const {
    showForm,
    editingUrl,
    inputUrl,
    startTime,
    endTime,
    selectedDays,
    showDaysDropdown,
    error,
    setInputUrl,
    setStartTime,
    setEndTime,
    setSelectedDays,
    toggleDay,
    setShowDaysDropdown,
    handleAddNew,
    handleCancelEdit,
    handleAddOrUpdateSite,
  } = useBlockedSitesStore();

  const timeOptions = useMemo(() => generateTimeOptions(), []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddOrUpdateSite();
    }
  };

  if (!showForm) {
    return (
      <div className="add-new-section">
        <button onClick={handleAddNew} className="add-new-btn">
          + Add New Site
        </button>
      </div>
    );
  }

  return (
    <div className="add-site-form">
      <h2>{editingUrl ? 'Edit Website' : 'Block a Website'}</h2>
      <div className="input-group">
        <input
          type="text"
          placeholder="Enter website URL (e.g., example.com)"
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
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
            {getSelectedDaysText(selectedDays)}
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
  );
}
