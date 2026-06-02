"use strict";
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var LevelConfigGenerator;
        (function (LevelConfigGenerator) {
            /**
             * Configuration settings for the level config  processor
             */
            class BuildSettings {
                constructor() {
                    /**
                     * Path of all the assets
                     */
                    this.assetPath = "";
                    /**
                     * Path to the level configuration file
                     */
                    this.configPath = "";
                    /**
                     * Flag for whether the tool is running in "release" mode
                     * For example, non-"release" mode does not actually delete files
                     */
                    this.releaseMode = false;
                    /**
                     * List of properties that should be stripped before writing the final output
                     * Generally a list of properties that are used to build the level configs, and are not needed at runtime
                     */
                    this.blackListProperties = ["comment", "comments", "description", "descrption", "override"];
                }
            }
            LevelConfigGenerator.BuildSettings = BuildSettings;
        })(LevelConfigGenerator = Tools.LevelConfigGenerator || (Tools.LevelConfigGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/* tslint:disable:no-var-requires */
let cloneDeep = require("lodash.clonedeep");
let merge = require("lodash.merge");
let fs = require("fs");
let json5 = require("json5");
let stringSimilarity = require("string-similarity");
/* tslint:enable:no-var-requires */
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var LevelConfigGenerator;
        (function (LevelConfigGenerator) {
            /**
             * Provides a wrapper to console.log(), so that debug messages can be suppressed if the
             * `VERBOSE` flag is not set.
             */
            class Debug {
                /**
                 * Prints a debug message to the console. The VERBOSE flag must be set to true for output to appear.
                 * @param message
                 */
                static log(message) {
                    if (Debug.verbose) {
                        console.log(message);
                    }
                }
            }
            /**
             * If true, debug messages will be printed to the console.
             */
            Debug.verbose = false;
            LevelConfigGenerator.Debug = Debug;
        })(LevelConfigGenerator = Tools.LevelConfigGenerator || (Tools.LevelConfigGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="includes.ts" />
/// <reference path="debug.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var LevelConfigGenerator;
        (function (LevelConfigGenerator) {
            /**
             * The Files class provides utility static methods for reading and parsing JSON files recursively,
             * as well as writing a file to the filesystem.
             */
            class Files {
                /**
                 * Adds to the static list of files that will be deleted
                 * @param filenameList - list of files that will be appended
                 */
                static addFilesToDelete(filenameList) {
                    for (let filename of filenameList) {
                        if (Files.filesToDelete.indexOf(filename) < 0) {
                            Files.filesToDelete.push(filename);
                        }
                    }
                }
                /**
                 * Returns the short name of a file based on the file's full path
                 * @param path Full path of file
                 */
                static getShortName(path) {
                    return (String(path).split("/").slice(-1))[0];
                }
                /**
                 * Returns the path of a given file
                 * @param path Full path of file
                 */
                static getPath(filePath) {
                    let parts = String(filePath).split("/");
                    return parts.slice(0, parts.length - 1).join("/");
                }
                /**
                 * Gets a list of files from a path
                 * @param path The path
                 * @param extension (Optional) the file extension used to filter the file list
                 */
                static getFileList(path, extension) {
                    let list = [];
                    fs.readdirSync(path).forEach((f) => {
                        if (fs.lstatSync(path + "/" + f).isDirectory()) {
                            list = list.concat(Files.getFileList(path + "/" + f, extension));
                            list.push(path + "/" + f);
                        }
                        else if (!extension || String(f).endsWith(extension)) {
                            list.push(path + "/" + f);
                        }
                    });
                    return list;
                }
                /**
                 * Gets all files in a directory recursively and stores it in the supplied storage array.
                 * @param storage   Input storage array that all found files will be placed in.
                 * @param path      Root path to begin recursively searching.
                 * @param extension (Optional) the file extension used to filter the file list
                 */
                static getFiles(storage, path, extensions) {
                    // Need to keep track of the file actively being parsed so we can use it in the error report
                    let activeFileName;
                    try {
                        if (fs.existsSync(path)) {
                            fs.readdirSync(path).forEach((f) => {
                                if (fs.lstatSync(path + "/" + f).isDirectory()) {
                                    Files.getFiles(storage, path + "/" + f, extensions);
                                }
                                else if (Files.hasExtension(f, extensions)) {
                                    activeFileName = f;
                                    let json = Files.readJsonFile(path + "/" + f);
                                    storage.push(json);
                                    LevelConfigGenerator.Debug.log("Found (" + path + "/" + f + ")");
                                }
                            });
                        }
                    }
                    catch (error) {
                        console.error("ERROR parsing file: " + path + "/" + activeFileName);
                        console.error(error);
                        process.exit(-1);
                    }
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
                static writeFile(content, path) {
                    fs.writeFileSync(path, content, "utf8");
                }
                /**
                 * Creates the file path if does not exist
                 * @param path Name of the path
                 */
                static createPath(path) {
                    if (!fs.existsSync(path)) {
                        let parts = path.split("/");
                        if (parts.length > 1) {
                            Files.createPath(Files.getPath(path));
                        }
                        fs.mkdirSync(path);
                    }
                }
                static hasExtension(filename, extensions) {
                    for (let extension of extensions) {
                        if (filename.endsWith(extension)) {
                            return true;
                        }
                    }
                    return false;
                }
            }
            /**
             * List of files that will be deleted once processing is complete
             */
            Files.filesToDelete = [];
            LevelConfigGenerator.Files = Files;
        })(LevelConfigGenerator = Tools.LevelConfigGenerator || (Tools.LevelConfigGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="includes.ts" />
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var LevelConfigGenerator;
        (function (LevelConfigGenerator) {
            /**
             * A resolver is responsible for a particular type of "entity" (prefab, component, behavior).
             * It recurses through a supplied directory path and recursively resolves all entities by performing
             * deep merges throughout the entity ancestry.
             */
            class Resolver {
                /**
                 * Constructs a new instance of an entity resolver.
                 * @param ancestorKey   Key to use when looking up ancestry (i.e. "prefab", "template")
                 * @param entitiesPath  Path to entity definition files.
                 * @param pathSuffix	The suffix of the path to resolve (i.e. "behaviors", "components", "prefabs")
                 * @param requiresType  (Optional) Component and behavior types require a "type" field, whereas
                 *                      prefabs do not. This denotes if error checking should occur in such cases.
                 *                      Default: false
                 */
                constructor(ancestorKey, entitiesPaths, pathSuffix, requiresType) {
                    // Files.addFilesToDelete( Files.getFileList( entitiesPath, ".json" ) );
                    /**
                     * Unresolved entities. Initially discovered entities are stored here until they are resolved,
                     * upon which they are move to the `resolved` dictionary.
                     */
                    this._unresolved = [];
                    /**
                     * Resolved entities, stored by name. An entity is resolved once its parent ancestor is resolved and composed.
                     */
                    this._resolved = {};
                    /**
                     * Override entities, stored by name. Overrides are applied after all entities have been resolved.
                     */
                    this._overrides = [];
                    // Get all entity definition files and store them as unresolved
                    this.fileList = [];
                    // Iteratively create a single list of all files
                    for (const entitiesPath of entitiesPaths) {
                        LevelConfigGenerator.Files.getFiles(this.fileList, entitiesPath + pathSuffix, [".json", ".json5"]);
                    }
                    // Loop through each object in file
                    for (const file of this.fileList) {
                        // Ensure file is a JSON array at its root
                        if (file.length === 0) {
                            continue;
                        }
                        else if (!Array.isArray(file)) {
                            console.error(file);
                            console.error("JSON should be an array: " + file);
                            process.exit(-1);
                        }
                        else {
                            this._unresolved = this._unresolved.concat(file);
                        }
                    }
                    // Strip overrides
                    this.stripOverrides();
                    // Verify all declared entity ancestors actually exist
                    this.verifyEntity(ancestorKey, requiresType);
                    // Resolve all entities. We repeat this until all are resolved.
                    while (this._unresolved.length > 0) {
                        this.resolveAll(ancestorKey);
                    }
                    // Apply overrides
                    this.applyOverrides();
                    // Remove abstract entities
                    this.removeAbstractEntities();
                }
                /**
                 * Provides the number of individually resolved entities.
                 */
                get resolvedCount() {
                    let count = 0;
                    for (const name in this._resolved) {
                        if (this._resolved[name] !== undefined) {
                            count++;
                        }
                    }
                    return count;
                }
                /**
                 * Retrieves a resolved entity by name.
                 * @param name Entity name.
                 * @returns The IEntity instance with a matching name, or undefined if none found.
                 */
                getResolved(name) {
                    return this._resolved[name];
                }
                /**
                 * Gets the names of all entities which have been resolved.
                 */
                getResolvedEntityNames() {
                    return Object.keys(this._resolved);
                }
                /**
                 * Groups the resolved entities by type.
                 */
                getGroupedByType() {
                    const output = {};
                    for (const name in this._resolved) {
                        if (this._resolved[name] === undefined) {
                            continue;
                        }
                        const entity = this._resolved[name];
                        if (output[entity.type] === undefined) {
                            output[entity.type] = [];
                        }
                        const entityClone = cloneDeep(entity);
                        delete entityClone.type;
                        output[entity.type].push(entityClone);
                    }
                    return output;
                }
                /**
                 * Immediately registers a list of entities with this resolver that are treated as already resolved.
                 * This allows for registering entities of this resolver's type sourced from an area the builder doesn't directly process.
                 * @param entities The entities to register.
                 */
                registerResolvedEntities(entities) {
                    for (const entity of entities) {
                        this._resolved[entity.name] = entity;
                    }
                }
                /**
                 * Iteratively resolves all entities, starting at entities with no declared ancestor, and then bubbles up.
                 * @param ancestorKey   Pattern to search for when determining an ancestor (eg. "prefab", "template")
                 */
                resolveAll(ancestorKey) {
                    // Iterate once on all unresolved entities
                    for (const entity of this._unresolved) {
                        // Check if entity has a declared ancestor
                        const hasAncestor = entity[ancestorKey] !== undefined;
                        // Check if entity has a declared ancestor that has already been resolved
                        const hasResolvedAncestor = hasAncestor && this.isResolved(entity[ancestorKey]);
                        // Immediately resolve entity if it has no declared ancestor, or
                        // immediately resolve entity if it has a resolved ancestor
                        if (!hasAncestor) {
                            this.resolve(entity);
                        }
                        else if (hasResolvedAncestor) {
                            const ancestor = this.getResolved(entity[ancestorKey]);
                            this.resolve(entity, ancestor);
                        }
                    }
                }
                /**
                 * Resolves an individual entity.
                 * @param entity    The entity definition.
                 * @param ancestor  The ancestor entity definition that this entity should derive from.
                 */
                resolve(entity, ancestor) {
                    LevelConfigGenerator.Debug.log("Resolving: " + entity.name + (ancestor ? (" -> " + ancestor.name) : ""));
                    // Use our ancestor as a base if one was passed, otherwise just use a simple primitive object
                    // with nothing but a set name property as the base
                    const base = ancestor ? ancestor : { name: entity.name, type: entity.type };
                    // Deep merge
                    const name = entity.name;
                    LevelConfigGenerator.Debug.log("============================================================================");
                    LevelConfigGenerator.Debug.log("BASE");
                    LevelConfigGenerator.Debug.log("----------------------------------------------------------------------------");
                    LevelConfigGenerator.Debug.log(base);
                    LevelConfigGenerator.Debug.log("============================================================================");
                    LevelConfigGenerator.Debug.log("ENTITY");
                    LevelConfigGenerator.Debug.log("----------------------------------------------------------------------------");
                    LevelConfigGenerator.Debug.log(entity);
                    const resolved = merge(cloneDeep(base), entity.definition);
                    resolved.name = name;
                    LevelConfigGenerator.Debug.log("============================================================================");
                    LevelConfigGenerator.Debug.log("RESOLVED");
                    LevelConfigGenerator.Debug.log("----------------------------------------------------------------------------");
                    LevelConfigGenerator.Debug.log(resolved);
                    LevelConfigGenerator.Debug.log("============================================================================");
                    LevelConfigGenerator.Debug.log("");
                    LevelConfigGenerator.Debug.log("");
                    LevelConfigGenerator.Debug.log("");
                    // Mark and process our entity as resolved
                    this.processResolved(resolved);
                    // Save entity flags
                    resolved.abstract = entity.abstract;
                }
                /**
                 * Processes an entity as being resolved; moves it from the unresolved storage into the resolved.
                 * @param name
                 */
                processResolved(entity) {
                    LevelConfigGenerator.Debug.log("Processing resolved: " + entity.name);
                    // Remove from unresolved
                    for (let i = 0; i < this._unresolved.length; i++) {
                        if (this._unresolved[i].name === entity.name) {
                            this._unresolved.splice(i, 1);
                            break;
                        }
                    }
                    // Add to resolved
                    this._resolved[entity.name] = entity;
                }
                /**
                 * Retrieves an unresolved entity by name.
                 * @param name Entity name.
                 * @returns The IEntity instance with a matching name, or undefined if none found.
                 */
                getUnresolved(name) {
                    for (const unresolved of this._unresolved) {
                        if (unresolved.name === name) {
                            return unresolved;
                        }
                    }
                    return undefined;
                }
                /**
                 * Returns true if an entity has been resolved with the passed name.
                 * @param name Entity name.
                 * @returns True if the entity is resolved, false if not.
                 */
                isResolved(name) {
                    return this._resolved[name] !== undefined;
                }
                /**
                 * Iterates through all unresolved entities and ensures that any declared ancestors actually
                 * exist. Will throw an error and halt program execution if a declared ancestor is not found.
                 * @param ancestorKey   The key of the ancestor to search for (prefab, template).
                 * @param requiresType  (Optional) If set to true, error-checking will occur to ensure that a type set
                 *                      of exists in its ancestor. Default: false
                 */
                verifyEntity(ancestorKey, requiresType) {
                    LevelConfigGenerator.Debug.log("Verifying " + this._unresolved.length + " entities...");
                    // Verify declared ancestor (if any) exists.
                    for (const unresolved of this._unresolved) {
                        if (unresolved[ancestorKey] !== undefined) {
                            // Ensure ancestor exists
                            if (this.getUnresolved(unresolved[ancestorKey]) === undefined) {
                                console.error("Ancestor `" + unresolved[ancestorKey] +
                                    "` not found for entity `" + unresolved.name + "`");
                                process.exit(-1);
                            }
                        }
                        else if (requiresType) {
                            // Ensure entities with required base types (components, behaviors) either list an ancestor or a type
                            if (unresolved.type === undefined) {
                                console.error(unresolved.name + " requires a type to be set since it does not have an ancestor.");
                                process.exit(-1);
                            }
                        }
                        // Ensure all entities have a name
                        if (unresolved.name === undefined) {
                            console.error("Entity does not have name:\n" + JSON.stringify(unresolved));
                            process.exit(-1);
                        }
                    }
                    // Verify all entity names are unique
                    for (let i = 0; i < this._unresolved.length; i++) {
                        for (let j = 0; j < this._unresolved.length; j++) {
                            if (i !== j) {
                                if (this._unresolved[i].name === this._unresolved[j].name) {
                                    console.error("Entity with name `" + this._unresolved[i].name + "` already exists.");
                                    process.exit(-1);
                                }
                            }
                        }
                    }
                }
                /**
                 * Strips any entities with an override field set from the unresolved entities
                 * and stores the entity in a separate overrides array.
                 */
                stripOverrides() {
                    for (let i = this._unresolved.length - 1; i >= 0; i--) {
                        if (this._unresolved[i].override !== undefined) {
                            let override = this._unresolved.splice(i, 1)[0];
                            this._overrides.push(override);
                        }
                    }
                }
                /**
                 * Applies all overrides.
                 */
                applyOverrides() {
                    for (let overrideEntity of this._overrides) {
                        // Get base entity to override
                        const base = this._resolved[overrideEntity.name];
                        // Ensure base entity exists
                        if (base === undefined) {
                            throw new Error("Entity to override not found: " + overrideEntity.name);
                        }
                        // Get override method
                        const overrideMethod = overrideEntity.override;
                        // Apply override
                        switch (overrideMethod) {
                            case LevelConfigGenerator.EntityOverrideMode.MERGE:
                                let mergedEntity = merge(cloneDeep(base), overrideEntity);
                                this._resolved[base.name] = mergedEntity;
                                break;
                            case LevelConfigGenerator.EntityOverrideMode.REPLACE:
                                this._resolved[base.name] = overrideEntity;
                                break;
                            case LevelConfigGenerator.EntityOverrideMode.DELETE:
                                delete this._resolved[base.name];
                                break;
                            default:
                                throw new Error("Unknown override type for entity " + overrideEntity.name + ": " + overrideEntity.override);
                        }
                    }
                }
                /**
                 * Removes any entities that are marked as abstract, this way they do not end up
                 * in the final output config file, thus not instantiated in the Zen component dictionary.
                 */
                removeAbstractEntities() {
                    const filtered = {};
                    for (const name in this._resolved) {
                        if (this._resolved[name] === undefined) {
                            continue;
                        }
                        const entity = this._resolved[name];
                        if (entity.abstract !== true) {
                            filtered[name] = entity;
                        }
                    }
                    this._resolved = filtered;
                }
            }
            LevelConfigGenerator.Resolver = Resolver;
        })(LevelConfigGenerator = Tools.LevelConfigGenerator || (Tools.LevelConfigGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="includes.ts" />
/// <reference path="debug.ts" />
/// <reference path="files.ts" />
/// <reference path="resolver.ts" />
/// <reference path="buildSettings.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var LevelConfigGenerator;
        (function (LevelConfigGenerator) {
            /**
             * The builder is responsible for creating resolvers that resolve our behaviors, components, and prefabs
             * (generically called "entities" in the context of this tool). Upon all entities being resolved, it builds
             * and combines our level definitions into a single output json file, which is supplied as an argument to
             * the tool.
             */
            class Builder {
                /**
                 * Creates a new instance of a config builder.
                 * @param settings The build settings
                 */
                constructor(settings) {
                    this._failedEntityReferences = 0;
                    this._validatedComponents = {};
                    this._validatedBehaviors = {};
                    this._entityCounts = {};
                    this._potentialReferences = {};
                    this._settings = settings;
                    this._levelConfig = LevelConfigGenerator.Files.readJsonFile(this._settings.configPath);
                }
                /**
                 * Process the level configurations
                 */
                process() {
                    // Get source paths based on release mode
                    const sourcePaths = this._settings.releaseMode ? this._levelConfig.sources.release : this._levelConfig.sources.local;
                    LevelConfigGenerator.Debug.log("Source paths: " + sourcePaths);
                    // Resolve behaviors
                    LevelConfigGenerator.Debug.log("Resolving behaviors...");
                    this._behaviors = new LevelConfigGenerator.Resolver("template", sourcePaths, "behaviors", true);
                    // Resolve components
                    LevelConfigGenerator.Debug.log("Resolving components...");
                    this._components = new LevelConfigGenerator.Resolver("template", sourcePaths, "components", true);
                    // Resolve prefabs
                    LevelConfigGenerator.Debug.log("Resolving prefabs...");
                    this._prefabs = new LevelConfigGenerator.Resolver("prefab", sourcePaths, "prefabs");
                    // Loop over each target (desktop, mobile)
                    const deviceTargets = Object.keys(this._levelConfig.targets);
                    for (let target of deviceTargets) {
                        let levelConfig = this._levelConfig.targets[target];
                        const startTime = new Date().getTime();
                        // Reset entity counts
                        this._entityCounts = {};
                        // Reset component and behavior reference flags
                        this._potentialReferences = {};
                        // Get level definition files for our current target (mobile, desktop)
                        this._levels = [];
                        LevelConfigGenerator.Files.getFiles(this._levels, this._settings.assetPath + "/" + this._levelConfig.inputs.levelsPath, [".json", ".json5"]);
                        // Find level config definitions that are specified in the target level
                        let pos = 0;
                        while (pos < this._levels.length) {
                            if (levelConfig.levels.indexOf(this._levels[pos].name) < 0) {
                                this._levels.splice(pos, 1);
                            }
                            else {
                                LevelConfigGenerator.Debug.log("... Adding level: " + this._levels[pos].name);
                                pos++;
                            }
                        }
                        // Build levels
                        this.buildLevels();
                        // Error out if there were any failed references retrieved while building.
                        if (this._failedEntityReferences > 0) {
                            console.error(`Failed to retrieve reference for ${this._failedEntityReferences} ${(this._failedEntityReferences > 1) ? "entities" : "entity"}.`);
                            process.exit(-1);
                        }
                        // Order the levels according to the levelConfig ordering
                        this._levels.sort((a, b) => {
                            let posA = levelConfig.levels.indexOf(a.name);
                            let posB = levelConfig.levels.indexOf(b.name);
                            return posA - posB;
                        });
                        // Create output and set components, behaviors, and levels on root
                        const output = {};
                        output.levels = this._levels;
                        output.components = this.filterEntities(this._components.getGroupedByType(), this._potentialReferences);
                        output.behaviors = this.filterEntities(this._behaviors.getGroupedByType(), this._potentialReferences);
                        // cleans the output of any unnecessary properties before writing the file
                        // NOTE: this needs to be done as late as possible, because sometimes empty properties are used in overrides
                        // to clear them.  That will have already been done by this point, so we can remove them here.
                        let otherDeviceTargets = deviceTargets.filter((x) => (x !== target));
                        this.cleanObjectProperties(output, this._settings.blackListProperties.concat(otherDeviceTargets));
                        // Write file
                        const json = JSON.stringify(output, null, 2);
                        let outputFile = this._settings.assetPath + levelConfig.targetFile;
                        let outputPath = LevelConfigGenerator.Files.getPath(outputFile);
                        if (!fs.existsSync(outputPath)) {
                            LevelConfigGenerator.Debug.log("... Creating path : " + outputPath);
                            LevelConfigGenerator.Files.createPath(outputPath);
                        }
                        LevelConfigGenerator.Files.writeFile(json, outputFile);
                        LevelConfigGenerator.Debug.log(`Prefabs: ${this._prefabs.resolvedCount}`);
                        LevelConfigGenerator.Debug.log(`Components (written/defined): ${this.count(output.components)}/${this._components.resolvedCount}`);
                        LevelConfigGenerator.Debug.log(`Behaviors (written/defined): ${this.count(output.behaviors)}/${this._behaviors.resolvedCount}`);
                        LevelConfigGenerator.Debug.log(`File written: ${outputFile}`);
                        LevelConfigGenerator.Debug.log(`Completed in ${new Date().getTime() - startTime}ms`);
                    }
                }
                /**
                 * Builds all levels and their containing game objects.
                 */
                buildLevels() {
                    for (const level of this._levels) {
                        /**
                         * Register components/behaviors that were included in the level file with their respective resolvers.
                         * The level file's components/behaviors aren't processed by the builder so this lets them still be validated
                         * as existing entities for components that reference them.
                         */
                        if (level.components !== undefined) {
                            for (const componentType of Object.keys(level.components)) {
                                this._components.registerResolvedEntities(level.components[componentType]);
                            }
                        }
                        if (level.behaviors !== undefined) {
                            for (const behaviorType of Object.keys(level.behaviors)) {
                                this._behaviors.registerResolvedEntities(level.behaviors[behaviorType]);
                            }
                        }
                        level.scene.objects = this.buildObjects(level.scene.objects);
                        if (level.scene.objectPools !== undefined) {
                            // Capture entity references that may only exist through the objectPools config structure
                            this.populateReferencesFrom(level.scene.objectPools, true);
                            // Allow object pool objects to reference prefabs.
                            for (const objectPool of level.scene.objectPools) {
                                this.buildObjects([objectPool.object]);
                            }
                        }
                    }
                }
                /**
                 * Gets all nested objects from a level and applies any prefabs.
                 * @param objects The game objects to be built.
                 */
                buildObjects(objects) {
                    let object;
                    // Loop through each object
                    for (let i = 0; i < objects.length; i++) {
                        object = objects[i];
                        LevelConfigGenerator.Debug.log("Building: " + object.name);
                        // If object has a prefab, inherit from it
                        if (object.prefab !== undefined) {
                            let name = object.name;
                            // Create prefab to merge from
                            LevelConfigGenerator.Debug.log("============================================================================");
                            LevelConfigGenerator.Debug.log("PREFAB");
                            LevelConfigGenerator.Debug.log("----------------------------------------------------------------------------");
                            let prefab = cloneDeep(this.getPrefab(object.prefab));
                            prefab = merge(prefab, object);
                            LevelConfigGenerator.Debug.log(prefab);
                            LevelConfigGenerator.Debug.log("============================================================================");
                            LevelConfigGenerator.Debug.log("OBJECT");
                            LevelConfigGenerator.Debug.log("----------------------------------------------------------------------------");
                            LevelConfigGenerator.Debug.log(object);
                            // Derive name if none is directly set. If its the first created instance of a prefab, it will
                            // simply use the prefab name as the object name. Any subsequent names will append `_n`
                            // (ie object_1, object_2, ...object_99)
                            if (object.name === undefined) {
                                if (this._entityCounts[prefab.name] === undefined) {
                                    this._entityCounts[prefab.name] = 1;
                                    name = prefab.name;
                                }
                                else {
                                    name = prefab.name + "_" + this._entityCounts[prefab.name]++;
                                }
                            }
                            // Merge prefab into object
                            LevelConfigGenerator.Debug.log("============================================================================");
                            LevelConfigGenerator.Debug.log("RESOLVED");
                            LevelConfigGenerator.Debug.log("----------------------------------------------------------------------------");
                            const newObject = merge(object, prefab);
                            newObject.name = name;
                            objects[i] = newObject;
                            LevelConfigGenerator.Debug.log(newObject);
                            LevelConfigGenerator.Debug.log("============================================================================");
                            LevelConfigGenerator.Debug.log("");
                            LevelConfigGenerator.Debug.log("");
                            LevelConfigGenerator.Debug.log("");
                            // Delete prefab key
                            delete object.prefab;
                            // Delete comment key (might exist, simply for us being able to add comments)
                            delete object.comment;
                        }
                        // Estimate all objects that are actually used by the level (needed again after prefab resolution)
                        this.populateReferencesFrom(object, false);
                        // Validate that the object is referencing valid, resolved entities.
                        this.validateComponentReferences(object);
                        this.validateBehaviorReferences(object);
                        // If object has children, recurse
                        if (object.children) {
                            this.buildObjects(object.children);
                        }
                    }
                    return objects;
                }
                /**
                 * Gets a prefab by name.
                 * @param name Prefab name.
                 */
                getPrefab(name) {
                    const prefab = this._prefabs.getResolved(name);
                    if (prefab === undefined) {
                        console.error("Prefab not found: " + name);
                        process.exit(-1);
                    }
                    return prefab;
                }
                /**
                 * Recurse through an object hierarchy and evaluate all property names and values.
                 * Populate the potential references collection with all strings that may be a reference to a component or a behavior.
                 * @param value Object to recurse or primitive to evaluate.
                 * @param recurseChildren Whether the recursion should process (`true`) or skip (`false`) any "children" properties.
                 */
                populateReferencesFrom(value, recurseChildren) {
                    if (value instanceof Array) {
                        for (const element of value) {
                            this.populateReferencesFrom(element, recurseChildren);
                        }
                    }
                    else if (typeof value === "object") {
                        for (const prop in value) {
                            if (!recurseChildren && prop === "children") {
                                continue;
                            }
                            this.processReference(prop, recurseChildren);
                            this.populateReferencesFrom(value[prop], recurseChildren);
                        }
                    }
                    else if (typeof value === "string") {
                        this.processReference(value, recurseChildren);
                    }
                }
                /**
                 * Validate string satisfies the reference name format and mark it as a reference upon first pass.
                 * Each new reference is queried as a component and a behavior, and recursively processed when either is found.
                 * @param name String to evaluate and potentially mark as a reference.
                 * @param recurseChildren Value to pass on to `populateReferencesFrom` when a component or behavior gets processed.
                 */
                processReference(name, recurseChildren) {
                    // Check that the name has not already been processed.
                    if (this._potentialReferences[name] === true) {
                        return;
                    }
                    // Check that the name does not contain characters used in strings which are not references.
                    if (/[# /:]+/.test(name)) {
                        return;
                    }
                    // Mark name as a valid potential reference
                    this._potentialReferences[name] = true;
                    // Try to get component matching name and recursively process that component
                    const namedComponent = this._components.getResolved(name);
                    if (namedComponent) {
                        this.populateReferencesFrom(namedComponent, recurseChildren);
                    }
                    // Try to get behavior matching name and recursively process that behavior
                    const namedBehavior = this._behaviors.getResolved(name);
                    if (namedBehavior) {
                        this.populateReferencesFrom(namedBehavior, recurseChildren);
                    }
                }
                /**
                 * Ensures that all behaviors in the entity's "behaviors" array reference properly resolved behaviors.
                 * @param entity The entity whose behaviors should be validated.
                 */
                validateBehaviorReferences(entity) {
                    if (entity.behaviors === undefined || this._validatedBehaviors[entity.name] || !Array.isArray(entity.behaviors)) {
                        return;
                    }
                    for (const behaviorName of entity.behaviors) {
                        if (this._behaviors.getResolved(behaviorName) !== undefined) {
                            continue;
                        }
                        this.logFailedEntityReferenceError(entity.name, behaviorName, "behavior", this._behaviors);
                    }
                    // If we reached this point, no error was hit, so the references are valid.
                    this._validatedBehaviors[entity.name] = true;
                }
                /**
                 * Ensures that all components in the entity's "components" array reference properly resolved components,
                 * and that each of those components references a properly resolved behavior.
                 * @param entity The entity whose components should be validated.
                 */
                validateComponentReferences(entity) {
                    if (entity.components === undefined || this._validatedComponents[entity.name] || !Array.isArray(entity.components)) {
                        return;
                    }
                    for (const componentName of entity.components) {
                        // If a resolved component exists with this name, validate the component's behavior references too.
                        // Past that, we're good to continue.
                        if (this._components.getResolved(componentName) !== undefined) {
                            this.validateBehaviorReferences(this._components.getResolved(componentName));
                            continue;
                        }
                        this.logFailedEntityReferenceError(entity.name, componentName, "component", this._components);
                    }
                    // If we reached this point, no error was hit, so the references are valid.
                    this._validatedComponents[entity.name] = true;
                }
                /**
                 * Logs out an error indicating that the given entity failed to retrieve the given reference from its associated resolver.
                 * The error will attempt to contain a "Did you mean?" best match based on the resolver's resolved entities.
                 * @param entityName The entity who failed to retrieve its reference.
                 * @param failedReference The reference which wasn't retrieved properly.
                 * @param entityType The type of entity whose reference retrieval failed, for the purposes of descriptive logging.
                 * @param referenceResolver The resolver who would have been charged with resolving the failed reference.
                 *  Used to offer suggestions for the next closest match amongst the resolved entities in case of typos.
                 */
                logFailedEntityReferenceError(entityName, failedReference, entityType, referenceResolver) {
                    let errorString = (`Entity "${entityName}" configured with non-existent ${entityType} "${failedReference}".`);
                    const ratings = stringSimilarity.findBestMatch(failedReference, referenceResolver.getResolvedEntityNames());
                    if (ratings.bestMatch.rating > 0) {
                        errorString += (` Did you mean "${ratings.bestMatch.target}"?`);
                    }
                    console.log(errorString);
                    this._failedEntityReferences++;
                }
                /**
                 * Return a subset of an entity collection given a mask of permitted entities.  This operation modifies the original entity collection.
                 * @param groupedEntities Lists of entities, grouped by type.
                 * @param inclusionMask Associative array of entity names to include in the output.
                 */
                filterEntities(groupedEntities, inclusionMask) {
                    for (const type in groupedEntities) {
                        const typeList = groupedEntities[type];
                        for (let i = typeList.length - 1; i >= 0; i--) {
                            const entity = typeList[i];
                            if (entity.alwaysInclude === true) {
                                delete entity.alwaysInclude;
                            }
                            else if (inclusionMask[entity.name] === undefined) {
                                typeList.splice(i, 1);
                            }
                        }
                        if (typeList.length === 0) {
                            delete groupedEntities[type];
                        }
                    }
                    return groupedEntities;
                }
                /**
                 * Sums all array elements of each associative array value.
                 * @param dict The collection to count.
                 */
                count(dict) {
                    let num = 0;
                    for (const key in dict) {
                        num += dict[key].length;
                    }
                    return num;
                }
                /**
                 * Cleans any properties specified in the blacklist and removes empty properties from objects
                 * @param object Root object passed in
                 * @param blackListProperties List of properties that should be removed
                 */
                cleanObjectProperties(object, blackListProperties) {
                    // Remove any properties that should be deleted
                    for (const property of blackListProperties) {
                        if (object.hasOwnProperty(property)) {
                            delete object[property];
                        }
                    }
                    // Loop over all of the object keys
                    for (const key of Object.keys(object)) {
                        if (object[key] && typeof object[key] === "object") {
                            // Recursive
                            this.cleanObjectProperties(object[key], blackListProperties);
                            // turn off this optimization.  this prevents overrides explicitly having empty arrays.
                            // will revisit other less invasive ways to potentially save space
                            // // Remove empty objects
                            // if ( Object.keys( object[key] ).length === 0 ) {
                            //     delete object[key];
                            // }
                        }
                    }
                }
            }
            LevelConfigGenerator.Builder = Builder;
        })(LevelConfigGenerator = Tools.LevelConfigGenerator || (Tools.LevelConfigGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var LevelConfigGenerator;
        (function (LevelConfigGenerator) {
            /**
             * Represents the various modes that may be used to override an entity's configuration in some way.
             */
            let EntityOverrideMode;
            (function (EntityOverrideMode) {
                /** The entity config should be merged with the original entity config. */
                EntityOverrideMode["MERGE"] = "merge";
                /** The entity config should entirely replace the original entity config. */
                EntityOverrideMode["REPLACE"] = "replace";
                /** The original entity should be deleted. */
                EntityOverrideMode["DELETE"] = "delete";
            })(EntityOverrideMode = LevelConfigGenerator.EntityOverrideMode || (LevelConfigGenerator.EntityOverrideMode = {}));
        })(LevelConfigGenerator = Tools.LevelConfigGenerator || (Tools.LevelConfigGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
/// <reference path="includes.ts" />
/// <reference path="debug.ts" />
/// <reference path="builder.ts" />
var Zen;
(function (Zen) {
    var Tools;
    (function (Tools) {
        var LevelConfigGenerator;
        (function (LevelConfigGenerator) {
            /**
             * Application class
             */
            class Application {
                /**
                 * Application entry point
                 * @param args Command line arguments
                 */
                static execute(args) {
                    let settings = new LevelConfigGenerator.BuildSettings();
                    let params = [];
                    // Ensure path passed as command argument
                    let isTestMode = false;
                    for (let i = 2; i < process.argv.length; i++) {
                        let param = process.argv[i];
                        if (param.substr(0, 1) === "-") {
                            param = param.toLowerCase();
                            switch (param) {
                                case "-v":
                                case "--verbose":
                                    LevelConfigGenerator.Debug.verbose = true;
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
                                    throw new Error("Unknown parameter : " + param);
                            }
                        }
                        else {
                            params.push(param);
                        }
                    }
                    if (isTestMode) {
                        return 0;
                    }
                    if (params.length !== 2) {
                        throw new Error("Invalid number of parameters");
                    }
                    settings.assetPath = params.shift();
                    if (!fs.existsSync(settings.assetPath)) {
                        throw new Error("Asset path does not exist: " + settings.assetPath);
                    }
                    settings.configPath = params.shift();
                    if (!fs.existsSync(settings.configPath)) {
                        throw new Error("Config path does not exist: " + settings.configPath);
                    }
                    // Create config builder
                    const builder = new LevelConfigGenerator.Builder(settings);
                    builder.process();
                    return 0;
                }
            }
            LevelConfigGenerator.Application = Application;
            process.exit(Application.execute(process.argv));
        })(LevelConfigGenerator = Tools.LevelConfigGenerator || (Tools.LevelConfigGenerator = {}));
    })(Tools = Zen.Tools || (Zen.Tools = {}));
})(Zen || (Zen = {}));
