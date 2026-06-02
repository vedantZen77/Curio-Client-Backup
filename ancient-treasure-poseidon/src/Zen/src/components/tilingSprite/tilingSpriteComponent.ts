module Zen {

    /**
     * Tiling sprite component.
     */
    export class TilingSpriteComponent extends BaseComponent {

        /** The load mode. */
        protected _assetLoadMode: SpriteAssetLoadMode;

        /** The asset name. */
        protected _assetName: string;

        /** The sprite. */
        protected _sprite: ITilingSprite;

        /** The tile width. */
        protected _tileWidth: number;

        /** The tile height. */
        protected _tileHeight: number;

        /** The tile position. */
        protected _tilePosition: Zen.Vector2;

        /** The tile scale. */
        protected _tileScale: Zen.Vector2;

        /**
         * Constructor, creates a new tiling sprite component.
         * @param config The configuration for this component.
         */
        public constructor( config: TilingSpriteComponentConfig ) {
            super( config );

            this._assetName = config.assetName;
            this._assetLoadMode = config.assetLoadMode;
            this._tileWidth = config.tileWidth;
            this._tileHeight = config.tileHeight;
            this._tilePosition = config.tilePosition;
            this._tileScale = config.tileScale;
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            // _sprite destroyed by super class displayComponent
            this._sprite = undefined;
            this._tilePosition = undefined;
            this._tileScale = undefined;
            super.destroy();
        }

        /**
         * The string representation of this type's name.
         */
        public get typeName(): string {
            return "TilingSprite";
        }

        /**
         * Gets a reference to the tiling sprite graphics adapter
         */
        public get sprite(): ITilingSprite {
            return this._sprite;
        }

        /**
         * Gets a reference to the tiling sprite graphics adapter
         */
        public set sprite( sprite: ITilingSprite ) {
            this._sprite = sprite;
        }

        /**
         * Gets the tiling sprite height
         */
        public get tileHeight(): number {
            return this._tileHeight;
        }

        /**
         * Sets the tiling sprite height
         */
        public set tileHeight( value: number ) {
            this._tileHeight = value;
            if ( this._sprite ) {
                this._sprite.height = value;
            }
        }

        /**
         * Gets the tiling sprite height
         */
        public get tileWidth(): number {
            return this._tileWidth;
        }

        /**
         * Sets the tiling sprite height
         */
        public set tileWidth( value: number ) {
            this._tileWidth = value;
            if ( this._sprite ) {
                this._sprite.width = value;
            }
        }

        /**
         * Gets the current tile position
         */
        public get tilePosition(): Zen.Vector2 {
            return this._tilePosition;
        }

        /**
         * Sets the current tile position
         */
        public set tilePosition( value: Zen.Vector2 ) {
            this._tilePosition = value;
            if ( this._sprite ) {
                this.sprite.tilePosition = value;
            }
        }

        /**
         * Gets the tile scale
         */
        public get tileScale(): Zen.Vector2 {
            return this._tileScale;
        }

        /**
         * Sets the tile scale
         */
        public set tileScale( value: Zen.Vector2 ) {
            this._tileScale = value;
            if ( this._sprite ) {
                this.sprite.tileScale = value;
            }
        }

        /**
         * Creates a new instance of a sprite component given an existing texture.
         * @param texture - The texture to use
         * @param componentName - The name of the new component returned. Can be undefined.
         * @param width - Sprite width
         * @param height - Sprite height
         */
        public static createFromTexture( texture: ITexture, componentName: string, width: number, height: number ): TilingSpriteComponent {
            if ( !componentName ) {
                let element: HTMLImageElement = texture.getHtmlImage();
                if ( element ) {
                    componentName = "from_" + element.name;
                } else {
                    componentName = "from_unknown";
                }
            }

            let config = TilingSpriteComponentConfig.fromFields( componentName, undefined, SpriteAssetLoadMode.TEXTURE, width, height );
            let component = new TilingSpriteComponent( config );

            component._sprite = RenderManager.createAdapterObject<ITilingSprite>( AdapterObjectType.TILING_SPRITE, texture, width, height );
            if ( componentName !== undefined ) {
                component.name = componentName;
            }
            component.setDisplayObject( component._sprite );
            return component;
        }

        /**
         * Creates a new instance of a sprite component given a raw image asset file name.
         * @param assetName - Raw image file path
         * @param componentName The component name
         * @param width - Sprite width
         * @param height - Sprite height
         */
        public static createFromAsset( assetName: string, componentName: string, width: number, height: number ): TilingSpriteComponent {
            return new TilingSpriteComponent( TilingSpriteComponentConfig.fromFields( componentName, assetName, SpriteAssetLoadMode.ASSET, width, height ) );
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            if ( !this._isLoaded ) {
                if ( !this._sprite ) {
                    let texture: ITexture;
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

                    if ( texture !== undefined ) {
                        this._sprite = RenderManager.createAdapterObject<ITilingSprite>(
                            AdapterObjectType.TILING_SPRITE, texture, this._tileWidth, this._tileHeight );
                    }

                    if ( !this._sprite ) {
                        zenDiagnostics.error( "TilingSpriteComponent load attempt resulted in no Sprite data!" );
                        return;
                    }

                    this.setDisplayObject( this._sprite );
                }

                if ( this._tileWidth !== undefined ) {
                    this._sprite.width = this._tileWidth;
                }

                if ( this._tileHeight !== undefined ) {
                    this._sprite.height = this._tileHeight;
                }

                if ( this._tilePosition !== undefined ) {
                    this._sprite.tilePosition = this._tilePosition;
                }

                if ( this._tileScale !== undefined ) {
                    this._sprite.tileScale = this._tileScale;
                }
                super.load();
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
                    this._displayObject = undefined;
                }
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): TilingSpriteComponent {
            let cloneObj = new TilingSpriteComponent( this._config as TilingSpriteComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }
    }
}