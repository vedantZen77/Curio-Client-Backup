module Zen {

    /**
     * Represents a displacement map component. Similar to the filter component,
     * but also contains a reference to a sprite.
     */
    export interface IDisplacementMapComponent extends ISpriteComponent {

        /**
         * The underlying filter object.
         */
        filter: IFilter;
    }
}