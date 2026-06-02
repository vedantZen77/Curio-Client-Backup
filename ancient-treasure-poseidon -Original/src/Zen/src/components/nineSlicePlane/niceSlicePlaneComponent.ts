module Zen {

    /**
     * Static NineSlicePlane graphics component.
     */
    export class NineSlicePlaneComponent extends BaseComponent {

        /** The load mode. */
        protected _assetLoadMode: SpriteAssetLoadMode;

        /** The asset name. */
        protected _assetName: string;

        /** The NineSlicePlane. */
        protected _nineSlicePlane: INineSlicePlane;

        /** Indicates whether to ignore the request to load the asset. */
        protected _ignoreAssetLoad: boolean = false;

        /** The y coordinate of the top of the nine slice. */
        protected _top: number;

        /** The x coordinate of the right of the nine slice. */
        protected _right: number;

        /** The y coordinate of the bottom of the nine slice. */
        protected _bottom: number;

        /** The x coordinate of the left of the nine slice. */
        protected _left: number;

        /**
         * Creates a new instance of a NineSlicePlane component given a raw image asset file name or a NineSlicePlane sheet frame name.
         * @param config The configuration for this component.
         */
        public constructor( config: NineSlicePlaneComponentConfig ) {
            super( config );

            this._assetName = config.assetName;
            this._assetLoadMode = config.assetLoadMode;
            this._ignoreAssetLoad = !!( config.ignoreAssetLoad );
            this._top = config.top;
            this._right = config.right;
            this._bottom = config.bottom;
            this._left = config.left;
        }

        /**
         * Cleans up references
         */
        public destroy(): void {
            // actual _nineSlicePlane destroyed by super super class DisplayComponent
            this._nineSlicePlane = undefined;
            super.destroy();
        }

        /**
         * Gets the nine slice plane adapter object.
         */
        public get nineSlicePlane(): INineSlicePlane {
            return this._nineSlicePlane;
        }

        /**
         * Sets the nine slice plane adapter object.
         */
        public set nineSliceValue( value: INineSlicePlane ) {
            this._nineSlicePlane = value;
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            if ( !this.isLoaded ) {
                let texture: ITexture;
                if ( !this._ignoreAssetLoad ) {
                    switch ( this._assetLoadMode ) {
                        case SpriteAssetLoadMode.ASSET: {
                            texture = AssetManager.getAssetData( this._assetName );
                            break;
                        }
                        case SpriteAssetLoadMode.TEXTURE: {
                            RenderManager.createAdapterObject<ITexture>( AdapterObjectType.TEXTURE, this._assetName );
                            break;
                        }
                    }

                    // Create and initialize display object
                    if ( texture !== undefined ) {
                        this._nineSlicePlane = RenderManager.createAdapterObject<INineSlicePlane>(
                            AdapterObjectType.NINE_SLICE_PLANE, texture, this._left, this._top, this._right, this._bottom );
                    }
                }

                // It is now assumed that a nine slice plane has been created prior from another source or static method if ignoreAssetLoad was true
                if ( !this.nineSlicePlane ) {
                    zenDiagnostics.error( "NineSlicePlaneComponent " + this._assetName + " load attempt resulted in no NineSlicePlane data!" );
                    return;
                }

                this.setDisplayObject( this.nineSlicePlane );
                super.load();
            }
        }
        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                if ( this._nineSlicePlane !== undefined ) {
                    this.gameObject.container.removeChild( this._nineSlicePlane );
                    this._nineSlicePlane.destroy();
                    this._nineSlicePlane = undefined;
                    this._displayObject = undefined;
                }
                super.unload();
            }
        }
        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): NineSlicePlaneComponent {
            let cloneObj = new NineSlicePlaneComponent( this._config as NineSlicePlaneComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }

        /**
         * Handle orientation changes. This should only be called from the root game entity as
         * it recursivly iterates over children to insure proper order 
         * @param deviceOverride The overrides for mobile.
         */
        public handleDeviceOverride( deviceOverride: any ): void {

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );
            if ( orientationConfig !== undefined ) {
                if ( orientationConfig.top !== undefined ) {
                    this._top = this._nineSlicePlane.top = orientationConfig.top;
                }
                if ( orientationConfig.right !== undefined ) {
                    this._right = this._nineSlicePlane.right = orientationConfig.right;
                }

                if ( orientationConfig.bottom !== undefined ) {
                    this._bottom = this._nineSlicePlane.bottom = orientationConfig.bottom;
                }
                if ( orientationConfig.left !== undefined ) {
                    this._left = this._nineSlicePlane.left = orientationConfig.left;
                }

                super.handleDeviceOverride( deviceOverride );
            }
        }
    }
}