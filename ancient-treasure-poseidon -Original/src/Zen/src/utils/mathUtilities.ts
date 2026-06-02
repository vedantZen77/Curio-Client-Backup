module Zen {

    /**
     * The data shape of an element in a list of entries to be selected from by weighted randomness.
     */
    export interface IWeightedElement {

        /** The selection weight of the element */
        weight: number;
    }

    /**
     * Provides utility methods for performing math operations
     */
    export class MathUtilities {

        /**
         * Randomly selects an element from a weighted list.
         * @param elements The array of weighted elements to select from.
         * @returns The selected element.
         */
        public static selectWeightedElement<T extends IWeightedElement>( elements: T[] ): T {

            // Return undefined if array is empty or nonexistent
            if ( !Utilities.exists( elements ) || elements.length === 0 ) {
                return undefined;
            }

            // Calculate total weight, ignoring negative weights
            let totalWeight: number = 0;
            for ( const element of elements ) {
                if ( element.weight > 0 ) {
                    totalWeight += element.weight;
                }
            }

            // If all weights are 0, return undefined
            if ( totalWeight === 0 ) {
                return undefined;
            }

            // Get random value
            let randomValue = Math.random() * totalWeight;

            // Select element based on weight
            let runningWeight: number = 0;
            for ( const element of elements ) {

                if ( element.weight > 0 ) {
                    runningWeight += element.weight;

                    // If the random value is within the weight of this element, return it as the selection
                    if ( randomValue < runningWeight ) {
                        return element;
                    }
                }
            }

            return undefined;
        }

        /**
         * Convenience method for calling selectWeightedElement() when the data is in the form of a dictionary
         * of keys to weights.
         * @param weights A dictionary of string keys to number weights
         * @returns A random string key based on the provided weights
         */
        public static selectWeightedString( weights: Dictionary<number> ): string {
            let elements = [];
            for ( let key of Object.keys( weights ) ) {
                elements.push( { key, weight: weights[key] } );
            }

            return this.selectWeightedElement( elements )?.key;
        }

        /**
         * Finds the closest angle (-180 to 180) between the two given rotations on the same axis.
         * @param rotationStart The rotation to start from.
         * @param rotationEnd The rotation to go to.
         */
        public static closestAngleBetween( rotationStart: number, rotationEnd: number ): number {

            // Find the difference between the angles.
            let angle: number = rotationEnd - rotationStart;
            // Calculate the closest angle between.
            return NumberUtilities.mod( angle + 180, 360 ) - 180;
        }

        /**
         * Finds the angle (-360 to 360) between the two given rotations on the same axis, in the given spin direction.
         * @param rotationStart The rotation to start from.
         * @param rotationEnd The rotation to go to.
         * @param direction The direction around the circle to determine the angle. 
         * Positive is clockwise, negative is counterclockwise. Magnitude doesn't matter, so you can use an angular velocity here.
         */
        public static angleBetween( rotationStart: number, rotationEnd: number, direction: number ): number {

            // First find the closest angle between the two.
            let closestAngle = this.closestAngleBetween( rotationStart, rotationEnd );

            // Simplify the direction to a sign.
            direction = this.signOf( direction );

            // Then determine if we need this angle or the one going the opposite direction
            if ( direction !== this.signOf( closestAngle ) ) {
                return 360 * direction + closestAngle;
            } else {
                return closestAngle;
            }
        }

        /**
         * Determines the sign of the given number.
         * @param x The number to check.
         * @returns The sign of the number. (-1, 0, 1)
         */
        public static signOf( x: number ): number {
            return x === 0 ? x : ( x > 0 ? 1 : -1 );
        }
    }
}