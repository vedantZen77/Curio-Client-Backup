// ─────────────────────── State ───────────────────────
const MAX_ROWS = 2000;
const RENDER_CHUNK_SIZE = 250;

let allMessages = [];
let paused = false;
let pauseBuffer = [];
let autoScroll = true;
let sortMode = 'time';
let searchText = '';
let activeNs = new Set();
let expandedRow = null;
let filteredCount = 0;
let nsRenderTimer = null;
let rerenderRaf = null;
let groupSimilar = false;
let onlyWithData = false;
let importantOnly = false;
let renderJobId = 0;
/** When non-empty, log shows only rows whose `code` matches one of these strings (from AI reply). */
const aiPinnedCodes = new Set();
const nsCounts = new Map(); // ns -> count
const groupCounts = new Map(); // group -> count
const groupToNs = new Map(); // group -> Set<ns>
const expandedGroups = new Set(); // group keys expanded in sidebar

// ─────────────────────── DOM ───────────────────────
const $logBody = document.getElementById('log-body');
const $logViewport = document.getElementById('log-viewport');
const $emptyState = document.getElementById('empty-state');
const $logTable = document.getElementById('log-table');

const $search = document.getElementById('msg-search');
const $nsSearch = document.getElementById('ns-search');
const $sortSel = document.getElementById('sort-select');
const $nsList = document.getElementById('ns-list');
const $groupSimilar = document.getElementById('group-similar');
const $onlyWithData = document.getElementById('only-with-data');
const $importantOnly = document.getElementById('important-only');
const $renderHint = document.getElementById('render-hint');

const $cntFiltered = document.getElementById('cnt-filtered');
const $cntTotal = document.getElementById('cnt-total');
const $sbBuffer = document.getElementById('sb-buffer');

const $btnPause = document.getElementById('btn-pause');
const $btnClear = document.getElementById('btn-clear');
const $btnScroll = document.getElementById('btn-scroll-lock');
const $pauseOverlay = document.getElementById('pause-overlay');

const $sidebar = document.getElementById('sidebar');
const $btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
const $btnExpandSidebar = document.getElementById('btn-expand-sidebar');

const $btnToolbarExport = document.getElementById('btn-toolbar-export');
const $btnToolbarAi = document.getElementById('btn-toolbar-ai');
const $toolbarToast = document.getElementById('toolbar-toast');
const $aiFilterBanner = document.getElementById('ai-filter-banner');
const $aiFilterCount = document.getElementById('ai-filter-count');
const $aiFilterCodes = document.getElementById('ai-filter-codes');
const $btnAiFilterClear = document.getElementById('btn-ai-filter-clear');

const $aiDrawer = document.getElementById('ai-drawer');
const $aiDrawerBackdrop = document.getElementById('ai-drawer-backdrop');
const $btnAiDrawerClose = document.getElementById('btn-ai-drawer-close');
const $aiChatMessages = document.getElementById('ai-chat-messages');
const $aiChatInput = document.getElementById('ai-chat-input');
const $btnAiChatSend = document.getElementById('btn-ai-chat-send');
const $aiChatStatus = document.getElementById('ai-chat-status');
const $btnAiCopyLog = document.getElementById('btn-ai-copy-log');

const $aiProvider = document.getElementById('ai-provider');
const $geminiSettings = document.getElementById('gemini-settings');
const $ollamaSettings = document.getElementById('ollama-settings');
const $geminiApiKey = document.getElementById('gemini-api-key');
const $geminiModel = document.getElementById('gemini-model');
const $ollamaUrl = document.getElementById('ollama-url');
const $ollamaModel = document.getElementById('ollama-model');

const LS_OLLAMA_URL = 'slotLogger.ollamaUrl';
const LS_OLLAMA_MODEL = 'slotLogger.ollamaModel';
const LS_GEMINI_KEY = 'slotLogger.geminiApiKey';
const LS_GEMINI_MODEL = 'slotLogger.geminiModel';
const LS_AI_PROVIDER = 'slotLogger.aiProvider';
const GEMINI_DEFAULT_MODEL = 'gemini-2.5-flash-lite';
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models';

// ─────────────────────── Chrome Comms ───────────────────────
const backgroundPageConnection = chrome.runtime.connect({
  name: "devtools-page"
});

backgroundPageConnection.postMessage({
  name: 'init',
  tabId: chrome.devtools.inspectedWindow.tabId
});

const $statusTag = document.getElementById('status-tag');
let hasReceivedMessage = false;

