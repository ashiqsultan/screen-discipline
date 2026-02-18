import {
  blockedSitesStorage,
  disciplineMessageStorage,
  isWithinTimeRange,
  isBlockedDay,
} from '@/utils/storage';

export default defineContentScript({
  matches: ['*://*/*'],
  async main() {
    const currentHostname = window.location.hostname.toLowerCase();

    // Check if current site should be blocked
    const checkAndBlock = async () => {
      const blockedSites = await blockedSitesStorage.getValue();
      const matchedSite = blockedSites.find((site) => {
        const normalizedSite = site.url.toLowerCase();
        // Match if the hostname contains the blocked site pattern
        return (
          currentHostname === normalizedSite ||
          currentHostname.endsWith('.' + normalizedSite)
        );
      });

      // Check if site matches, current time is within blocked time range, and current day is blocked
      if (matchedSite) {
        const blockedDays = matchedSite.blockedDays ?? [0, 1, 2, 3, 4, 5, 6]; // Default to all days for backward compatibility

        if (
          isBlockedDay(blockedDays) &&
          isWithinTimeRange(
            matchedSite.startTime,
            matchedSite.endTime,
            matchedSite.isAllDay,
          )
        ) {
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
          <title>Screen Discipline</title>
          <style>
            :root {
              --bg-color: #f8f9fa;
              --text-color: #212529;
              --accent-color: #6c757d;
            }
            /* Dark mode support */
            @media (prefers-color-scheme: dark) {
              :root {
                --bg-color: #121212;
                --text-color: #e0e0e0;
                --accent-color: #a0a0a0;
              }
            }
            body {
              margin: 0;
              padding: 0;
              height: 100vh;
              display: flex;
              justify-content: center;
              align-items: center;
              background-color: var(--bg-color);
              font-family:
                -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica,
                Arial, sans-serif;
              color: var(--text-color);
              text-align: center;
              transition: background-color 0.5s ease;
            }
            .container {
              max-width: 600px;
              padding: 2rem;
              animation: fadeIn 1.2s ease-out;
            }
            .message {
              font-size: 1.5rem;
              font-weight: 300;
              line-height: 1.6;
              letter-spacing: -0.01em;
              margin-bottom: 2rem;
            }
            .action-btn {
              background: none;
              border: 1px solid var(--accent-color);
              color: var(--accent-color);
              padding: 0.6rem 1.2rem;
              border-radius: 4px;
              cursor: pointer;
              text-decoration: none;
              font-size: 0.9rem;
              transition: all 0.3s ease;
            }
            .action-btn:hover {
              background-color: var(--accent-color);
              color: var(--bg-color);
            }
            @keyframes fadeIn {
              from {
                opacity: 0;
                transform: translateY(10px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <p class="message">${escapedMessage}</p>
          </div>
        </body>
      </html>`;
    };

    // Initial check
    await checkAndBlock();

    // Watch for changes to blocked sites list
    blockedSitesStorage.watch(async () => {
      await checkAndBlock();
    });
  },
});
