var g_appInsightsInstrumentationKey = "";

var gPreloaderData = {
    languages: [ "bg", "cs", "da", "de", "el", "en","en_ss", "en-us", "es", "es-ar", "fi", "fr", "hi", "hu", "hr", "id", "it", "ja", "ko", "lt", "lv", "nl", "no", "pl", "pt", "pt-br", "ro", "ru", "sk", "sl", "sv", "th", "tr", "vi", "zh-cn" ],

    assets: [ {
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
    }
    ],

    isTitanOwned: true,
    splashScreens: {
        secondScreen: {
            doFade: true,
            initialHold: 1.5,
            secondaryHold: 1.0,
            images: {
                "Default": [
                    "images/introScreen/%LANGUAGE%/IntroScreen_Static_0.jpg",
                    "images/introScreen/%LANGUAGE%/IntroScreen_1.jpg"
                ],
                "21717": [
                    "images/introScreen/%LANGUAGE%/IntroScreen_Progressive_0.jpg",
                    "images/introScreen/%LANGUAGE%/IntroScreen_1.jpg"
                ],
                "18766": [
                    "images/introScreen/%LANGUAGE%/IntroScreen_Progressive_0.jpg",
                    "images/introScreen/%LANGUAGE%/IntroScreen_1.jpg"
                ],
                "18767": [
                    "images/introScreen/%LANGUAGE%/IntroScreen_Progressive_0.jpg",
                    "images/introScreen/%LANGUAGE%/IntroScreen_1.jpg"
                ],
                "18829": [
                    "images/introScreen/%LANGUAGE%/IntroScreen_Progressive_0.jpg",
                    "images/introScreen/%LANGUAGE%/IntroScreen_1.jpg"
                ],
                "18830": [
                    "images/introScreen/%LANGUAGE%/IntroScreen_Progressive_0.jpg",
                    "images/introScreen/%LANGUAGE%/IntroScreen_1.jpg"
                ],
                "18833": [ // FIXME: Needs to be Maple Moolah branding
                    "images/introScreen/%LANGUAGE%/IntroScreen_Progressive_0.jpg",
                    "images/introScreen/%LANGUAGE%/IntroScreen_1.jpg"
                ]
            },
            loadingWheel: "images/introScreen/loadingWheel.gif"
        }
    },

    /* DEBUG_START */
    jsFilesDebug: [
        // "lib/appinsights.js",
        "lib/pixi.js",
        "lib/pixi-particles.js",
        "lib/pixi-spine.js",
        "lib/bezier-easing.js",
        "lib/poseidon.js"
    ],
    /* DEBUG_END */
    jsFiles: [
        "lib/libs.min.js",
        "lib/poseidon.min.js"
    ]
};