var g_appInsightsInstrumentationKey = "";

// Inject custom game fonts before anything else runs so systemText can use them.
// Try local files first (woff2, woff, ttf), then fallback to CDN.
(function injectGameFonts() {
    try {
        var head = document.head || document.getElementsByTagName("head")[0];
        var basePath = "assets/global/common/fonts/";

        // Function to inject @font-face CSS rule with multiple sources
        function injectFontFace(fontFamily, sources) {
            var style = document.createElement("style");
            style.type = "text/css";
            var srcArray = [];
            for (var i = 0; i < sources.length; i++) {
                srcArray.push("url('" + sources[i].path + "') format('" + sources[i].format + "')");
            }
            var css = "@font-face { font-family: '" + fontFamily + "'; src: " + srcArray.join(", ") + "; }";
            if (style.styleSheet) {
                style.styleSheet.cssText = css;
            } else {
                style.appendChild(document.createTextNode(css));
            }
            head.appendChild(style);
        }

        // Function to load font from local files with fallback to CDN
        function loadFont(fontName, fontFamilyName, localFileName, cdnUrl) {
            var formats = [
                { ext: "woff2", format: "woff2" },
                { ext: "woff", format: "woff" },
                { ext: "ttf", format: "truetype" }
            ];

            // Build array of local font sources (browser will choose the best supported format)
            var localSources = [];
            for (var i = 0; i < formats.length; i++) {
                localSources.push({
                    path: basePath + localFileName + "." + formats[i].ext,
                    format: formats[i].format
                });
            }

            // Inject @font-face rules for local fonts immediately
            // Browser will automatically use the best supported format
            injectFontFace(fontFamilyName, localSources);

            // Try to load the font and verify it works
            var fontLoadTimeout = setTimeout(function () {
                // Timeout: local fonts didn't load in time, try CDN
                if (window && window.console && console.log) {
                    console.log("[Font] Local files not available or failed to load, falling back to CDN for " + fontName);
                }
                loadFromCDN();
            }, 2000); // 2 second timeout for local fonts

            function waitForLocalFont() {
                // Clear timeout since font loaded successfully
                clearTimeout(fontLoadTimeout);

                if (window && window.console && console.log) {
                    console.log("[Font] " + fontName + " font loaded successfully from local files");
                }
                waitForFont(fontFamilyName, fontName, "local");
            }

            function tryLoadLocalFont() {
                // Use Font Loading API to actively load and verify the font
                if (document.fonts && document.fonts.load) {
                    var fontSpec = '1em "' + fontFamilyName + '"';
                    document.fonts.load(fontSpec, 'The quick brown fox jumps over the lazy dog').then(function (loadedFonts) {
                        if (loadedFonts.length > 0) {
                            // Font loaded successfully from local files
                            waitForLocalFont();
                        } else {
                            // Font didn't load, might need more time or doesn't exist
                            // Wait a bit more before giving up
                            setTimeout(function () {
                                if (document.fonts && document.fonts.check) {
                                    if (document.fonts.check('1em "' + fontFamilyName + '"')) {
                                        waitForLocalFont();
                                    } else {
                                        // Still not loaded, try CDN
                                        clearTimeout(fontLoadTimeout);
                                        loadFromCDN();
                                    }
                                } else {
                                    // No check method, assume it worked
                                    waitForLocalFont();
                                }
                            }, 1000);
                        }
                    }).catch(function () {
                        // Font loading failed, wait a bit then check
                        setTimeout(function () {
                            if (document.fonts && document.fonts.check) {
                                if (document.fonts.check('1em "' + fontFamilyName + '"')) {
                                    waitForLocalFont();
                                } else {
                                    clearTimeout(fontLoadTimeout);
                                    loadFromCDN();
                                }
                            } else {
                                // No Font Loading API, assume local worked
                                waitForLocalFont();
                            }
                        }, 1000);
                    });
                } else if (document.fonts && document.fonts.ready) {
                    // Fallback: wait for fonts.ready
                    document.fonts.ready.then(function () {
                        setTimeout(function () {
                            if (document.fonts && document.fonts.check) {
                                if (document.fonts.check('1em "' + fontFamilyName + '"')) {
                                    waitForLocalFont();
                                } else {
                                    clearTimeout(fontLoadTimeout);
                                    loadFromCDN();
                                }
                            } else {
                                // Assume local worked
                                waitForLocalFont();
                            }
                        }, 500);
                    }).catch(function () {
                        clearTimeout(fontLoadTimeout);
                        loadFromCDN();
                    });
                } else {
                    // No Font Loading API available, give font time to load then proceed
                    setTimeout(function () {
                        waitForLocalFont();
                    }, 1500);
                }
            }

            // Start trying to load local font after a short delay to allow @font-face to be processed
            setTimeout(tryLoadLocalFont, 100);

            function loadFromCDN() {
                if (window && window.console && console.log) {
                    console.log("[Font] Local files not available, falling back to CDN for " + fontName);
                }

                var link = document.createElement("link");
                link.rel = "stylesheet";
                link.type = "text/css";
                link.href = cdnUrl;
                link.crossOrigin = "anonymous";

                link.onload = function () {
                    waitForFont(fontFamilyName, fontName, "CDN");
                };

                link.onerror = function () {
                    if (window && window.console && console.error) {
                        console.error("[Font] Failed to load " + fontName + " font from CDN");
                    }
                };

                head.appendChild(link);
            }
        }

        // Function to wait for font to be available
        function waitForFont(fontFamilyName, fontName, source) {
            function checkFont() {
                // Use Font Loading API if available
                if (document.fonts && document.fonts.check) {
                    if (document.fonts.check('1em "' + fontFamilyName + '"')) {
                        // Font is loaded
                        if (window && window.console && console.log) {
                            console.log("[Font] " + fontName + " font loaded successfully from " + source);
                        }
                        return;
                    }
                    // Wait for fonts.ready
                    if (document.fonts.ready) {
                        document.fonts.ready.then(function () {
                            if (document.fonts.check('1em "' + fontFamilyName + '"')) {
                                if (window && window.console && console.log) {
                                    console.log("[Font] " + fontName + " font loaded successfully from " + source);
                                }
                            } else {
                                // Fallback: force font load by creating element
                                forceFontLoad(fontFamilyName);
                            }
                        });
                    } else {
                        forceFontLoad(fontFamilyName);
                    }
                } else {
                    // Fallback for browsers without Font Loading API
                    forceFontLoad(fontFamilyName);
                }
            }

            function forceFontLoad(familyName) {
                // Force font to load by creating a hidden element
                if (document.body) {
                    var testElement = document.createElement("span");
                    testElement.style.fontFamily = '"' + familyName + '"';
                    testElement.style.position = "absolute";
                    testElement.style.left = "-9999px";
                    testElement.style.visibility = "hidden";
                    testElement.style.opacity = "0";
                    testElement.textContent = familyName;
                    document.body.appendChild(testElement);

                    // Remove after font loads (or timeout)
                    setTimeout(function () {
                        if (testElement.parentNode) {
                            testElement.parentNode.removeChild(testElement);
                        }
                    }, 2000);
                } else {
                    // Body not ready, wait for it
                    if (document.addEventListener) {
                        document.addEventListener("DOMContentLoaded", function () {
                            forceFontLoad(familyName);
                        });
                    } else {
                        setTimeout(function () {
                            forceFontLoad(familyName);
                        }, 100);
                    }
                }
            }

            // Small delay to allow @font-face to be processed
            setTimeout(checkFont, 50);
        }

        // Load "The Last Shuriken" font - try local first, then CDN
        loadFont("The Last Shuriken", "The Last Shuriken", "TheLastShuriken", "https://fonts.cdnfonts.com/css/the-last-shuriken");

        // Load "Abolition" font - try local first, then CDN
        loadFont("Abolition", "Abolition", "Abolition", "https://fonts.cdnfonts.com/css/abolition-test");

    } catch (e) {
        // Fail silently – text will just fall back to default fonts.
        if (window && window.console && console.warn) {
            console.warn("[Font] Failed to inject custom fonts:", e);
        }
    }
})();

