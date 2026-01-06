/**
 * Content Script - Hyperliquid No Restrict Extension
 *
 * This content script runs in an isolated world separate from the page's JavaScript context.
 * Since we need to intercept fetch calls made by the page itself, we must inject our
 * interceptor script directly into the page context where it has access to the page's
 * native fetch function.
 *
 * Flow:
 * 1. This script runs at document_start (before page scripts load)
 * 2. It injects logger.js and utils.js first (dependencies)
 * 3. Then it injects interceptor.js which uses those utilities
 * 4. The interceptor runs in the page context with full access to window.fetch
 * 5. Script tags are removed after injection to keep the DOM clean
 */

(function () {
  "use strict";

  /**
   * Injects a script into the page context
   * @param {string} scriptName - The name of the script file to inject
   * @returns {Promise} Resolves when script is loaded
   */
  function injectScript(scriptName) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");

      // Get the URL of our bundled script
      script.src = chrome.runtime.getURL(scriptName);

      // Remove the script tag after it loads to keep DOM clean
      script.onload = function () {
        this.remove();
        resolve();
      };

      script.onerror = function () {
        this.remove();
        reject(new Error(`Failed to load ${scriptName}`));
      };

      // Inject into the document as early as possible
      const target = document.head || document.documentElement;
      target.appendChild(script);
    });
  }

  /**
   * Injects all required scripts in the correct order
   */
  async function injectAllScripts() {
    try {
      // Inject dependencies first
      await injectScript("logger.js");
      await injectScript("utils.js");

      // Then inject the main interceptor
      await injectScript("interceptor.js");
    } catch (error) {
      console.error("[Hyperliquid No Restrict] Failed to inject scripts:", error);
    }
  }

  // Execute injection immediately
  injectAllScripts();
})();
