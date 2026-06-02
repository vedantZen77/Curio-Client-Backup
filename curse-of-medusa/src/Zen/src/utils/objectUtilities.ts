/// <reference path="utilities.ts" />
/// <reference path="arrayUtilities.ts" />

module Zen {

    /**
     * Provides utility methods for interacting with JavaScript objects.
     */
    export class ObjectUtilities {

        /**
         * Checks if the object has no defined properties.
         * @param object The object to check.
         * @returns Returns true if the object is empty or has no defined properties.
         */
        public static isObjectEmpty( object: any ): boolean {
            // If it doesn't exist, it's empty
            if ( !Utilities.exists( object ) ) {
                return true;
            }

            // If it has no keys, it's {} empty object
            let keys = Object.keys( object );
            if ( keys.length === 0 ) {
                return true;
            }

            // If any of the keys have value, it's not empty
            for ( const key of keys ) {
                if ( object.hasOwnProperty( key ) ) {
                    return false;
                }
            }

            // Otherwise it's all empty properties
            return true;
        }

        /**
         * Create an object using the classname only. Allows for extended namespace names.
         * @param className The class to be instanced.
         * @param args Arguments to pass to the created instance's constructor.
         * @returns An instance of the specified class created with the given args.
         */
        public static createObject<T>( className: string, ...args: any[] ): T {
            try {
                const parts: string[] = className.split( "." );

                // Drill down from the window into the class level
                let context: any = window;
                for ( const part of parts ) {
                    context = context[part];
                }

                // Create an instance of the context and apply the args
                const instance = Object.create( context.prototype );
                instance.constructor.apply( instance, args );
                return ( instance as T );
            } catch ( e ) {
                zenDiagnostics.error( "Class not defined:", className );
                return undefined;
            }
        }

        /**
         * Gets the value of a field defined by a string supporting multi-level nesting. Useful for getting
         * nested fields when the target field is dynamic.
         * @param object The object whose field should be retrieved.
         * @param fieldPath The path to the potentially nested field which should be retrieved.
         * @param defaultValue The value to return if the given path doesn't exist within the object.
         * @returns The value of the field at the given path.
         */
        public static getDeep( object: object, fieldPath: string, defaultValue?: any ): any {
            let current = object;

            if ( !StringUtilities.isNullOrEmpty( fieldPath ) ) {
                const fields = fieldPath.split( "." );

                // Iterate through each field level, stopping early if a field doesn't exist.
                for ( const field of fields ) {
                    if ( current[field] !== undefined ) {
                        current = current[field];
                    } else {
                        return defaultValue;
                    }
                }
            } else if ( current === undefined ) {
                return defaultValue;
            }

            return current;
        }

        /**
         * Sets the value of a field defined by a string supporting multi-level nesting. Useful for setting
         * nested fields when the target field is dynamic.
         * @param object The object whose field should be set.
         * @param fieldPath The path to the potentially nested field which should be set.
         * @returns True if the field was found and set successfully.
         */
        public static setDeep( object: object, fieldPath: string, newValue: any ): boolean {

            // Don't do any complex garbage if the field string isn't targeting a deeper field.
            if ( fieldPath.indexOf( "." ) >= 0 ) {
                const fields = fieldPath.split( "." );
                let target = object;

                // Pop the last one since it should be the actual target field.
                let finalField = fields.pop();

                // Iterate through each field level, stopping early if a field doesn't exist.
                for ( const field of fields ) {
                    if ( Utilities.exists( target[field] ) ) {
                        target = target[field];
                    } else {
                        return false;
                    }
                }

                // If we got to this point it means we didn't return, which means we found the proper sub-objects all the way down.
                target[finalField] = newValue;
                return true;

            } else {
                object[fieldPath] = newValue;
                return true;
            }
        }

        /**
         * Concatenates two objects that contain an array map. Note that this modifies
         * the object directly; it does not return a new object.
         * @param target Target object (this will be modified)
         * @param source Source object (this will not be modified)
         */
        public static concatArrayDictionary( target: Dictionary<any[]>, source: Dictionary<any[]> ): void {
            for ( let key in source ) {
                if ( target[key] !== undefined ) {
                    target[key] = target[key].concat( source[key] );
                } else {
                    target[key] = source[key];
                }
            }
        }

