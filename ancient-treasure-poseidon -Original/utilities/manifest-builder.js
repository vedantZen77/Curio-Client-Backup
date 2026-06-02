"use strict";
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var ManifestBuilder;
        (function (ManifestBuilder) {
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
            ManifestBuilder.Debug = Debug;
        })(ManifestBuilder = Tools.ManifestBuilder || (Tools.ManifestBuilder = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/* tslint:disable:no-var-requires */
let fs = require("fs");
/* tslint:enable:no-var-requires */
/// <reference path="debug.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var ManifestBuilder;
        (function (ManifestBuilder) {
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
                static readJsonFile(path) {
                    let file = fs.readFileSync(path, "utf8");
                    file = file.trim();
                    return JSON.parse(file);
                }
                /**
                 * Reads a binary file to the filesystem.
                 * @param path      Path to file to be written.
                 * @param encoding The file encoding
                 * @returns The contents of the file as a Binary stream
                 */
                static readFile(path, encoding = "utf8") {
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
                 * Get a list of files in a given path, recursing through all subdirectories
                 * @param path The path to get the filenames from
                 */
                static getRecursiveFileList(basePath, path) {
                    let list = [];
                    let actualPath = basePath + "/" + path;
                    if (!fs.lstatSync(actualPath).isDirectory()) {
                        list.push(path);
                    }
                    else {
                        fs.readdirSync(actualPath).forEach((f) => {
                            let filePath = actualPath + "/" + f;
                            if (fs.lstatSync(filePath).isDirectory()) {
                                let subList = Files.getRecursiveFileList(basePath, path + "/" + f);
                                list = list.concat(subList);
                            }
                            else {
                                list.push(path + "/" + f);
                            }
                        });
                    }
                    return list;
                }
                /**
                 * Checks if a filename matches the path wildcard provided
                 * @param filename The filename to check
                 * @param compare The wildcard to check against
                 */
                static fileMatches(filename, compare) {
                    filename = filename.toLowerCase();
                    compare = compare.toLowerCase();
                    if ((filename === compare) || filename.endsWith(compare)) {
                        return true;
                    }
                    if (compare.endsWith("/") && filename.startsWith(compare)) {
                        return true;
                    }
                    if (compare.startsWith("*") && filename.endsWith(compare.substr(1))) {
                        return true;
                    }
                    return false;
                }
            }
            ManifestBuilder.Files = Files;
        })(ManifestBuilder = Tools.ManifestBuilder || (Tools.ManifestBuilder = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var ManifestBuilder;
        (function (ManifestBuilder) {
            /**
             * Configuration settings for the asset processor
             */
            class ProcessorSettings {
                constructor() {
                    /**
                     * Source path of deployment
                     */
                    this.sourcePath = "";
                    /**
                     * Target path for all manifest files
                     */
                    this.targetPath = "";
                    /**
                     * Flag for whether the tool is running in "release" mode
                     * For example, non-"release" mode does not actually delete files
                     */
                    this.releaseMode = false;
                }
            }
            ManifestBuilder.ProcessorSettings = ProcessorSettings;
        })(ManifestBuilder = Tools.ManifestBuilder || (Tools.ManifestBuilder = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var ManifestBuilder;
        (function (ManifestBuilder) {
            /**
             * Configuration settings for the paytable generator
             */
            class ManifestConfig {
                /**
                 * Configure this from a JSON object
                 * @param json The JSON configuration
                 */
                configureFromJson(json) {
                    if (json.outputFormat !== undefined) {
                        this.outputFormat = String(json.outputFormat);
                    }
                    else {
                        this.outputFormat = ManifestConfig.FORMAT_VIPER;
                    }
                    if (json.filePrefix !== undefined) {
                        this.filePrefix = String(json.filePrefix);
                    }
                    if (json.exclusionList !== undefined) {
                        this.exclusionList = json.exclusionList;
                    }
                    else {
                        this.exclusionList = [];
                    }
                    if (json.files !== undefined) {
                        this.files = json.files;
                    }
                    else {
                        throw new Error("ManifestConfig: File definitions not provided");
                    }
                }
            }
            /**
             * Tag for output being in the "Viper" format (dictionary)
             */
            ManifestConfig.FORMAT_VIPER = "viper";
            /**
             * Tag for output being in the "game manifest" format (raw list of files)
             */
            ManifestConfig.FORMAT_GAME_MANIFEST = "gameManifest";
            ManifestBuilder.ManifestConfig = ManifestConfig;
        })(ManifestBuilder = Tools.ManifestBuilder || (Tools.ManifestBuilder = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/// <reference path="processorSettings.ts" />
/// <reference path="manifestConfig.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var ManifestBuilder;
        (function (ManifestBuilder) {
            /**
             * The processor is responsible for generating manifest files
             */
            class Processor {
                /**
                 * Creates a new instance of a asset processor.
                 * @param sewttings the settings used to launch the tool
                 */
                constructor(settings) {
                    this._settings = settings;
                    if (settings.sourceConfig === undefined) {
                        settings.sourceConfig = settings.sourcePath + "/manifestConfig.json";
                    }
                    let configData = ManifestBuilder.Files.readJsonFile(settings.sourceConfig);
                    if (configData === undefined) {
                        throw new Error("Processor: File not found - " + settings.sourceConfig);
                    }
                    this._config = new ManifestBuilder.ManifestConfig();
                    this._config.configureFromJson(configData);
                    ManifestBuilder.Debug.log("");
                }
                /**
                 * Generate all the paytables based on the configuration file
                 */
                generateManifests() {
                    var _a;
                    let count = 0;
                    if (!fs.existsSync(this._settings.targetPath)) {
                        fs.mkdirSync(this._settings.targetPath, { recursive: true });
                    }
                    for (let manifestFile of Object.keys(this._config.files)) {
                        ManifestBuilder.Debug.log("... Generating: " + manifestFile);
                        let pathList = this._config.files[manifestFile];
                        let manifest = ((this._config.outputFormat === ManifestBuilder.ManifestConfig.FORMAT_GAME_MANIFEST) ? [] : {});
                        let keyList = [];
                        for (let path of pathList) {
                            let fileList = ManifestBuilder.Files.getRecursiveFileList(this._settings.sourcePath, path);
                            let index = 0;
                            while (index < fileList.length) {
                                let isOK = true;
                                for (let checkFile of this._config.exclusionList) {
                                    if (ManifestBuilder.Files.fileMatches(fileList[index], checkFile)) {
                                        isOK = false;
                                        break;
                                    }
                                }
                                if (isOK) {
                                    if (this._config.outputFormat === ManifestBuilder.ManifestConfig.FORMAT_GAME_MANIFEST) {
                                        if (manifest.indexOf(fileList[index]) >= 0) {
                                            ManifestBuilder.Debug.warn("*** DUPLICATE FILE IN MANIFEST, ignored: " + fileList[index]);
                                        }
                                        else {
                                            manifest.push((_a = this._config.filePrefix, (_a !== null && _a !== void 0 ? _a : "")) + fileList[index].replace(/[\/\\]/g, "\\\\"));
                                        }
                                    }
                                    else {
                                        let shortFile = ManifestBuilder.Files.getShortName(fileList[index]);
                                        if (manifest[shortFile] !== undefined) {
                                            throw new Error("*** DUPLICATE FILE IN MANIFEST: " + fileList[index] + " -> " + manifest[shortFile]);
                                        }
                                        manifest[shortFile] = fileList[index];
                                        keyList.push(shortFile);
                                    }
                                    index++;
                                }
                                else {
                                    ManifestBuilder.Debug.log("> Excluding: " + fileList[index]);
                                    fileList.splice(index, 1);
                                }
                            }
                        }
                        let output = "";
                        if (this._config.outputFormat === ManifestBuilder.ManifestConfig.FORMAT_GAME_MANIFEST) {
                            output += "[\r\n\t";
                            let manifestCount = 0;
                            for (let key of manifest) {
                                if (manifestCount > 0) {
                                    output += ",\r\n\t";
                                }
                                output += "\"" + key + "\"";
                                manifestCount++;
                            }
                            output += "\r\n]\r\n";
                        }
                        else {
                            output += "{\r\n\t";
                            keyList.sort();
                            let manifestCount = 0;
                            for (let key of keyList) {
                                if (manifestCount > 0) {
                                    output += ",\r\n\t";
                                }
                                output += "\"" + key + "\": \"" + manifest[key] + "\"";
                                manifestCount++;
                            }
                            output += "\r\n}\r\n";
                        }
                        ManifestBuilder.Files.writeFile(output, this._settings.targetPath + "/" + manifestFile);
                        count++;
                    }
                    return count;
                }
            }
            ManifestBuilder.Processor = Processor;
        })(ManifestBuilder = Tools.ManifestBuilder || (Tools.ManifestBuilder = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/// <reference path="processor.ts" />
/// <reference path="processorSettings.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var ManifestBuilder;
        (function (ManifestBuilder) {
            /**
             * Application class
             */
            class Application {
                /**
                 * Application entry point
                 * @param args Command line arguments
                 */
                static execute(args) {
                    // Ensure path passed as command argument
                    if (process.argv.length <= 3) {
                        console.log("Expected input path.");
                        console.log("node manifestBuilder.js [config path] [source root path] [target path]");
                        return -1;
                    }
                    else {
                        let settings = new ManifestBuilder.ProcessorSettings();
                        let isTestMode = false;
                        let paramCount = 0;
                        for (let i = 2; i < process.argv.length; i++) {
                            let param = process.argv[i];
                            if (param.substr(0, 1) === "-") {
                                param = param.toLowerCase();
                                switch (param) {
                                    case "-v":
                                    case "--verbose":
                                        ManifestBuilder.Debug.verbose = true;
                                        break;
                                    case "-r":
                                    case "--release":
                                        settings.releaseMode = true;
                                        break;
                                    case "-t":
                                    case "--test":
                                        isTestMode = true;
                                        break;
                                    default:
                                        console.log("Unknown parameter : " + param);
                                        break;
                                }
                            }
                            else {
                                switch (paramCount) {
                                    case 0:
                                        settings.sourceConfig = param;
                                        break;
                                    case 1:
                                        settings.sourcePath = param;
                                        break;
                                    case 2:
                                        settings.targetPath = param;
                                        break;
                                }
                                paramCount++;
                            }
                        }
                        if (!settings.sourceConfig) {
                            console.log("Manifest builder source config file not provided");
                            return -1;
                        }
                        if (!settings.sourcePath) {
                            console.log("Manifest builder source path not provided");
                            return -1;
                        }
                        if (!settings.targetPath) {
                            console.log("Manifest builder target path file not provided");
                            return -1;
                        }
                        if (!isTestMode) {
                            // Create asset processor
                            const builder = new ManifestBuilder.Processor(settings);
                            builder.generateManifests();
                        }
                    }
                    return 0;
                }
            }
            ManifestBuilder.Application = Application;
            process.exit(Application.execute(process.argv));
        })(ManifestBuilder = Tools.ManifestBuilder || (Tools.ManifestBuilder = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
