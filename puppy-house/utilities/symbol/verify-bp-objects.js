#!/usr/bin/env node

/**
 * Verification script to check BP height objects in animations
 */

const fs = require('fs');
const path = require('path');

// Animation patterns to check
const ANIMATION_PATTERNS = [
    /^(.+_)?Height([2-8])$/i,
    /^(.+_)?Win_H([2-8])$/i,
    /^(.+_)?Turbo_Win_Height([2-8])$/i
];

/**
 * Extract the height number from animation name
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
 */
function shouldProcessAnimation(animName) {
    return ANIMATION_PATTERNS.some(pattern => pattern.test(animName));
}

/**
 * Verify a single animation
 * @param {string} animName - Animation name
 * @param {Object} animData - Animation data
 * @param {Object} options - { noFrame: true } = expect BP_H*_Frame always hidden (BP-only mode)
 */
function verifyAnimation(animName, animData, options = {}) {
    const targetHeight = getHeightFromAnimName(animName);
    if (targetHeight === null) {
        return { status: 'skip', message: 'Not a height animation' };
    }
    
    if (!animData.slots) {
        return { status: 'error', message: 'No slots found' };
    }
    
    const issues = [];
    const info = [];
    const noFrame = options.noFrame === true;
    
    // Check that all BP_H2 through BP_H8 and frames exist
    for (let h = 2; h <= 8; h++) {
        const bpName = `BP_H${h}`;
        const bpFrameName = `BP_H${h}_Frame`;
        
        // Check BP_H*
        if (!animData.slots[bpName]) {
            issues.push(`Missing ${bpName}`);
        } else {
            const slot = animData.slots[bpName];
            if (!slot.attachment || !slot.attachment[0]) {
                issues.push(`${bpName} has no attachment data`);
            } else {
                const attachmentName = slot.attachment[0].name;
                if (h === targetHeight) {
                    if (attachmentName !== bpName) {
                        issues.push(`${bpName} should be visible but attachment is: ${attachmentName}`);
                    } else {
                        info.push(`✓ ${bpName} is visible`);
                        if (slot.color) {
                            info.push(`  └─ Has color animation (fades at ${slot.color[0].time}s)`);
                        }
                    }
                } else {
                    if (attachmentName !== null) {
                        issues.push(`${bpName} should be hidden but attachment is: ${attachmentName}`);
                    }
                }
            }
        }
        
        // Check BP_H*_Frame (in noFrame mode, frame is always expected hidden)
        if (!animData.slots[bpFrameName]) {
            issues.push(`Missing ${bpFrameName}`);
        } else {
            const slot = animData.slots[bpFrameName];
            if (!slot.attachment || !slot.attachment[0]) {
                issues.push(`${bpFrameName} has no attachment data`);
            } else {
                const attachmentName = slot.attachment[0].name;
                if (noFrame) {
                    // BP-only mode: frame should always be hidden
                    if (attachmentName !== null) {
                        issues.push(`${bpFrameName} should be hidden (no-frame mode) but attachment is: ${attachmentName}`);
                    }
                } else if (h === targetHeight) {
                    if (attachmentName !== bpFrameName) {
                        issues.push(`${bpFrameName} should be visible but attachment is: ${attachmentName}`);
                    } else {
                        info.push(`✓ ${bpFrameName} is visible`);
                        if (slot.color) {
                            info.push(`  └─ Has color animation (fades at ${slot.color[0].time}s)`);
                        }
                    }
                } else {
                    if (attachmentName !== null) {
                        issues.push(`${bpFrameName} should be hidden but attachment is: ${attachmentName}`);
                    }
                }
            }
        }
    }
    
    if (issues.length > 0) {
        return { status: 'error', issues, info };
    } else {
        return { status: 'ok', info };
    }
}

/**
 * Verify JSON file
 * @param {string} filePath - Path to JSON file
 * @param {Object} options - { noFrame: true } = expect BP_H*_Frame always hidden (BP-only mode)
 */
function verifyFile(filePath, options = {}) {
    console.log(`\nVerifying file: ${filePath}`);
    if (options.noFrame) {
        console.log('Mode: BP-only (BP_H*_Frame must always be hidden)');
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
    
    // Verify each animation
    let okCount = 0;
    let errorCount = 0;
    let skipCount = 0;
    
    for (const [animName, animData] of Object.entries(jsonData.animations)) {
        if (shouldProcessAnimation(animName)) {
            const result = verifyAnimation(animName, animData, options);
            
            if (result.status === 'ok') {
                console.log(`\n✓ ${animName}` + ' '.repeat(Math.max(1, 40 - animName.length)) + '[OK]');
                if (result.info && result.info.length > 0) {
                    result.info.forEach(msg => console.log(`  ${msg}`));
                }
                okCount++;
            } else if (result.status === 'error') {
                console.log(`\n✗ ${animName}` + ' '.repeat(Math.max(1, 40 - animName.length)) + '[ERROR]');
                if (result.info && result.info.length > 0) {
                    result.info.forEach(msg => console.log(`  ${msg}`));
                }
                if (result.issues) {
                    result.issues.forEach(issue => console.log(`  ⚠ ${issue}`));
                }
                errorCount++;
            } else {
                skipCount++;
            }
        }
    }
    
    console.log('\n' + '='.repeat(80));
    console.log('VERIFICATION SUMMARY');
    console.log('='.repeat(80));
    console.log(`✓ OK:     ${okCount}`);
    console.log(`✗ Errors: ${errorCount}`);
    console.log(`- Skipped: ${skipCount}`);
    
    if (errorCount === 0) {
        console.log('\n✓ All animations verified successfully!');
    } else {
        console.log('\n⚠ Some animations have issues. Please review the errors above.');
    }
}

// Main execution
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.error('Usage: node verify-bp-objects.js <path-to-json-file> [--no-frame]');
        console.error('\nOptions:');
        console.error('  --no-frame    Expect BP_H*_Frame always hidden (for files processed with add-bp-height-objects.js --no-frame)');
        console.error('\nExamples:');
        console.error('  node verify-bp-objects.js "../assets/.../Secondary_Symbols_Symbol4.json"');
        console.error('  node verify-bp-objects.js "../assets/.../Secondary_ScatterSymbol.json" --no-frame');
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
    
    verifyFile(filePath, { noFrame });
}

module.exports = { verifyFile, verifyAnimation };
