/**
 * Page-context bridge (runs in the page, not the extension isolated world).
 * Provides `window.__msgBridge` and forwards payloads to the content script via `window.postMessage`.
 */
(() => {
  function safeClone(parcel) {
    try {
      return structuredSafeClone(parcel);
    } catch (e) {
      try {
        return JSON.parse(JSON.stringify(parcel));
      } catch (inner) {
        return fallbackDescribe(parcel);
      }
    }
  }

  function structuredSafeClone(value, depth = 0, seen = new WeakMap()) {
    if (value === null || value === undefined) return value;
    if (depth > 8) return '[MaxDepth]';
    const t = typeof value;
    if (t === 'string' || t === 'number' || t === 'boolean') return value;
    if (t === 'bigint') return value.toString();
    if (t === 'function') return `[Function ${value.name || 'anonymous'}]`;
    if (t !== 'object') return String(value);
    if (seen.has(value)) return '[Circular]';
    seen.set(value, true);

    if (value instanceof Date) return value.toISOString();
    if (value instanceof Error) return { name: value.name, message: value.message, stack: value.stack };
    if (Array.isArray(value)) {
      return value.map((item) => structuredSafeClone(item, depth + 1, seen));
    }
    if (value instanceof Map) {
      return Array.from(value.entries()).map(([k, v]) => [
        structuredSafeClone(k, depth + 1, seen),
        structuredSafeClone(v, depth + 1, seen),
      ]);
    }
    if (value instanceof Set) {
      return Array.from(value.values()).map((item) => structuredSafeClone(item, depth + 1, seen));
    }

    const out = {};
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      out[key] = structuredSafeClone(value[key], depth + 1, seen);
    }
    return out;
  }

  function fallbackDescribe(value) {
    try {
      if (value && typeof value === 'object') {
        return {
          __type: value.constructor?.name || 'Object',
          __keys: Object.keys(value),
          __string: Object.prototype.toString.call(value),
        };
      }
      return String(value);
    } catch (e) {
      return '[Unserializable]';
    }
  }

  // Public hook that the game/patches can call. The extension listens for these via window.postMessage.
  window.__msgBridge = function (code, parcel, fromName) {
    window.postMessage(
      {
        source: 'slot-logger-bridge',
        payload: {
          ts: Date.now(),
          code: String(code ?? ''),
          parcel: safeClone(parcel),
          from: fromName || null,
        },
      },
      '*',
    );
  };

  /**
   * Runtime hook for Zen engine builds.
   * If `window.Zen.MessagePublisher` exists, wrap `post` and `postPriority` to emit to __msgBridge.
   *
   * This avoids hardcoding/modifying `src/Zen/src/singletons/messagePublisher.ts`.
   */
  function tryHookZenMessagePublisher() {
    const Zen = window.Zen;
    if (!Zen) return false;

    const MP = Zen.MessagePublisher;
    if (!MP) return false;

    // prevent double-hooking
    if (MP.__slotLoggerHooked) return true;

    const wrap = (methodName) => {
      const orig = MP[methodName];
      if (typeof orig !== 'function') return;
      MP[methodName] = function (...args) {
        try {
          const message = args[0];
          const code = message?.code ?? '(unknown)';
          const parcel = message?.parcel;
          const fromName = message?.from?.constructor?.name ?? null;
          window.__msgBridge(code, parcel, fromName);
        } catch (e) {
          // ignore bridge failures (never break game flow)
        }
        return orig.apply(this, args);
      };
    };

    wrap('post');
    wrap('postPriority');

    MP.__slotLoggerHooked = true;
    return true;
  }

  // Games may initialize Zen after document_start; retry briefly.
  let tries = 0;
  const maxTries = 200; // ~20s at 100ms
  const t = setInterval(() => {
    tries++;
    if (tryHookZenMessagePublisher() || tries >= maxTries) {
      clearInterval(t);
    }
  }, 100);
})();
