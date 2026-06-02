/// <reference path="../../interfaces/dataTypes/IGlyphMapEntry.ts" />

module Zen {

    /**
     * Represents the strings that are used to denote different arithmetic operations to perform when an object has another object being
     * merged into it whose fields represent modifications to its own fields.
     */
    export enum StringArithmeticIdentifiers {

        /** 
         * Represents that the following value should be added (for numbers) or appended (for strings) to the matching
         * field in the target object.
         */
        ADD = "+",

        /** 
         * Represents that the following value should be subtracted (for numbers) or removed (for strings) from the matching
         * field in the target object.
         */
        SUBTRACT = "-",

        /** 
         * Represents that the matching field (presumed numeric) in the target object should be multiplied by the following value.
         */
        MULTIPLY = "*",

        /**
         * Represents that the matching field (presumed numeric) in the target object should be divided by the following value.
         */
        DIVIDE = "/",
    }

    /**
     * Represents the strings that are used to denote different data sources for object utility functions which perform string replacements
     * based on different data sources. The pattern for these replacement tokens is ${IDENTIFIER:field} (e.g. ${DataManager:Bet.BetSize}).
     */
    export enum StringReplacementIdentifiers {

        /** The value should be retrieved via Zen.DataManager.getValue(). */
        DATA_MANAGER = "DataManager",

        /** The value should be retrieved from the core game config. */
        GAME_CONFIG = "GameConfig",

        /** The value should be retrieved from a passed context. */
        CONTEXT = "Context",
    }

    /**
     * Provides utility methods for interacting with strings.
     */
    export class StringUtilities {

        /**
         * The regex to be used for complex string replacements.
         */
        public static readonly COMPLEX_STRING_REGEX = new RegExp( /\$\{(\w+:?)?((\w(\.|:)?)+)?\}/ );

        /**
         * The global form of the regex to be used for complex string replacements.
         */
        public static readonly GLOBAL_COMPLEX_STRING_REGEX = new RegExp( /\$\{(\w+:?)?((\w(\.|:)?)+)?\}/g );

        /**
         * Gets a query parameter from the current URL.
         * @param name The name of the query param to retrieve from the URL (i.e. for the URL http://google.com/?debugMode=true&userName=Jason
         *             passing 'debugMode' to this static method will return the string 'true' and passing 'userName' will return 'Jason').
         * @return The value of the parameter (right of the equal sign) as a string
         */
        public static getURLParameter( name: string ): string {
            const regexExpression = new RegExp( "[?|&]" + name + "=" + "([^&;]+?)(&|#|;|$)" );
            return decodeURIComponent( ( regexExpression.exec( location.search ) || [null, ""] )[1].replace( /\+/g, "%20" ) ) || null;
        }

        private static _stringArithmeticIdentifiers = Object.keys( StringArithmeticIdentifiers ).map( ( key ) => StringArithmeticIdentifiers[key] );

        /**
         * Indicates if the provided string is null/undefined or empty.
         * @param str The string to test.
         */
        public static isNullOrEmpty( str: string ): boolean {
            return !Utilities.exists( str ) || str === "";
        }

        /**
         * Pads the start of a string with another character until it is a specific length.
         * @param str The object to pad. Gets converted to a string once passed in.
         * @param length The final length of the padded string. Characters will be added until it is this length.
         * @param padValue Optional. What should be repeatedly appended to the start of the string until it reaches length. Defaults to 0.
         * @returns The newly padded string.
         */
        public static pad( str: any, length: number, padValue: string = "0" ): string {
            let tempStr: string = String( str );
            while ( tempStr.length < length ) {
                tempStr = padValue + tempStr;
            }
            return tempStr;
        }

        /**
         * Pads the end of a string with another character until it is a specific length.
         * @param str The object to pad. Gets converted to a string once passed in.
         * @param length The final length of the padded string. Characters will be added until it is this length.
         * @param padValue Optional. What should be repeatedly appended to the end of the string until it reaches length. Defaults to 0.
         * @returns The newly padded string.
         */
        public static padEnd( str: any, length: number, padValue: string = "0" ): string {
            let tempStr: string = String( str );
            while ( tempStr.length < length ) {
                tempStr = tempStr + padValue;
            }
            return tempStr;
        }

