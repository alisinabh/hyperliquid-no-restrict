/**
 * Utility Functions
 *
 * Provides common utility functions for request/response manipulation
 * used throughout the Hyperliquid No Restrict extension.
 */

const HyperliquidUtils = (function () {
  "use strict";

  /**
   * Parses a request body into a JSON object
   * @param {string|Request} resource - The fetch resource parameter
   * @param {RequestInit} config - The fetch config parameter
   * @returns {Promise<Object|null>} Parsed JSON object or null if parsing fails
   */
  async function parseRequestBody(resource, config) {
    try {
      if (config && config.body) {
        if (typeof config.body === "string") {
          return JSON.parse(config.body);
        }
        return config.body;
      }

      if (resource instanceof Request) {
        const clonedRequest = resource.clone();
        const bodyText = await clonedRequest.text();
        if (bodyText) {
          return JSON.parse(bodyText);
        }
      }
    } catch (error) {
      // Silent fail - not all requests have JSON bodies
    }

    return null;
  }

  /**
   * Creates a new fetch call with a modified request body
   * @param {string|Request} resource - The original fetch resource
   * @param {RequestInit} config - The original fetch config
   * @param {Object} modifiedBody - The new body object
   * @returns {Array} New [resource, config] arguments for fetch
   */
  function createModifiedRequest(resource, config, modifiedBody) {
    const bodyString = JSON.stringify(modifiedBody);

    if (typeof resource === "string") {
      return [resource, { ...config, body: bodyString }];
    }

    if (resource instanceof Request) {
      const newRequest = new Request(resource, { body: bodyString });
      return [newRequest, config];
    }

    return [resource, config];
  }

  /**
   * Creates a modified Response object with new JSON data
   * @param {Response} originalResponse - The original response
   * @param {Object} modifiedData - The new data object
   * @returns {Response} New Response object
   */
  function createModifiedResponse(originalResponse, modifiedData) {
    return new Response(JSON.stringify(modifiedData), {
      status: originalResponse.status,
      statusText: originalResponse.statusText,
      headers: originalResponse.headers,
    });
  }

  /**
   * Extracts the path from a URL if it starts with the given base URL
   * @param {string} url - The full URL
   * @param {string} baseUrl - The base URL to match against
   * @returns {string|null} The path if URL matches base, null otherwise
   */
  function extractPath(url, baseUrl) {
    if (url.startsWith(baseUrl)) {
      return url.substring(baseUrl.length);
    }
    return null;
  }

  /**
   * Extracts the URL from a fetch resource parameter
   * @param {string|Request} resource - The fetch resource parameter
   * @returns {string} The extracted URL
   */
  function extractUrl(resource) {
    if (typeof resource === "string") {
      return resource;
    }
    if (resource instanceof Request) {
      return resource.url;
    }
    return "";
  }

  // Return utility functions
  return {
    parseRequestBody,
    createModifiedRequest,
    createModifiedResponse,
    extractPath,
    extractUrl,
  };
})();
