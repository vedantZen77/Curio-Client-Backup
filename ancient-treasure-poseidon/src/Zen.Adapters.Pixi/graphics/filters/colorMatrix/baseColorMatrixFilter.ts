/// <reference path="../baseFilter.ts" />

module Zen {

    /**
     * Represents the base class for all color matrix filters, such as brightness, greyscale, etc.
     */
    export abstract class PixiBaseColorMatrixFilter extends PixiBaseFilter {

        /** Indicates if the current matrix should be multiplied when the brightness is applied. */
        protected _multiply: boolean = false;

        /**
         * Creates a new instance of a base color matrix filter.
         * @param multiply Indicates if the current matrix should be multiplied when the brightness is applied.
         * @param matrix (Optional) The matrix to be applied.
         */
        public constructor( multiply: boolean, matrix?: number[] ) {
            super();
            this._multiply = multiply;
            this._internalFilter = new PIXI.filters.ColorMatrixFilter();

            if ( matrix !== undefined ) {
                ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).matrix = matrix;
            }

            // Defaults to identity if matrix if matrix is undefined:
            // [1, 0, 0, 0, 0, 
            //  0, 1, 0, 0, 0, 
            //  0, 0, 1, 0, 0, 
            //  0, 0, 0, 1, 0]            
        }

        /**
         * Gets if this filter's matrix will be multiplied against the current matrix when applied.
         */
        public get multiply(): boolean {
            return this._multiply;
        }

        /**
         * Sets if this filter's matrix will be multiplied against the current matrix when applied.
         * @param value Determines if this filter's matrix will be multiplied against the current matrix when applied.
         */
        public set multiply( value: boolean ) {
            this._multiply = value;
        }

        /**
         * Gets the matrix used for this filter.
         */
        public get matrix(): number[] {
            return ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).matrix;
        }

        /**
         * Sets the matrix used for this filter.
         * Example:
         *      var myCM =  [
         *                 1,0,0,0,0,
         *                0,1,0,0,0,
         *                0,0,1,0,0,
         *                0,0,0,1,0
         *          ];
         *      var darker =  [
         *              1,0,0,-0.5,0,
         *              0,1,0,-0.5,0,
         *              0,0,1,-0.5,0,
         *              0,0,0,1,0
         *         ];
         *      var lighter =  [
         *              1,0,0,0.5,0,
         *              0,1,0,0.5,0,
         *              0,0,1,0.5,0,
         *              0,0,0,1,0
         *          ];
         * @param value The matrix to use for this filter.
         */
        public set matrix( value: number[] ) {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).matrix = value;
        }

        /**
         * Releases resources held by this filter.
         */
        public destroy(): void {
            if ( this._internalFilter !== undefined ) {
                this.reset();
            }
            super.destroy();
        }

        /**
         * Sets the color matrix to identity.
         */
        protected reset(): void {
            ( this._internalFilter as PIXI.filters.ColorMatrixFilter ).reset();
        }
    }
}
