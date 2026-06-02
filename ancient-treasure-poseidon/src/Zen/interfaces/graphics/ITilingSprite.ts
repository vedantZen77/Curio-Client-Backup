/// <reference path="IDisplayObject.ts" />
/// <reference path="ISprite.ts" />
module Zen {

    /**
     * Tiling sprite interface.
     */
    export interface ITilingSprite extends ISprite {

        /**
         * Tile position relative to the origin
         */
        tilePosition: Zen.Vector2;

        /**
         * The scale of each tile element
         */
        tileScale: Zen.Vector2;
    }
}