function clearSessionState() {
  allMessages = [];
  pauseBuffer = [];
  expandedRow = null;
  activeNs.clear();
  nsCounts.clear();
  groupCounts.clear();
  groupToNs.clear();
  expandedGroups.clear();
  hasReceivedMessage = false;

  $logBody.innerHTML = '';
  $logTable.style.display = 'none';
  $emptyState.style.display = '';
  $cntTotal.textContent = '0';
  $cntFiltered.textContent = '0';
  filteredCount = 0;
  aiPinnedCodes.clear();
  updateAiFilterBanner();
  renderJobId += 1;
  $renderHint.classList.add('hidden');
  $sbBuffer.textContent = '0';
  if ($statusTag) {
    $statusTag.textContent = 'Waiting for Game...';
    $statusTag.classList.remove('active');
  }
  renderNsList();
}

function handleCapturedMessage(message) {
  if (!message) return;
  if (message.type === 'SlotSessionStart') {
    const inspectedTabId = chrome.devtools?.inspectedWindow?.tabId;
    if (inspectedTabId != null && message.tabId !== inspectedTabId) return;
    clearSessionState();
    return;
  }
  if (message.type !== 'SlotMsgCaptured') return;

  if (!hasReceivedMessage) {
    hasReceivedMessage = true;
    if ($statusTag) {
      $statusTag.textContent = 'Connected & Listening';
      $statusTag.classList.add('active');
    }
  }

  if (paused) {
    pauseBuffer.push(message.detail);
    $sbBuffer.textContent = pauseBuffer.length;
    return;
  }
  ingest(message.detail);
}

backgroundPageConnection.onMessage.addListener(function (message) {
  handleCapturedMessage(message);
});

// Fallback: in MV3, extension pages can often receive runtime messages directly.
// This bypasses any devtools port ↔ tab mapping issues.
chrome.runtime.onMessage.addListener((message) => {
  handleCapturedMessage(message);
});

// Setup complete. No need to eval in the inspected window anymore.

// ─────────────────────── Ingest ───────────────────────
function ingest(msg) {
  prepareMessage(msg);
  const { ns, group } = msg._meta;
  let trimmed = false;

  allMessages.push(msg);
  if (allMessages.length > MAX_ROWS) {
    const removed = allMessages.shift();
    if (removed) {
      decCountsForCode(removed.code);
      trimmed = true;
    }
  }

  incCounts(ns, group);

  scheduleNsListRender();

  $cntTotal.textContent = allMessages.length;
  if (!trimmed && !groupSimilar && sortMode === 'time' && matchesFilter(msg)) {
    appendRow(msg, true);
    filteredCount += 1;
    updateCount();
  } else {
    scheduleRerender();
  }
}

// ─────────────────────── Filtering ───────────────────────
function tokenizeCode(code) {
  const raw = String(code ?? '');
  // normalize separators: ":" often used in UI msgs; treat it like "."
  let norm = raw.replace(/:/g, '.');
  // if it's all caps/underscores (e.g. SET_CONSOLE_CREDITS_TEXT) also derive tokens from "_"
  const dotParts = norm.split('.').filter(Boolean);
  if (dotParts.length >= 2) return dotParts;
  const underParts = raw.split('_').filter(Boolean);
  return underParts.length ? underParts : dotParts;
}

function classifyCode(code) {
  const raw = String(code ?? '');

  // Prefer explicit console grouping for noisy "console" style codes.
  if (/console/i.test(raw)) {
    const toks = raw.replace(/:/g, '.').split(/[._]/).filter(Boolean);
    const sub = toks.find(t => t.toLowerCase() !== 'set' && t.toLowerCase() !== 'console') || 'misc';
    return { group: 'Console', ns: `Console.${titleCase(sub)}` };
  }

  const parts = tokenizeCode(raw);
  const g = parts[0] ? titleCase(parts[0]) : 'Other';
  const sub = parts[1] ? titleCase(parts[1]) : 'Misc';
  return { group: g, ns: `${g}.${sub}` };
}

