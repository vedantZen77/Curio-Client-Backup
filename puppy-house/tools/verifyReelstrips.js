'use strict';

/**
 * verifyReelstrips.js
 *
 * Decrypts every non-DummyReels reelStrip from serviceConfig_Static.json
 * and confirms each matches the corresponding SymbolSet in 104463.json.
 *
 * Usage:  node tools/verifyReelstrips.js
 */

const fs = require('fs');

const MATH_FILE = 'D:/1. Curio Studio/5 Lions Power/Services/5 Lions Power Maxways Services/src/Game/Data/104463.json';
const SVC_CONFIG = 'D:/1. Curio Studio/5 Lions Power/Client/5 Lion Power Client/config/core/serviceConfig_Static.json';

// ─── ASFCrypt decrypt (port of ASFCrypt.ts) ────────────────────────────────────

function string4ToLong(str) {
  let v = 0;
  for (let i = 0; i < 4; i++) v |= (str.charCodeAt(i) || 0) << (i * 8);
  return v;
}
function longToStr4(v) {
  return String.fromCharCode(v & 0xFF, (v >> 8) & 0xFF, (v >> 16) & 0xFF, (v >> 24) & 0xFF);
}
function teaDecode(v, k) {
  let y = v[0], z = v[1];
  const delta = 0x9E3779B9;
  let sum = delta * 32;
  while (sum !== 0) {
    z -= ((y << 4 ^ y >>> 5) + y) ^ (sum + k[sum >>> 11 & 3]);
    sum -= delta;
    y -= ((z << 4 ^ z >>> 5) + z) ^ (sum + k[sum & 3]);
  }
  v[0] = y; v[1] = z;
}
function asfDecrypt(ciphertext, password) {
  const raw = Buffer.from(ciphertext, 'base64').toString('binary');
  const k = [0, 1, 2, 3].map(i => string4ToLong(password.slice(i * 4, (i + 1) * 4)));
  let s = '';
  for (let i = 0; i < raw.length; i += 8) {
    const v = [string4ToLong(raw.slice(i, i + 4)), string4ToLong(raw.slice(i + 4, i + 8))];
    teaDecode(v, k);
    s += longToStr4(v[0]) + longToStr4(v[1]);
  }
  s = s.replace(/\0+$/, '');
  return unescape(s);
}

// ─── JSONC comment stripper ────────────────────────────────────────────────────
function stripJsoncComments(text) {
  let out = '', inString = false, i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') { out += ch + text[i + 1]; i += 2; continue; }
      if (ch === '"') inString = false;
      out += ch; i++;
    } else {
      if (ch === '"') { inString = true; out += ch; i++; }
      else if (ch === '/' && text[i + 1] === '/') { while (i < text.length && text[i] !== '\n' && text[i] !== '\r') i++; }
      else if (ch === '/' && text[i + 1] === '*') { i += 2; while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++; i += 2; }
      else { out += ch; i++; }
    }
  }
  return out;
}

// ─── Load data ─────────────────────────────────────────────────────────────────
const math = JSON.parse(fs.readFileSync(MATH_FILE, 'utf8'));
const symId = {};
for (const s of math.Symbols) symId[s.Name] = s.Id;

const strips = {};
for (const ss of math.SymbolSets) {
  if (ss.Type !== 'ReelStrip') continue;
  strips[ss.Name] = ss.Symbols.map(n => symId[n]).join(',');
}

const cfg = JSON.parse(stripJsoncComments(fs.readFileSync(SVC_CONFIG, 'utf8')));
const gameName = cfg.gameName;

// ─── Verify ────────────────────────────────────────────────────────────────────
let passed = 0, failed = 0;
for (const reelSet of cfg.reelSets) {
  if (reelSet.name === 'DummyReels') continue;
  for (let r = 0; r < reelSet.reels.length; r++) {
    const reelNum = r + 1;
    const mathKey = `${reelSet.name}Reel${reelNum}`;
    const reelId = `${reelSet.name}_${reelNum}`;
    const cryptKey = gameName + reelId;
    const strip = reelSet.reels[r].reelStrip;
    if (!strip || !strip.startsWith('^')) { console.error(`  FAIL ${mathKey}: missing or unencrypted reelStrip`); failed++; continue; }
    const decrypted = asfDecrypt(strip.slice(1), cryptKey);
    const expected = strips[mathKey];
    if (decrypted === expected) {
      const count = expected.split(',').length;
      console.log(`  OK   ${mathKey}  (${count} syms)`);
      passed++;
    } else {
      console.error(`  FAIL ${mathKey}`);
      console.error(`    expected: ${expected.substring(0, 60)}...`);
      console.error(`    got:      ${decrypted.substring(0, 60)}...`);
      failed++;
    }
  }
}
console.log(`\n${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