        /**
         * Converts a string containing a comma-separated list of numbers into a number array.
         * @param sourceString A string containing a comma-separated list of numbers.
         * @param convertToInt True if numbers in the string should be parsed as integers instead of floats.
         * @returns The number array parsed out from the string.
         */
        public static numberArray( sourceString: string, convertToInt: boolean = false, includeNaNs: boolean = true ): number[] {

            if ( !Utilities.exists( sourceString ) ) {
                return [];
            }

            const stringArray: string[] = sourceString.split( "," );
            const numberArray: number[] = [];

            // Try to convert the split values individually, but only store ones we can successfully parse as an integer
            for ( const stringElement of stringArray ) {
                let parsedNumber: number;
                if ( convertToInt ) {
                    parsedNumber = parseInt( stringElement, 10 );
                } else {
                    parsedNumber = parseFloat( stringElement );
                }

                if ( Utilities.exists( parsedNumber ) && ( includeNaNs || !isNaN( parsedNumber ) ) ) {
                    numberArray.push( parsedNumber );
                }
            }

            return numberArray;
        }

        /**
         * Sanitizes various symbols from a piece of text by replacing them with a mapped value from a provided glyph map.
         * @param text The text to be sanitized.
         * @param glyphMap Optional. An array of objects containing the glyph to replace and the text to replace it with.
         *      Defaults to the static default glyph map from this class.
         * @returns The sanitized string, with the glyphs from the glyph map replaced with their mapped values.
         */
        public static sanitizeText( text: string, glyphMap: IGlyphMapEntry[] = Zen.Engine.game.gameConfig.glyphMap ): string {
            if ( !Utilities.exists( text ) ) {
                return "";
            }

            if ( Utilities.exists( glyphMap ) && ( glyphMap.length > 0 ) ) {
                for ( let entry of glyphMap ) {
                    if ( entry.code === entry.mapping ) {
                        continue;
                    }
                    while ( text.indexOf( entry.code ) !== -1 ) {
                        text = text.replace( entry.code, entry.mapping );
                    }
                }
            }
            return text;
        }

        /**
         * (ES6 String.startsWith function)
         * Returns whether or not a string starts with the provided text.
         * @param text The text to check.
         * @param beginning The string to check the beginning of 'text' for.
         * @returns True if the provided text starts with the 'beginning' string.
         */
        public static startsWith( text: string, beginning: string ): boolean {
            if ( !Utilities.exists( text ) || !Utilities.exists( beginning ) ) {
                return false;
            } else if ( text.length < beginning.length ) {
                return false;
            }

            return text.substr( 0, beginning.length ) === beginning;
        }

        /**
         * (ES6 String.endsWith function)
         * Returns whether or not a string ends with the provided text.
         * @param text The text to check.
         * @param end The string to check the end of 'text' for.
         * @returns True if the provided text ends with the 'end' string.
         */
        public static endsWith( text: string, end: string ): boolean {
            if ( !Utilities.exists( text ) || !Utilities.exists( end ) ) {
                return false;
            } else if ( text.length < end.length ) {
                return false;
            }

            return text.substr( text.length - end.length, end.length ) === end;
        }

        /**
         * (ES6 String.includes function)
         * Returns whether or not a string includes a substring.
         * @param text The text in which to search for the substring.
         * @param substring The substring to search for within the text.
         * @returns True if the provided text includes the substring.
         */
        public static includes( text: string, substring: string ): boolean {
            if ( !Utilities.exists( text ) || !Utilities.exists( substring ) ) {
                return false;
            }

            return text.indexOf( substring ) !== -1;
        }

        /**
         * Escape all regular expression special characters to convert a string to a RegExp for that literal string.
         * Example: escapeRegExp( "$1,000.50" ) yields "\$1,000\.50"
         * Example: escapeRegExp( "(800) 867-5309" ) yields "\(800\) 867\-5309"
         * @param text The text to convert to a RegExp-safe literal pattern.
         */
        public static escapeRegExp( text: string ): string {
            return text.replace( /[-\/\\^$*+?.()[\]{}]/g, "\\$&" );
        }