function titleCase(s) {
  const str = String(s ?? '');
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function incCounts(ns, group) {
  nsCounts.set(ns, (nsCounts.get(ns) ?? 0) + 1);
  groupCounts.set(group, (groupCounts.get(group) ?? 0) + 1);
  if (!groupToNs.has(group)) groupToNs.set(group, new Set());
  groupToNs.get(group).add(ns);
}

function decCountsForCode(code) {
  const { ns, group } = classifyCode(code);

  const nsNext = (nsCounts.get(ns) ?? 0) - 1;
  if (nsNext <= 0) {
    nsCounts.delete(ns);
    // remove ns from active filter if it no longer exists
    if (activeNs.has(ns)) activeNs.delete(ns);
    const set = groupToNs.get(group);
    if (set) {
      set.delete(ns);
      if (set.size === 0) groupToNs.delete(group);
    }
  } else {
    nsCounts.set(ns, nsNext);
  }

  const gNext = (groupCounts.get(group) ?? 0) - 1;
  if (gNext <= 0) {
    groupCounts.delete(group);
    expandedGroups.delete(group);
  } else {
    groupCounts.set(group, gNext);
  }
}

function extractCat(code) {
  if (code.includes('.Operations.')) return 'op';
  if (code.includes('.Notifications.')) return 'notif';
  return 'other';
}
function extractShort(code) {
  const raw = String(code ?? '');
  const norm = raw.replace(/:/g, '.');
  const p = norm.split('.').filter(Boolean);
  return p.length ? p[p.length - 1] : raw;
}
function matchesFilterBase(msg) {
  if (activeNs.size > 0) {
    if (!activeNs.has(msg._meta.ns)) return false;
  }
  if (onlyWithData && !msg._meta.hasPar) return false;
  if (importantOnly && !msg._meta.isImportant) return false;
  if (searchText && !msg._meta.searchBlob.includes(searchText)) return false;
  return true;
}

function codeMatchesAiPin(codeStr, pin) {
  const code = String(codeStr ?? '');
  const p = String(pin ?? '').trim();
  if (!p || p.length < 4) return false;
  if (code === p) return true;
  if (code.includes(p)) return true;
  if (p.length >= 8 && p.includes(code) && code.length >= 6) return true;
  return false;
}

function matchesFilter(msg) {
  if (aiPinnedCodes.size > 0) {
    const code = String(msg.code ?? '');
    let hit = false;
    for (const pin of aiPinnedCodes) {
      if (codeMatchesAiPin(code, pin)) { hit = true; break; }
    }
    if (!hit) return false;
  }
  return matchesFilterBase(msg);
}

function getMessagesForAiContext() {
  return allMessages.filter(matchesFilterBase);
}
function updateCount() {
  $cntFiltered.textContent = String(filteredCount);
}

function scheduleNsListRender() {
  if (nsRenderTimer) return;
  nsRenderTimer = setTimeout(() => {
    nsRenderTimer = null;
    renderNsList();
  }, 120);
}

function scheduleRerender() {
  if (rerenderRaf) return;
  rerenderRaf = requestAnimationFrame(() => {
    rerenderRaf = null;
    rerender();
  });
}

// ─────────────────────── Sidebar ───────────────────────
$btnToggleSidebar.addEventListener('click', () => {
  $sidebar.classList.add('collapsed');
  $btnExpandSidebar.classList.remove('hidden');
});
$btnExpandSidebar.addEventListener('click', () => {
  $sidebar.classList.remove('collapsed');
  $btnExpandSidebar.classList.add('hidden');
});

function renderNsList() {
  const filterText = $nsSearch.value.toLowerCase().trim();

  $nsList.innerHTML = '';

  const allItem = document.createElement('div');
  allItem.className = 'ns-item all' + (activeNs.size === 0 ? ' active' : '');
  allItem.textContent = 'All Messages';
  allItem.onclick = () => { activeNs.clear(); rerender(); renderNsList(); };
  $nsList.appendChild(allItem);

  // Grouped view: Group -> namespaces
  let groups = [...groupCounts.keys()].sort((a, b) => a.localeCompare(b));
  if (filterText) {
    groups = groups.filter(g => g.toLowerCase().includes(filterText));
  }

  groups.forEach(group => {
    const gCount = groupCounts.get(group) ?? 0;
    const header = document.createElement('div');
    const isOpen = expandedGroups.has(group);
    header.className = 'ns-item group';
    header.textContent = `${isOpen ? '▼' : '▶'} ${group} (${gCount})`;
    header.title = group;
    header.onclick = () => {
      isOpen ? expandedGroups.delete(group) : expandedGroups.add(group);
      renderNsList();
    };
    $nsList.appendChild(header);

    if (!expandedGroups.has(group)) return;

    let nsArray = [...(groupToNs.get(group) ?? new Set())].sort();
    if (filterText) {
      nsArray = nsArray.filter(ns => ns.toLowerCase().includes(filterText));
    }

    nsArray.forEach(ns => {
      const count = nsCounts.get(ns) ?? 0;
      const el = document.createElement('div');
      el.className = 'ns-item child' + (activeNs.has(ns) ? ' active' : '');
      el.textContent = `${ns} (${count})`;
      el.title = ns;
      el.onclick = () => {
        activeNs.has(ns) ? activeNs.delete(ns) : activeNs.add(ns);
        rerender();
        renderNsList();
      };
      $nsList.appendChild(el);
    });
  });
}

$nsSearch.addEventListener('input', renderNsList);

// ─────────────────────── Row rendering ───────────────────────
function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-US', { hour12: false }) + '.' + String(d.getMilliseconds()).padStart(3, '0');
}
function badge(cat) {
  if (cat === 'op') return `<span class="badge badge-op">Op</span>`;
  if (cat === 'notif') return `<span class="badge badge-notif">Notif</span>`;
  return `<span class="badge badge-other">—</span>`;
}
function hasParcel(p) {
  if (p === null || p === undefined) return false;
  if (typeof p === 'object' && Object.keys(p).length === 0) return false;
  return true;
}

