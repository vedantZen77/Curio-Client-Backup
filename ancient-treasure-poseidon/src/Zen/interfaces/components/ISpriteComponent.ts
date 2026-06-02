module Zen {

    /**
     * Represents a sprite component.
     */
    export interface ISpriteComponent extends IComponent {

        /**
         * The sprite object used by this component.
         */
        sprite: ISprite;
    }
}