        /**
         * Replaces all instances of ${field} in a string with the matching fields from the given context. Supports 
         * deep field references.
         * @param text The text to perform replacements on.
         * @param context The context which fields should be retrieved from for replacement.
         * @returns The passed text with all ${field} references replaced with the matching fields from the given 
         * context. If any fields don't exist in the context, they are left as is in the string (still wrapped in {}).
         */
        public static replaceFromContext( text: string, context: object ): string {
            let match: RegExpExecArray;
            let regex = new RegExp( /\$\{(\w+)\}/ );
            match = regex.exec( text );
            while ( match !== null ) {
                text = text.replace( match[0], ObjectUtilities.getDeep( context, match[1] ) );
                match = regex.exec( text );
            }
            return text;
        }

        /**
         * Parses the sourceString as a simple arithmetic operation which must start with a {@link StringArithmeticIdentifiers} and
         * performs its operation on the target value and returns the result. Useful for performing arbitrary operations such as ones
         * coming from configuration, especially when combined with {@link ObjectUtilities.replaceComplexStrings} to, for example,
         * add a data manager value to another object's value in a configurable way.
         * 
         * Examples: 
         *      performStringArithmetic( 1, "+5" ) returns 6
         *      performStringArithmetic( 6, "/2" ) returns 3
         *      performStringArithmetic( "Thing 1 & Thing 2", "- & Thing 2" ) returns "Thing 1" (RIP Thing 2)
         * 
         * @param targetValue The value to be operated on.
         * @param sourceString The string representing the simple arithmetic expression.
         */
        public static performStringArithmetic( targetValue: any, sourceString: string ): any {

            const targetKeyType = typeof targetValue;

            // The first character determines the operation to perform (if any) utilizing the remainder of the string.
            const operator = sourceString.charAt( 0 );
            let rawValue = sourceString.slice( 1 );
            let value: any = rawValue;

            // See if the value can be parsed as a number, otherwise just leave the raw value alone.
            const parsedValue = parseFloat( value.trim() );
            if ( !isNaN( parsedValue ) ) {
                value = parsedValue;
            } else {
                value = StringUtilities.parseComplexString( value );
            }

            // If the target field is an array, push it in.
            if ( Array.isArray( targetValue ) ) {
                if ( Array.isArray( value ) ) {
                    targetValue.push( ...value );
                } else {
                    targetValue.push( value );
                }
                return targetValue;

                // For numbers and strings, perform the various arithmetic operations.
            } else if ( StringUtilities._stringArithmeticIdentifiers.indexOf( operator ) >= 0 ) {

                /**
                 * Only perform operations on the target if either:
                 *      a) It's a number and we were able to parse the rest as a valid number
                 *      b) It's a string
                 * 
                 * Otherwise it will just be returned as-is, meaning operation on an invalid field type or operating
                 * with a string that fails to parse results in no change to the target field.
                 */
                if ( ( targetKeyType === "number" && !isNaN( parsedValue ) ) || targetKeyType === "string" ) {
                    switch ( operator ) {

                        // For add, we just add (the numeric value) or append it for strings/arrays.
                        case StringArithmeticIdentifiers.ADD:
                            targetValue += value;
                            break;

                        // Subtract normally for numbers and parse subtraction as removal for strings.
                        case StringArithmeticIdentifiers.SUBTRACT:
                            if ( targetKeyType === "number" ) {
                                targetValue -= value;
                            } else {
                                targetValue = targetValue.replace( value, "" );
                            }
                            break;

                        // Multiply normally for numbers and repeat strings by the parsed number.
                        case StringArithmeticIdentifiers.MULTIPLY:
                            if ( targetKeyType === "number" ) {
                                targetValue *= value;
                            } else if ( !isNaN( parsedValue ) ) {
                                targetValue = targetValue.repeat( parsedValue );
                            }
                            break;

                        // Only perform division for numbers since it doesn't make sense for strings.
                        case StringArithmeticIdentifiers.DIVIDE:
                            if ( targetKeyType === "number" ) {
                                targetValue /= value;
                            }
                            break;

                        // It wasn't a valid operator, so just set it normally.
                        default:
                            targetValue = sourceString;
                            break;
                    }
                }

                return targetValue;

                // Copy over if all other cases failed.
            } else {
                return sourceString;
            }
        }

