// Interceptor script that runs in the page context
// Intercepts fetch calls to the Hyperliquid API and modifies legalCheck responses

(function () {
  "use strict";

  const TARGET_INFO_URL = "https://api-ui.hyperliquid.xyz/info";
  const TARGET_EXCHANGE_URL = "https://api-ui.hyperliquid.xyz/exchange";

  // Store the original fetch function
  const originalFetch = window.fetch;

  // Override the global fetch function
  window.fetch = async function (...args) {
    let [resource, config] = args;

    // Get the URL being requested
    let url = "";
    if (typeof resource === "string") {
      url = resource;
    } else if (resource instanceof Request) {
      url = resource.url;
    }

    // Check if this is a request to /exchange endpoint and modify the request body
    if (url === TARGET_EXCHANGE_URL) {
      let requestBody = null;

      // Extract and parse the request body
      if (config && config.body) {
        try {
          requestBody = typeof config.body === "string" ? JSON.parse(config.body) : config.body;
        } catch (e) {
          // If parsing fails, continue without modification
        }
      } else if (resource instanceof Request) {
        try {
          const clonedRequest = resource.clone();
          const bodyText = await clonedRequest.text();
          requestBody = JSON.parse(bodyText);
        } catch (e) {
          // If parsing fails, continue without modification
        }
      }

      // If we found isFrontend: true, modify it to false
      if (requestBody && requestBody.isFrontend === true) {
        requestBody.isFrontend = false;

        console.log("[Hyperliquid No Restrict] Modified exchange request: isFrontend set to false");

        // Rebuild the request with modified body
        if (typeof resource === "string") {
          config = config || {};
          config.body = JSON.stringify(requestBody);
          args = [resource, config];
        } else if (resource instanceof Request) {
          // Create a new Request with the modified body
          const newRequest = new Request(resource, {
            body: JSON.stringify(requestBody),
          });
          args = [newRequest, config];
        }
      }
    }

    // Call the original fetch with potentially modified args
    const response = await originalFetch.apply(this, args);

    // Check if this is a request to our target /info URL for response modification
    if (url === TARGET_INFO_URL) {
      // Try to check if the request body contains type: "legalCheck"
      let shouldIntercept = false;

      // Check the request body if it exists
      if (config && config.body) {
        try {
          const body = typeof config.body === "string" ? JSON.parse(config.body) : config.body;
          if (body.type === "legalCheck") {
            shouldIntercept = true;
          }
        } catch (e) {
          // If parsing fails, continue without interception
        }
      } else if (resource instanceof Request) {
        try {
          const clonedRequest = resource.clone();
          const body = await clonedRequest.text();
          const parsedBody = JSON.parse(body);
          if (parsedBody.type === "legalCheck") {
            shouldIntercept = true;
          }
        } catch (e) {
          // If parsing fails, continue without interception
        }
      }

      // If this is a legalCheck request, modify the response
      if (shouldIntercept) {
        // Clone the response so we can read and modify it
        const clonedResponse = response.clone();

        try {
          const originalData = await clonedResponse.json();

          // Modify the response data to bypass restrictions
          const modifiedData = {
            ...originalData,
            ipAllowed: true,
            acceptedTerms: true,
            userAllowed: true,
          };

          console.log("[Hyperliquid No Restrict] Modified legalCheck response:", modifiedData);

          // Create a new response with the modified data
          return new Response(JSON.stringify(modifiedData), {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers,
          });
        } catch (e) {
          console.error("[Hyperliquid No Restrict] Failed to modify response:", e);
          // Return the original response if modification fails
          return response;
        }
      }
    }

    // Return the unmodified response for all other requests
    return response;
  };

  console.log("[Hyperliquid No Restrict] Interceptor installed");
})();
