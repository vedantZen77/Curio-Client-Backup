/**
 * Background Script
 * Relays messages from Content Scripts to DevTools Panels.
 */

const connections = {};

chrome.runtime.onConnect.addListener((port) => {
    const extensionListener = (message, sender, sendResponse) => {
        // The original connection event has the tabId in the message
        if (message.name === "init") {
            connections[message.tabId] = port;
            return;
        }
    };

    port.onMessage.addListener(extensionListener);

    port.onDisconnect.addListener((port) => {
        port.onMessage.removeListener(extensionListener);

        const tabs = Object.keys(connections);
        for (let i = 0, len = tabs.length; i < len; i++) {
            if (connections[tabs[i]] === port) {
                delete connections[tabs[i]];
                break;
            }
        }
    });
});

// Receive message from content script and relay to devtools.
// Do not return true — we never call sendResponse(), so returning true would keep
// the message channel open and trigger "message channel closed before a response was received".
chrome.runtime.onMessage.addListener((request, sender) => {
    if (sender.tab) {
        const tabId = sender.tab.id;
        if (tabId in connections) {
            const payload = request.type === 'SlotSessionStart'
                ? { type: 'SlotSessionStart', tabId }
                : request;
            connections[tabId].postMessage(payload);
        }
    }
});
