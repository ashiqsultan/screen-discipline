import { useMemo } from 'react';
import { generateTimeOptions } from '@/utils/storage';
import { useBlockedSitesStore } from '../store/useBlockedSitesStore';
import { DayPicker } from './DayPicker';
import './BlockedSiteForm.css';

export function BlockedSiteForm() {
  const {
    showForm,
    editingUrl,
    inputUrl,
    startTime,
    endTime,
    error,
    setInputUrl,
    setStartTime,
    setEndTime,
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
      <DayPicker />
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
