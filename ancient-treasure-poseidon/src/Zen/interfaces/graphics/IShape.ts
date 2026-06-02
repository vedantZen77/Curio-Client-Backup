module Zen {

    /**
     * Interface used by class objects that are types of shapes
     */
    export interface IShape {

        /**
         * The position of this shape
         */
        position: Vector3;

        /**
         * Determines if the other shape intersects with this one. Axis-aligned test only.
         * @param other The other shape to be tested.
         */
        intersects( other: IShape ): boolean;

        /**
         * Configures this shape from the provided JSON configuration object.
         * @param jsonConfiguration The JSON configuration to extract properties from.
         */
        configureFromJson( jsonConfiguration: any ): void;
    }
}