module Zen {

    /**
     * Static sprite graphics component.
     */
    export class SpriteComponent extends BaseComponent implements ISpriteComponent { // was interactive component

        private _isSecondaryReady: boolean = false;

        /** The load mode. */
        protected _assetLoadMode: SpriteAssetLoadMode;

        /** The asset name. */
        protected _assetName: string;

        /** The sprite. */
        protected _sprite: ISprite;

        /** Indicates whether to ignore the request to load the asset. */
        protected _ignoreAssetLoad: boolean = false;

        /**
         * Creates a new instance of a sprite component given a raw image asset file name or a sprite sheet frame name.
         * @param config The configuration for this component.
         */
        public constructor( config: SpriteComponentConfig ) {
            super( config );

            this._assetName = config.assetName;
            this._assetLoadMode = config.assetLoadMode;
            this._ignoreAssetLoad = Boolean( config.ignoreAssetLoad );
        }

        /**
         * The string representation of this type's name.
         */
        public get typeName(): string {
            return "Sprite";
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            // _sprite destroyed by super class displayComponent
            this._sprite = undefined;

            super.destroy();
        }

        /**
         * Gets the name of the asset this sprite is displaying.
         */
        public get assetName(): string {
            return this._assetName;
        }

        /**
         * Sets the name of the asset this sprite is displaying.
         * This will reload the sprite unless it is not yet loaded or it's the same asset as is currently displayed.
         */
        public set assetName( newAssetName: string ) {
            if ( this.isLoaded && newAssetName !== this._assetName ) {
                this.unload();
                this._assetName = newAssetName;
                this.load();
            }
        }

        /**
         * Gets the sprite adapter object.
         */
        public get sprite(): ISprite {
            return this._sprite;
        }

        /**
         * Sets the sprite adapter object.
         */
        public set sprite( sprite: ISprite ) {
            this._sprite = sprite;
        }

        /**
         * Helper function that creates a new sprite component when supplied with an existing
         * Sprite object.
         * @param sprite - A Sprite (the Graphics.Sprite, not a sprite component)
         * @param componentName - [optional] the name of the new component returned.
         * @returns SpriteComponent a new SpriteComponent using an existing Zen.Sprite
         */
        public static createFromSprite( sprite: ISprite, componentName?: string ): ISpriteComponent {
            if ( !componentName ) {
                componentName = "from_" + sprite.name;
            }
            let config = SpriteComponentConfig.fromFields( componentName, undefined, SpriteAssetLoadMode.SPRITE, true );
            let component = new SpriteComponent( config );
            component.sprite = sprite;
            if ( componentName !== undefined ) {
                component.name = componentName;
            }
            component.setDisplayObject( component.sprite );
            return component;
        }

        /**
         * Helper function that creates a new spriteComponent when passed a texture.
         * @param texture A texture
         * @param componentName [optional] the name of the new component returned.
         * @param wrapMode [optional] the wrap mode string that should be applied to the underlying texture
         * @returns SpriteComponent a new SpriteComponent using an existing Zen.Texture
         */
        public static createFromTexture( texture: Zen.ITexture, componentName?: string, wrapMode?: string ): ISpriteComponent {
            if ( !componentName ) {
                let element: HTMLImageElement = texture.getHtmlImage();
                if ( element ) {
                    componentName = "from_" + element.name;
                } else {
                    componentName = "from_unknown";
                }
            }
            let config = SpriteComponentConfig.fromFields( componentName, undefined, SpriteAssetLoadMode.TEXTURE, true, wrapMode );
            let component = new SpriteComponent( config );

            // Get the adapter object.
            component._sprite = RenderManager.createAdapterObject<ISprite>( AdapterObjectType.SPRITE, texture );
            if ( componentName !== undefined ) {
                component.name = componentName;
            }
            component._displayObject = component._sprite;
            return component;
        }

