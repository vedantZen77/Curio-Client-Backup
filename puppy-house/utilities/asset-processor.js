"use strict";
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var AssetProcessor;
        (function (AssetProcessor) {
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
            AssetProcessor.Debug = Debug;
        })(AssetProcessor = Tools.AssetProcessor || (Tools.AssetProcessor = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/* tslint:disable:no-var-requires */
let fs = require("fs");
let json5 = require("json5");
/* tslint:enable:no-var-requires */
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var AssetProcessor;
        (function (AssetProcessor) {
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
                    try {
                        let file = fs.readFileSync(path, "utf8");
                        file = file.trim();
                        return json5.parse(file);
                    }
                    catch (error) {
                        console.log("ERROR parsing file: " + path);
                        console.log(error);
                        process.exit(-1);
                    }
                }
                /**
                 * Reads a binary file to the filesystem.
                 * @param path      Path to file to be written.
                 * @returns The contents of the file as a Binary stream
                 */
                static readFile(path) {
                    return fs.readFileSync(path);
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
                 * Recursively delete any directories that are empty
                 * @param path The path to check if it's empty
                 */
                static deleteEmptyDirectories(path) {
                    if (fs.statSync(path).isDirectory()) {
                        let files = fs.readdirSync(path);
                        files.forEach((file) => {
                            if (fs.statSync(path + "/" + file).isDirectory()) {
                                Files.deleteEmptyDirectories(path + "/" + file);
                            }
                        });
                        files = fs.readdirSync(path);
                        if (files.length === 0) {
                            AssetProcessor.Debug.log("... Deleting path: " + path);
                            fs.rmdirSync(path);
                        }
                    }
                }
            }
            AssetProcessor.Files = Files;
        })(AssetProcessor = Tools.AssetProcessor || (Tools.AssetProcessor = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var AssetProcessor;
        (function (AssetProcessor) {
            /**
             * This converts a text-based atlas file into a JSON based one so that it's more friendly to
             * asset collections.
             */
            class Atlas {
                /**
                 * Create the atlas converter instance
                 * @param basePath The base path of all assets
                 * @param atlasPath The path of the specific atlas file
                 */
                constructor(basePath, atlasPath) {
                    /**
                     * Array of filenames to delete; done after the processing to safeguard against duplicate
                     * deletion attempts
                     */
                    this.filesToDelete = [];
                    this._basePath = basePath;
                    this._atlasPath = atlasPath;
                    this._atlasText = AssetProcessor.Files.readFile(this._basePath + atlasPath).toString();
                    this._imagePath = this._basePath + atlasPath.replace(AssetProcessor.Files.getShortName(this._atlasPath), "");
                    this._textLines = this._atlasText.split("\n");
                }
                /**
                 * Convert the file to a JSON format
                 */
                convertToJSON() {
                    let output = {};
                    while (this._textLines.length > 0) {
                        let line = this.getLine();
                        if (line.endsWith(".png") || line.endsWith(".jpg")) {
                            let textureName = line;
                            let buffer = AssetProcessor.Files.readFile(this._imagePath + textureName);
                            if (this.filesToDelete.indexOf(textureName) < 0) {
                                this.filesToDelete.push(textureName);
                            }
                            let metaData = {};
                            let dims = this.readTuple();
                            metaData.size = {};
                            metaData.size.w = dims[0];
                            metaData.size.h = dims[1];
                            metaData.format = this.readValue();
                            this.getLine(); // Filter - ignored
                            this.getLine(); // Repeat - ignored
                            metaData.scale = 1.0;
                            if (textureName.endsWith(".png")) {
                                metaData.image = "data:image/png;base64," + buffer.toString("base64");
                            }
                            else if (textureName.endsWith(".jpg")) {
                                metaData.image = "data:image/jpg;base64," + buffer.toString("base64");
                            }
                            else {
                                throw new Error("Unsupported image format : " + textureName);
                            }
                            let frameCollection = {};
                            line = this.getLine();
                            while (line !== "") {
                                let frameName = line;
                                let frameData = {};
                                frameData.rotated = (this.readValue() === "true");
                                frameData.trimmed = true;
                                frameData.frame = {};
                                let xy = this.readTuple();
                                let size = this.readTuple();
                                frameData.frame.x = xy[0];
                                frameData.frame.y = xy[1];
                                frameData.frame.w = size[0];
                                frameData.frame.h = size[1];
                                let sourceSize = this.readTuple();
                                let offset = this.readTuple();
                                frameData.spriteSourceSize = {};
                                frameData.spriteSourceSize.x = offset[0];
                                frameData.spriteSourceSize.y = offset[1];
                                frameData.spriteSourceSize.w = sourceSize[0];
                                frameData.spriteSourceSize.h = sourceSize[1];
                                frameData.sourceSize = {};
                                frameData.sourceSize.w = size[0];
                                frameData.sourceSize.h = size[1];
                                this.getLine(); // Index - ignored
                                frameCollection[frameName] = frameData;
                                line = this.getLine();
                            }
                            let atlas = {};
                            atlas.frames = frameCollection;
                            atlas.meta = metaData;
                            output[textureName] = atlas;
                        }
                    }
                    return output;
                }
                /**
                 * Read a line and convert it into a tuple (array of two numbers)
                 */
                readTuple() {
                    let value = this.readValue();
                    let parts = value.split(",");
                    return [parseInt(parts[0].trim(), 10), parseInt(parts[1].trim(), 10)];
                }
                /**
                 * Read a line and return only the value portion of it
                 */
                readValue() {
                    let line = this.getLine();
                    line = line.trim();
                    let pos = line.indexOf(":");
                    if (pos > 0) {
                        line = line.substr(pos + 1).trim();
                    }
                    return line;
                }
                /**
                 * Read a line from the file
                 */
                getLine() {
                    if (this._textLines.length > 0) {
                        let line = this._textLines.shift();
                        // Debug.log( ">" + line );
                        return line.trim();
                    }
                    return "";
                }
            }
            AssetProcessor.Atlas = Atlas;
        })(AssetProcessor = Tools.AssetProcessor || (Tools.AssetProcessor = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var AssetProcessor;
        (function (AssetProcessor) {
            /**
             * Configuration settings for the asset processor
             */
            class ProcessorSettings {
                constructor() {
                    /**
                     * Path to configuration file
                     */
                    this.configFile = "";
                    /**
                     * Base path for all assets
                     */
                    this.assetPath = "";
                    /**
                     * Flag for whether the tool is running in "release" mode
                     * For example, non-"release" mode does not actually delete files
                     */
                    this.releaseMode = false;
                    /**
                     * Flag to set verbose output
                     */
                    this.verbose = false;
                }
                /**
                 * Sets the appropriate settings if run through the command line
                 * @param args list of command line arguments
                 */
                parseCommandLine(args) {
                    // Ensure path passed as command argument
                    if (args.length <= 2) {
                        console.log("ERROR: AssetProcessor: Expected input path.");
                        console.log("node assetProcessor.js [path]");
                        return false;
                    }
                    else {
                        let paramCount = 0;
                        for (let i = 2; i < process.argv.length; i++) {
                            let param = process.argv[i];
                            if (param.startsWith("-")) {
                                param = param.toLowerCase();
                                switch (param) {
                                    case "-v":
                                    case "--verbose":
                                        this.verbose = true;
                                        AssetProcessor.Debug.verbose = true;
                                        break;
                                    case "-r":
                                    case "--release":
                                        this.releaseMode = true;
                                        break;
                                    default:
                                        console.log("Unknown parameter : " + param);
                                        break;
                                }
                            }
                            else {
                                switch (paramCount) {
                                    case 0:
                                        this.configFile = param;
                                        break;
                                    case 1:
                                        this.assetPath = param;
                                        break;
                                }
                                paramCount++;
                            }
                        }
                    }
                    return ProcessorSettings.validate(this);
                }
                /**
                 * Ensures settings are valid before processing
                 * @param settings settings object to validate
                 */
                static validate(settings) {
                    if (!settings.configFile) {
                        console.log("ERROR: AssetProcessor: configuration file not provided");
                        return false;
                    }
                    if (!fs.existsSync(settings.configFile)) {
                        console.log("ERROR: AssetProcessor: configuration file does not exist: " + settings.configFile);
                        return false;
                    }
                    if (!settings.assetPath) {
                        console.log("ERROR: AssetProcessor: asset path not provided");
                        return false;
                    }
                    return true;
                }
            }
            AssetProcessor.ProcessorSettings = ProcessorSettings;
        })(AssetProcessor = Tools.AssetProcessor || (Tools.AssetProcessor = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/// <reference path="atlas.ts" />
/// <reference path="IProcessorSettings.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var AssetProcessor;
        (function (AssetProcessor) {
            /* tslint:disable */
            let Section;
            (function (Section) {
                Section["JSON"] = "json";
                Section["IMAGE"] = "image";
                Section["FONT_IMAGE"] = "fontImage";
                Section["SPRITE_SHEET"] = "spriteSheet";
                Section["SPRITE_TEXTURE"] = "spriteTexture";
                Section["SPINE_ATLAS"] = "spineAtlas";
                Section["SPINE_SEQUENCE"] = "spineSequence";
                Section["MOVIE_CLIP"] = "movieClip";
                Section["FONT"] = "bitmapFont";
            })(Section || (Section = {}));
            /* tslint:enable */
            /**
             * The processor is responsible for consolidating assets in to asset "sets"
             */
            class Processor {
                /**
                 * Creates a new instance of a asset processor.
                 * @param configPath    Path to asset configuration.
                 */
                constructor(settings) {
                    this._spineAtlasCache = {};
                    this._settings = settings;
                    this._basePath = settings.assetPath;
                    AssetProcessor.Debug.log("Base path: " + this._basePath);
                    this._configData = AssetProcessor.Files.readJsonFile(settings.configFile);
                    this._languages = this._configData.languages;
                    if (!this._languages) {
                        this._languages = ["en"];
                    }
                    AssetProcessor.Debug.log("Languages: " + String(this._languages));
                    AssetProcessor.Debug.log("");
                }
                /**
                 * Generate all the collections based on the configuration file
                 */
                generateCollections() {
                    var _a, _b, _c;
                    let count = 0;
                    let filesToDelete = [];
                    // filesToDelete.push( this._settings.configFile );
                    for (let configNode of this._configData.sets) {
                        let isLocalized = (configNode.isLocalized === true);
                        let sourceList = configNode.sources;
                        let activeLanguages = (isLocalized ? this._languages : ["en"]);
                        for (let language of activeLanguages) {
                            let output = {};
                            let textureCache = {};
                            let hasContent = {};
                            let movieClips = {};
                            if (configNode.mergeSource !== undefined) {
                                let mergeFile = configNode.mergeSource.replace("%lang%", language);
                                output = AssetProcessor.Files.readJsonFile(this._basePath + mergeFile);
                                for (let key of Object.keys(output)) {
                                    hasContent[key] = true;
                                    if (key === Section.SPINE_ATLAS) {
                                        for (let atlasKey of Object.keys(output[key])) {
                                            this._spineAtlasCache[atlasKey] = true;
                                        }
                                    }
                                }
                            }
                            for (let sourceNode of sourceList) {
                                // Verify this source should be included in this language.
                                let languageAlias = language;
                                if (sourceNode.languages !== undefined) {
                                    // If this language is on the exclusion list, skip it.
                                    if (((_a = sourceNode.languages.exclude) === null || _a === void 0 ? void 0 : _a.indexOf(language)) >= 0) {
                                        continue;
                                    }
                                    // If this language is not on the inclusion list, skip it.
                                    if (((_b = sourceNode.languages.include) === null || _b === void 0 ? void 0 : _b.indexOf(language)) < 0) {
                                        continue;
                                    }
                                    // If this language is not one which contains a unique file variant, default it to English.
                                    if (((_c = sourceNode.languages.containUniqueVariant) === null || _c === void 0 ? void 0 : _c.indexOf(language)) < 0) {
                                        languageAlias = "en";
                                    }
                                }
                                let sourceFile = sourceNode.fileName.replace("%lang%", languageAlias);
                                AssetProcessor.Debug.log("... " + sourceFile);
                                let shortName = ((sourceNode.shortName !== undefined) ? sourceNode.shortName : AssetProcessor.Files.getShortName(sourceFile));
                                if ((sourceNode.type !== Section.SPRITE_TEXTURE) && (output[sourceNode.type] === undefined)) {
                                    output[sourceNode.type] = {};
                                }
                                let sectionData = output[sourceNode.type];
                                switch (sourceNode.type) {
                                    case Section.JSON: {
                                        sectionData[shortName] = AssetProcessor.Files.readJsonFile(this._basePath + sourceFile);
                                        hasContent[sourceNode.type] = true;
                                        break;
                                    }
                                    case Section.IMAGE:
                                    case Section.FONT_IMAGE: {
                                        let buffer = AssetProcessor.Files.readFile(this._basePath + sourceFile);
                                        if (sourceFile.endsWith(".png")) {
                                            sectionData[shortName] = "data:image/png;base64," + buffer.toString("base64");
                                        }
                                        else if (sourceFile.endsWith(".jpg")) {
                                            sectionData[shortName] = "data:image/jpg;base64," + buffer.toString("base64");
                                        }
                                        else {
                                            throw new Error("Unsupported image format : " + sourceFile);
                                        }
                                        hasContent[sourceNode.type] = true;
                                        break;
                                    }
                                    case Section.SPRITE_SHEET: {
                                        let jsonData = AssetProcessor.Files.readJsonFile(this._basePath + sourceFile);
                                        if (jsonData.meta) {
                                            if (Number(jsonData.meta.scale) !== 1) {
                                                console.warn("Sprite sheet has scale value that is not 1.0 - " + sourceFile);
                                            }
                                            if (jsonData.meta.image && textureCache[jsonData.meta.image]) {
                                                jsonData.meta.image = textureCache[jsonData.meta.image];
                                            }
                                            delete jsonData.meta.app;
                                            delete jsonData.meta.version;
                                            delete jsonData.meta.smartupdate;
                                        }
                                        sectionData[shortName] = jsonData;
                                        hasContent[sourceNode.type] = true;
                                        break;
                                    }
                                    case Section.MOVIE_CLIP: {
                                        let jsonData = AssetProcessor.Files.readJsonFile(this._basePath + sourceFile);
                                        if (jsonData.meta) {
                                            if (Number(jsonData.meta.scale) !== 1) {
                                                console.warn("Sprite sheet has scale value that is not 1.0 - " + sourceFile);
                                            }
                                            if (jsonData.meta.image && textureCache[jsonData.meta.image]) {
                                                jsonData.meta.image = textureCache[jsonData.meta.image];
                                            }
                                            if (sourceNode.type === Section.MOVIE_CLIP) {
                                                let frameCount = this.countClipFrames(jsonData);
                                                if (frameCount > 0) {
                                                    movieClips[shortName] = frameCount;
                                                }
                                            }
                                            delete jsonData.meta.app;
                                            delete jsonData.meta.version;
                                            delete jsonData.meta.smartupdate;
                                        }
                                        if (output[Section.SPRITE_SHEET] === undefined) {
                                            output[Section.SPRITE_SHEET] = {};
                                        }
                                        sectionData = output[Section.SPRITE_SHEET];
                                        sectionData[shortName] = jsonData;
                                        hasContent[Section.SPRITE_SHEET] = true;
                                        break;
                                    }
                                    case Section.SPRITE_TEXTURE: {
                                        let fileBuffer = AssetProcessor.Files.readFile(this._basePath + sourceFile);
                                        if (sourceFile.endsWith(".png")) {
                                            textureCache[shortName] = "data:image/png;base64," + fileBuffer.toString("base64");
                                        }
                                        else if (sourceFile.endsWith(".jpg")) {
                                            textureCache[shortName] = "data:image/jpg;base64," + fileBuffer.toString("base64");
                                        }
                                        else {
                                            throw new Error("Unsupported image format : " + sourceFile);
                                        }
                                        break;
                                    }
                                    case Section.SPINE_ATLAS: {
                                        let atlasPath = this._basePath + sourceFile;
                                        atlasPath = atlasPath.replace(AssetProcessor.Files.getShortName(atlasPath), "");
                                        let atlasParser = new AssetProcessor.Atlas(this._basePath, sourceFile);
                                        let atlasJson = atlasParser.convertToJSON();
                                        for (let deleteFile of atlasParser.filesToDelete) {
                                            let actualPath = atlasPath + deleteFile;
                                            if (filesToDelete.indexOf(actualPath) < 0) {
                                                filesToDelete.push(actualPath);
                                            }
                                        }
                                        this._spineAtlasCache[shortName] = true;
                                        sectionData[shortName] = atlasJson;
                                        hasContent[sourceNode.type] = true;
                                        break;
                                    }
                                    case Section.FONT: {
                                        sectionData[shortName] = fs.readFileSync(this._basePath + sourceFile, "utf8");
                                        hasContent[sourceNode.type] = true;
                                        break;
                                    }
                                    case Section.SPINE_SEQUENCE: {
                                        let spineNode = {};
                                        if (sourceNode.atlasList !== undefined) {
                                            for (let atlasName of sourceNode.atlasList) {
                                                if (this._spineAtlasCache[atlasName] === undefined) {
                                                    AssetProcessor.Debug.warn("Spine atlas has not been read : " + atlasName);
                                                }
                                            }
                                            spineNode.atlasList = sourceNode.atlasList;
                                        }
                                        spineNode.spineData = AssetProcessor.Files.readJsonFile(this._basePath + sourceFile);
                                        sectionData[shortName] = spineNode;
                                        hasContent[sourceNode.type] = true;
                                        break;
                                    }
                                    default:
                                        throw new Error("Unsupported asset type : " + sourceNode.type);
                                }
                                if (filesToDelete.indexOf(this._basePath + sourceFile) < 0) {
                                    filesToDelete.push(this._basePath + sourceFile);
                                }
                            }
                            let targetFile = configNode.target.replace("%lang%", language);
                            if (isLocalized) {
                                AssetProcessor.Debug.log("Generating : " + targetFile + " [" + language + "]");
                            }
                            else {
                                AssetProcessor.Debug.log("Generating : " + targetFile);
                            }
                            // The contents need to be output in a specific order because textures need to be processed first.
                            // This will likely need to be revisited
                            let outputOrder = [
                                Section.SPRITE_SHEET,
                                Section.SPRITE_TEXTURE,
                                Section.SPINE_ATLAS,
                                Section.IMAGE,
                                Section.FONT_IMAGE,
                                Section.FONT,
                                Section.SPINE_SEQUENCE,
                                Section.JSON,
                            ];
                            let finalOutput = "";
                            if (Object.keys(movieClips).length > 0) {
                                finalOutput += "\"_movieClips\": " + JSON.stringify(movieClips);
                            }
                            for (let sectionKey of outputOrder) {
                                if (output[sectionKey] !== undefined) {
                                    if (finalOutput.length > 0) {
                                        finalOutput += ",";
                                    }
                                    finalOutput += "\"" + sectionKey + "\": " + JSON.stringify(output[sectionKey]);
                                }
                            }
                            finalOutput = "{" + finalOutput + "}";
                            let targetFullPath = this._basePath + targetFile;
                            let targetPath = targetFullPath.replace(AssetProcessor.Files.getShortName(targetFile), "");
                            if (!fs.existsSync(targetPath)) {
                                AssetProcessor.Debug.log("Creating path : " + targetPath);
                                fs.mkdirSync(targetPath);
                            }
                            AssetProcessor.Files.writeFile(finalOutput, this._basePath + targetFile);
                            count++;
                        }
                    }
                    AssetProcessor.Debug.log("");
                    AssetProcessor.Debug.log(String(count) + " file(s) generated");
                    AssetProcessor.Debug.log(String(filesToDelete.length) + " file(s) to be deleted");
                    for (let filename of filesToDelete) {
                        if (fs.existsSync(filename)) {
                            AssetProcessor.Debug.log("... Deleting: " + filename);
                            if (this._settings.releaseMode) {
                                try {
                                    if (fs.lstatSync(filename).isDirectory()) {
                                        fs.rmdirSync(filename);
                                    }
                                    else {
                                        fs.unlinkSync(filename);
                                    }
                                }
                                catch (e) {
                                    AssetProcessor.Debug.log("*** COULD NOT DELETE : " + filename);
                                }
                            }
                        }
                        else {
                            AssetProcessor.Debug.log("+++ File to delete NOT FOUND : " + filename);
                        }
                    }
                    if (this._settings.releaseMode) {
                        AssetProcessor.Files.deleteEmptyDirectories(this._basePath);
                    }
                    return count;
                }
                countClipFrames(jsonData) {
                    if (jsonData.frames !== undefined) {
                        return Object.keys(jsonData.frames).length;
                    }
                    return 0;
                }
            }
            AssetProcessor.Processor = Processor;
        })(AssetProcessor = Tools.AssetProcessor || (Tools.AssetProcessor = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/// <reference path="atlas.ts" />
/// <reference path="processorSettings.ts" />
/// <reference path="processor.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var AssetProcessor;
        (function (AssetProcessor) {
            /**
             * The main application class
             */
            class Application {
                /**
                 * Application entry point if run from command line
                 * @param args Arguments
                 */
                static commandLineExecute(args) {
                    let settings = new AssetProcessor.ProcessorSettings();
                    if (!settings.parseCommandLine(args)) {
                        return -1;
                    }
                    // Create asset processor
                    const builder = new AssetProcessor.Processor(settings);
                    builder.generateCollections();
                    AssetProcessor.Debug.log("");
                    return 0;
                }
                /**
                 * Application entry point if run as module
                 * @param settings Settings parameters
                 */
                static moduleExecute(settings) {
                    // validate the settings that were passed in
                    if (!AssetProcessor.ProcessorSettings.validate(settings)) {
                        return -1;
                    }
                    // set the logging verbosity
                    AssetProcessor.Debug.verbose = (settings.verbose === true);
                    // Create asset processor
                    const builder = new AssetProcessor.Processor(settings);
                    builder.generateCollections();
                    AssetProcessor.Debug.log("");
                    return 0;
                }
            }
            AssetProcessor.Application = Application;
            // seems reversed, but this is the way to tell if we are called by the command line
            if (require.main === module) {
                process.exit(Application.commandLineExecute(process.argv));
            }
        })(AssetProcessor = Tools.AssetProcessor || (Tools.AssetProcessor = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/**
 * expose entry points when run as a module
 */
// Expose Zen namespace globally for use in hot-swap tool
global.Zen = Zen;

module.exports = {
    execute(settings, callback) {
        let ret = Zen.Tools.AssetProcessor.Application.moduleExecute(settings);
        // call the callback if it exists and is a function
        if (typeof (callback) === typeof (Function)) {
            callback(ret);
        }
    }
};
//# sourceMappingURL=index.js.map