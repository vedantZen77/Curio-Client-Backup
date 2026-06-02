'use strict';

/**
 * regenReelstrips.js
 *
 * Regenerates the TEA-encrypted reelstrip values in serviceConfig_Static.json
 * from the authoritative symbol sets in the math file (104463.json).
 *
 * Usage:
 *   node tools/regenReelstrips.js
 *
 * Reads : D:\1. Curio Studio\Tweety8000\Services\Tweety-8000 Services\src\Game\Data\104463.json
 * Writes: config/core/serviceConfig_Static.json  (reelStrip fields for ReelSet1-9 only)
 *
 * DummyReels are left untouched — they are not derived from the math file.
 */

const fs = require('fs');
const path = require('path');

// ─── Paths ────────────────────────────────────────────────────────────────────

const MATH_FILE = path.resolve(
  'D:/1. Curio Studio/5 Lions Power/Services/5 Lions Power Maxways Services/src/Game/Data/104463.json'
);
const SVC_CONFIG = path.resolve(
  'D:/1. Curio Studio/5 Lions Power/Client/5 Lion Power Client/config/core/serviceConfig_Static.json'
);

// ─── ASFCrypt — Node.js port of ASFCrypt.ts (TEA / Needham & Wheeler 1997) ────

/**
 * Pack first 4 chars of str into a little-endian 32-bit integer.
 * Missing chars are treated as char-code 0 (same as original isNaN check).
 */
function string4ToLong(str) {
  let v = 0;
  for (let i = 0; i < 4; i++) {
    v |= (str.charCodeAt(i) || 0) << (i * 8);
  }
  return v;
}

/** Unpack a 32-bit integer into 4 chars (little-endian). */
function longToStr4(v) {
  return String.fromCharCode(
    v & 0xFF,
    (v >> 8) & 0xFF,
    (v >> 16) & 0xFF,
    (v >> 24) & 0xFF
  );
}

/**
 * Extended TEA encode: 32 rounds, 64-bit block, 128-bit key.
 * Mutates v[0] and v[1] in place.
 */
function teaEncode(v, k) {
  /* tslint:disable:no-bitwise */
  let y = v[0], z = v[1];
  const delta = 0x9E3779B9;
  const limit = delta * 32;
  let sum = 0;
  while (sum !== limit) {
    y += ((z << 4 ^ z >>> 5) + z) ^ (sum + k[sum & 3]);
    sum += delta;
    z += ((y << 4 ^ y >>> 5) + y) ^ (sum + k[sum >>> 11 & 3]);
  }
  v[0] = y;
  v[1] = z;
}

/**
 * Encrypt plaintext with password using ASFCrypt TEA.
 * Returns base-64 ciphertext (without the leading "^" marker).
 */
function asfEncrypt(plaintext, password) {
  // escape() ensures only single-byte chars — same as browser behaviour
  // eslint-disable-next-line no-undef
  plaintext = escape(plaintext);

  // Build 128-bit key from first 16 chars of password
  const k = [0, 1, 2, 3].map(i => string4ToLong(password.slice(i * 4, (i + 1) * 4)));

  let s = '';
  for (let i = 0; i < plaintext.length; i += 8) {
    const v = [
      string4ToLong(plaintext.slice(i, i + 4)),
      string4ToLong(plaintext.slice(i + 4, i + 8)),
    ];
    teaEncode(v, k);
    s += longToStr4(v[0]) + longToStr4(v[1]);
  }

  // btoa-equivalent via Buffer — identical to browser btoa() for binary strings
  return Buffer.from(s, 'binary').toString('base64');
}

// ─── Load math file ───────────────────────────────────────────────────────────

console.log(`Reading math file:\n  ${MATH_FILE}\n`);
const math = JSON.parse(fs.readFileSync(MATH_FILE, 'utf8'));

// Build symbol Name → numeric ID lookup
const symId = {};
for (const sym of math.Symbols) {
  symId[sym.Name] = sym.Id;
}
console.log(`Symbol table loaded: ${Object.keys(symId).length} symbols`);

