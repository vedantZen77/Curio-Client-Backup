/// <reference path="../../core/IAdapterObject.ts" />

module Zen {

    /**
     * Base filter object interface.
     */
    export interface IFilter extends IAdapterObject {

        /**
         * The amount of extra space to add to the width and height of this filter application area.
         */
        padding: number;

        /**
         * Performs load operations on this filter.
         */
        load(): void;

        /**
         * Performs update routines on this filter.
         * @param dt The delta time since the last frame in milliseconds.
         */
        update( dt: number ): void;

        /**
         * Applies this filter. Called automatically by the update loop if dirty and loaded.
         */
        apply(): void;
    }
}