        /**
         * Creates a new instance of a sprite component using a specific asset (either a raw image or a frame in a sprite sheet)
         * @param assetName The asset to use.
         * @param componentName The component name.
         */
        public static createFromAsset( assetName: string, componentName: string, wrapMode?: string ): SpriteComponent {
            return new SpriteComponent( SpriteComponentConfig.fromFields( componentName, assetName, SpriteAssetLoadMode.ASSET, false, wrapMode ) );
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            if ( !this.isLoaded ) {
                let config = this._config as SpriteComponentConfig;

                /**
                 * This can quick switch to secondary if:
                 * 1) The secondary asset is already loaded
                 * 2) The transform does not need to be adjusted
                 */
                if (
                    ( config.secondaryAsset !== undefined ) &&
                    ( config.secondaryAsset.scale === undefined ) &&
                    AssetManager.isAssetLoaded( config.secondaryAsset.assetName )
                ) {
                    this._assetName = config.secondaryAsset.assetName;
                }

                if ( !this._ignoreAssetLoad ) {

                    if ( !this._sprite ) {
                        let texture: ITexture;
                        switch ( this._assetLoadMode ) {
                            case SpriteAssetLoadMode.ASSET: {
                                texture = AssetManager.getAssetData( this._assetName );
                                break;
                            }

                            case SpriteAssetLoadMode.ATLAS: {
                                if ( !Utilities.exists( config.atlasKey ) ) {
                                    throw new Error( `SpriteAssetLoadMode.ATLAS specified without specifying an atlasKey (${this.name})` );
                                }
                                const asset = AssetManager.getAssetData( this._assetName );
                                texture = asset[config.atlasKey];
                                break;
                            }

                            case SpriteAssetLoadMode.TEXTURE: {
                                RenderManager.createAdapterObject<ITexture>( AdapterObjectType.TEXTURE, this._assetName );
                                break;
                            }
                        }

                        // create and initialize display object
                        if ( texture !== undefined ) {
                            this._sprite = RenderManager.createAdapterObject<ISprite>( AdapterObjectType.SPRITE, texture ); // new Sprite( texture );
                        }
                        // it is now assumed that a sprite has been created prior from another source or static method if ignoreAssetLoad was true
                        if ( !this.sprite ) {
                            zenDiagnostics.error( "SpriteComponent " + this._assetName + " load attempt resulted in no Sprite data!" );
                            return;
                        }

                        this.setWrapModes( config.wrapModeS, config.wrapModeT );
                        this.setDisplayObject( this.sprite );
                    }
                }
                super.load();

                if ( ( config.secondaryAsset !== undefined ) && ( this._assetName !== config.secondaryAsset.assetName ) ) {
                    this._isSecondaryReady = false;
                    if ( AssetManager.isAssetLoaded( config.secondaryAsset.assetName ) ) {
                        this.onSecondaryAssetLoaded( undefined );
                    } else if ( config.secondaryAsset.messages !== undefined ) {
                        for ( let message of config.secondaryAsset.messages ) {
                            this.subscribe( message, this.onSecondaryAssetLoaded.bind( this ) );
                        }
                    }
                }
            }
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this.isLoaded ) {
                super.unload();
                if ( this._sprite ) {
                    this.gameObject.container.removeChild( this._sprite );
                    this._sprite.destroy();
                    this._sprite = undefined;
                    this._displayObject.destroy();
                }
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): SpriteComponent {
            let cloneObj = new SpriteComponent( this._config as SpriteComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }

        /**
         * Called before the first update. For sprite derivatives,
         * wrap mode should be handled here.
         */
        public preupdate() {
            super.preupdate();
        }

        /**
         * Performs update routines on this component.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {

            if ( this._isSecondaryReady === true ) {
                this.swapToSecondaryAsset();
            }

            super.update( dt );
        }

        /**
         * Handle application of a device-based override, usually due to orientation change.
         * @param deviceOverride The device override to be applied.
         */
        public handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );
            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );

            if ( Utilities.exists( orientationConfig ) && orientationConfig.assetName !== undefined ) {
                this._assetName = orientationConfig.assetName;
            }
        }

        /**
         * Sets the wrapping mode of the underlying adapter texture, this should be accessible
         * from inherited classes.  This should be set before the first update occurs.
         * @param wrapModeS The wrap mode in the S direction.
         * @param wrapModeT The wrap mode in the T direction.
         */
        protected setWrapModes( wrapModeS: WrapModes, wrapModeT: WrapModes ): void {
            if ( Utilities.exists( this.sprite ) && Utilities.exists( this.sprite.texture ) ) {
                this.sprite.texture.setWrapModes( wrapModeS, wrapModeT );
            }
        }

        /**
         * If secondary assets are ready, prepare swap to it.
         * @param msg
         */
        private onSecondaryAssetLoaded( msg: IMessage ): boolean {
            let config = ( this._config as SpriteComponentConfig );

            if ( AssetManager.isAssetLoaded( config.secondaryAsset.assetName ) ) {
                if ( config.secondaryAsset.assetName !== this._assetName ) {
                    this._isSecondaryReady = true;
                }

                if ( config.secondaryAsset.messages !== undefined ) {
                    for ( let message of config.secondaryAsset.messages ) {
                        this.unsubscribe( message );
                    }
                }
            }

            return true;
        }

        /**
         * Swap to the secondary asset
         */
        private swapToSecondaryAsset(): void {

            // If this doesn't pass the conditions to switch, bail.
            let config = this._config as SpriteComponentConfig;
            if ( !config.secondaryAsset.switchConditions.evaluate() ) {
                return;
            }

            if ( this._isSecondaryReady === true ) {

                let asset: any = AssetManager.getAsset( config.secondaryAsset.assetName );
                if ( !asset ) {
                    zenDiagnostics.error( "ERROR: sprite not loaded: " + config.secondaryAsset.assetName );
                    return;
                }

                // Save child index of initial asset, which will be re-used for the secondary asset
                let childIndex: number;
                if ( ( this.gameObject !== undefined ) && ( this._displayObject !== undefined ) ) {
                    childIndex = this.gameObject.container.getChildIndex( this._displayObject );
                }

                this.unload();
                this._assetName = config.secondaryAsset.assetName;
                this.load();

                // Set the child index saved from the initial asset
                if ( ( this.gameObject !== undefined ) && ( childIndex !== undefined ) ) {
                    this.gameObject.container.setChildIndex( this._displayObject, childIndex );
                }

                if (
                    ( this.transform !== undefined ) &&
                    ( config.secondaryAsset.scale !== undefined )
                ) {
                    this.transform.scale.copyFrom( config.secondaryAsset.scale );
                }

                // Behaviors attached to this object will have missed the preupdate call. Sprites do not have a native preupdate,
                // so this call will affect only the attached behaviors.
                this.preupdate();

                this._isSecondaryReady = false;
                if ( config.secondaryAsset.messages !== undefined ) {
                    for ( let message of config.secondaryAsset.messages ) {
                        this.unsubscribe( message );
                    }
                }

                Message.postPackages( config.secondaryAsset.switchMessages );
            }
        }
    }
}