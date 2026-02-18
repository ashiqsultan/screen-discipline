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
    isAllDay,
    setInputUrl,
    setStartTime,
    setEndTime,
    setIsAllDay,
    handleAddNew,
    handleCancelEdit,
    handleAddOrUpdateSite,
  } = useBlockedSitesStore();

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
      <div className="all-day-checkbox">
        <label>
          <input
            type="checkbox"
            checked={isAllDay}
            onChange={(e) => setIsAllDay(e.target.checked)}
          />
          <span>Block all day</span>
        </label>
      </div>
      <div className="time-range-group">
        <div className="time-select">
          <label>Block From</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            disabled={isAllDay}
          />
        </div>
        <div className="time-select">
          <label>Block Until</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            disabled={isAllDay}
          />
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
