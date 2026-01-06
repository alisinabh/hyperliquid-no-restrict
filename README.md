# Hyperliquid No Restrict

A Chrome/Chromium extension that intercepts and modifies API requests/responses for the Hyperliquid platform.

## What It Does

This extension automatically modifies specific API calls to bypass certain restrictions:

1. **Legal Check Bypass** (`/info` endpoint)
   - Intercepts requests with `type: "legalCheck"`
   - Sets `ipAllowed: true` in the response

2. **Frontend Flag Modification** (`/exchange` endpoint)
   - Intercepts requests with `isFrontend: true`
   - Changes it to `isFrontend: false` before sending

## Installation

### Chrome/Chromium/Edge/Brave

1. **Download or clone this repository**
   ```bash
   git clone <repository-url>
   cd hyper-no-restrict
   ```

2. **Open your browser's extension page**
   - Chrome: Navigate to `chrome://extensions/`
   - Edge: Navigate to `edge://extensions/`
   - Brave: Navigate to `brave://extensions/`

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**
   - Click "Load unpacked"
   - Select the `hyper-no-restrict` directory
   - The extension will be installed and activated immediately

5. **Verify installation**
   - You should see "Hyperliquid No Restrict" in your extensions list
   - No configuration needed - it works automatically!

## Usage

Once installed, the extension works transparently in the background:

- Navigate to any website that makes requests to `https://api-ui.hyperliquid.xyz`
- The extension will automatically intercept and modify relevant requests/responses
- Open Developer Tools Console (F12) to see modification logs:
  ```
  [Hyperliquid No Restrict] Interceptor installed successfully
  [Hyperliquid No Restrict] Modified /info legalCheck response
  [Hyperliquid No Restrict] Modifying /exchange request: isFrontend true -> false
  ```

## Project Structure

```
hyper-no-restrict/
├── manifest.json       # Extension configuration
├── content.js         # Injection script (runs in isolated context)
├── logger.js          # Logging utilities
├── utils.js           # Request/response manipulation utilities
└── interceptor.js     # Main interception logic with modifier map
```

## How It Works

1. **Content Script Injection**: `content.js` runs at document start and injects the necessary scripts into the page context
2. **Logger & Utils**: Helper modules provide logging and request/response manipulation functions
3. **Fetch Interception**: `interceptor.js` overrides the native `fetch` function to intercept API calls
4. **Modifier Map Pattern**: Each endpoint has its own modifier function that handles pre/post fetch transformations

## Development

### Adding New Modifiers

To intercept a new endpoint, add an entry to the `MODIFIERS` object in `interceptor.js`:

```javascript
const MODIFIERS = {
  "/your-endpoint": async (originalFetch, resource, config) => {
    // Pre-work: modify request if needed
    const requestBody = await parseRequestBody(resource, config);
    
    // Execute fetch
    const response = await originalFetch(resource, config);
    
    // Post-work: modify response if needed
    return response;
  },
};
```

### Reloading Changes

After making code changes:
1. Go to `chrome://extensions/`
2. Find "Hyperliquid No Restrict"
3. Click the reload icon (↻)

## Disclaimer

This extension is a proof-of-concept for educational purposes. Use responsibly and at your own risk.

## License

MIT
