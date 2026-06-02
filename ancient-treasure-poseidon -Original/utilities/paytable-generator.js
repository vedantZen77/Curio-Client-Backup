"use strict";
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var PaytableGenerator;
        (function (PaytableGenerator) {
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
            PaytableGenerator.Debug = Debug;
        })(PaytableGenerator = Tools.PaytableGenerator || (Tools.PaytableGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/* tslint:disable:no-var-requires */
let fs = require("fs");
let json5 = require("json5");
/* tslint:enable:no-var-requires */
/// <reference path="debug.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var PaytableGenerator;
        (function (PaytableGenerator) {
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
                    return json5.parse(file);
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
            }
            PaytableGenerator.Files = Files;
        })(PaytableGenerator = Tools.PaytableGenerator || (Tools.PaytableGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var PaytableGenerator;
        (function (PaytableGenerator) {
            /**
             * Configuration settings for the asset processor
             */
            class ProcessorSettings {
                constructor() {
                    /**
                     * Source path for paytable definition
                     */
                    this.sourcePath = "";
                    /**
                     * Target path for paytable definition
                     */
                    this.targetPath = "";
                    /**
                     * Flag for whether the tool is running in "release" mode
                     * For example, non-"release" mode does not actually delete files
                     */
                    this.releaseMode = false;
                }
            }
            PaytableGenerator.ProcessorSettings = ProcessorSettings;
        })(PaytableGenerator = Tools.PaytableGenerator || (Tools.PaytableGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var PaytableGenerator;
        (function (PaytableGenerator) {
            /**
             * Configuration settings for the paytable generator
             */
            class PaytableContentConfig {
                /**
                 * Configure this from a JSON object
                 * @param jsonConfig The JSON configuration
                 */
                configureFromJson(jsonConfig) {
                    if (jsonConfig.devices !== undefined) {
                        this.devices = jsonConfig.devices;
                    }
                    else {
                        this.devices = ["common"];
                    }
                    if (jsonConfig.languages !== undefined) {
                        this.languages = jsonConfig.languages;
                    }
                    if (jsonConfig.sourceHtmlFile !== undefined) {
                        this.sourceHtmlFile = jsonConfig.sourceHtmlFile;
                    }
                    if (jsonConfig.cssFiles !== undefined) {
                        this.cssFiles = jsonConfig.cssFiles;
                    }
                    if (jsonConfig.paths !== undefined) {
                        this.paths = jsonConfig.paths;
                    }
                    if (jsonConfig.baseStringFile !== undefined) {
                        this.baseStringFile = jsonConfig.baseStringFile;
                    }
                    if (jsonConfig.outputFilenames !== undefined) {
                        this.outputFilenames = jsonConfig.outputFilenames;
                    }
                }
            }
            PaytableGenerator.PaytableContentConfig = PaytableContentConfig;
        })(PaytableGenerator = Tools.PaytableGenerator || (Tools.PaytableGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/// <reference path="processorSettings.ts" />
/// <reference path="paytableContentConfig.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var PaytableGenerator;
        (function (PaytableGenerator) {
            /**
             * The processor is responsible for consolidating assets in to asset "sets"
             */
            class Processor {
                /**
                 * Creates a new instance of a asset processor.
                 * @param sewttings the settings used to launch the tool
                 */
                constructor(settings) {
                    this._settings = settings;
                    if (settings.sourceConfig === undefined) {
                        settings.sourceConfig = settings.sourcePath + "/paytableContentConfig.json";
                    }
                    let configData = PaytableGenerator.Files.readJsonFile(settings.sourceConfig);
                    if (configData === undefined) {
                        throw new Error("Processor: File not found - " + settings.sourceConfig);
                    }
                    this._config = new PaytableGenerator.PaytableContentConfig();
                    this._config.configureFromJson(configData);
                    if (!this._config.languages) {
                        this._config.languages = ["en"];
                    }
                    PaytableGenerator.Debug.log("Languages: " + String(this._config.languages));
                    let htmlPath = settings.sourcePath + "/" + this._config.sourceHtmlFile;
                    this._baseHtml = PaytableGenerator.Files.readFile(htmlPath, "utf8");
                    if (this._baseHtml === undefined) {
                        throw new Error("Processor: File not found - " + htmlPath);
                    }
                    this.trimBaseHtml();
                    PaytableGenerator.Debug.log("");
                }
                /**
                 * Generate all the paytables based on the configuration file
                 */
                generatePaytables() {
                    let count = 0;
                    for (let device of this._config.devices) {
                        for (let languageCode of this._config.languages) {
                            // Create all the target paths
                            this.createTargetPaths(device, languageCode);
                            // Generate the unified CSS file
                            let cssFilename = this.generateCss(device, languageCode);
                            // Do all the string replacements
                            let stringFile = this._settings.sourcePath + "/" + this._config.baseStringFile;
                            stringFile = stringFile.replace("{{LANGUAGE}}", languageCode);
                            stringFile = stringFile.replace("{{DEVICE}}", device);
                            let stringData = PaytableGenerator.Files.readJsonFile(stringFile);
                            let html = String(this._baseHtml);
                            html = html.replace("{{LANGUAGE}}", languageCode);
                            html = html.replace("{{DEVICE}}", device);
                            for (let key of Object.keys(stringData.strings)) {
                                let stringKey = "{{" + key + "}}";
                                let stringReplacement = stringData.strings[key].replace(/\n/g, "<br/>");
                                html = this.replaceTag(html, stringKey, stringReplacement);
                            }
                            html =
                                "<!DOCTYPE html><html><head><meta charset=\"utf-8\">" +
                                    "<link rel=\"stylesheet\" type=\"text/css\" href=\"" + cssFilename + "\"/>" +
                                    "</head><body>" +
                                    "\n<!-- LANGUAGE: " + languageCode.toUpperCase() + " -->" + Processor.HTML_START + "\n" +
                                    html.trim() +
                                    "\n" + Processor.HTML_END + "</body>";
                            // Output the HTML file
                            let outputFile = this._settings.targetPath + "/" + this._config.outputFilenames.html;
                            outputFile = outputFile.replace("{{LANGUAGE}}", languageCode);
                            outputFile = outputFile.replace("{{DEVICE}}", device);
                            PaytableGenerator.Files.writeFile(html, outputFile);
                            // Copy all the images
                            this.copyPathContents(this._settings.sourcePath + "/images", this._settings.targetPath + "/images");
                            count++;
                        }
                    }
                    return count;
                }
                createTargetPaths(device, language) {
                    for (let path of this._config.paths) {
                        let tempPath = this._settings.targetPath + "/" + path;
                        tempPath = tempPath.replace("{{LANGUAGE}}", language);
                        tempPath = tempPath.replace("{{DEVICE}}", device);
                        if (!fs.existsSync(tempPath)) {
                            let startPath = this._settings.targetPath + "/";
                            let pathParts = path.replace("{{LANGUAGE}}", language).replace("{{DEVICE}}", device).split("/");
                            for (let part of pathParts) {
                                if (!fs.existsSync(startPath + part)) {
                                    fs.mkdirSync(startPath + part);
                                }
                                startPath += part + "/";
                            }
                        }
                    }
                }
                generateCss(device, language) {
                    let finalCss = "";
                    for (let cssFile of this._config.cssFiles) {
                        let actualFilename = this._settings.sourcePath + "/" + cssFile;
                        actualFilename = actualFilename.replace("{{LANGUAGE}}", language);
                        actualFilename = actualFilename.replace("{{DEVICE}}", device);
                        if (!fs.existsSync(actualFilename)) {
                            continue;
                        }
                        let css = PaytableGenerator.Files.readFile(actualFilename, "utf8");
                        if (finalCss.length > 0) {
                            finalCss += "\n";
                        }
                        finalCss += css.trim();
                    }
                    let cssOutputFile = this._config.outputFilenames.css;
                    cssOutputFile = cssOutputFile.replace("{{LANGUAGE}}", language);
                    cssOutputFile = cssOutputFile.replace("{{DEVICE}}", device);
                    PaytableGenerator.Files.writeFile(finalCss, this._settings.targetPath + "/" + cssOutputFile);
                    return cssOutputFile;
                }
                trimBaseHtml() {
                    if (this._baseHtml !== undefined) {
                        let indexPosition = this._baseHtml.indexOf(Processor.HTML_START);
                        if (indexPosition >= 0) {
                            this._baseHtml = this._baseHtml.substr(indexPosition + Processor.HTML_START.length);
                        }
                        else {
                            throw new Error("Processor: Paytable *requires* HTML_START");
                        }
                        indexPosition = this._baseHtml.indexOf(Processor.HTML_END);
                        if (indexPosition >= 0) {
                            this._baseHtml = this._baseHtml.substr(0, indexPosition);
                        }
                        else {
                            throw new Error("Processor: Paytable *requires* HTML_END");
                        }
                        this._baseHtml = this._baseHtml.trim();
                        // Quick and dirty HTML minification
                        this._baseHtml = this.replaceTag(this._baseHtml, "\t", " ");
                        this._baseHtml = this.replaceTag(this._baseHtml, "  ", " ");
                        this._baseHtml = this.replaceTag(this._baseHtml, "\r\n", "\n");
                        this._baseHtml = this.replaceTag(this._baseHtml, ">\n", ">");
                        this._baseHtml = this.replaceTag(this._baseHtml, "> ", ">");
                        this._baseHtml = this.replaceTag(this._baseHtml, " <", "<");
                    }
                }
                copyPathContents(sourcePath, targetPath) {
                    if (!fs.existsSync(targetPath)) {
                        fs.mkdirSync(targetPath);
                    }
                    fs.readdirSync(sourcePath).forEach((f) => {
                        let source = sourcePath + "/" + f;
                        let target = targetPath + "/" + f;
                        if (fs.lstatSync(sourcePath + "/" + f).isDirectory()) {
                            this.copyPathContents(source, target);
                        }
                        else {
                            // TODO: This only exists in node 8.3.x or higher... Until we update the server, this will have to do. - DF
                            // fs.copyFileSync( source, target );
                            if (typeof fs.copyFileSync === "function") {
                                fs.copyFileSync(source, target);
                            }
                            else {
                                fs.writeFileSync(target, fs.readFileSync(source));
                            }
                        }
                    });
                }
                replaceTag(baseText, key, value) {
                    while (baseText.indexOf(key) >= 0) {
                        baseText = baseText.replace(key, value);
                    }
                    return baseText;
                }
            }
            Processor.HTML_START = "<!-- HTML_START -->";
            Processor.HTML_END = "<!-- HTML_END -->";
            PaytableGenerator.Processor = Processor;
        })(PaytableGenerator = Tools.PaytableGenerator || (Tools.PaytableGenerator = {}));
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
        var PaytableGenerator;
        (function (PaytableGenerator) {
            /**
             * Application main class
             */
            class Application {
                /**
                 * Application entry point
                 */
                static execute(args) {
                    // Ensure path passed as command argument
                    if (process.argv.length <= 2) {
                        console.log("Expected input path.");
                        console.log("node paytableGenerator.js [path]");
                        return -1;
                    }
                    else {
                        let settings = new PaytableGenerator.ProcessorSettings();
                        let isTestMode = false;
                        let paramCount = 0;
                        for (let i = 2; i < process.argv.length; i++) {
                            let param = process.argv[i];
                            if (param.substr(0, 1) === "-") {
                                param = param.toLowerCase();
                                switch (param) {
                                    case "-v":
                                    case "--verbose":
                                        PaytableGenerator.Debug.verbose = true;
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
                                        settings.sourcePath = param;
                                        break;
                                    case 1:
                                        settings.targetPath = param;
                                        break;
                                }
                                paramCount++;
                            }
                        }
                        if (isTestMode) {
                            process.exit(0);
                        }
                        else {
                            if (!settings.sourcePath) {
                                console.log("Paytable source path not provided");
                                return -1;
                            }
                            if (!settings.targetPath) {
                                console.log("Paytable target path not provided");
                                return -1;
                            }
                            // Create asset processor
                            const builder = new PaytableGenerator.Processor(settings);
                            builder.generatePaytables();
                        }
                        PaytableGenerator.Debug.log("");
                    }
                    return 0;
                }
            }
            PaytableGenerator.Application = Application;
            process.exit(Application.execute(process.argv));
        })(PaytableGenerator = Tools.PaytableGenerator || (Tools.PaytableGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
