import { blockedSitesStorage } from '@/utils/storage';

export default defineContentScript({
  matches: ['*://*/*'],
  async main() {
    const currentHostname = window.location.hostname.toLowerCase();
    
    // Check if current site should be blocked
    const checkAndBlock = async () => {
      const blockedSites = await blockedSitesStorage.getValue();
      const isBlocked = blockedSites.some(site => {
        const normalizedSite = site.toLowerCase();
        // Match if the hostname contains the blocked site pattern
        return currentHostname === normalizedSite || 
               currentHostname.endsWith('.' + normalizedSite);
      });
      
      if (isBlocked) {
        showBlockedMessage();
      }
    };
    
    // Show the blocked message
    const showBlockedMessage = () => {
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
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Control Your Self</h1>
              <p>This site has been blocked to help you stay focused.</p>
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