// Build reelstrip plaintext lookup: "ReelSet1Reel1" → "7,5,10,3,..."
const strips = {};
let missingSymbols = false;
for (const ss of math.SymbolSets) {
  if (ss.Type !== 'ReelStrip') continue;
  const ids = ss.Symbols.map((name, idx) => {
    const id = symId[name];
    if (id === undefined) {
      console.error(`  ERROR: unknown symbol "${name}" at index ${idx} in ${ss.Name}`);
      missingSymbols = true;
      return 0;
    }
    return id;
  });
  strips[ss.Name] = ids.join(',');
}
if (missingSymbols) {
  console.error('\nAborting: unknown symbols found. Update the symbol table.');
  process.exit(1);
}
console.log(`Reel strips loaded: ${Object.keys(strips).length} strips\n`);

// ─── JSONC comment stripper ───────────────────────────────────────────────────
// Strips // and /* */ comments while preserving "//" inside string literals.

function stripJsoncComments(text) {
  let out = '';
  let inString = false;
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (inString) {
      if (ch === '\\') {
        out += ch + text[i + 1];
        i += 2;
        continue;
      }
      if (ch === '"') inString = false;
      out += ch;
      i++;
    } else {
      if (ch === '"') {
        inString = true;
        out += ch;
        i++;
      } else if (ch === '/' && text[i + 1] === '/') {
        // Line comment — skip to end of line
        while (i < text.length && text[i] !== '\n' && text[i] !== '\r') i++;
      } else if (ch === '/' && text[i + 1] === '*') {
        // Block comment — skip to closing */
        i += 2;
        while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++;
        i += 2;
      } else {
        out += ch;
        i++;
      }
    }
  }
  return out;
}

// ─── Load serviceConfig (strip JSONC comments, then parse as JSON) ────────────

console.log(`Reading serviceConfig:\n  ${SVC_CONFIG}\n`);
const rawText = fs.readFileSync(SVC_CONFIG, 'utf8');
const cleanJson = stripJsoncComments(rawText);
const cfg = JSON.parse(cleanJson);

const gameName = cfg.gameName;  // "G47"
console.log(`gameName = "${gameName}"`);

// ─── Re-encrypt and update cfg.reelSets ───────────────────────────────────────

let updated = 0;
let skipped = 0;

for (const reelSet of cfg.reelSets) {
  if (reelSet.name === 'DummyReels') {
    console.log(`  DummyReels (${reelSet.reels.length} reels) — skipped (not derived from math file)`);
    skipped += reelSet.reels.length;
    continue;
  }

  console.log(`  ${reelSet.name}:`);
  for (let r = 0; r < reelSet.reels.length; r++) {
    const reelNum = r + 1;
    const mathKey = `${reelSet.name}Reel${reelNum}`;  // "ReelSet1Reel1"
    const reelId = `${reelSet.name}_${reelNum}`;      // "ReelSet1_1"
    const cryptKey = gameName + reelId;                  // "G47ReelSet1_1"
    const plain = strips[mathKey];

    if (plain === undefined) {
      console.warn(`    WARNING: no SymbolSet for "${mathKey}" — reel skipped`);
      skipped++;
      continue;
    }

    const symCount = plain.split(',').length;
    const enc = '^' + asfEncrypt(plain, cryptKey);
    reelSet.reels[r].reelStrip = enc;

    console.log(`    Reel ${reelNum}  ${symCount.toString().padStart(3)} syms  key="${cryptKey}"  → ${enc.length - 1} base64 chars`);
    updated++;
  }
}

console.log(`\nResult: ${updated} reels updated, ${skipped} skipped.`);

// ─── Write back ───────────────────────────────────────────────────────────────
// Write clean JSON (2-space indent).  The visPositionMap // Row N comments will
// be lost but the file remains fully valid; the game client parses it fine.

const output = JSON.stringify(cfg, null, 2);
fs.writeFileSync(SVC_CONFIG, output, 'utf8');
console.log(`\nWritten: ${SVC_CONFIG}`);
console.log('Done.\n');
