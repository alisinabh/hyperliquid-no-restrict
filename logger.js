/**
 * Logger Utility
 *
 * Provides centralized logging functionality for the Hyperliquid No Restrict extension.
 * All log messages are prefixed with a consistent identifier for easy filtering in console.
 */

const HyperliquidLogger = (function () {
  "use strict";

  const LOG_PREFIX = "[Hyperliquid No Restrict]";

  /**
   * Logs an informational message with the extension prefix
   * @param {string} message - The message to log
   * @param {*} data - Optional data to log
   */
  function log(message, data = null) {
    if (data !== null) {
      console.log(`${LOG_PREFIX} ${message}`, data);
    } else {
      console.log(`${LOG_PREFIX} ${message}`);
    }
  }

  /**
   * Logs an error message with the extension prefix
   * @param {string} message - The error message
   * @param {Error} error - The error object
   */
  function logError(message, error) {
    console.error(`${LOG_PREFIX} ${message}`, error);
  }

  /**
   * Logs a warning message with the extension prefix
   * @param {string} message - The warning message
   * @param {*} data - Optional data to log
   */
  function logWarning(message, data = null) {
    if (data !== null) {
      console.warn(`${LOG_PREFIX} ${message}`, data);
    } else {
      console.warn(`${LOG_PREFIX} ${message}`);
    }
  }

  /**
   * Logs a debug message with the extension prefix
   * Only logs if debug mode is enabled
   * @param {string} message - The debug message
   * @param {*} data - Optional data to log
   */
  function logDebug(message, data = null) {
    // Debug logging can be enabled/disabled via a flag if needed
    if (data !== null) {
      console.debug(`${LOG_PREFIX} [DEBUG] ${message}`, data);
    } else {
      console.debug(`${LOG_PREFIX} [DEBUG] ${message}`);
    }
  }

  // Return logger object
  return {
    log,
    logError,
    logWarning,
    logDebug,
  };
})();