var gPreloaderData = {
    languages: ["bg", "cs", "da", "de", "el", "en", "en_ss", "en-us", "es", "es-ar", "fi", "fr", "hi", "hu", "hr", "id", "it", "ja", "ko", "lt", "lv", "nl", "no", "pl", "pt", "pt-br", "ro", "ru", "sk", "sl", "sv", "th", "tr", "vi", "zh-cn"],

    assets: [{
        id: "C_Config_%MODULE_ID%.json",
        fileType: "assetCollection",
        path: "config/C_Config_%MODULE_ID%.json"
    },
    {
        id: "C_Common.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_Common.json"
    },
    {
        id: "C_BaseInitial.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_BaseInitial.json"
    },
    {
        id: "C_BaseInitial_Prereq_Global.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_BaseInitial_Prereq_Global.json"
    },
    {
        id: "C_SymbolsInitial.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_SymbolsInitial.json"
    },
    {
        id: "C_JackpotCommon_Initial_Prereq.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_JackpotCommon_Initial_Prereq.json"
    },
    {
        id: "C_JackpotCommon_Initial.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_JackpotCommon_Initial.json"
    },
    {
        id: "C_FreespinsChoice_Initial.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_FreespinsChoice_Initial.json"
    },
    {
        id: "C_Console.json",
        fileType: "assetCollection",
        path: "assets/global/%CLIENT_MODE%/C_Console.json"
    },
    {
        id: "C_BaseInitial_Prereq_Local.json",
        fileType: "assetCollection",
        path: "assets/local/common/%LANGUAGE%/C_BaseInitial_Prereq_Local.json"
    },
    {
        id: "C_FreespinsChoice_InitialLocal.json",
        fileType: "assetCollection",
        path: "assets/local/common/%LANGUAGE%/C_FreespinsChoice_InitialLocal.json"
    },
    {
        id: "Strings.json",
        fileType: "json",
        path: "assets/local/common/%LANGUAGE%/Strings.json"
    },
    {
        id: "GameStrings.json",
        fileType: "json",
        path: "assets/local/common/%LANGUAGE%/GameStrings.json"
    },
    {
        id: "levels.json",
        fileType: "json",
        path: "config/levels/%CLIENT_MODE%/levels.json"
    },
    {
        id: "C_Ultimate_Maxways.json",
        fileType: "assetCollection",
        path: "assets/global/common/C_Ultimate_Maxways.json"
    },
    {
        id: "C_Ultimate_Maxways_Local.json",
        fileType: "assetCollection",
        path: "assets/local/common/%LANGUAGE%/C_Ultimate_Maxways_Local.json"
    }
    ],

    isTitanOwned: true,
    splashScreens: {
        secondScreen: {
            doFade: true,
            initialHold: 1.5,
            secondaryHold: 1.0,
            images: {
                "Default": [],
                "21717": [],
                "18766": [],
                "18767": [],
                "18829": [],
                "18830": [],
                "18833": []
            },
            loadingWheel: undefined
        }
    },

    /* DEBUG_START */
    jsFilesDebug: [
        // "lib/appinsights.js",
        "lib/pixi.js",
        "lib/pixi-particles.js",
        "lib/pixi-spine.js",
        "lib/bezier-easing.js",
        "lib/lions.js"
    ],
    /* DEBUG_END */
    jsFiles: [
        "lib/libs.min.js",
        "lib/lions.min.js"
    ]
};