        /**
         * Replaces all complex replacement tokens in the string with their values from the passed and global contexts/handlers.
         * @param complexString The string to parse and perform context replacements on.
         * @param context The context to draw values from for context replacements.
         * @returns The string with the context replacements performed on it.
         */
        public static parseComplexString( complexString: string, context?: any ): string {
            if ( complexString === "undefined" ) {
                return undefined;
            } else if ( complexString.indexOf( "$" ) === -1 ) {
                return complexString;
            }

            // Default to wrapping the context as an object where the value is in a "value" field.
            // This lets us always use a context for complex string replacement without callers caring about the context data shape.
            if ( Utilities.exists( context ) && !ObjectUtilities.isObject( context ) ) {
                context = {
                    value: context
                };
            }

            const initialValue = complexString;

            // Parse out all replacement tokens in the string.
            const matches = complexString.match( StringUtilities.GLOBAL_COMPLEX_STRING_REGEX );
            let matchPieces: RegExpExecArray;

            // Check if the regex failed to find matches 
            if ( !Utilities.exists( matches ) ) {

                /* DEBUG_START */
                // Find the complexString start token
                const complexStringStartTokenIndex = complexString.indexOf( "${" );

                // If the start token was found, but did not match the regular expression, something wrong happened
                if ( complexStringStartTokenIndex >= 0 ) {
                    if ( complexStringStartTokenIndex > complexString.lastIndexOf( "}" ) ) {

                        // Missing end bracket
                        Diagnostics.error( `Complex string "${ complexString }" is missing closing '}'.` );
                    } else {

                        // Generic error
                        Diagnostics.error( `Complex string token detected, but no matches made. "${ complexString }".` );
                    }
                }
                /* DEBUG_END */

                // Return the string as is.
                return complexString;
            }

            // Iterate through the matches and parse out their individual regex pieces.
            for ( const match of matches ) {
                matchPieces = StringUtilities.COMPLEX_STRING_REGEX.exec( match );
                if ( matchPieces !== null && matchPieces.length >= 3 ) {

                    // Grab data from the correct place based on the identifier that came after the $.
                    let valueToInsert: any;
                    switch ( matchPieces[1] ) {
                        case StringReplacementIdentifiers.DATA_MANAGER:
                        case ( StringReplacementIdentifiers.DATA_MANAGER + ":" ):
                            if ( matchPieces[2] !== undefined ) {
                                valueToInsert = DataManager.getValue( matchPieces[2] );
                            }
                            break;
                        case StringReplacementIdentifiers.GAME_CONFIG:
                        case ( StringReplacementIdentifiers.GAME_CONFIG + ":" ):
                            if ( matchPieces[2] !== undefined ) {
                                valueToInsert = Zen.Engine.getConfigSetting( matchPieces[2] );
                            }
                            break;
                        case StringReplacementIdentifiers.CONTEXT:
                        case ( StringReplacementIdentifiers.CONTEXT + ":" ):
                            if ( context !== undefined ) {
                                valueToInsert = ObjectUtilities.getDeep( context, matchPieces[2] );
                            }
                            break;
                        default:
                            let fieldPath = Utilities.valueOrDefault( matchPieces[1], "" ) + Utilities.valueOrDefault( matchPieces[2], "" );
                            valueToInsert = ObjectUtilities.getDeep( window, fieldPath );
                            if ( valueToInsert === undefined ) {
                                throw new Error( `Parsing complex string "${ complexString }" failed because ${ fieldPath } could not be resolved.` );
                            }
                            break;
                    }

                    // If a valid value was parsed out from the internal part of the replacement token, replace it in the main string.
                    if ( valueToInsert !== undefined ) {

                        // This is a special case where the entire string that's being parsed is just the singular token that we just parsed.
                        // If that's the case, we'll return the value raw instead of splicing it into the string, allowing $C{field} to be
                        // replace directly with non-string values based on the returned value's type.
                        if ( matches.length === 1 && match.length === complexString.length ) {
                            return valueToInsert;
                        } else {
                            complexString = complexString.replace( matchPieces[0], valueToInsert );
                        }
                    }
                }
            }

            // Recurse if it still contains a complex string.
            if ( complexString.indexOf( "${" ) >= 0 && complexString !== initialValue ) {
                return StringUtilities.parseComplexString( complexString, context );
            } else {
                return complexString;
            }
        }

        /**
         * Replace all instances of a key with a value
         * @param baseString The source string
         * @param key The key to replace
         * @param replaceValue The value to replace
         * @returns 
         */
        public static replace( baseString: string, key: string, replaceValue: string ): string {
            return baseString.replace( new RegExp( key, "g" ), replaceValue );
        }
    }
}