        /**
         * Performs a deep merge of source into target, recursively splicing together their properties up to any depth.
         * @param target The object to splice the new properties into.
         * @param source The object to take properties from and bring into target.
         * @param cloneTarget Optional. True if the target should be cloned before operating on it. Default true.
         * @param parseStrings Optional. True if we should attempt to parse string fields as arithmetic operations being performed
         * against the matching field in the target object. Default false.
         * @param concatArrays Optional. True if array properties should have their values spliced together. Default false.
         * @returns Target with the properties of source merged into it.
         */
        public static deepMerge( target: object, source: object, cloneTarget: boolean = true,
            parseStrings: boolean = false, concatArrays: boolean = false ): object {

            // If we don't want to modify the passed object in-place, make a clone instead.
            if ( cloneTarget ) {
                target = ObjectUtilities.clone( target );
            }
            source = ObjectUtilities.clone( source );

            // Just dive out with target if we're provided any invalid objects.
            if ( !Utilities.exists( target ) || !Utilities.exists( source ) ) {
                return target;
            }

            // Manually splice each entry
            for ( const key in source ) {
                if ( !source.hasOwnProperty( key ) ) {
                    continue;
                }

                // For objects, we need to recursively deep merge until we get down to a raw value.
                if ( ObjectUtilities.isObject( source[key] ) ) {

                    // If they're both objects, recurse, otherwise reassign a clone.
                    if ( ObjectUtilities.isObject( target[key] ) ) {
                        target[key] = ObjectUtilities.deepMerge( target[key], source[key] );
                    } else {
                        target[key] = ObjectUtilities.clone( source[key] );
                    }

                    // Merge arrays if the field is an array for both source and target
                } else if ( Array.isArray( source[key] ) && Array.isArray( target[key] ) ) {

                    // Concat arrays to respect the setting.
                    if ( concatArrays ) {
                        target[key] = target[key].concat( source[key] );
                    } else {
                        ArrayUtilities.merge( target[key], source[key] );
                    }

                    // Parse undefined explicitly
                } else if ( parseStrings && source[key] === "undefined" ) {
                    target[key] = undefined;

                    // For strings, try to parse out undefined or arithmetic if configured to do so.
                } else if ( parseStrings && typeof source[key] === ObjectUtilities._stringType && source[key].length > 1 ) {
                    target[key] = StringUtilities.performStringArithmetic( target[key], source[key] );

                    // Copy over if all other cases failed.
                } else {
                    target[key] = source[key];
                }

                // If we reached this point and the key was never set, just copy it in raw.
                if ( target[key] === undefined ) {
                    target[key] = source[key];
                }
            }

            return target;
        }

        /**
         * Performs a shallow merge of source into target, without any recursion.
         * NOTE: fields are simply copied from one to the other, so sub-objects and arrays will reference the original.
         * @param target The object to splice the new properties into.
         * @param source The object to take properties from and bring into target.
         * @param cloneTarget Optional. True if the target should be cloned before operating on it. Default true.
         * @returns Target with the properties of source merged into it.
         */
        public static shallowMerge( target: object, source: object, cloneTarget: boolean = true ): object {
            // If we don't want to modify the passed object in-place, make a clone instead.
            if ( cloneTarget ) {
                target = ObjectUtilities.clone( target );
            }
            source = ObjectUtilities.clone( source );

            // Just dive out with target if we're provided any invalid objects.
            if ( !Utilities.exists( target ) || !Utilities.exists( source ) ) {
                return target;
            }

            // Perform the shallow merge
            for ( const key in source ) {
                if ( !source.hasOwnProperty( key ) ) {
                    continue;
                }

                target[key] = source[key];
            }

            return target;
        }

        /**
         * Merges all of the objects in the array into a single object, and returns the result.
         * @param objects The array of objects to merge together.
         * @param condition (Optional) If provided, this function only merges in objects that pass the condition.
         * @param deepMerge (Optional) If true, the objects will be merged via deepMerge() instead
         *     of shallowMerge(). Default false.
         * @param parseStrings (Optional, only used for deep merge) True if string fields should be parsed
         *     as arithmetic operations being performed against the matching field in the target object. Default false.
         * @param concatArrays (Optional, only used for deep merge) True if array properties should have their values
         *     spliced together. Default false.
         * @returns The merged object.
         */
        public static mergeObjectsInArray<T extends object>(
            objects: T[],
            condition: ( object: T ) => boolean,
            deepMerge: boolean = false,
            parseStrings: boolean = false,
            concatArrays: boolean = false
        ): T {
            const mergeMethod = deepMerge ?
                ( ( mergedObj: T, obj: T ) => ObjectUtilities.deepMerge( mergedObj, obj, false, parseStrings, concatArrays ) ) :
                ( ( mergedObj: T, obj: T ) => ObjectUtilities.shallowMerge( mergedObj, obj, false ) );

            let mergedObject: T;
            for ( const object of objects ) {
                if ( condition?.( object ) ?? true ) {
                    mergedObject = mergeMethod( mergedObject ?? {} as T, object ) as T;
                }
            }
            return mergedObject;
        }