function prepareMessage(msg) {
  const cat = extractCat(msg.code);
  const { ns, group } = classifyCode(msg.code);
  const short = extractShort(msg.code);
  const hasPar = hasParcel(msg.parcel);
  const parcelText = hasPar ? safeParcelString(msg.parcel) : '';
  msg._meta = {
    cat,
    ns,
    group,
    short,
    hasPar,
    parcelText,
    searchBlob: `${String(msg.code ?? '').toLowerCase()} ${String(msg.from ?? '').toLowerCase()} ${parcelText.toLowerCase()}`,
    fp: `${String(msg.code ?? '')}|${String(msg.from ?? '')}|${parcelText}`,
    isImportant: isImportantMessage(msg.code, parcelText),
  };
}

const IMPORTANT_CODE_RE = /(spin|result|win|balance|bet|credit|freespin|bonus|payout|multiplier|jackpot)/i;

function isImportantMessage(code, parcelText) {
  const c = String(code ?? '');
  if (IMPORTANT_CODE_RE.test(c)) return true;
  return IMPORTANT_CODE_RE.test(parcelText);
}

function safeParcelString(value) {
  try {
    return stableStringify(value);
  } catch (e) {
    return String(value ?? '');
  }
}

function stableStringify(value) {
  const seen = new WeakSet();
  return JSON.stringify(value, (key, val) => {
    if (val && typeof val === 'object') {
      if (seen.has(val)) return '[Circular]';
      seen.add(val);
      if (Array.isArray(val)) return val;
      const sorted = {};
      Object.keys(val).sort().forEach((k) => { sorted[k] = val[k]; });
      return sorted;
    }
    return val;
  });
}

function appendRow(msg, allowAutoScroll = true) {
  $logTable.style.display = '';
  $emptyState.style.display = 'none';

  const cat = msg._meta.cat;
  const ns = msg._meta.ns;
  const short = msg._meta.short;
  const hasPar = msg._meta.hasPar;
  const count = msg._count ?? 1;

  const tr = document.createElement('tr');
  tr.className = 'msg-row';
  if (msg._meta.isImportant) tr.classList.add('important');
  tr.innerHTML = `
    <td class="col-ts">${fmtTime(msg.ts)}</td>
    <td class="col-cat">${badge(cat)}</td>
    <td class="col-ns" title="${esc(ns)}">${esc(ns)}</td>
    <td class="col-code" title="${esc(msg.code)}">${esc(short)}</td>
    <td class="col-from" title="${esc(msg.from ?? '')}">${esc(msg.from ?? '—')}</td>
    <td class="col-count">${count > 1 ? `${count}x` : '—'}</td>
    <td class="col-parcel">${hasPar ? '<span class="parcel-dot"></span>' : ''}</td>
  `;
  tr.addEventListener('click', () => toggleParcel(tr, msg));
  $logBody.appendChild(tr);

  if (allowAutoScroll && autoScroll) {
    $logViewport.scrollTop = $logViewport.scrollHeight;
  }
}

function toggleParcel(tr, msg) {
  if (expandedRow) {
    const prev = expandedRow.nextSibling;
    if (prev && prev.classList.contains('parcel-row')) prev.remove();
    expandedRow.classList.remove('expanded');
    if (expandedRow === tr) { expandedRow = null; return; }
  }

  if (!hasParcel(msg.parcel)) return;

  expandedRow = tr;
  tr.classList.add('expanded');
  const parcelTr = document.createElement('tr');
  parcelTr.className = 'parcel-row';
  parcelTr.innerHTML = `<td colspan="7">
    <div class="parcel-container">
      <div class="parcel-pre">${syntaxHL(msg.parcel)}</div>
    </div>
  </td>`;
  tr.insertAdjacentElement('afterend', parcelTr);
}

