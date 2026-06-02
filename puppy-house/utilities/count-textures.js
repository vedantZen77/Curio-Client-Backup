#!/usr/bin/env node
/**
 * Zen Engine – Texture Count Script
 *
 * Counts all textures across the game for optimization analysis.
 * Metrics:
 *   - Texture files: GPU-bound (each .png/.jpg loaded = 1 texture unit)
 *   - Atlas pages: image files referenced by .atlas (multi-page atlases count each page)
 *   - Atlas regions: sub-textures (frames) inside atlases
 *   - Sprite sheet frames: frames in TexturePacker-style JSON
 *   - Standalone images: PNG/JPG not part of atlas or sprite sheet
 *
 * Usage: node utilities/count-textures.js [--json] [--verbose]
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const ASSET_ROOTS = [
  path.join(ROOT, "assets"),
  path.join(ROOT, "paytable", "images"),
  path.join(ROOT, "www", "images"),
];

const IMAGE_EXT = /\.(png|jpg|jpeg)$/i;
const ATLAS_EXT = /\.atlas$/i;

// --- Spine atlas parsing ---
function parseSpineAtlas(content, atlasPath) {
  const dir = path.dirname(atlasPath);
  const pages = [];
  const regions = [];
  const lines = content.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // New texture page: "filename.png" or "filename-0.png" at start of line, often followed by "size:"
    if (/^\S+\.(png|jpg|jpeg)$/i.test(trimmed)) {
      const pageName = trimmed;
      const fullPath = path.join(dir, pageName);
      pages.push({ name: pageName, path: fullPath });
      i++;
      // skip "size:", "format:", "filter:", "repeat:" and blank
      while (i < lines.length && (lines[i].trim() === "" || /^(size|format|filter|repeat):/i.test(lines[i].trim()))) {
        i++;
      }
      continue;
    }

    // Region: line with no leading space, not a page filename, next line has "  rotate:" or "  xy:"
    if (trimmed.length > 0 && !/^\s/.test(line) && !/\.(png|jpg|jpeg)$/i.test(trimmed)) {
      const next = i + 1 < lines.length ? lines[i + 1] : "";
      if (/^\s+(rotate|xy):/m.test(next)) {
        regions.push(trimmed);
        i++;
        // skip region properties (indented lines)
        while (i < lines.length && /^\s+\S+/.test(lines[i])) {
          i++;
        }
        continue;
      }
    }

    i++;
  }

  return { pages, regions };
}

function countAtlasPagesAndRegions(atlasPath) {
  const content = fs.readFileSync(atlasPath, "utf8");
  const { pages, regions } = parseSpineAtlas(content, atlasPath);
  return {
    textureFiles: pages.length,
    regions: regions.length,
    pageNames: pages.map((p) => p.name),
  };
}

// --- Sprite sheet (TexturePacker-style) ---
function countSpriteSheetFrames(jsonPath) {
  try {
    const content = fs.readFileSync(jsonPath, "utf8");
    const data = JSON.parse(content);
    const frames = data.frames;
    if (frames && typeof frames === "object") {
      const names = Object.keys(frames);
      return { frameCount: names.length, frameNames: names };
    }
  } catch (e) {
    // not a sprite sheet or invalid JSON
  }
  return { frameCount: 0, frameNames: [] };
}

// --- Walk and collect files ---
function* walkDir(dir, predicate) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      yield* walkDir(full, predicate);
    } else if (ent.isFile() && (!predicate || predicate(full))) {
      yield full;
    }
  }
}

function collectAllRelevantFiles() {
  const images = [];
  const atlases = [];
  const spriteSheetJsons = [];

  for (const root of ASSET_ROOTS) {
    for (const file of walkDir(root, (p) => true)) {
      const ext = path.extname(file).toLowerCase();
      if (IMAGE_EXT.test(file)) images.push(file);
      else if (ATLAS_EXT.test(file)) atlases.push(file);
      else if (ext === ".json") {
        const dir = path.dirname(file);
        const base = path.basename(file, ".json");
        const possiblePng = path.join(dir, base + ".png");
        const possibleJpg = path.join(dir, base + ".jpg");
        if (fs.existsSync(possiblePng) || fs.existsSync(possibleJpg)) {
          spriteSheetJsons.push(file);
        }
      }
    }
  }

  return { images, atlases, spriteSheetJsons };
}

// --- Resolve which images are atlas pages vs standalone ---
function imageKey(p) {
  return path.normalize(p).replace(/\\/g, "/").toLowerCase();
}

// --- Derive category from path for breakdown (so "symbols" etc. are visible) ---
function pathToCategory(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
  const parts = rel.split("/");
  // assets/global/common/symbols/... -> "symbols" (must be a folder, not a file)
  if (parts[0] === "assets" && parts[1] === "global" && parts[2] === "common" && parts[3] && !parts[3].includes(".")) {
    return parts[3];
  }
  // assets/global/desktop/console or mobile/console -> "console"
  if (parts[0] === "assets" && parts[1] === "global" && (parts[2] === "desktop" || parts[2] === "mobile")) {
    return "console";
  }
  // assets/local/common/<lang>/freespinsoption/... -> "freespinsoption (local)" (folder under lang, not a file)
  if (parts[0] === "assets" && parts[1] === "local" && parts[2] === "common" && parts[3] && parts[4] && !parts[4].includes(".")) {
    return parts[4] + " (local)";
  }
  // assets/local/common/<lang>/Something.atlas (file directly under lang) -> "local"
  if (parts[0] === "assets" && parts[1] === "local" && parts[2] === "common" && parts[3] && parts[4] && parts[4].includes(".")) {
    return "local";
  }
  // paytable/images, www/images
  if (rel.startsWith("paytable/")) return "paytable";
  if (rel.startsWith("www/")) return "www";
  return "other";
}

function main() {
  const args = process.argv.slice(2);
  const outputJson = args.includes("--json");
  const verbose = args.includes("--verbose");

  const { images, atlases, spriteSheetJsons } = collectAllRelevantFiles();

  const atlasPagePaths = new Set();
  const atlasResults = [];
  let totalAtlasRegions = 0;

  for (const ap of atlases) {
    const rel = path.relative(ROOT, ap);
    const result = countAtlasPagesAndRegions(ap);
    atlasResults.push({
      path: rel,
      textureFiles: result.textureFiles,
      regions: result.regions,
      pageNames: result.pageNames,
    });
    totalAtlasRegions += result.regions;
    const dir = path.dirname(ap);
    for (const name of result.pageNames) {
      atlasPagePaths.add(imageKey(path.join(dir, name)));
    }
  }

  const spriteSheetResults = [];
  const spriteSheetImagePaths = new Set();
  let totalSpriteFrames = 0;

  for (const j of spriteSheetJsons) {
    const result = countSpriteSheetFrames(j);
    if (result.frameCount > 0) {
      const dir = path.dirname(j);
      const base = path.basename(j, ".json");
      const rel = path.relative(ROOT, j);
      spriteSheetResults.push({
        path: rel,
        frameCount: result.frameCount,
      });
      totalSpriteFrames += result.frameCount;
      if (fs.existsSync(path.join(dir, base + ".png"))) {
        spriteSheetImagePaths.add(imageKey(path.join(dir, base + ".png")));
      } else {
        spriteSheetImagePaths.add(imageKey(path.join(dir, base + ".jpg")));
      }
    }
  }

  const allImageKeys = new Set(images.map(imageKey));
  const standaloneImages = images.filter((img) => {
    const k = imageKey(img);
    return !atlasPagePaths.has(k) && !spriteSheetImagePaths.has(k);
  });

  const textureFileCount =
    atlasPagePaths.size +
    spriteSheetImagePaths.size +
    standaloneImages.length;

  const totalDrawableRegions =
    totalAtlasRegions + totalSpriteFrames + standaloneImages.length;

  // --- By-category breakdown (so symbols, featurebuy, etc. are visible) ---
  const categoryStats = {};
  function addToCategory(cat, textureDelta, regionDelta) {
    if (!categoryStats[cat]) categoryStats[cat] = { textureFiles: 0, regions: 0 };
    categoryStats[cat].textureFiles += textureDelta;
    categoryStats[cat].regions += regionDelta;
  }
  for (const a of atlasResults) {
    const cat = pathToCategory(path.join(ROOT, a.path));
    addToCategory(cat, a.textureFiles, a.regions);
  }
  for (const s of spriteSheetResults) {
    const cat = pathToCategory(path.join(ROOT, s.path));
    addToCategory(cat, 1, s.frameCount);
  }
  for (const img of standaloneImages) {
    const cat = pathToCategory(img);
    addToCategory(cat, 1, 1);
  }

  // Summary
  const summary = {
    textureFiles: {
      total: textureFileCount,
      fromAtlases: atlasPagePaths.size,
      fromSpriteSheets: spriteSheetImagePaths.size,
      standalone: standaloneImages.length,
    },
    regionsAndFrames: {
      atlasRegions: totalAtlasRegions,
      spriteSheetFrames: totalSpriteFrames,
      standaloneAsOneEach: standaloneImages.length,
      totalDrawableRegions: totalDrawableRegions,
    },
    counts: {
      atlasFiles: atlases.length,
      atlasesWithMultiplePages: atlasResults.filter((a) => a.textureFiles > 1).length,
      spriteSheetJsonFiles: spriteSheetResults.length,
      imageFilesScanned: images.length,
    },
    byCategory: categoryStats,
  };

  if (outputJson) {
    const out = {
      summary,
      byCategory: categoryStats,
      atlases: atlasResults,
      spriteSheets: spriteSheetResults,
      standaloneImages: standaloneImages.map((p) => path.relative(ROOT, p)),
    };
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  // Human-readable report
  const lines = [
    "",
    "═══════════════════════════════════════════════════════════════",
    "  Zen Engine – Texture Count Report",
    "═══════════════════════════════════════════════════════════════",
    "",
    "  TEXTURE FILES (GPU textures loaded)",
    "  ─────────────────────────────────",
    `    Total texture files ...................... ${summary.textureFiles.total}`,
    `    From atlas pages .......................... ${summary.textureFiles.fromAtlases}`,
    `    From sprite sheets ....................... ${summary.textureFiles.fromSpriteSheets}`,
    `    Standalone images ........................ ${summary.textureFiles.standalone}`,
    "",
    "  REGIONS / FRAMES (drawable sub-textures)",
    "  ─────────────────────────────────",
    `    Atlas regions ............................ ${summary.regionsAndFrames.atlasRegions}`,
    `    Sprite sheet frames ...................... ${summary.regionsAndFrames.spriteSheetFrames}`,
    `    Standalone (1 per image) ................. ${summary.regionsAndFrames.standaloneAsOneEach}`,
    `    Total drawable regions ................... ${summary.regionsAndFrames.totalDrawableRegions}`,
    "",
    "  SOURCE FILES",
    "  ─────────────────────────────────",
    `    Atlas files (.atlas) ..................... ${summary.counts.atlasFiles}`,
    `    Multi-page atlases ....................... ${summary.counts.atlasesWithMultiplePages}`,
    `    Sprite sheet JSONs ...................... ${summary.counts.spriteSheetJsonFiles}`,
    `    Image files (all) ........................ ${summary.counts.imageFilesScanned}`,
    "",
    "  BY CATEGORY (texture files + regions – includes symbols, featurebuy, etc.)",
    "  ─────────────────────────────────",
  ];

  const sortedCategories = Object.keys(categoryStats).sort((a, b) => {
    const totA = categoryStats[a].textureFiles + categoryStats[a].regions;
    const totB = categoryStats[b].textureFiles + categoryStats[b].regions;
    return totB - totA;
  });
  for (const cat of sortedCategories) {
    const s = categoryStats[cat];
    lines.push(`    ${cat.padEnd(28)} ${String(s.textureFiles).padStart(4)} textures  ${String(s.regions).padStart(5)} regions`);
  }

  lines.push("", "═══════════════════════════════════════════════════════════════", "");

  console.log(lines.join("\n"));

  if (verbose) {
    console.log("  ATLASES (by region count, descending)\n");
    const byRegions = [...atlasResults].sort((a, b) => b.regions - a.regions);
    for (const a of byRegions) {
      const pages = a.textureFiles > 1 ? ` (${a.textureFiles} pages)` : "";
      console.log(`    ${a.regions} regions${pages}  ${a.path}`);
    }
    console.log("\n  SPRITE SHEETS (by frame count, descending)\n");
    const byFrames = [...spriteSheetResults].sort((a, b) => b.frameCount - a.frameCount);
    for (const s of byFrames) {
      console.log(`    ${s.frameCount} frames  ${s.path}`);
    }
    console.log("");
  }
}

main();
