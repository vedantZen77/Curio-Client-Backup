module Zen {

    /** Represents a base class from which all renderer classes should inherit. */
    export abstract class BaseRenderer implements IRenderer {

        // Holds factories for various adapter types. Used by getAdapterObject().
        private _adapterFactories: Dictionary<IAdapterFactory> = {};

        /** The name of the renderer. */
        protected _name: string;

        /** The configuration of the renderer. */
        protected _config: IRendererConfig;

        /** Whether the render is initialized. */
        protected _isInitialized: boolean = false;

        /** Indicates whether the renderer should auto-resize or not. */
        protected _autoResize: boolean;

        /** The width of the renderer. */
        protected _width: number;

        /** The height of the renderer. */
        protected _height: number;

        /** The root state of the renderer. */
        protected _stage: IContainerObject;

        /** The canvas element used as the render target of the renderer. */
        protected _canvas: HTMLCanvasElement;

        /** The browser position of the renderer. */
        protected _browserPosition: Vector3;

        /** The internal adapter renderer object. */
        protected _internalRenderer: any;

        /** The internal texture object. */
        protected _internalTexture: any;

        /** Background color of the renderer */
        public backgroundColor: Color;

        /** True if this renderer should clear before rendering. */
        public clearBeforeRender: boolean;

        /** True to preserve the buffers until manually cleared or overwritten. */
        public preserveDrawingBuffer: boolean;

        /** True if this renderer is transparent. */
        public transparent: boolean;

        /** Object collection of blend modes */
        public blendModes: any;

        /** True if coordinates are rounded to the nearest pixel or not. */
        public roundPixels: boolean;

        /** Resolution of the renderer */
        public resolution: number;

        /**
         * Returns the name of this renderer.
         */
        public get name(): string {
            return this._name;
        }

        /**
         * Gets the configuration for this renderer.
         */
        public get config(): IRendererConfig {
            return this._config;
        }

        /**
         * Returns the width of this renderer.
         */
        public get width(): number {
            return this._width;
        }

        /**
         * Returns the height of this renderer.
         */
        public get height(): number {
            return this._height;
        }

        /**
         * Returns the internal adapter renderer object.
         */
        public get internalRenderer(): any {
            return this._internalRenderer;
        }

        /**
         * Returns the internal texture object.
         */
        public get internalTexture(): any {
            return this._internalTexture;
        }

        /**
         * Returns the canvas element used as the render target of this renderer.
         */
        public get canvas(): HTMLCanvasElement {
            return this._canvas;
        }

        /**
         * Returns whether the renderer should auto-resize or not
         */
        public get autoResize(): boolean {
            return this._autoResize;
        }

        /**
         * Sets whether this renderer should auto-resize or not.
         * @param value Whether this renderer should auto-resize.
         */
        public set autoResize( value: boolean ) {
            this._autoResize = value;
            this.onAutoResizeChanged();
        }

        /**
         * Indicates whether or not this component is initialized.
         */
        public get isInitialized(): boolean {
            return this._isInitialized;
        }

        /**
         * Returns the IDisplayObject used as the root stage for this renderer.
         */
        public get stage(): IContainerObject {
            return this._stage;
        }

        /**
         * Get the browser position of this renderer
         */
        public get browserPosition(): Vector3 {
            return this._browserPosition;
        }

        /**
         * Get the world transform of this renderer
         */
        public get worldTransform(): Transform {
            return this._stage.getWorldTransform();
        }

        /**
         * Get the local transform of this renderer
         */
        public get transform(): Transform {
            return this._stage.transform;
        }

        /**
         * Performs initialization routines on this renderer.
         */
        public initialize( jsonConfiguration: any ): void {
            if ( this._config.width === undefined || this._config.width === 0 ) {
                this._config.width = Engine.game.gameConfig.defaultWidth;
            }

            if ( this._config.height === undefined || this._config.height === 0 ) {
                this._config.height = Engine.game.gameConfig.defaultHeight;
            }

            this._config = this._config;
            this._name = this._config.name;
            this._width = this._config.width;
            this._height = this._config.height;
            this._autoResize = this._config.autoResize;
            this._browserPosition = new Vector3( 0, 0, 0 );
            this._isInitialized = true;
        }

        /**
         * Gets the current average frames per second being rendered.
         */
        public abstract getCurrentAverageFPS(): number;

        /**
         * Sets the frame rate to be used by this renderer.
         * @param frameRate The frame rate to be used.
         */
        public abstract setFrameRate( frameRate: number ): void;

        /**
         * Resize the renderers
         * @param width the new width
         * @param height the new height
         */
        public resize( width: number, height: number ): boolean {
            this._width = width;
            this._height = height;
            return true;
        }

        /**
         * Renders the provided object to this renderer's view.
         * NOTE: Derived class must call super.render() in order for 
         * the renderer's world bosition to properly update.
         * @param displayObject The IDisplayObject to be rendered.
         */
        public render( displayObject: IDisplayObject ): void {
            this._browserPosition.x = this._canvas.getBoundingClientRect().left;
            this._browserPosition.y = this._canvas.getBoundingClientRect().top;
        }

        /**
         * Generates a new internal texture to be rendered to. 
         * It then leverages Texture to wrap this into a new Texture
         * instance and returns the same as a ITexture interfaced object.
         * @param renderable Indicates whether the canvas is renderable or not.
         * @param scaleMode The scale mode used when scaling the renderer.
         * @param resolution The resolution of the renderer.
         * @returns The generated texture.
         */
        public abstract generateTexture( renderable: IDisplayObject, scaleMode: number, resolution: number ): ITexture;

        /**
         * Destroys the texture data in the given asset.
         * @param asset The texture asset to be destroyed.
         */
        public abstract destroyTextureAsset( asset: Asset ): void;

        /**
         * Helper function that creates a sprite that will contain a texture from the TextureCache based on the frameId
         * The frame ids are created when a Texture packer file has been loaded
         * Used by SpriteComponent, TilingSpriteComponent, SpriteSheet and other Texture methods
         * @param frameId {string} - The ID of the frame to take the texture from
         * @param suppressError {boolean} - Suppresses any errors which may occur
         * @returns {ITexture} - The new Texture
         */
        public abstract textureFromFrame( frameId: string, suppressError?: boolean ): ITexture;

        /**
         * Creates a texture from a Base-64 data stream
         * Used by AssetMgr, SpineAnimation, PreloadJS and basic texture loading
         * @param data {string} - The Base-64 data stream
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new Texture
         */
        public abstract textureFromImageData( data: string, id: string ): ITexture;

        /**
         * Creates a texture from an image element
         * Used by PreloadJS and basic texture loading
         * @param img {HTMLImageElement} - The image the texture is created from
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new Texture
         */
        public abstract textureFromImageElement( img: HTMLImageElement, id: string ): ITexture;

        /**
         * Creates a texture from an image element
         * Used by SpineAnimation, PreloadJS and basic texture loading
         * @param img {ITexture} - The image the texture is created from
         * @param id {string} - The id that the texture will be stored against.
         * @param frame {number[]} - The frame co-ordinates to use
         * @param origin {number[]} - 
         * @param trim {number[]} - 
         * @param rotate {boolean} - 
         * @returns {Texture} - The new Texture
         */
        public abstract textureFromImageElementExtended( img: ITexture, id: string, frame?: number[],
            origin?: number[], trim?: number[], rotate?: boolean ): ITexture;

        /**
         * Helper function that creates a base texture from a named mapping (dictionary) of textures.
         * This is useful when the Texture instance reference exists in a dictionary of uniquely named
         * textures such as that used for RenderTextures. TilingSprites use this when a tiling version 
         * of a sprite is needed that also has a requirement of being from a generated texture base.
         * @param textureName the string name of the texture as it appears in the Texture map namedTextures
         */
        public abstract textureFromName( textureName: string ): ITexture;

        /**
         * Adds a sprite sheet to the  and asset manager texture caches
         * Used by AssetMgr, PreloadJS and asset collection loading
         * @param id {string} - id to cache the sprite sheet under
         * @param jsonData {any} - The JSON definition of the sprite sheet
         * @returns The list of frame IDs in the sprite sheet
         */
        public abstract addSpriteSheet( id: string, jsonData: any ): string[];

        /**
         * Loads a spine sequence using the given data.
         * @param key The asset key.
         * @param assetData The asset data.
         * @returns The asset for the spine sequence.
         */
        public abstract loadSpineSequence( key: string, assetData: any ): Zen.Asset;

        /**
         * Loads a bitmapped font using the given data.
         * @param key The asset key.
         * @param fontXml The asset data.
         * @returns The asset for the bitmap font
         */
        public abstract loadBitmapFont( key: string, fontXml: string ): Zen.Asset;

        /**
         * Returns a particle emitter created by the renderer.
         * @param container The container to attach the particle emitter to.
         * @param configurationData The particle emitter configuration data.
         */
        public abstract getParticleEmitter( container: IContainerObject, configurationData: ParticleEmitterComponentConfig ): IParticleEmitter;

        /**
         * Returns a particle emitter created by the renderer.
         * @param container The container to attach the particle emitter to.
         * @param configurationData The particle emitter configuration data.
         */
        public abstract getParticleEmitter( container: IContainerObject, configurationData: ParticleEmitterComponentConfig ): IParticleEmitter;

        /**
         * Creates and returns an adapter-specific level container.
         */
        public abstract getLevelContainer(): ILevelContainer;

        /**
         * Creates and returns an adapter-specific container.
         */
        public abstract getContainer(): IContainerObject;

        /**
         * Creates a clipping object given the provided shape data.
         * @param shape The shape to create the clipping object from.
         */
        public abstract getClippingObject( shape: IShape ): IClippingObject;

        /**
         * Gets the renderer-specific adapter object.
         * @param typeName The type name of the adapter object to retrieve.
         * @param params Optional parameters required by the consuming object.
         */
        public createAdapterObject<T>( typeName: string, ...params: any[] ): T {
            let obj: any;

            if ( !Utilities.exists( this._adapterFactories[typeName] ) ) {
                throw new Error( "No adapter factory registered for type: " + typeName );
            }

            // Construct the adapter object.
            obj = this._adapterFactories[typeName].construct( ...params );

            // Cast and return.
            return obj as T;
        }

        /**
         * Gets whether the underlying spine system auto updates.
         */
        public abstract getSpineGlobalAutoUpdate(): boolean;

        /**
         * Sets whether the underlying spine system auto-updates or not.
         * @param value Whether the underlying spine system auto-updates or not.
         */
        public abstract setSpineGlobalAutoUpdate( value: boolean ): void;

        /**
         * Converts adapter-specific blend mode number to human-readable string.
         * @param mode The numeric mode to convert to string.
         */
        public abstract numericBlendModeToString( mode: number ): string;

        /**
         * Converts human-readable string to adapter-specific blend mode number.
         * @param mode The string mode to convert to number.
         */
        public abstract stringBlendModeToNumber( mode: string ): number;

        /**
         * Erases the renderer and fills with a color.
         * @param clearColor The color to fill this renderer with.
         */
        public abstract clear( clearColor: number ): void;

        /**
         * Destroys this renderer, releasing all resources held by it. If renderable textures were generated, they are also destroyed.
         */
        public abstract destroy(): void;

        /**
         * Binds the events to the display object.
         * @param object The display object to bind the event to.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        public abstract bindInteractionEventToObject( object: IDisplayObject, name: string, fn: Function, callerContext: any ): void;

        /**
         * Unbinds the events from the display object.
         * @param object The display object to unbind the event from.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        public abstract unbindInteractionEventFromObject( object: IDisplayObject, name: string, fn: Function, callerContext: any ): void;

        /**
         * Unbinds all interaction events from this object.
         * @param object The display object to unbind all event from.
         */
        public abstract unbindAllInteractionEventsFromObject( object: IDisplayObject ): void;

        /**
         * Callback which is invoked when the screen is resized and autoResize is set to true.
         */
        protected abstract onAutoResizeChanged(): void;

        /**
         * Registers a adapter factory for a given type name. Only one factory may be registered for any given type.
         * @param factory The factory instance to be registered.
         */
        protected registerAdapterFactory( factory: IAdapterFactory ): void {
            if ( Utilities.exists( this._adapterFactories[factory.typeName] ) ) {
                throw new Error( "Cannot register duplicate adapter factory for type: " + factory.typeName );
            }

            this._adapterFactories[factory.typeName] = factory;
        }
    }
}