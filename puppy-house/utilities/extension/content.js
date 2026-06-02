/**
 * Content Script (Runs in the isolated extension world)
 * 1. Injects a script tag into the MAIN page to hook into __msgBridge.
 * 2. Listens for window.postMessage events from that injected script.
 * 3. Relays those messages securely to the extension's background script.
 */

// Tell the panel this tab (re)loaded so it can clear previous messages
try {
  chrome.runtime.sendMessage({ type: 'SlotSessionStart' });
} catch (e) { /* ignore */ }

// The page bridge now runs as a MAIN-world content script from manifest.json.
// Listen for bridge events in our isolated extension context and relay them.
window.addEventListener('message', function (event) {
    // We only accept our specific format (source check relaxed for cross-origin iframes)
    if (!event.data || event.data.source !== 'slot-logger-bridge') {
        return;
    }

    // Relay to the background script which connects to the DevTools panel
    try {
        chrome.runtime.sendMessage({
            type: 'SlotMsgCaptured',
            detail: event.data.payload
        });
    } catch (err) {
        // If DevTools isn't open, this might throw, which is fine to ignore.
    }
});
