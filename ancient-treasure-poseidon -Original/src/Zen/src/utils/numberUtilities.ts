module Zen {

    /**
     * Provides utility methods for interacting with numbers.
     */
    export class NumberUtilities {

        /**
         * Public static which classes can use for degree to radian conversions.
         */
        public static readonly PI_OVER_180 = Math.PI / 180;

        /**
         * Returns a random number within a specific range.
         * @param minimum The minimum allowed value for the returned number (inclusive).
         * @param maximum The maximum allowed value for the returned number (exclusive).
         * @returns A number between minimum and maximum, inclusive.
         */
        public static getRandomNumber( minimum: number, maximum: number ): number {
            return Math.random() * ( maximum - minimum ) + minimum;
        }

        /**
         * Returns a random INTEGER within a specific range. We are using Math.floor() because using Math.round() will give you
         * a non-uniform distribution, e.g. a random float between 1 and 3 when rounded will will result in 2 half the time (from
         * 1.5 - 2.499...) and 1 and 3 only a quarter of the time (1 - 1.4999 and 2.5 - 3 respectively). Using the range + 1 then
         * flooring gives each number an equal full numeric range which returns it (1 - 1.999..., 2 - 2.999..., and 3 - 3.99...).
         * @param minimum The minimum allowed value for the returned integer (inclusive).
         * @param maximum The maximum allowed value for the returned integer (inclusive).
         * @returns An integer between minimum and maximum, both inclusive.
         */
        public static getRandomInt( minimum: number, maximum: number ): number {
            minimum = Math.ceil( minimum );
            maximum = Math.floor( maximum );
            return Math.floor( Math.random() * ( maximum - minimum + 1 ) ) + minimum;
        }

        /**
         * Returns true with probability "probability".
         * @param probability The probability of returning true.
         *     0 will always return false.
         *     1 will always return true.
         *     0.75 will (theoretically) return true 75% of the time.
         * @returns A boolean value, that is true with probability "probability".
         */
        public static probability( probability: number ): boolean {
            return this.getRandomNumber( 0.0, 1.0 ) < probability;
        }

        /**
         * Returns the provided value clamped within the minimum and maximum range. This can be done in one line with Math.min/max but 
         * testing on jsperf showed that double nested ternaries or if/else are much faster, and if/else is most readable.
         * @param value The value to be clamped.
         * @param minimum The minimum value to be returned.
         * @param maximum The maximum value to be returned.
         * @returns The clamped value, such that if it was less than minimum, minimum will be returned, and vice versa for maximum.
         */
        public static clamp( value: number, minimum: number, maximum: number ): number {
            if ( value > maximum ) {
                return maximum;
            } else if ( value < minimum ) {
                return minimum;
            } else {
                return value;
            }
        }

        /**
         * Performs a modulus operation which always returns a nonnegative number.
         * @param index Numeric index that will be modulated against the length parameter.
         * @param length Numeric maximum that the index will be fit and wrapped into.
         * @returns The modulus result with the value guaranteed to be nonnegative and wrapped within length.
         */
        public static mod( index: number, length: number ): number {
            return ( ( index % length ) + length ) % length;
        }

        /**
         * Returns the passed amount of degrees as radians.
         * @param degrees The number of degrees to be calculated as radians.
         * @returns The number of radians represented by that many degrees.
         */
        public static degToRad( degrees: number ): number {
            return degrees * NumberUtilities.PI_OVER_180;
        }

        /**
         * Returns the passed amount of radians as degrees.
         * @param radians The number of radians to be calculated as degrees.
         * @returns The number of degrees represented by that many radians.
         */
        public static radToDeg( radians: number ): number {
            return radians / NumberUtilities.PI_OVER_180;
        }

        /**
         * Wrapper for system parseInt, which converts a string to an integer.
         * Checks for input existence, so it can return undefined instead of NaN if the input is undefined.
         * Also accepts numbers and returns them as is.  This allows variables of type (string | number)
         * to be passed in without checking the type first.
         * Also defaults the radix to 10 for convenience.
         * @param input The string that should be parsed (or number that should be returned as is)
         * @param radix (Optional) The radix that will be passed through to the system parseInt.  Defaults to 10 (decimal)
         * @param throwOnParsedNaN (Optional) If true, and the input is a string which parses to NaN, an error will be thrown.
         *     Defaults to false.
         * @returns The numeric parsed value of the input (if input was defined, otherwise undefined)
         */
        public static parseInt( input: string | number, radix: number = 10, throwOnParsedNaN = false ): number {
            if ( Utilities.exists( input ) ) {
                if ( typeof input === "number" ) {
                    return input;
                } else {
                    const parsedInt = parseInt( input, radix );
                    if ( throwOnParsedNaN && isNaN( parsedInt ) ) {
                        throw new Error( "Error parsing int from string: " + input );
                    }
                    return parsedInt;
                }
            }
            return undefined;
        }

        /**
         * Returns an array of numbers between `minPartitionSize` and `maxPartitionSize` (inclusive), with a sum of `total`.
         * This isn't always possible (e.g., 8 cannot be partitioned into numbers between sizes of 5 and 6),
         * and so the last number in the array can sometimes be lower than `minPartitionSize`, but will be the
         * largest it can possibly be while keeping all other numbers within the specified range.  Larger
         * partitions are preferred, and will always appear earlier in the array than smaller partitions.
         * 
         * Some examples:
         * partitionTotal(20, 4, 4) = [4,4,4,4,4]
         * partitionTotal(18, 4, 4) = [4,4,4,4,2] // Perfect partition not possible, last number is only violation
         * partitionTotal(18, 3, 4) = [4,4,4,3,3]
         * partitionTotal(10, 3, 4) = [4,3,3]
         * partitionTotal(9, 3, 4) = [3,3,3]
         * partitionTotal(8, 3, 4) = [4,4]
         * 
         * partitionTotal(10, 4, 6) = [6,4] // The large 6 is preferred as long as everything else is still within range
         * partitionTotal(7, 4, 6) = [4,3]  // Perfect partition not possible, so 4 was chosen first to maximize the last number
         * 
         * Future improvements could include an option to prefer minimum sizes instead of maximum sizes,
         * and optimization via memoization (in case `total` is significantly larger than `maxPartitionSize`).
         * 
         * @param total The number to be partitioned
         * @param minPartitionSize The minimum preferred size of a partition.  This is enforced if mathematically possible.
         * @param maxPartitionSize (Optional) The maximum size of a partition.  This is always enforced.  If omitted, `minPartitionSize`
         *   will be used for the max size as well.
         * @returns An array containing the sizes of each partition
         */
        public static partitionTotal( total: number, minPartitionSize: number, maxPartitionSize: number = minPartitionSize ): number[] {

            assert( total >= 0, "total should be >= 0" );
            assert( minPartitionSize > 0, "minPartitionSize should be > 0" );
            assert( maxPartitionSize >= minPartitionSize, "maxPartitionSize should be >= minPartitionSize" );

            // `partitionTotalImpl` populates the array in reverse order, so reverse it here before returning
            return NumberUtilities.partitionTotalImpl( total, minPartitionSize, maxPartitionSize ).reverse();
        }

        /** Private recursive implementation method for the public `partitionTotal` method. */
        private static partitionTotalImpl( total: number, minPartitionSize: number, maxPartitionSize: number ): number[] {

            // If the total is less than the max partition size...
            if ( total <= maxPartitionSize ) {

                // Create the return array with the final partition size
                return [total];
            }

            // Keep track of the best non-perfect partition of the remaining total
            let maxSizeOfFinalPartition = 0;
            let potentialPartitionSizeThatProducesMaxSizeOfFinalPartition: number;
            let potentialPartitionsThatProduceMaxSizeOfFinalPartition: number[];

            // For each possible partition size (preferring larger partition sizes)...
            for ( let potentialPartitionSize = maxPartitionSize; potentialPartitionSize >= minPartitionSize; --potentialPartitionSize ) {

                // Get the total remaining to partition if this potential partition size is used
                let potentialRemainingTotal = total - potentialPartitionSize;

                // Recursion: partition the remaining total
                let potentialPartitions = NumberUtilities.partitionTotalImpl( potentialRemainingTotal, minPartitionSize, maxPartitionSize );

                // Get the size of the final partition.  It's at the beginning of the array because partitions are added to the array
                // backwards, starting at the end of the recursion.
                let sizeOfFinalPartition = potentialPartitions[0];

                // If the final partition is within the range, then using `potentialPartitionSize` produces a perfect partition of the
                // remaining total.  Add `potentialPartitionSize` to the array and return.
                if ( minPartitionSize <= sizeOfFinalPartition ) {
                    potentialPartitions.push( potentialPartitionSize );
                    return potentialPartitions;
                } else {

                    // The final partition is smaller than `minPartitionSize`.  Therefore, the partition of the remaining total can't be perfect if
                    // `potentialPartitionSize` is used.  But, perhaps no value of `potentialPartitionSize` produces a perfect partition
                    // of the remaining total.  So, keep track of the best non-perfect option, in case no value of `potentialPartitionSize`
                    // can produce a perfect partition of the remaining total.
                    if ( sizeOfFinalPartition > maxSizeOfFinalPartition ) {
                        maxSizeOfFinalPartition = sizeOfFinalPartition;
                        potentialPartitionSizeThatProducesMaxSizeOfFinalPartition = potentialPartitionSize;
                        potentialPartitionsThatProduceMaxSizeOfFinalPartition = potentialPartitions;
                    }
                }
            }

            // Didn't return within the for loop, so a perfect partition was not possible.  Use the best one available, maximizing
            // the size of the final partition.
            potentialPartitionsThatProduceMaxSizeOfFinalPartition.push( potentialPartitionSizeThatProducesMaxSizeOfFinalPartition );
            return potentialPartitionsThatProduceMaxSizeOfFinalPartition;
        }

        /**
         * Returns all possible integer partitions of `total` with the provided number of partitions.  Partition sizes are always
         * in ascending order (the caller can shuffle if a random order is desired).  Optionally, a max difference in partition
         * sizes can be provided.  The smallest allowed partition size can also be provided.
         * @param total The total amount to partition 
         * @param numPartitions The number of partitions to partition `total` into
         * @param maxDifferenceInPartitionSizes (Optional) If provided, this constrains the allowed difference between the sizes
         *     of the first and last partitions
         * @param minFirstPartitionSize (Optional) If provided, this specifies the minimum size of the first partition (and, since
         *     the partitions are ordered by ascending size, this effectively specifies the minimum size for all partitions).  Note
         *     that this parameter is explicitly used in the recursive step.
         * 
         * Some examples:
         * getPossiblePartitionSizes(5, 3) = [ [0, 0, 5], [0, 1, 4], [0, 2, 3], [1, 1, 3], [1, 2, 2] ]
         * getPossiblePartitionSizes(5, 3, 2) = [ [1, 1, 3], [1, 2, 2] ]
         * getPossiblePartitionSizes(5, 3, 2, 2) = []
         * 
         * Future improvements could include optimization via memoization (in case `numPartitions` is very large and lots of repeated
         * subpartitioning is happening).
         */
        public static getPossiblePartitionSizes(
            total: number,
            numPartitions: number,
            maxDifferenceInPartitionSizes?: number,
            minFirstPartitionSize?: number
        ): number[][] {

            assert( total >= 0, "total should be >= 0" );
            assert( numPartitions > 0, "numPartitions should be > 0" );

            // If only one partition, return the only possibility as an array of just one partition of the total
            if ( numPartitions === 1 ) {
                return [[total]];
            }

            // Determine possible range for the first element
            minFirstPartitionSize = minFirstPartitionSize ?? 0;
            const maxFirstPartitionSize = Math.floor( total / numPartitions );

            const possiblePartitions: number[][] = [];
            for ( let firstPartitionSize = minFirstPartitionSize; firstPartitionSize <= maxFirstPartitionSize; ++firstPartitionSize ) {

                // Recursively partition the remaining total.  Since the partition sizes must be in ascending order,
                // pass the size of the first partition as the minimum size for the rest of the partitions.
                let possibleSubpartitions = this.getPossiblePartitionSizes(
                    total - firstPartitionSize,
                    numPartitions - 1,
                    maxDifferenceInPartitionSizes,
                    firstPartitionSize );

                // If there's a constraint on the difference between partition sizes, filter out any partition results that violate the
                // constraint.  Since the partition sizes are in ascending order, only the first and last need to be compared.
                if ( Utilities.exists( maxDifferenceInPartitionSizes ) ) {
                    possibleSubpartitions = possibleSubpartitions.filter(
                        ( subPartition ) => ( subPartition[subPartition.length - 1] - firstPartitionSize ) <= maxDifferenceInPartitionSizes
                    );
                }

                // Prepend all of the subpartitions with the first partition size, and add them all to the array of all possible partitions
                possiblePartitions.push( ...possibleSubpartitions.map( ( subpartitions ) => [firstPartitionSize, ...subpartitions] ) );
            }

            return possiblePartitions;
        }
    }
}