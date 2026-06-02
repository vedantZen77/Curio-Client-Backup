#!/usr/bin/env node

/**
 * Script to add BP_H2 through BP_H8_Frame objects to animation slots
 * For Height animations, only the corresponding BP_H* should be visible
 */

const fs = require('fs');
const path = require('path');

// Animation patterns to match (case-insensitive)
const ANIMATION_PATTERNS = [
    /^(.+_)?Height([2-8])$/i,
    /^(.+_)?Win_H([2-8])$/i,
    /^(.+_)?Turbo_Win_Height([2-8])$/i
];

// All BP height objects to add
const BP_HEIGHTS = [2, 3, 4, 5, 6, 7, 8];

/**
 * Extract the height number from animation name
 * @param {string} animName - Animation name
 * @returns {number|null} - Height number (2-8) or null
 */
function getHeightFromAnimName(animName) {
    for (const pattern of ANIMATION_PATTERNS) {
        const match = animName.match(pattern);
        if (match) {
            return parseInt(match[2], 10);
        }
    }
    return null;
}

/**
 * Check if animation should be processed
 * @param {string} animName - Animation name
 * @returns {boolean}
 */
function shouldProcessAnimation(animName) {
    return ANIMATION_PATTERNS.some(pattern => pattern.test(animName));
}

/**
 * Create BP height object for slot
 * @param {number} height - Height number (2-8)
 * @param {boolean} isFrame - Whether this is a frame object
 * @param {number} targetHeight - The target height for this animation
 * @param {Object|null} existingColorData - Existing color data if any
 * @param {Object} options - { noFrame: true } = BP_H*_Frame always hidden (only BP_H* visible)
 * @returns {Object}
 */
function createBPHeightObject(height, isFrame, targetHeight, existingColorData = null, options = {}) {
    const slotName = isFrame ? `BP_H${height}_Frame` : `BP_H${height}`;
    // When noFrame mode: only BP_H* can be visible, BP_H*_Frame is always null
    const isVisible = isFrame && options.noFrame ? false : (height === targetHeight);
    
    const obj = {
        attachment: [
            {
                time: 0,
                name: isVisible ? slotName : null
            }
        ]
    };
    
    // Add color property if this is the visible height and color data exists (never for frame in noFrame mode)
    if (isVisible && existingColorData) {
        obj.color = existingColorData;
    }
    
    return obj;
}

/**
 * Process a single animation
 * @param {string} animName - Animation name
 * @param {Object} animData - Animation data
 * @param {Object} options - { noFrame: true } = only BP_H* visible, BP_H*_Frame always hidden
 * @returns {Object} - Updated animation data
 */
function processAnimation(animName, animData, options = {}) {
    const targetHeight = getHeightFromAnimName(animName);
    if (targetHeight === null) {
        return animData;
    }
    
    console.log(`Processing ${animName} (Height ${targetHeight})${options.noFrame ? ' [BP only, no frame]' : ''}...`);
    
    // Ensure slots object exists
    if (!animData.slots) {
        animData.slots = {};
    }
    
    // Check if existing BP_H* objects have color properties (only BP_H* gets color in noFrame mode)
    const existingBPName = `BP_H${targetHeight}`;
    const existingBPFrameName = `BP_H${targetHeight}_Frame`;
    
    let existingColorData = null;
    let existingFrameColorData = null;
    
    if (animData.slots[existingBPName] && animData.slots[existingBPName].color) {
        existingColorData = animData.slots[existingBPName].color;
        console.log(`  Found existing color data for ${existingBPName}`);
    }
    
    if (!options.noFrame && animData.slots[existingBPFrameName] && animData.slots[existingBPFrameName].color) {
        existingFrameColorData = animData.slots[existingBPFrameName].color;
        console.log(`  Found existing color data for ${existingBPFrameName}`);
    }
    
    // Create new slots object with BP objects at the beginning
    const newSlots = {};
    
    // Add all BP_H* and BP_H*_Frame objects in order
    for (const height of BP_HEIGHTS) {
        const bpName = `BP_H${height}`;
        const bpFrameName = `BP_H${height}_Frame`;
        
        // Determine which color data to use (frame gets no color in noFrame mode)
        const colorData = height === targetHeight ? existingColorData : null;
        const frameColorData = (height === targetHeight && !options.noFrame) ? existingFrameColorData : null;
        
        newSlots[bpName] = createBPHeightObject(height, false, targetHeight, colorData, options);
        newSlots[bpFrameName] = createBPHeightObject(height, true, targetHeight, frameColorData, options);
    }
    
    // Add all other existing slots
    for (const [slotName, slotData] of Object.entries(animData.slots)) {
        // Skip if it's a BP_H* slot (we already added them)
        if (/^BP_H[2-8](_Frame)?$/i.test(slotName)) {
            continue;
        }
        newSlots[slotName] = slotData;
    }
    
    // Update animation data
    animData.slots = newSlots;
    
    return animData;
}

/**
 * Process JSON file
 * @param {string} filePath - Path to JSON file
 * @param {Object} options - { noFrame: true } = only BP_H* visible, BP_H*_Frame always hidden
 */
function processFile(filePath, options = {}) {
    console.log(`\nProcessing file: ${filePath}`);
    if (options.noFrame) {
        console.log('Mode: BP_H* only visible, BP_H*_Frame always hidden');
    }
    console.log('='.repeat(80));
    
    // Read file
    let jsonData;
    try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        jsonData = JSON.parse(fileContent);
    } catch (error) {
        console.error(`Error reading file: ${error.message}`);
        process.exit(1);
    }
    
    // Check if animations exist
    if (!jsonData.animations) {
        console.error('No animations found in JSON file');
        process.exit(1);
    }
    
    // Process each animation
    let processedCount = 0;
    for (const [animName, animData] of Object.entries(jsonData.animations)) {
        if (shouldProcessAnimation(animName)) {
            jsonData.animations[animName] = processAnimation(animName, animData, options);
            processedCount++;
        }
    }
    
    console.log('\n' + '='.repeat(80));
    console.log(`Processed ${processedCount} animations`);
    
    // Write back to file
    try {
        const outputJson = JSON.stringify(jsonData, null, '\t');
        fs.writeFileSync(filePath, outputJson, 'utf8');
        console.log(`\nSuccessfully updated: ${filePath}`);
    } catch (error) {
        console.error(`Error writing file: ${error.message}`);
        process.exit(1);
    }
}

// Main execution
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.error('Usage: node add-bp-height-objects.js <path-to-json-file> [--no-frame]');
        console.error('\nOptions:');
        console.error('  --no-frame    Only BP_H* visible for the correct height; BP_H*_Frame always hidden (null)');
        console.error('                Use for files like Secondary_ScatterSymbol.json where frames are not shown.');
        console.error('\nExamples:');
        console.error('  node add-bp-height-objects.js "../assets/.../Secondary_Symbols_Symbol4.json"');
        console.error('  node add-bp-height-objects.js "../assets/.../Secondary_ScatterSymbol.json" --no-frame');
        process.exit(1);
    }
    
    const noFrame = args.includes('--no-frame');
    const fileArgs = args.filter(a => a !== '--no-frame');
    
    if (fileArgs.length === 0) {
        console.error('Please provide the path to the JSON file.');
        process.exit(1);
    }
    
    const filePath = path.resolve(fileArgs[0]);
    
    if (!fs.existsSync(filePath)) {
        console.error(`File not found: ${filePath}`);
        process.exit(1);
    }
    
    processFile(filePath, { noFrame });
}

module.exports = { processFile, processAnimation, getHeightFromAnimName };
