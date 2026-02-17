import { useBlockedSitesStore } from '../store/useBlockedSitesStore';
import './DisciplineMessageForm.css';

export function DisciplineMessageForm() {
  const {
    disciplineMessage,
    setDisciplineMessage,
    messageSaved,
    showDisciplineMessage,
    setShowDisciplineMessage,
    handleSaveMessage,
  } = useBlockedSitesStore();

  return (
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
  );
}
