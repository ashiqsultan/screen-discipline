import { blockedSitesStorage, disciplineMessageStorage, isWithinTimeRange, isBlockedDay } from '@/utils/storage';

export default defineContentScript({
  matches: ['*://*/*'],
  async main() {
    const currentHostname = window.location.hostname.toLowerCase();
    
    // Check if current site should be blocked
    const checkAndBlock = async () => {
      const blockedSites = await blockedSitesStorage.getValue();
      const matchedSite = blockedSites.find(site => {
        const normalizedSite = site.url.toLowerCase();
        // Match if the hostname contains the blocked site pattern
        return currentHostname === normalizedSite || 
               currentHostname.endsWith('.' + normalizedSite);
      });
      
      // Check if site matches, current time is within blocked time range, and current day is blocked
      if (matchedSite) {
        const blockedDays = matchedSite.blockedDays ?? [0, 1, 2, 3, 4, 5, 6]; // Default to all days for backward compatibility
        
        if (isBlockedDay(blockedDays) && isWithinTimeRange(matchedSite.startTime, matchedSite.endTime, matchedSite.isAllDay)) {
          const message = await disciplineMessageStorage.getValue();
          showBlockedMessage(message);
        }
      }
    };
    
    // Show the blocked message
    const showBlockedMessage = (disciplineMessage: string) => {
      // Escape HTML to prevent XSS
      const escapeHtml = (text: string) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
      };
      
      const escapedMessage = escapeHtml(disciplineMessage);
      
      document.documentElement.innerHTML = `
        <html>
          <head>
            <title>Site Blocked</title>
            <style>
              * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
              }
              body {
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
              }
              .container {
                text-align: center;
                padding: 40px;
                max-width: 600px;
              }
              h1 {
                color: #e94560;
                font-size: 3rem;
                margin-bottom: 20px;
                text-transform: uppercase;
                letter-spacing: 2px;
              }
              p {
                color: #eee;
                font-size: 1.2rem;
                opacity: 0.8;
                line-height: 1.6;
                white-space: pre-wrap;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Control Your Self</h1>
              <p>${escapedMessage}</p>
            </div>
          </body>
        </html>
      `;
    };
    
    // Initial check
    await checkAndBlock();
    
    // Watch for changes to blocked sites list
    blockedSitesStorage.watch(async () => {
      await checkAndBlock();
    });
  },
});
