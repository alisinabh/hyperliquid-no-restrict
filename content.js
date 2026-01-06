// Content script that injects the interceptor into the page context
// This is necessary because content scripts run in an isolated world and
// cannot intercept fetch/XMLHttpRequest calls made by the page itself

(function() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('interceptor.js');
  script.onload = function() {
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);
})();
