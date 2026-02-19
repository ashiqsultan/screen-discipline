import { useBlockedSitesStore } from '../store/useBlockedSitesStore';
import { DayPicker } from './DayPicker';
import { TimeRangeSlider } from './TimeRangeSlider';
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
    isEveryDay,
    setInputUrl,
    setStartTime,
    setEndTime,
    setIsAllDay,
    setIsEveryDay,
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
      <button onClick={handleAddNew} className="add-new-btn">
        + Add New Site
      </button>
    );
  }

  return (
    <div className="add-site-form">
      <p>{editingUrl ? 'Edit Website' : 'Block a Website'}</p>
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
      {!isAllDay && (
        <TimeRangeSlider
          startTime={startTime}
          endTime={endTime}
          onStartTimeChange={setStartTime}
          onEndTimeChange={setEndTime}
          disabled={isAllDay}
        />
      )}
      <div className="all-day-checkbox">
        <label>
          <input
            type="checkbox"
            checked={isEveryDay}
            onChange={(e) => setIsEveryDay(e.target.checked)}
          />
          <span>Every day</span>
        </label>
      </div>
      {!isEveryDay && <DayPicker />}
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
