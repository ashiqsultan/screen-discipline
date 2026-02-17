import { DAYS_OF_WEEK } from '@/utils/storage';
import { useBlockedSitesStore } from '../store/useBlockedSitesStore';
import './DayPicker.css';

const ALL_DAYS = DAYS_OF_WEEK.map(d => d.value);

export function DayPicker() {
  const { selectedDays, toggleDay, setSelectedDays } = useBlockedSitesStore();

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, dayValue: number) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggleDay(dayValue);
    }
  };

  const handleSelectAll = () => {
    setSelectedDays(ALL_DAYS);
  };

  const handleSelectNone = () => {
    setSelectedDays([]);
  };

  return (
    <div className="day-picker">
      <label className="day-picker-label">Block on days</label>
      <div className="day-pills-container" role="group" aria-label="Select days to block">
        {DAYS_OF_WEEK.map((day) => {
          const isSelected = selectedDays.includes(day.value);
          return (
            <button
              key={day.value}
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              tabIndex={0}
              className={`day-pill ${isSelected ? 'day-pill-selected' : ''}`}
              onClick={() => toggleDay(day.value)}
              onKeyDown={(e) => handleKeyDown(e, day.value)}
            >
              {day.label}
            </button>
          );
        })}
      </div>
      <div className="day-picker-actions">
        <button 
          type="button" 
          className="day-picker-action-btn"
          onClick={handleSelectAll}
        >
          Select All
        </button>
        <button 
          type="button" 
          className="day-picker-action-btn"
          onClick={handleSelectNone}
        >
          Clear All
        </button>
      </div>
    </div>
  );
}
