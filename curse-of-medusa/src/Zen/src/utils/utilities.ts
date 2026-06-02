module Zen {

    /**
     * Provides universal utilities.
     */
    export class Utilities {

        /**
         * Checks if an object isn't explicitly undefined or null.
         * @param value The value to be checked.
         * @return True if the value passed isn't explicitly undefined or null.
         */
        public static exists( value: any ): boolean {
            return value !== undefined && value !== null;
        }

        /**
         * Checks if all objects in the array are set (not undefined and not null).
         * @param value The values to be checked.
         * @return True if none of the values passed were explicitly undefined or null.
         */
        public static existsAll( values: any[] ): boolean {
            if ( !Utilities.exists( values ) ) {
                return false;
            }

            for ( const value of values ) {
                if ( !Utilities.exists( value ) ) {
                    return false;
                }
            }
            return true;
        }

        /**
         * Checks if any objects in the array are set (not undefined and not null).
         * @param value The values to be checked.
         * @return True if any of the values passed weren't explicitly undefined or null.
         */
        public static existsAny( values: any[] ): boolean {
            if ( !Utilities.exists( values ) ) {
                return false;
            }

            for ( const value of values ) {
                if ( Utilities.exists( value ) ) {
                    return true;
                }
            }
            return false;
        }

        /**
         * Creates a duplicate of an object with a clone function OR simple JS {} objects OR arrays.
         * @param source The object to clone.
         * @returns A duplicate of the provided object.
         */
        public static clone<T>( source: T ): T {

            // Forward to Array processing if this is an array
            if ( Array.isArray( source ) ) {
                return ArrayUtilities.clone( source ) as unknown as T;
            }

            // Forward to Object processing if this is an object
            return ObjectUtilities.clone<T>( source );
        }

        /**
         * Determines if the given value is set via {@link Utilities.exists} and returns defaultValue if it isn't.
         * @param value The value whose existence should be checked.
         * @param defaultValue The value to return if the passed value is null/undefined.
         * @returns value if it isn't null or undefined, otherwise defaultValue.
         */
        public static valueOrDefault( value: any, defaultValue: any ): any {
            if ( Utilities.exists( value ) ) {
                return value;
            } else {
                return defaultValue;
            }
        }

        /**
         * Performs a recursive deep comparison between two objects "a" and "b".
         * "a" and "b" must fully equal each other, with neither one having anything that the other doesn't.
         * @param a The first object to compare.
         * @param b The second object to compare.
         * @returns True if the objects deeply equal each other, false otherwise.
         */
        public static isEqual( a: any, b: any ) {
            return Utilities.baseIsMatch( a, b, false );
        }

        /**
         * Performs a recursive partial deep comparison between two objects "a" and "b"
         * to determine if a contains equivalent property values as "b".
         * In other words, everything specified in a must exist and match in "b".
         * But "b" may have additional properties, that will not be compared.
         * NOTE: for now, arrays need to be completely equal, in length and content
         * TODO: fix array subSets
         * @param a The first object to compare.
         * @param b The second object to compare.
         * @returns True if everything in "a" is matched in "b", false otherwise.
         */
        public static isMatch( a: any, b: any ) {
            return Utilities.baseIsMatch( a, b, true );
        }

        private static baseIsMatch( a: any, b: any, allowPartialMatch: boolean ) {

            // Pass immediately for primitives and identical object references.
            if ( a === b ) {
                return true;
            }

            // By adding the additional !exists checks, we can check if a property is undefined
            // by allowing it to be set to null in the config.
            // ie, specifying "someProperty" : null, would match "someProperty" being undefined in the "b"
            if ( !Utilities.exists( a ) && !Utilities.exists( b ) ) {
                return true;
            }

            // Array checks:
            // - Fail if one is an array and the other isn't.
            // - Fail if they're both arrays of unequal length.
            // - Fail if elements at matching indices don't equal each other.
            const aIsArray = Array.isArray( a );
            const bIsArray = Array.isArray( b );

            if ( aIsArray !== bIsArray ) {
                return false;
            } else if ( aIsArray ) {
                if ( a.length !== b.length ) {
                    return false;
                }

                for ( let i = 0; i < a.length; i++ ) {
                    if ( !Utilities.baseIsMatch( a[i], b[i], allowPartialMatch ) ) {
                        return false;
                    }
                }

                return true;
            }

            // Object checks:
            // - Fail if one is an object and the other isn't.
            // - Fail if they have an unequal number of keys (and allowPartialMatch is false).
            // - Fail if matching keys don't deeply equal each other.
            const aIsObject = ObjectUtilities.isObject( a );
            const bIsObject = ObjectUtilities.isObject( b );

            if ( aIsObject !== bIsObject ) {
                return false;
            } else if ( aIsObject ) {
                if ( !allowPartialMatch && ( Object.keys( a ).length !== Object.keys( b ).length ) ) {
                    return false;
                }

                for ( const property in a ) {
                    if ( !Utilities.baseIsMatch( a[property], b[property], allowPartialMatch ) ) {
                        return false;
                    }
                }

                return true;
            }

            return false;
        }
    }
}