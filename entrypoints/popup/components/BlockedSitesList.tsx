import { useBlockedSitesStore, formatTimeDisplay, formatDaysDisplay } from '../store/useBlockedSitesStore';
import './BlockedSitesList.css';

export function BlockedSitesList() {
  const {
    blockedSites,
    showBlockedSites,
    setShowBlockedSites,
    handleEditSite,
    handleRemoveSite,
  } = useBlockedSitesStore();

  return (
    <div className="blocked-sites-list">
      <div 
        className="accordion-header" 
        onClick={() => setShowBlockedSites(!showBlockedSites)}
      >
        <p>Blocked Sites ({blockedSites.length})</p>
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
                      {site.isAllDay 
                        ? 'All Day' 
                        : `${formatTimeDisplay(site.startTime)} - ${formatTimeDisplay(site.endTime)}`
                      }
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
  );
}