function rerender() {
  renderJobId += 1;
  const jobId = renderJobId;
  expandedRow = null;
  $logBody.innerHTML = '';

  let msgs = allMessages.filter(matchesFilter);
  if (groupSimilar) {
    const grouped = new Map();
    for (let i = 0; i < msgs.length; i++) {
      const m = msgs[i];
      const found = grouped.get(m._meta.fp);
      if (found) {
        found._count += 1;
        found.ts = Math.max(found.ts, m.ts);
      } else {
        const seed = { ...m, _count: 1 };
        grouped.set(m._meta.fp, seed);
      }
    }
    msgs = [...grouped.values()];
  }
  if (sortMode === 'code') msgs = [...msgs].sort((a, b) => a.code.localeCompare(b.code));

  if (msgs.length === 0) {
    $renderHint.classList.add('hidden');
    if (allMessages.length > 0) {
      $logTable.style.display = '';
      $emptyState.style.display = 'none';
    } else {
      $logTable.style.display = 'none';
      $emptyState.style.display = '';
    }
  } else {
    $logTable.style.display = '';
    $emptyState.style.display = 'none';
    const shouldChunk = msgs.length > RENDER_CHUNK_SIZE;
    if (shouldChunk) $renderHint.classList.remove('hidden');
    let idx = 0;
    const drawChunk = () => {
      if (jobId !== renderJobId) return;
      const end = Math.min(idx + RENDER_CHUNK_SIZE, msgs.length);
      const frag = document.createDocumentFragment();
      for (; idx < end; idx++) {
        const m = msgs[idx];
        const tr = document.createElement('tr');
        const cat = m._meta.cat;
        const ns = m._meta.ns;
        const short = m._meta.short;
        const hasPar = m._meta.hasPar;
        const count = m._count ?? 1;
        tr.className = 'msg-row';
        if (m._meta.isImportant) tr.classList.add('important');
        tr.innerHTML = `
    <td class="col-ts">${fmtTime(m.ts)}</td>
    <td class="col-cat">${badge(cat)}</td>
    <td class="col-ns" title="${esc(ns)}">${esc(ns)}</td>
    <td class="col-code" title="${esc(m.code)}">${esc(short)}</td>
    <td class="col-from" title="${esc(m.from ?? '')}">${esc(m.from ?? '—')}</td>
    <td class="col-count">${count > 1 ? `${count}x` : '—'}</td>
    <td class="col-parcel">${hasPar ? '<span class="parcel-dot"></span>' : ''}</td>
  `;
        tr.addEventListener('click', () => toggleParcel(tr, m));
        frag.appendChild(tr);
      }
      $logBody.appendChild(frag);
      if (idx < msgs.length) {
        requestAnimationFrame(drawChunk);
      } else {
        $renderHint.classList.add('hidden');
        if (autoScroll) $logViewport.scrollTop = $logViewport.scrollHeight;
      }
    };
    drawChunk();
  }
  filteredCount = msgs.length;
  updateCount();
}

// ─────────────────────── JSON highlight ───────────────────────
function syntaxHL(val) {
  if (val === null || val === undefined) return '<span style="color:#888">null</span>';
  let json;
  try { json = JSON.stringify(val, null, 2); } catch (e) { return esc(String(val)); }
  return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, m => {
    let color = '#d19a66';
    if (/^"/.test(m)) color = /:$/.test(m) ? '#61afef' : '#98c379';
    else if (/true|false/.test(m)) color = '#c678dd';
    else if (/null/.test(m)) color = '#5c6370';
    return `<span style="color:${color}">${esc(m)}</span>`;
  });
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ─────────────────────── Controls ───────────────────────
$btnPause.addEventListener('click', () => {
  paused = !paused;
  $btnPause.textContent = paused ? '▶ Resume' : '⏸ Pause';
  $btnPause.classList.toggle('active', paused);
  $pauseOverlay.style.display = paused ? 'block' : 'none';

  if (!paused && pauseBuffer.length > 0) {
    pauseBuffer.forEach(m => ingest(m));
    pauseBuffer = [];
    $sbBuffer.textContent = '0';
  }
});

$btnClear.addEventListener('click', () => {
  allMessages = []; pauseBuffer = []; expandedRow = null;
  activeNs.clear();
  nsCounts.clear(); groupCounts.clear(); groupToNs.clear(); expandedGroups.clear();
  $logBody.innerHTML = ''; $logTable.style.display = 'none'; $emptyState.style.display = '';
  $cntTotal.textContent = '0'; $cntFiltered.textContent = '0';
  filteredCount = 0;
  aiPinnedCodes.clear();
  updateAiFilterBanner();
  renderJobId += 1;
  $renderHint.classList.add('hidden');
  $sbBuffer.textContent = '0';
  renderNsList();
});

$btnScroll.addEventListener('click', () => {
  autoScroll = !autoScroll;
  $btnScroll.textContent = autoScroll ? '⇣ Auto-scroll' : '⇡ Auto-scroll';
  $btnScroll.classList.toggle('active', autoScroll);
});

$search.addEventListener('input', () => { searchText = $search.value.toLowerCase().trim(); scheduleRerender(); });
$sortSel.addEventListener('change', () => { sortMode = $sortSel.value; scheduleRerender(); });
$groupSimilar.addEventListener('change', () => { groupSimilar = !!$groupSimilar.checked; scheduleRerender(); });
$onlyWithData.addEventListener('change', () => { onlyWithData = !!$onlyWithData.checked; scheduleRerender(); });
$importantOnly.addEventListener('change', () => { importantOnly = !!$importantOnly.checked; scheduleRerender(); });

// ─────────────────────── Export & AI drawer ───────────────────────
function setToolbarToast(text, ms = 2400) {
  if (!$toolbarToast) return;
  $toolbarToast.textContent = text || '';
  $toolbarToast.classList.toggle('hidden', !text);
  if (text) {
    clearTimeout(setToolbarToast._t);
    setToolbarToast._t = setTimeout(() => { $toolbarToast.classList.add('hidden'); }, ms);
  }
}

function setAiChatStatus(text, isError = false) {
  if (!$aiChatStatus) return;
  $aiChatStatus.textContent = text || '';
  $aiChatStatus.style.color = isError ? '#ef596f' : '';
}

function updateAiFilterBanner() {
  if (!$aiFilterBanner) return;
  const n = aiPinnedCodes.size;
  if (n === 0) {
    $aiFilterBanner.classList.add('hidden');
    return;
  }
  $aiFilterBanner.classList.remove('hidden');
  if ($aiFilterCount) $aiFilterCount.textContent = String(n);
  if ($aiFilterCodes) {
    const codes = [...aiPinnedCodes].slice(0, 8);
    $aiFilterCodes.textContent = codes.join(' · ') + (n > 8 ? ` (+${n - 8} more)` : '');
  }
}

function getFilteredRawMessages() {
  return allMessages.filter(matchesFilter);
}

function stripForExport(msg) {
  return {
    ts: msg.ts,
    code: msg.code,
    from: msg.from ?? null,
    parcel: msg.parcel
  };
}

function buildAiLogText(maxChars, parcelPreviewMax = 600) {
  const msgs = getMessagesForAiContext();
  const header = `Slot message log (${msgs.length} lines; current sidebar/search/toggles apply, not the temporary AI code filter). Columns: ts | code | from | parcel_preview\n\n`;
  let out = header;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    let parcel = '';
    if (m._meta?.hasPar && m._meta.parcelText) {
      parcel = m._meta.parcelText.slice(0, parcelPreviewMax);
      if (m._meta.parcelText.length > parcelPreviewMax) parcel += '…';
    }
    const line = `${m.ts}\t${m.code}\t${m.from ?? ''}\t${parcel.replace(/\s+/g, ' ')}\n`;
    if (out.length + line.length > maxChars) {
      out += `\n[... truncated; ${msgs.length - i} more omitted — narrow filters or use Export for full JSON]\n`;
      break;
    }
    out += line;
  }
  return out;
}