        /**
         * Flattens a potentially nested object into a single level object where previously nested fields are represented as keys with
         * a dot-separated string. For example, for a transform you'd end up with ["transform.position.x", "transform.position.y", ...].
         * @param source The object to flatten.
         * @param baseKey The string to use as a base when appending keys. Used for recursion but can also be passed manually
         * if you want all of the returned keys to start with some value.
         * @returns A flattened version of the passed object.
         */
        public static flatten( source: object, baseKey: string = "" ): Dictionary<any> {

            // Dive out if the object is not an actual JSON object.
            if ( !ObjectUtilities.isObject( source ) ) {
                return [];
            }

            let flattened: Dictionary<any> = {};
            let deepKey: string;

            for ( let key in source ) {
                if ( source.hasOwnProperty( key ) ) {
                    if ( baseKey !== "" ) {
                        deepKey = `${baseKey}.${key}`;
                    } else {
                        deepKey = key;
                    }

                    if ( ObjectUtilities.isObject( source[key] ) ) {
                        const recursiveKeys = ObjectUtilities.flatten( source[key], deepKey );
                        flattened = {
                            ...flattened,
                            ...recursiveKeys,
                        };
                    } else {
                        flattened[deepKey] = source[key];
                    }
                }
            }
            return flattened;
        }

        /**
         * Returns a new dictionary with only the elements that pass the filter function
         * @param inputDictionary the dictionary getting passed in
         * @param filterFunction the filterFunction that will get applied to each object in the dictionary (required)
         * @returns A copy of the inputDictionary, but only with objects that have passed the filterFunction
         */
        public static filter<T>( inputDictionary: Dictionary<T>, filterFunction: ( key: string, value: T ) => boolean ): Dictionary<T> {

            // If the input is undefined or null, it will return itself
            if ( !Zen.Utilities.exists( inputDictionary ) ) {
                return inputDictionary;
            }

            Zen.assertExists( filterFunction, "filterFunction" );

            const returnDictionary: Dictionary<T> = {};
            for ( const key of Object.keys( inputDictionary ) ) {
                if ( filterFunction( key, inputDictionary[key] ) ) {
                    returnDictionary[key] = inputDictionary[key];
                }
            }
            return returnDictionary;
        }

        /**
         * Creates a duplicate of an object with a clone function OR simple JS {} object.
         * Will use the object's custom clone function if it has one.
         * WARNING: Does not make a copy of arrays, instead it returns the original array.
         * @param source The object to clone.
         * @returns A duplicate of the provided object.
         */
        public static clone<T>( source: T ): T {

            // Warn dev that it is not cloning the array.
            if ( Array.isArray( source ) ) {
                zenDiagnostics.warn( "WARNING: Something tried to use ObjectUtilities.clone() to clone an array. " +
                    "Returning the original array instead of a clone. Use ArrayUtilities.clone() if you want a copy of the array: ",
                    source );
            }

            // Dive out if the object is not an actual JSON object.
            if ( !ObjectUtilities.isObject( source ) ) {
                return source;
            }

            // Numerous object types in Zen support a clone() function. If the object has one, just use that to perform the clone instead.
            if ( typeof ( source as any )?.clone === "function" ) {
                return ( source as any ).clone() as T;
            }

            // Make a dupe of the object type and copy over non-inherent properties.
            const copy = {};
            for ( const key of Object.keys( source as any ) ) {
                const value = source[key];
                if ( ObjectUtilities.isObject( value ) ) {
                    copy[key] = ObjectUtilities.clone( value );
                } else if ( Array.isArray( value ) ) {
                    copy[key] = ArrayUtilities.clone( value );
                } else {
                    copy[key] = value;
                }
            }
            return copy as T;
        }

        /**
         * Returns whether or not an object is an actual JSON object.
         * @param object The object to check.
         * @returns True if the passed value is a JSON object.
         */
        public static isObject( object: any ): boolean {
            return typeof object === "object" && !Array.isArray( object ) && Utilities.exists( object );
        }

        /**
         * Attempts to retrieve a readable class name for the passed object.
         * @param object The object whose class name should be retrieved.
         * @param defaultValue The default value to return if we fail to retrieve a valid class name.
         * @returns The determine class name of the passed object.
         */
        public static getClassName( object: any, defaultValue: string = "Object" ): string {
            if ( !Utilities.exists( object.constructor ) || !Utilities.exists( object.constructor.name ) ) {
                return defaultValue;
            }
            return object.constructor.name;
        }

