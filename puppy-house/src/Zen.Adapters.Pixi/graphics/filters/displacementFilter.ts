/// <reference path="baseFilter.ts" />

module Zen {

    /**
     * Zen container object for a Pixi displacement map filter.
     */
    export class PixiDisplacementFilter extends PixiBaseFilter {

        private _pixiFilter: PIXI.filters.DisplacementFilter;
        private _map: ITexture;

        /**
         * Creates an instance of PixiDisplacementFilter
         * @param sprite - (Optional) Sprite to be used in the displacement filter
         */
        public constructor( sprite?: ISprite ) {
            super();
            if ( sprite ) {
                this._pixiFilter = new PIXI.filters.DisplacementFilter( sprite.internalData as PIXI.Sprite );
                this._map = sprite.texture;
            } else {
                zenDiagnostics.warn( "The texture for this displacement filter is not set yet.  Set in ctor or using the .map property." );
            }
        }

        /**
         * Destroys the displacement filter
         */
        public destroy() {
            // $dbg=zenDiagnostics.log("PixiDisplacementFilter.destroy()");
            this._pixiFilter = undefined;
            this._map = undefined;
        }

        /**
         *  Returns the map used for the displacement filter
         */
        public get map(): ITexture {
            return this._map;
        }

        /**
         * Sets the texture map used for the displacement filter
         * @param value The texture map used for the displacement filter
         */
        public set map( value: ITexture ) {
            this._map = value;
            this._pixiFilter.map = this._map.internalData as PIXI.Texture;
        }

        /**
         * Sets the scale used for the displacement filter
         * @param x - The x component of the scale used for the displacement filter
         * @param y - (Optional) The y component of the scale used for the displacement filter
         */
        public setScale( x: number, y?: number ): void {
            this._pixiFilter.scale.set( x, y );
        }

        /**
         *  Returns the padding used for the displacement filter
         */
        public get padding(): number {
            return this._pixiFilter.padding;
        }

        /**
         * Sets the padding used for the displacement filter
         * @param value - The padding used for the displacement filter
         */
        public set padding( value: number ) {
            this._pixiFilter.padding = value;
        }

        /**
         *  Returns the displacement filter
         */
        public get internalData(): object {
            return this._pixiFilter;
        }
    }
}
