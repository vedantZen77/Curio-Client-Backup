/// <reference path="../sprite/spriteComponent.ts" />
/// <reference path="../sprite/spriteComponentConfig.ts" />

module Zen {

    /**
     * Displacement map component, implemented internally as a displacement fragment shader.
     */
    export class DisplacementMapComponent extends SpriteComponent {

        private _filter: IDisplacementFilter;

        /**
         * Creates a new displacement map component.
         * @param config The configuration for this component.
         */
        public constructor( config: DisplacementMapComponentConfig ) {
            super( config );
        }

        /**
         * Gets a reference to the displacement map filter object.
         */
        public get filter(): IDisplacementFilter {
            return this._filter;
        }

        /**
         * Creates a displacement map component instance
         * @param assetName Name of the source asset.
         * @param componentName The name to assign to this component.
         * @param wrapMode (Optional) The name of the WRAP_MODE the underlying base texture
         *                 should be set to: "CLAMP", "REPEAT", "MIRRORED_REPEAT" or undefined.
         */
        public static createFromAsset( assetName: string, componentName: string, wrapMode?: string ): DisplacementMapComponent {
            return new DisplacementMapComponent( DisplacementMapComponentConfig.fromFields( componentName,
                assetName, SpriteAssetLoadMode.ASSET, false, wrapMode ) );
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            super.load();
            this._filter = RenderManager.createAdapterObject<IDisplacementFilter>( AdapterObjectType.FILTER_DISPLACEMENT, this.sprite );
            this._filter.load();
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                if ( Utilities.exists( this._filter ) ) {
                    this._filter.destroy();
                    this._filter = undefined;
                }
                super.unload();
            }
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            if ( Utilities.exists( this._filter ) ) {
                this._filter.destroy();
                this._filter = undefined;
            }

            super.destroy();
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): DisplacementMapComponent {
            let cloneObj = new DisplacementMapComponent( this._config as DisplacementMapComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }
    }
}