        /**
         * Takes in an object and recursively searches it and all of its sub-objects for replacement tokens to perform replacements from various contexts.
         * Zen itself, the DataManager, or a passed context can all be referenced via token to have their queried values be inserted into the strings.
         * Complex parsing will not be performed on the object or recursed on sub-objects if they have "doComplexParsing" explicitly set to false.
         *
         * Valid replacement tokens are:
         *  ${DataManager:Key}        - Replaces with the value returned from the DataManager for the key following the colon (e.g. 'Key')
         *  ${GameConfig:gameSetting} - Replaces with the value of the game config setting with the name following the colon (e.g. 'gameSetting')
         *  ${Context:field.name}     - Replaces with the value of 'field.name' from within the passed context (supports deep field retrieval with dot notation)
         *  ${Zen.field.name}         - Replaces with the value of the provided field evaluated from within the global namespace.
         *
         * These can also be nested, e.g. ${DataManager:${Zen.AutomationProperties.TIMERS}}.
         *
         * @param object The object to perform the replacement on. It is operated on in-place for performance.
         * @param context Optional. The context from which to perform replacements. Be warned that if a context token is encountered and this isn't provided,
         * it will be left as is.
         */
        public static replaceComplexStrings( object: any, context?: any ): void {
            if ( object.doComplexParsing === false ) {
                return;
            }

            // Default to wrapping the context as an object where the value is in a "value" field.
            // This lets us always use a context for complex string replacement without callers caring about the context data shape.
            if ( Utilities.exists( context ) && !ObjectUtilities.isObject( context ) ) {
                context = {
                    value: context
                };
            }

            // Recursively searches the tree of an object for strings and searches them for replacement tokens to replace from contexts.
            for ( const fieldName of Object.keys( object ) ) {
                const fieldValue = object[fieldName];
                const parsedFieldName = StringUtilities.parseComplexString( fieldName, context );

                // For sub-objects, recursively parsed their complex strings.
                if ( ObjectUtilities.isObject( fieldValue ) ) {
                    ObjectUtilities.replaceComplexStrings( fieldValue, context );

                    // Check each element in arrays and parse them accordingly.
                } else if ( Array.isArray( fieldValue ) ) {
                    for ( let i = 0; i < fieldValue.length; i++ ) {
                        const element = fieldValue[i];

                        // Parse individual string elements and objects like we do in the external loop.
                        if ( typeof element === ObjectUtilities._stringType ) {
                            fieldValue[i] = StringUtilities.parseComplexString( element, context );
                        } else if ( ObjectUtilities.isObject( element ) ) {
                            ObjectUtilities.replaceComplexStrings( element, context );
                        }
                    }
                    object[fieldName] = fieldValue;

                    // For raw strings, just parse them directly.
                } else if ( typeof fieldValue === ObjectUtilities._stringType ) {
                    object[fieldName] = StringUtilities.parseComplexString( fieldValue, context );
                }

                if ( parsedFieldName !== fieldName ) {
                    object[parsedFieldName] = object[fieldName];
                    delete object[fieldName];
                }
            }
        }

        /**
         * Searches for the given string within the tree of the passed object. This may either be as any of the
         * keys within the object's entire tree or within any of its values.
         * @param object The object which should be searched for the specified string.
         * @param searchString The string to find within the object.
         * @param exactMatch Optional. If true, the string must be matched exactly in full, otherwise it may exist
         *  as a substring of any strings within the object. Defaults to false.
         * @returns True if the string exists within the target object, otherwise false.
         */
        public static searchForString( object: any, searchString: string, exactMatch: boolean = false ): boolean {

            if ( !Utilities.exists( object ) ) {
                return false;
            }

            for ( const key of Object.keys( object ) ) {

                // First search the target value recursively for the search string.
                switch ( typeof object[key] ) {

                    // If the value itself is a string, search directly within it.
                    case ObjectUtilities._stringType:
                        if (
                            object[key] === searchString ||
                            ( !exactMatch && object[key].indexOf( searchString ) >= 0 )
                        ) {
                            return true;
                        }
                        break;

                    // If the value is an object (which means either an object literal or an array), recurse.
                    case "object":
                        if ( ObjectUtilities.searchForString( object[key], searchString, exactMatch ) ) {
                            return true;
                        }
                        break;
                }

                // The key itself may also contain the target string and that should be respected too.
                if (
                    typeof key === ObjectUtilities._stringType &&
                    ( key === searchString || ( !exactMatch && key.indexOf( searchString ) >= 0 ) )
                ) {
                    return true;
                }
            }

            return false;
        }

        /**
         * This is used repeatedly for complex string parsing, which is one of the more expensive operations
         * the engine does on standup, so this is saved off to prevent recreating the string a bunch.
         */
        private static _stringType = "string";
    }
}