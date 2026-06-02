"use strict";
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var Minifier;
        (function (Minifier) {
            /**
             * Provides a wrapper to console.log(), so that debug messages can be suppressed if the
             * "verbose" flag is not set.
             */
            class Debug {
                /**
                 * Prints a debug message to the console. The "verbose" flag must be set to true for output to appear.
                 * @param message
                 */
                static log(message) {
                    if (Debug.verbose) {
                        console.log(message);
                    }
                }
                /**
                 * Prints a debug message to the console. The "verbose" flag must be set to true for output to appear.
                 * @param message
                 */
                static warn(message) {
                    if (Debug.verbose) {
                        console.warn(message);
                    }
                }
                /**
                 * Prints a debug message to the console. The "verbose" flag must be set to true for output to appear.
                 * @param message
                 */
                static error(message) {
                    if (Debug.verbose) {
                        console.error(message);
                    }
                }
            }
            /**
             * If true, debug messages will be printed to the console.
             */
            Debug.verbose = false;
            Minifier.Debug = Debug;
        })(Minifier = Tools.Minifier || (Tools.Minifier = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var Minifier;
        (function (Minifier) {
            /**
             * The Files class provides utility static methods for reading and writing JSON files
             */
            class Files {
                /**
                 * Returns the short name of a file based on the file's full path
                 * @param path Full path of file
                 */
                static getShortName(path) {
                    return (String(path).split("/").slice(-1))[0];
                }
                /**
                 * Reads a UTF8 JSON file to the filesystem.
                 * @param path      Path to file to be written.
                 * @returns The contents of the file as a JSON object
                 */
                static readJsonFile(path, encoding = "utf8") {
                    let file = fs.readFileSync(path, encoding);
                    file = file.trim();
                    return json5.parse(file);
                }
                /**
                 * Reads a binary file to the filesystem.
                 * @param path      Path to file to be written.
                 * @returns The contents of the file as a Binary stream
                 */
                static readFile(path, encoding) {
                    return fs.readFileSync(path, encoding);
                }
                /**
                 * Writes a UTF8 file to the filesystem.
                 * @param content   File contents.
                 * @param path      Path to file to be written.
                 */
                static writeFile(content, path, encoding = "utf8") {
                    fs.writeFileSync(path, content, encoding);
                }
                /**
                 * recursively deletes files and/or directories from the root
                 * @param path root path/file
                 */
                static deleteRecursive(path) {
                    if (fs.existsSync(path)) {
                        if (fs.lstatSync(path).isDirectory()) {
                            fs.readdirSync(path).forEach((file, index) => {
                                Files.deleteRecursive(path + "/" + file);
                            });
                            Minifier.Debug.log("... Deleting path : " + path);
                            fs.rmdirSync(path);
                        }
                        else {
                            Minifier.Debug.log("... Deleting file : " + path);
                            fs.unlinkSync(path);
                        }
                    }
                }
            }
            Minifier.Files = Files;
        })(Minifier = Tools.Minifier || (Tools.Minifier = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/* tslint:disable:no-var-requires */
let fs = require("fs");
let json5 = require("json5");
/* tslint:enable:no-var-requires */ 
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var Minifier;
        (function (Minifier) {
            /**
             * Configuration settings for the minifier
             */
            class ProcessorSettings {
                constructor() {
                    /**
                     * TRUE if certification version should be added to JS output
                     */
                    this.showCertificiation = true;
                    /**
                     * Flag for whether the tool is running in "release" mode
                     */
                    this.releaseMode = false;
                }
            }
            Minifier.ProcessorSettings = ProcessorSettings;
        })(Minifier = Tools.Minifier || (Tools.Minifier = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/* tslint:disable:no-var-requires */
let uglifyJS = require("uglify-js");
let cleanCSS = require("clean-css");
let sha1 = require("sha1");
/* tslint:enable:no-var-requires */
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var Minifier;
        (function (Minifier_1) {
            /**
             * The processor is responsible for minifying all the files that could be minified
             */
            class Minifier {
                /**
                 * Recursively minify all JSON, CSS and JS files in the given path
                 * @param settings The configuration settings
                 * @param path The path
                 */
                static minify(settings, path) {
                    let fileList = [];
                    let files = fs.readdirSync(path);
                    files.forEach((file) => {
                        let fullPath = String(path + "/" + file);
                        if (fs.statSync(fullPath).isDirectory()) {
                            Minifier.minify(settings, fullPath);
                        }
                        else {
                            if (fullPath.endsWith(".json") || fullPath.endsWith(".css")) {
                                fileList.push(fullPath);
                            }
                        }
                    });
                    let hashText = "";
                    for (let file of fileList) {
                        if (file.endsWith("RuleSet.json")) {
                            continue;
                        }
                        let fileBuffer = Minifier_1.Files.readFile(file);
                        if (fileBuffer.length === 0) {
                            continue;
                        }
                        let fileData = fileBuffer.toString().replace(/^\uFEFF/, "");
                        if (file.endsWith(".json")) {
                            if (settings.releaseMode) {
                                try {
                                    let outputJSON = JSON.stringify(json5.parse(fileData));
                                    Minifier_1.Files.writeFile(outputJSON, file);
                                    hashText += outputJSON;
                                }
                                catch (error) {
                                    throw new Error("ERROR parsing file: " + file + "\n" + error);
                                }
                            }
                            else {
                                Minifier_1.Debug.log("... Minify: " + file);
                            }
                        }
                        else if (file.endsWith(".css")) {
                            if (settings.releaseMode) {
                                let outputCSS = new cleanCSS({}).minify(fileData).styles;
                                Minifier_1.Files.writeFile(outputCSS, file);
                                hashText += outputCSS;
                            }
                            else {
                                Minifier_1.Debug.log("... Minify: " + file);
                            }
                        }
                        else if (file.endsWith(".js")) {
                            if (settings.releaseMode) {
                                let result = uglifyJS.minify(fileData, Minifier.MINIFY_OPTIONS);
                                if (result.error) {
                                    throw JSON.stringify(result.error);
                                }
                                let outputJS = result.code;
                                Minifier_1.Files.writeFile(outputJS, file);
                                hashText += outputJS;
                            }
                            else {
                                Minifier_1.Debug.log("... Minify: " + file);
                            }
                        }
                    }
                    Minifier._hashList.push(sha1(hashText));
                }
                /**
                 * Composite the Javascript, add the version information, then minify it
                 * @param settings The configuration settings
                 */
                static compositeJavascript(settings) {
                    let minificationConfig = settings.config.minification;
                    if (minificationConfig.length === undefined) {
                        minificationConfig = [minificationConfig];
                    }
                    for (let node of minificationConfig) {
                        let outputJS = "";
                        Minifier_1.Debug.log("+ Creating : " + node.targetFile);
                        for (let file of node.sourceFiles) {
                            if (!fs.existsSync(settings.targetPath + "/" + file)) {
                                throw new Error("File not found : " + file);
                            }
                            let fileBuffer = Minifier_1.Files.readFile(settings.targetPath + "/" + file);
                            if (fileBuffer.length === 0) {
                                continue;
                            }
                            let fileData = fileBuffer.toString().replace(/^\uFEFF/, "");
                            outputJS += fileData + "\n";
                        }
                        let result = uglifyJS.minify(outputJS, Minifier.MINIFY_OPTIONS);
                        if (result.error) {
                            throw JSON.stringify(result.error);
                        }
                        if (node.addVersion !== false) {
                            let pos = result.code.indexOf("var g_versionMap=");
                            if (pos > 0) {
                                result.code = result.code.substr(0, pos).trim();
                            }
                            result.code += "\n" + "var g_versionMap=" + JSON.stringify(Minifier._versionMap) + "\n";
                        }
                        if (settings.releaseMode) {
                            for (let file of node.sourceFiles) {
                                Minifier_1.Debug.log("... Deleting file : " + file);
                                fs.unlinkSync(settings.targetPath + "/" + file);
                            }
                        }
                        Minifier_1.Files.writeFile(result.code, settings.targetPath + "/" + node.targetFile);
                    }
                }
                /**
                 * Calculate the build hash
                 * @param settings The configuration settings
                 */
                static calculateHash(settings) {
                    let hashString = "";
                    for (let hash of Minifier._hashList) {
                        hashString += hash;
                    }
                    Minifier._buildHash = sha1(hashString);
                    Minifier._commentText =
                        "/*** VERSION: " + Minifier._buildVersion + " ***/\n" +
                            "/*** SHA: " + Minifier._buildHash.toUpperCase() + " ***/\n";
                    if (Minifier._certificationVersion && settings.showCertificiation) {
                        Minifier._commentText += "/*** CERT: " + Minifier._certificationVersion + " ***/\n";
                    }
                    Minifier_1.Debug.log("\n\n" + Minifier._commentText + "\n");
                }
                /**
                 * Add the build hash and comment to the top of every JS and CSS file
                 * @param settings The configuration settings
                 * @param path The current path being processed
                 */
                static processHash(settings, path) {
                    let fileList = [];
                    let files = fs.readdirSync(path);
                    files.forEach((file) => {
                        let fullPath = String(path + "/" + file);
                        if (fs.statSync(fullPath).isDirectory()) {
                            Minifier.processHash(settings, fullPath);
                        }
                        else {
                            if (fullPath.endsWith(".js") || fullPath.endsWith(".css")) {
                                fileList.push(fullPath);
                            }
                        }
                    });
                    for (let file of fileList) {
                        let fileBuffer = Minifier_1.Files.readFile(file);
                        if (fileBuffer.length === 0) {
                            continue;
                        }
                        let fileData = fileBuffer.toString().replace(/^\uFEFF/, "");
                        fileData = Minifier._commentText + Minifier.removeLeadingComments(fileData);
                        if (settings.releaseMode) {
                            Minifier_1.Files.writeFile(fileData, file);
                        }
                        else {
                            Minifier_1.Debug.log("... Commented: " + file);
                        }
                    }
                }
                /**
                 * Modify "GameAssets.min.js" to refer to the minified JS file
                 * @param settings The configuration settings
                 */
                static updateGameAssetJS(settings) {
                    let filePath = settings.targetPath + "/GameAssets.min.js";
                    if (!fs.existsSync(filePath)) {
                        return;
                    }
                    let minificationConfig = settings.config.minification;
                    if (minificationConfig.length === undefined) {
                        minificationConfig = [minificationConfig];
                    }
                    let fileData = Minifier_1.Files.readFile(filePath).toString();
                    let startPos = fileData.indexOf("/*REPLACE_START*/");
                    if (startPos < 0) {
                        // This is a non-terminal error; the section may not exist due to the game owned preloader
                        // Just minify the source and move on
                        let result = uglifyJS.minify(fileData, Minifier.MINIFY_OPTIONS);
                        if (result.error) {
                            throw JSON.stringify(result.error);
                        }
                        Minifier_1.Files.writeFile(result.code, filePath);
                    }
                    else {
                        let endPos = fileData.indexOf("/*REPLACE_END*/", startPos);
                        if (endPos < 0) {
                            // If there's a start but no end... Yeah, that's *definitely* an error
                            throw new Error("REPLACE_END not found in GameAssets.min.js");
                        }
                        let outputJS = fileData.substr(0, startPos) + "\n";
                        for (let i = 0; i < minificationConfig.length; i++) {
                            if (i > 0) {
                                outputJS += ",\n";
                            }
                            outputJS += JSON.stringify({ id: minificationConfig[i].targetFile, path: "./" + minificationConfig[i].targetFile, map: "game" });
                        }
                        outputJS += fileData.substr(endPos + 15) + "\n";
                        let result = uglifyJS.minify(outputJS, Minifier.MINIFY_OPTIONS);
                        if (result.error) {
                            throw JSON.stringify(result.error);
                        }
                        Minifier_1.Files.writeFile(result.code, filePath);
                    }
                }
                /**
                 * Extract the version numbers from package.json and package-lock.json
                 * @param settings The configuration settings
                 */
                static extractVersions(settings) {
                    let json = Minifier_1.Files.readJsonFile(settings.targetPath + "/../package.json");
                    Minifier._versionMap[json.name] = json.version;
                    Minifier_1.Debug.log("     " + json.name + " = " + Minifier._versionMap[json.name]);
                    Minifier._buildVersion = json.version;
                    if (settings.config && settings.config.versioning && settings.config.versioning.certification) {
                        Minifier._certificationVersion = String(settings.config.versioning.certification);
                        if (Minifier._certificationVersion === "") {
                            Minifier._certificationVersion = undefined;
                        }
                    }
                    json = Minifier_1.Files.readJsonFile(settings.targetPath + "/../package-lock.json");
                    let lockVersion = parseInt(json.lockfileVersion, 10);
                    Minifier_1.Debug.log("Lock File Version : " + lockVersion);
                    if (lockVersion <= 2) {
                        for (let key of Object.keys(json.dependencies)) {
                            if (key.startsWith("zen")) {
                                Minifier._versionMap[key] = json.dependencies[key].version;
                                Minifier_1.Debug.log("     " + key + " = " + Minifier._versionMap[key]);
                            }
                        }
                    }
                    else {
                        for (let key of Object.keys(json.packages)) {
                            if (key.startsWith("node_modules/zen")) {
                                let shortKey = key.substring(13);
                                if (shortKey.indexOf("node_modules") > 0) {
                                    continue;
                                }
                                Minifier._versionMap[shortKey] = json.packages[key].version;
                                Minifier_1.Debug.log("     " + shortKey + " = " + Minifier._versionMap[shortKey]);
                            }
                        }
                    }
                }
                /**
                 * Delete files/paths specified in the configuration
                 * @param settings The configuration settings
                 */
                static deleteSpecificFiles(settings) {
                    let deleteList = settings.config.deleteList;
                    if (deleteList && (deleteList.length > 0)) {
                        for (let file of deleteList) {
                            let filePath = settings.targetPath + "/" + file;
                            Minifier_1.Files.deleteRecursive(filePath);
                        }
                    }
                }
                /**
                 * Removes all leading comments. Used in cases where this is run on a file that is already
                 * branded with version information.
                 * @param contents The file contents
                 */
                static removeLeadingComments(contents) {
                    contents = contents.trim();
                    while (contents.startsWith("/**")) {
                        let endLine = contents.indexOf("**/");
                        if (endLine > 0) {
                            contents = contents.substr(endLine + 3).trim();
                        }
                        else {
                            break;
                        }
                    }
                    return contents;
                }
            }
            Minifier.MINIFY_OPTIONS = {
                compress: {
                    sequences: false,
                },
            };
            Minifier._hashList = [];
            Minifier._buildVersion = "";
            Minifier._versionMap = {};
            Minifier_1.Minifier = Minifier;
        })(Minifier = Tools.Minifier || (Tools.Minifier = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/// <reference path="processorSettings.ts" />
/// <reference path="minifier.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var Minifier;
        (function (Minifier) {
            /**
             * Main application class for the minifier tool
             */
            class Application {
                /**
                 * Tool entry point
                 * @param args Command-line arguments provided in execution
                 * @returns An error code, or "0" for successful execution
                 */
                static execute(args) {
                    let params = [];
                    let settings = new Minifier.ProcessorSettings();
                    for (let i = 2; i < process.argv.length; i++) {
                        let param = process.argv[i];
                        if (param.startsWith("-")) {
                            param = param.toLowerCase();
                            switch (param) {
                                case "-v":
                                case "--verbose":
                                    Minifier.Debug.verbose = true;
                                    break;
                                case "-r":
                                case "--release":
                                    settings.releaseMode = true;
                                    break;
                                case "-sc1":
                                    settings.showCertificiation = true;
                                    break;
                                case "-sc0":
                                    settings.showCertificiation = false;
                                    break;
                                default:
                                    Minifier.Debug.log("*** Unknown parameter : " + param);
                                    break;
                            }
                        }
                        else {
                            params.push(param);
                        }
                    }
                    settings.targetPath = params.shift();
                    if (!settings.targetPath) {
                        throw new Error("Minifier: Target path not provided");
                    }
                    settings.configPath = params.shift();
                    if (!settings.configPath || !fs.existsSync(settings.configPath)) {
                        throw new Error("Minifier: Config file not provided");
                    }
                    settings.config = Minifier.Files.readJsonFile(settings.configPath);
                    Minifier.Debug.log("> Extract versions from package");
                    Minifier.Minifier.extractVersions(settings);
                    Minifier.Debug.log("> Composite Javascript");
                    Minifier.Minifier.compositeJavascript(settings);
                    Minifier.Debug.log("> Minify all CSS, JS and JSON");
                    Minifier.Minifier.minify(settings, settings.targetPath);
                    if (settings.releaseMode) {
                        Minifier.Debug.log("> Calculate the SHA1 key");
                        Minifier.Minifier.calculateHash(settings);
                        Minifier.Debug.log("> Update GameAssets.min.js");
                        Minifier.Minifier.updateGameAssetJS(settings);
                        Minifier.Debug.log("> Add hash and comments to CSS and JS files");
                        Minifier.Minifier.processHash(settings, settings.targetPath);
                        Minifier.Debug.log("> Deleting specific files");
                        Minifier.Minifier.deleteSpecificFiles(settings);
                    }
                    Minifier.Debug.log("");
                    return 0;
                }
            }
            Minifier.Application = Application;
            process.exit(Application.execute(process.argv));
        })(Minifier = Tools.Minifier || (Tools.Minifier = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
//# sourceMappingURL=index.js.map