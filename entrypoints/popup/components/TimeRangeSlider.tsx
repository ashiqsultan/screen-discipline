import { useCallback, useMemo } from 'react';
import './TimeRangeSlider.css';

interface TimeRangeSliderProps {
  startTime: string; // "HH:MM" 24-hour format
  endTime: string;   // "HH:MM" 24-hour format
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  disabled?: boolean;
}

// 1440 slots: 00:00, 00:01, 00:02, ..., 23:59
const MIN_SLOT = 0;
const MAX_SLOT = 1439; // 23 * 60 + 59

/** Convert a slider slot (0–1439) to "HH:MM" 24-hour string */
const slotToTimeString = (slot: number): string => {
  const hours = Math.floor(slot / 60);
  const minutes = slot % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
};

/** Convert "HH:MM" string to the corresponding slider slot */
const timeStringToSlot = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  const slot = h * 60 + m;
  return Math.min(Math.max(slot, MIN_SLOT), MAX_SLOT);
};

/** Format a slot to a human-readable 12-hour label */
const slotToDisplayLabel = (slot: number): string => {
  const hours24 = Math.floor(slot / 60);
  const minutes = slot % 60;
  const amPm = hours24 < 12 ? 'AM' : 'PM';
  const hours12 = hours24 === 0 ? 12 : hours24 > 12 ? hours24 - 12 : hours24;
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${amPm}`;
};

export function TimeRangeSlider({
  startTime,
  endTime,
  onStartTimeChange,
  onEndTimeChange,
  disabled = false,
}: TimeRangeSliderProps) {
  const startSlot = useMemo(() => timeStringToSlot(startTime), [startTime]);
  const endSlot = useMemo(() => timeStringToSlot(endTime), [endTime]);

  const handleStartChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newSlot = Number(e.target.value);
      onStartTimeChange(slotToTimeString(newSlot));
    },
    [onStartTimeChange],
  );

  const handleEndChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newSlot = Number(e.target.value);
      onEndTimeChange(slotToTimeString(newSlot));
    },
    [onEndTimeChange],
  );

  // Calculate filled track percentages
  const startPct = (startSlot / MAX_SLOT) * 100;
  const endPct = (endSlot / MAX_SLOT) * 100;

  // Build a gradient that highlights the selected range
  const trackBackground =
    startSlot <= endSlot
      ? `linear-gradient(to right,
          var(--slider-track-bg) ${startPct}%,
          var(--slider-range-bg) ${startPct}%,
          var(--slider-range-bg) ${endPct}%,
          var(--slider-track-bg) ${endPct}%)`
      : // Overnight range: highlight wraps around
        `linear-gradient(to right,
          var(--slider-range-bg) ${endPct}%,
          var(--slider-track-bg) ${endPct}%,
          var(--slider-track-bg) ${startPct}%,
          var(--slider-range-bg) ${startPct}%)`;

  return (
    <div className={`time-range-slider ${disabled ? 'time-range-slider--disabled' : ''}`}>
      <div className="time-range-slider__labels">
        <span className="time-range-slider__label">
          <strong>From:</strong> {slotToDisplayLabel(startSlot)}
        </span>
        <span className="time-range-slider__label">
          <strong>Until:</strong> {slotToDisplayLabel(endSlot)}
        </span>
      </div>

      <div className="time-range-slider__track-container">
        {/* Shared background track */}
        <div
          className="time-range-slider__track"
          style={{ background: disabled ? undefined : 'var(--slider-range-bg)' }}
        />

        {/* Start thumb */}
        <input
          type="range"
          className="time-range-slider__input time-range-slider__input--start"
          min={MIN_SLOT}
          max={MAX_SLOT}
          step={1}
          value={startSlot}
          onChange={handleStartChange}
          disabled={disabled}
          aria-label="Block start time"
        />

        {/* End thumb */}
        <input
          type="range"
          className="time-range-slider__input time-range-slider__input--end"
          min={MIN_SLOT}
          max={MAX_SLOT}
          step={1}
          value={endSlot}
          onChange={handleEndChange}
          disabled={disabled}
          aria-label="Block end time"
        />
      </div>

      <div className="time-range-slider__bounds">
        <span>12:00 AM</span>
        <span>11:59 PM</span>
      </div>
    </div>
  );
}