function downloadJson(filename, text) {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function doExportJson() {
  const msgs = getFilteredRawMessages().map(stripForExport);
  if (msgs.length === 0) {
    setToolbarToast('Nothing to export — capture messages or relax filters.');
    return;
  }
  const payload = {
    exportedAt: Date.now(),
    count: msgs.length,
    messages: msgs
  };
  downloadJson(`slot-messages-${Date.now()}.json`, JSON.stringify(payload, null, 2));
  setToolbarToast(`Exported ${msgs.length} messages`);
}

if ($btnToolbarExport) $btnToolbarExport.addEventListener('click', doExportJson);

function looksLikeMessageCode(s) {
  const t = String(s ?? '').trim();
  if (t.length < 5 || t.length > 220) return false;
  if (/^(true|false|null|\d+)$/i.test(t)) return false;
  if (/^[a-z]+$/i.test(t) && !t.includes('.')) return false;
  return t.includes('.') || t.includes(':') || /^UIControl/i.test(t);
}

function extractMessageCodesFromAiResponse(text) {
  const set = new Set();
  const add = (raw) => {
    const v = String(raw ?? '').trim().replace(/^[`'"]+|[`'"]+$/g, '');
    if (looksLikeMessageCode(v)) set.add(v);
  };
  let m;
  const reBold = /\*\*`([^`]+)`\*\*/g;
  while ((m = reBold.exec(text))) add(m[1]);
  const reTick = /`([^`\n]+)`/g;
  while ((m = reTick.exec(text))) add(m[1]);
  return [...set];
}

function appendAiChatMessage(role, text, metaLine) {
  if (!$aiChatMessages) return;
  const wrap = document.createElement('div');
  wrap.className = role === 'user' ? 'ai-msg ai-msg-user' : 'ai-msg ai-msg-assistant';
  const body = document.createElement('div');
  body.className = 'ai-msg-body';
  body.textContent = text;
  wrap.appendChild(body);
  if (metaLine) {
    const meta = document.createElement('div');
    meta.className = 'ai-msg-meta';
    meta.textContent = metaLine;
    wrap.appendChild(meta);
  }
  $aiChatMessages.appendChild(wrap);
  $aiChatMessages.scrollTop = $aiChatMessages.scrollHeight;
}

function openAiDrawer() {
  if (!$aiDrawer) return;
  $aiDrawer.classList.remove('hidden');
  $aiDrawer.setAttribute('aria-hidden', 'false');
  if ($aiChatInput) setTimeout(() => $aiChatInput.focus(), 50);
}

function closeAiDrawer() {
  if (!$aiDrawer) return;
  $aiDrawer.classList.add('hidden');
  $aiDrawer.setAttribute('aria-hidden', 'true');
}

if ($btnToolbarAi) $btnToolbarAi.addEventListener('click', openAiDrawer);
if ($btnAiDrawerClose) $btnAiDrawerClose.addEventListener('click', closeAiDrawer);
if ($aiDrawerBackdrop) $aiDrawerBackdrop.addEventListener('click', closeAiDrawer);

if ($btnAiFilterClear) {
  $btnAiFilterClear.addEventListener('click', () => {
    aiPinnedCodes.clear();
    updateAiFilterBanner();
    scheduleRerender();
  });
}

const AI_SYSTEM = 'You help developers find relevant rows in a slot/game engine message log. Answer clearly.\n'
  + 'Rules: (1) Every real message code must appear alone in backticks, e.g. `Game.AntiBet.Notifications.FOO` or `UIControl:interactiveChanged:bar` — one code per pair of backticks.\n'
  + '(2) Do not put long prose inside backticks.\n'
  + '(3) If the log excerpt is truncated, say so briefly.';

function syncProviderUi() {
  const p = ($aiProvider && $aiProvider.value) || 'gemini';
  if ($geminiSettings) $geminiSettings.classList.toggle('hidden', p !== 'gemini');
  if ($ollamaSettings) $ollamaSettings.classList.toggle('hidden', p !== 'ollama');
}

async function askOllama(question, msgs, logText) {
  const base = ($ollamaUrl && $ollamaUrl.value.trim().replace(/\/$/, '')) || 'http://127.0.0.1:11434';
  const model = ($ollamaModel && $ollamaModel.value.trim()) || 'llama3.2';
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      stream: false,
      messages: [
        { role: 'system', content: AI_SYSTEM },
        {
          role: 'user',
          content: `${question}\n\n--- LOG (${msgs.length} messages, tab-separated ts|code|from|parcel_preview) ---\n${logText}`
        }
      ]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = data.error || data.message || res.statusText || 'Request failed';
    throw new Error(typeof err === 'string' ? err : JSON.stringify(err));
  }
  return data.message?.content || data.response || JSON.stringify(data);
}

async function askGemini(question, msgs, logText) {
  const key = ($geminiApiKey && $geminiApiKey.value.trim()) || '';
  if (!key) {
    throw new Error('Add a Gemini API key under “Model & API”.');
  }
  const model = ($geminiModel && $geminiModel.value) || GEMINI_DEFAULT_MODEL;
  const url = `${GEMINI_ENDPOINT}/${encodeURIComponent(model)}:generateContent`;
  const userText = `${question}\n\n--- LOG (${msgs.length} messages, tab-separated ts|code|from|parcel_preview) ---\n${logText}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: AI_SYSTEM }] },
      contents: [{ role: 'user', parts: [{ text: userText }] }],
      generationConfig: { maxOutputTokens: 4096, temperature: 0.3 }
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error?.message || data.error || res.statusText || 'Gemini request failed';
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  const block = data.promptFeedback?.blockReason;
  if (block) throw new Error(`Blocked: ${block}`);
  const parts = data.candidates?.[0]?.content?.parts;
  const text = parts?.map((p) => p.text).filter(Boolean).join('') || '';
  if (text) return text;
  const reason = data.candidates?.[0]?.finishReason || 'no response text';
  throw new Error(`No text in response (${reason}). Try another model name in AI Studio.`);
}

async function runAiChatSend() {
  const question = ($aiChatInput && $aiChatInput.value.trim()) || '';
  if (!question) {
    setAiChatStatus('Type a question first.', true);
    return;
  }
  const msgs = getMessagesForAiContext();
  if (msgs.length === 0) {
    setAiChatStatus('No messages match current filters.', true);
    return;
  }
  appendAiChatMessage('user', question);
  if ($aiChatInput) $aiChatInput.value = '';
  const provider = ($aiProvider && $aiProvider.value) || 'gemini';
  const logText = provider === 'gemini'
    ? buildAiLogText(72000, 400)
    : buildAiLogText(100000);
  if ($btnAiChatSend) $btnAiChatSend.disabled = true;
  setAiChatStatus(provider === 'gemini' ? 'Calling Gemini…' : 'Calling Ollama…');
  try {
    const text = provider === 'ollama'
      ? await askOllama(question, msgs, logText)
      : await askGemini(question, msgs, logText);
    const codes = extractMessageCodesFromAiResponse(text);
    let meta = '';
    if (codes.length > 0) {
      aiPinnedCodes.clear();
      codes.forEach((c) => aiPinnedCodes.add(c));
      updateAiFilterBanner();
      scheduleRerender();
      const shown = allMessages.filter(matchesFilter).length;
      meta = shown > 0
        ? `Log: ${shown} row(s) match ${codes.length} code(s) from this reply. “Clear AI filter” resets.`
        : `Parsed ${codes.length} code(s) but none match the current buffer — widen filters or capture more messages.`;
    } else {
      meta = 'No codes parsed (put each code in backticks). Log filter unchanged.';
    }
    appendAiChatMessage('assistant', text, meta);
    setAiChatStatus('');
  } catch (e) {
    const raw = String(e.message || e);
    appendAiChatMessage('assistant', raw);
    if (raw === 'Failed to fetch' && provider === 'ollama') {
      setAiChatStatus('Ollama not reachable — check URL / run ollama serve.', true);
    } else if (raw === 'Failed to fetch' && provider === 'gemini') {
      setAiChatStatus('Network error calling Gemini.', true);
    } else if (provider === 'gemini' && /quota|exceeded|RESOURCE_EXHAUSTED|limit:\s*0/i.test(raw)) {
      setAiChatStatus('Gemini quota — try another model in Model & API.', true);
    } else {
      setAiChatStatus('Request failed.', true);
    }
  } finally {
    if ($btnAiChatSend) $btnAiChatSend.disabled = false;
  }
}

if ($btnAiChatSend) $btnAiChatSend.addEventListener('click', runAiChatSend);
if ($aiChatInput) {
  $aiChatInput.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      runAiChatSend();
    }
  });
}

if ($btnAiCopyLog) {
  $btnAiCopyLog.addEventListener('click', async () => {
    const msgs = getMessagesForAiContext();
    if (msgs.length === 0) {
      setAiChatStatus('No messages to copy.', true);
      return;
    }
    const intro = 'Slot message log (tab-separated ts, code, from, parcel_preview):\n\n';
    try {
      await navigator.clipboard.writeText(intro + buildAiLogText(200000));
      setAiChatStatus(`Copied ${msgs.length} lines.`);
    } catch (e) {
      setAiChatStatus('Clipboard failed.', true);
    }
  });
}

function applySavedGeminiModel(saved) {
  if (!$geminiModel || !saved) return;
  const has = [...$geminiModel.options].some((o) => o.value === saved);
  if (has) {
    $geminiModel.value = saved;
    return;
  }
  const o = document.createElement('option');
  o.value = saved;
  o.textContent = `${saved} (saved)`;
  $geminiModel.appendChild(o);
  $geminiModel.value = saved;
}

function loadAnalyzePrefs() {
  try {
    const u = localStorage.getItem(LS_OLLAMA_URL);
    const m = localStorage.getItem(LS_OLLAMA_MODEL);
    if (u && $ollamaUrl) $ollamaUrl.value = u;
    if (m && $ollamaModel) $ollamaModel.value = m;
    const gk = localStorage.getItem(LS_GEMINI_KEY);
    let gm = localStorage.getItem(LS_GEMINI_MODEL);
    if (gk && $geminiApiKey) $geminiApiKey.value = gk;
    if (gm === 'gemini-2.0-flash') {
      gm = GEMINI_DEFAULT_MODEL;
      try { localStorage.setItem(LS_GEMINI_MODEL, gm); } catch (e2) { /* ignore */ }
    }
    if (gm && $geminiModel) applySavedGeminiModel(gm);
    const prov = localStorage.getItem(LS_AI_PROVIDER);
    if (prov && $aiProvider && (prov === 'gemini' || prov === 'ollama')) $aiProvider.value = prov;
  } catch (e) { /* ignore */ }
  syncProviderUi();
}

function saveAnalyzePrefs() {
  try {
    if ($ollamaUrl) localStorage.setItem(LS_OLLAMA_URL, $ollamaUrl.value.trim());
    if ($ollamaModel) localStorage.setItem(LS_OLLAMA_MODEL, $ollamaModel.value.trim());
    if ($geminiApiKey) localStorage.setItem(LS_GEMINI_KEY, $geminiApiKey.value.trim());
    if ($geminiModel) localStorage.setItem(LS_GEMINI_MODEL, $geminiModel.value.trim());
    if ($aiProvider) localStorage.setItem(LS_AI_PROVIDER, $aiProvider.value);
  } catch (e) { /* ignore */ }
}

if ($ollamaUrl) $ollamaUrl.addEventListener('change', saveAnalyzePrefs);
if ($ollamaModel) $ollamaModel.addEventListener('change', saveAnalyzePrefs);
if ($geminiApiKey) {
  $geminiApiKey.addEventListener('change', saveAnalyzePrefs);
  $geminiApiKey.addEventListener('blur', saveAnalyzePrefs);
}
if ($geminiModel) $geminiModel.addEventListener('change', saveAnalyzePrefs);
if ($aiProvider) $aiProvider.addEventListener('change', () => { saveAnalyzePrefs(); syncProviderUi(); });

loadAnalyzePrefs();

renderNsList();
