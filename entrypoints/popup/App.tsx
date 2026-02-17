import { useState, useEffect } from 'react';
import { blockedSitesStorage, disciplineMessageStorage } from '@/utils/storage';
import './App.css';

// URL validation regex - matches domain names with optional protocol
const URL_REGEX = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/[\w.-]*)*\/?$/i;

function App() {
  const [inputUrl, setInputUrl] = useState('');
  const [blockedSites, setBlockedSites] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [disciplineMessage, setDisciplineMessage] = useState('');
  const [messageSaved, setMessageSaved] = useState(false);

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

  const handleAddSite = async () => {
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

    if (blockedSites.includes(normalizedUrl)) {
      setError('This site is already in the blocked list');
      return;
    }

    const newBlockedSites = [...blockedSites, normalizedUrl];
    await blockedSitesStorage.setValue(newBlockedSites);
    setInputUrl('');
    setError('');
  };

  const handleRemoveSite = async (siteToRemove: string) => {
    const newBlockedSites = blockedSites.filter((site) => site !== siteToRemove);
    await blockedSitesStorage.setValue(newBlockedSites);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddSite();
    }
  };

  const handleSaveMessage = async () => {
    await disciplineMessageStorage.setValue(disciplineMessage);
    setMessageSaved(true);
    setTimeout(() => setMessageSaved(false), 2000);
  };

  return (
    <div className="container">
      <h1>Screen Time Discipline</h1>

      <div className="discipline-message-form">
        <h2>Discipline Message</h2>
        <p className="form-description">This message will be shown when visiting blocked sites</p>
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
      
      <div className="add-site-form">
        <h2>Block a Website</h2>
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
          />
          <button onClick={handleAddSite} className="add-btn">
            Add
          </button>
        </div>
        {error && <p className="error-message">{error}</p>}
      </div>

      <div className="blocked-sites-list">
        <h2>Blocked Sites ({blockedSites.length})</h2>
        {blockedSites.length === 0 ? (
          <p className="empty-message">No sites blocked yet</p>
        ) : (
          <ul>
            {blockedSites.map((site) => (
              <li key={site}>
                <span className="site-name">{site}</span>
                <button
                  onClick={() => handleRemoveSite(site)}
                  className="remove-btn"
                  title="Remove from blocked list"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
