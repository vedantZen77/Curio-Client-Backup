module Zen {

    /**
     * Provides utility methods for interacting with arrays.
     */
    export class ArrayUtilities {

        /**
         * Randomly shuffles the provided array in-place.
         * @param array The array to shuffle.
         */
        public static shuffleArray( array: any[] ): void {
            let currentIndex: number = array.length;

            // While there remain elements to shuffle...
            while ( currentIndex !== 0 ) {

                // Pick a remaining element...
                const randomIndex = Math.floor( Math.random() * currentIndex );
                currentIndex -= 1;

                // And swap it with the current element.
                let temporaryValue = array[currentIndex];
                array[currentIndex] = array[randomIndex];
                array[randomIndex] = temporaryValue;
            }
        }

        /**
         * Returns a random element from within the array.
         * @param array The array to draw from.
         */
        public static getRandomElement<T>( array: T[] ): T {
            let randomIndex = NumberUtilities.getRandomInt( 0, array.length - 1 );
            return array[randomIndex];
        }

        /**
         * Clones an array, including objects within it, so the entire thing is confirmed to return with new unique references.
         * array.slice() doesn't break references to objects contained within the array, but this clones the objects.
         * @param array The array to clone.
         * @returns A clone of the passed array.
         */
        public static clone<T>( array: T[] ): T[] {
            if ( !Utilities.exists( array ) ) {
                return undefined;
            }

            const cloneArray: T[] = [];
            for ( const element of array ) {
                if ( Array.isArray( element ) ) {
                    cloneArray.push( ArrayUtilities.clone( element ) as unknown as T );
                } else if ( ObjectUtilities.isObject( element ) ) {
                    cloneArray.push( ObjectUtilities.clone( element ) );
                } else {
                    cloneArray.push( element );
                }
            }
            return cloneArray;
        }

        /**
         * Returns the array of all elements common to both arrays.
         * @param array1 The first array to compare.
         * @param array2 The second array to compare.
         * @param leaveBlanksForRemovedElements [OPTIONAL] Whether to leave undefineds in place of removed elements to preserve the length and order of 
         * the original array.
         * @returns The array of common elements.
         */
        public static intersection( array1: any[], array2: any[], leaveBlanksForRemovedElements?: boolean ): any[] {
            let intersection: any[] = [];

            if ( !Utilities.exists( array1 ) || !Utilities.exists( array2 ) ) {
                return intersection;
            }

            // Check all elements in array 1 to see if array 2 also contains them
            for ( const element of array1 ) {
                if ( ArrayUtilities.contains( array2, element ) ) {

                    // Add the shared element to the new array
                    intersection.push( element );
                } else if ( leaveBlanksForRemovedElements ) {

                    // If we want to preserve these blanks, add an undefined here.
                    intersection.push( undefined );
                }
            }
            return intersection;
        }

        /**
         * Returns the array of all elements in the target not found in the exclusion array.
         * @param exclusionArray The array of elements to exclude.
         * @param targetArray The array of elements to be filtered down.
         * @param leaveBlanksForRemovedElements [OPTIONAL] Whether to leave undefineds in place of removed elements to preserve the length and order of
         * the original array.
         * @returns The array of filtered elements.
         */
        public static exclusion( exclusionArray: any[], targetArray: any[], leaveBlanksForRemovedElements?: boolean ): any[] {
            let newArray: any[] = [];

            if ( !Utilities.exists( exclusionArray ) || !Utilities.exists( targetArray ) ) {
                return targetArray;
            }

            // Check all elements in target array to see if exclusion array also contains them
            for ( const element of targetArray ) {
                if ( ArrayUtilities.contains( exclusionArray, element ) ) {

                    // Do not add the shared element, or add undefined if desired.
                    if ( leaveBlanksForRemovedElements ) {
                        newArray.push( undefined );
                    }
                    continue;
                }

                // If not in the exclusion array, add to the new array.
                newArray.push( element );
            }
            return newArray;
        }

        /**
         * Returns whether the given array contains the given element.
         * @param array The array to search.
         * @param element The element to search for.
         * @returns Whether the array exists and contains the element.
         */
        public static contains( array: any[], element: any ): boolean {
            // NOTE: because this is using typescript's optional chaining, 
            // we use ">= 0" which will correctly fail the comparison to if undefined.
            return array?.indexOf( element ) >= 0;
        }

        /**
         * Gets the named element from the array.
         * @param array The array of named elements
         * @param name The name of the element to find
         * @returns The element with the given name. Returns the first match.
         */
        public static getNamedElement( array: INamed[], name: string ): INamed {
            // Search the array for the named element
            for ( const element of array ) {
                if ( element.name === name ) {
                    return element;
                }
            }

            // None was found
            return undefined;
        }

        /**
         * Takes an object and wraps it as a single element array if it isn't already an array. Allows for generic handling 
         * of configured fields, allowing you to accept both multiple values or a single one then always treat it as an 
         * array in the functional code. Undefined fields are returned as an empty array.
         * @param object The object to wrap.
         * @returns [passed object] if the passed object isn't an array, otherwise just returns the object as-is.
         */
        public static wrapAsArray( object: any ): any[] {
            if ( object === undefined ) {
                return [];
            } else if ( Array.isArray( object ) ) {
                return object;
            } else {
                return [object];
            }
        }

        /**
         * Attempts to remove the specified element from the given array if it is present.
         * @param array The array to remove the element from. This is modified in-place.
         * @param element The element to remove from the specified true.
         * @returns True if the element was removed from the array, false if it wasn't present.
         */
        public static remove( array: any[], element: any ): boolean {
            const index = array.indexOf( element );
            if ( index >= 0 ) {
                array.splice( index, 1 );
                return true;
            } else {
                return false;
            }
        }

        /**
         * Gets the element at the given array and index, but returns the last element in the array if the given index exceeds
         * the array's length.
         * @param array The array to retrieve the element from.
         * @param index The index whose element should be returned.
         * @returns The element at array[index], or the last element in the array if the index would be out of range.
         *  If the array itself is undefined or has no elements, undefined is returned.
         */
        public static getClampedElement<T>( array: T[], index: number ): T {

            // Return undefined if the array is invalid or has no elements.
            if ( !Utilities.exists( array ) || array.length === 0 ) {
                return undefined;
            }

            // Clamp the index within the valid indices of the array.
            index = Zen.NumberUtilities.clamp( index, 0, array.length - 1 );
            return array[index];
        }

        /**
         * Merges the elements from the source array into the target array in place by iterating the source array's elements
         * and cloning them into the target, recursing on subarrays, merging objects, and appending elements from source when
         * they exceed the length of the target.
         * @param target The array to merge into.
         * @param source The source array of objects to merge from.
         */
        public static merge( target: any[], source: any[] ): void {

            // Handle each element manually to merge objects appropriately.
            for ( let i = 0; i < source.length; i++ ) {
                const sourceElement = source[i];
                const targetElement = target[i];

                // If we've surpassed the length of the target, just add in the objects from the source.
                if ( i >= target.length ) {
                    target.push( Utilities.clone( sourceElement ) );
                    continue;
                }

                // Otherwise, attempt to merge in from the source appropriately.
                // Merge objects together.
                if ( ObjectUtilities.isObject( targetElement ) && ObjectUtilities.isObject( sourceElement ) ) {
                    ObjectUtilities.deepMerge( targetElement, sourceElement, false );

                    // Recurse on subarrays.
                } else if ( Array.isArray( targetElement ) && Array.isArray( sourceElement ) ) {
                    ArrayUtilities.merge( targetElement, sourceElement );

                    // Otherwise, reassign a clone of the source element.
                } else {
                    target[i] = Utilities.clone( source[i] );
                }
            }
        }

        /**
         * (ES6 Array.find function)
         * Returns the value of the first element in the provided array that satisfies the provided testing function
         * @param array The array to look in
         * @param callback The testing function to call to see if the element satisfies the condition
         * @returns The first element to satisfy the condition, or "undefined" if no elements do
         */
        public static find<T>( array: T[], callback: ( element: T ) => boolean ): T {
            if ( Utilities.exists( array ) ) {
                for ( let element of array ) {
                    if ( callback( element ) ) {
                        return element;
                    }
                }
            }

            return undefined;
        }

        /**
         * (ES6 Array.findIndex function)
         * Returns the index of the first element in the provided array that satisfies the provided testing function
         * @param array The array to look in
         * @param callback The testing function to call to see if the element satisfies the condition
         * @returns The index of the first element to satisfy the condition , or -1 if no elements do
         */
        public static findIndex<T>( array: T[], callback: ( element: T ) => boolean ): number {
            if ( Utilities.exists( array ) ) {
                for ( let i = 0; i < array.length; ++i ) {
                    if ( callback( array[i] ) ) {
                        return i;
                    }
                }
            }

            return -1;
        }

        /**
         * Removes the duplicated elements in the array.
         * The original array is not modified. Preserves the original order.
         * @param array The array to filter.
         * @returns The array with all duplicates removed.
         */
        public static removeDuplicates( array: any[] ): any[] {
            let filteredArray: any[] = [];

            for ( const item of array ) {
                if ( filteredArray.indexOf( item ) === -1 ) {
                    filteredArray.push( item );
                }
            }

            return filteredArray;
        }

        /**
         * Slices the target array to the indices passed.
         * Allows changing the order and duplicating the elements of the target array. (ex: indices = [3,2,1,2,3])
         * If this is not desired, call sort and removeDuplicates on the indices, respectively. (ex: above becomes [1,2,3])
         * @param target The target array to slice.
         * @param indices The array of indices to slice to. May be out of order, noncontiguous, and duplicated.
         * @returns The sliced array.
         */
        public static sliceByIndices( target: any[], indices: number[] ): any[] {
            let slicedArray: any[] = [];

            for ( const index of indices ) {
                if ( index < target.length ) {
                    slicedArray.push( target[index] );
                }
            }

            return slicedArray;
        }

        /**
         * Determines if two arrays are equal (shallow equality, and equality requires the same ordering).
         * Note that if one array is `null`, and the other is `undefined`, this will return equality.
         * @param a The first array.
         * @param b The second array.
         * @returns Whether the two arrays contain the same elements in the same order.
         */
        public static shallowEquals( a: any[], b: any[] ): boolean {
            if ( a === b ) {
                return true;
            }

            if ( !Utilities.exists( a ) ) {
                return !Utilities.exists( b );
            }
            if ( !Utilities.exists( b ) ) {
                return false;
            }

            if ( a.length !== b.length ) {
                return false;
            }

            for ( let i = 0; i < a.length; ++i ) {
                if ( a[i] !== b[i] ) {
                    return false;
                }
            }

            return true;
        }
    }
}