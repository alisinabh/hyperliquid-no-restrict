/**
 * Hyperliquid API Interceptor
 *
 * This script intercepts fetch calls to the Hyperliquid API using a modifier map pattern.
 * Each endpoint can have its own modifier function that handles request/response transformations.
 */

(function () {
  "use strict";

  // Import utilities from constants
  const { log, logError } = HyperliquidLogger;
  const {
    parseRequestBody,
    createModifiedRequest,
    createModifiedResponse,
    extractPath,
    extractUrl,
  } = HyperliquidUtils;

  // =============================================================================
  // CONSTANTS
  // =============================================================================

  const API_BASE_URL = "https://api-ui.hyperliquid.xyz";

  // =============================================================================
  // ENDPOINT MODIFIERS
  // =============================================================================

  /**
   * Modifier map: each key is a URL path, each value is a modifier function
   *
   * Modifier function signature:
   * @param {Function} originalFetch - The original fetch function
   * @param {string|Request} resource - The fetch resource parameter
   * @param {RequestInit} config - The fetch config parameter
   * @returns {Promise<Response>} The (potentially modified) response
   */
  const MODIFIERS = {
    /**
     * /info endpoint modifier
     * Modifies legalCheck responses to set restrictions: o
     */
    "/info": async (originalFetch, resource, config) => {
      const requestBody = await parseRequestBody(resource, config);

      // Execute the original fetch
      const response = await originalFetch(resource, config);

      // Check if this is a legalCheck request
      if (requestBody && requestBody.type === "legalCheck") {
        try {
          const clonedResponse = response.clone();
          const originalData = await clonedResponse.json();

          // Modify the response to bypass IP restrictions
          const modifiedData = {
            ...originalData,
            restrictions: "o",
          };

          log("Modified /info legalCheck response", modifiedData);
          return createModifiedResponse(response, modifiedData);
        } catch (error) {
          logError("Failed to modify /info response", error);
          return response;
        }
      }

      return response;
    },

    /**
     * /exchange endpoint modifier
     * Modifies isFrontend: true -> false in request body
     */
    "/exchange": async (originalFetch, resource, config) => {
      const requestBody = await parseRequestBody(resource, config);

      // Check if we need to modify the request
      if (requestBody && requestBody.isFrontend === true) {
        log("Modifying /exchange request: isFrontend true -> false");

        requestBody.isFrontend = false;
        const [modifiedResource, modifiedConfig] = createModifiedRequest(
          resource,
          config,
          requestBody,
        );

        // Execute fetch with modified request
        return await originalFetch(modifiedResource, modifiedConfig);
      }

      // Execute fetch with original request
      return await originalFetch(resource, config);
    },
  };

  // =============================================================================
  // MAIN INTERCEPTOR
  // =============================================================================

  /**
   * Main fetch interceptor
   * Checks if the URL matches our base URL and if we have a modifier for the path
   */
  function installInterceptor() {
    const originalFetch = window.fetch;

    window.fetch = async function (...args) {
      const [resource, config] = args;

      // Extract URL from resource
      const url = extractUrl(resource);

      // Check if this URL matches our base URL
      const path = extractPath(url, API_BASE_URL);

      // If we have a modifier for this path, use it
      if (path && MODIFIERS[path]) {
        return await MODIFIERS[path](originalFetch.bind(this), resource, config);
      }

      // No modifier found, execute original fetch
      return await originalFetch.apply(this, args);
    };

    log("Interceptor installed successfully");
  }

  // =============================================================================
  // INITIALIZATION
  // =============================================================================

  installInterceptor();
})();
