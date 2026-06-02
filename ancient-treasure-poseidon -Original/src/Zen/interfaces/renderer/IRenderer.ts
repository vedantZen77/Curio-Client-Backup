/// <reference path="../core/IAdapterObject.ts" />
module Zen {

    /**
     * Provides an interface for renderers in the engine.
     */
    export interface IRenderer extends IDestroyable {

        /**
         * Gets the configuration for this renderer.
         */
        readonly config: IRendererConfig;

        /**
         * HTMLCanvas element used by the renderer
         */
        readonly canvas: HTMLCanvasElement;

        /**
         * Indicates if the viewport used by this renderer will automatically resize with the window.
         */
        autoResize: boolean;

        /**
         * IDisplayObject used as the root stage for this renderer.
         */
        stage: IContainerObject;

        /**
         * Background color of the renderer
         */
        backgroundColor: Color;

        /**
         * True if this renderer should clear before rendering.
         */
        clearBeforeRender: boolean;

        /**
         * True to preserve the buffers until manually cleared or overwritten.
         */
        preserveDrawingBuffer: boolean;

        /**
         * True if this renderer is transparent.
         */
        transparent: boolean;

        /**
         * True if coordinates are rounded to the nearest pixel or not.
         */
        roundPixels: boolean;

        /**
         * Resolution of the renderer
         */
        resolution: number;

        /**
         * Name of the renderer
         */
        readonly name: string;

        /**
         * Width of the renderer
         */
        readonly width: number;

        /**
         * Height of the renderer
         */
        readonly height: number;

        /**
         * Object collection of blend modes
         */
        readonly blendModes: any;

        /**
         * Internal adapter renderer object
         */
        readonly internalRenderer: any;

        /**
         * Internal adapter texture object
         */
        readonly internalTexture: any;

        /**
         * Indicates whether or not this component is initialized.
         */
        readonly isInitialized: boolean;

        /**
         * The renderers browser position
         */
        readonly browserPosition: Vector3;

        /**
         * The renderers world transform
         */
        readonly worldTransform: Transform;

        /**
         * The renderers local transform
         */
        readonly transform: Transform;

        /**
         * Performs initialization routines on this renderer.
         * @param jsonConfiguration The JSON configuration to load from.
         */
        initialize( jsonConfiguration: any ): void;

        /**
         * Gets the current average frames per second being rendered.
         */
        getCurrentAverageFPS(): number;

        /**
         * Sets the frame rate to be used by this renderer.
         * @param frameRate The frame rate to be used.
         */
        setFrameRate( frameRate: number ): void;

        /**
         * Generates a new internal texture to be rendered to. 
         * It then leverages Texture to wrap this into a new Texture
         * instance and returns the same as a ITexture interfaced object.
         * @param renderable Indicates whether the canvas is renderable or not.
         * @param scaleMode The scale mode used when scaling the renderer.
         * @param resolution The resolution of the renderer.
         * @returns The generated texture.
         */
        generateTexture( renderable: IDisplayObject, scaleMode: number, resolution: number ): ITexture;

        /**
         * Destroys the texture data in the given asset.
         * @param asset The texture asset to be destroyed.
         */
        destroyTextureAsset( asset: Asset ): void;

        /**
         * Helper function that creates a base texture from a named mapping (dictionary) of textures.
         * This is useful when the Texture instance reference exists in a dictionary of uniquely named
         * textures such as that used for RenderTextures. TilingSprites use this when a tiling version 
         * of a sprite is needed that also has a requirement of being from a generated texture base.
         * @param textureName the string name of the texture as it appears in the Texture map namedTextures
         */
        textureFromName( textureName: string ): ITexture;

        /**
         * Creates a sprite that will contain a texture from the TextureCache based on the frameId
         * The frame ids are created when a Texture packer file has been loaded
         * Used by SpriteComponent, TilingSpriteComponent, SpriteSheet and other Texture methods
         * @param frameId {string} - The ID of the frame to take the texture from
         * @param suppressError {boolean} - Suppresses any errors which may occur
         * @returns {ITexture} - The new Texture
         */
        textureFromFrame( frameId: string, suppressError?: boolean ): ITexture;

        /**
         * Creates a texture from a Base-64 data stream
         * Used by AssetMgr, SpineAnimation, PreloadJS and basic texture loading
         * @param data {string} - The Base-64 data stream
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new Texture
         */
        textureFromImageData( data: string, id: string ): ITexture;

        /**
         * Creates a texture from an image element
         * Used by PreloadJS and basic texture loading
         * @param img {HTMLImageElement} - The image the texture is created from
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new Texture
         */
        textureFromImageElement( img: HTMLImageElement, id: string ): ITexture;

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
        textureFromImageElementExtended( img: ITexture, id: string, frame?: number[], origin?: number[], trim?: number[], rotate?: boolean ): ITexture;

        /**
         * Adds a sprite sheet to the texture caches.
         * Used by AssetMgr, PreloadJS and asset collection loading
         * @param id {string} - id to cache the sprite sheet under
         * @param jsonData {any} - The JSON definition of the sprite sheet
         * @returns The list of frame IDs in the sprite sheet
         */
        addSpriteSheet( id: string, jsonData: any ): string[];

        /**
         * Loads a spine sequence using the given data.
         * @param key The asset key.
         * @param assetData The asset data.
         * @returns The asset for the spine sequence.
         */
        loadSpineSequence( key: string, assetData: any ): Zen.Asset;

        /**
         * Loads a bitmapped font using the given data.
         * @param key The asset key.
         * @param fontXml The asset data.
         * @returns The asset for the bitmap font
         */
        loadBitmapFont( key: string, fontXml: string ): Zen.Asset;

        /**
         * Returns a particle emitter created by the renderer.
         * @param container The container to attach the particle emitter to.
         * @param configurationData The particle emitter configuration data.
         */
        getParticleEmitter( container: IContainerObject, configurationData: ParticleEmitterComponentConfig ): IParticleEmitter;

        /**
         * Creates and returns an adapter-specific level container.
         */
        getLevelContainer(): ILevelContainer;

        /**
         * Creates and returns an adapter-specific container.
         */
        getContainer(): IContainerObject;

        /**
         * Creates a clipping object given the provided shape data.
         * @param shape The shape to create the clipping object from.
         */
        getClippingObject( shape: IShape ): IClippingObject;

        /**
         * Creates and returns the renderer-specific adapter object.
         * @param typeName The type name of the adapter object to retrieve.
         */
        createAdapterObject<T>( typeName: string, ...params: any[] ): T;

        /**
         * Gets whether the underlying spine system auto updates.
         */
        getSpineGlobalAutoUpdate(): boolean;

        /**
         * Sets whether the underlying spine system auto-updates or not.
         * @param value Whether the underlying spine system auto-updates or not.
         */
        setSpineGlobalAutoUpdate( value: boolean ): void;

        /**
         * Converts adapter-specific blend mode number to human-readable string.
         * @param mode The numeric mode to convert to string.
         */
        numericBlendModeToString( mode: number ): string;

        /**
         * Converts human-readable string to adapter-specific blend mode number.
         * @param mode The string mode to convert to number.
         */
        stringBlendModeToNumber( mode: string ): number;

        /**
         * Resizes the canvas used by this renderer to the specified width and height.
         * @param width The new width of the canvas used by this renderer.
         * @param height The new height of the canvas used by this renderer.
         */
        resize( width: number, height: number ): boolean;

        /**
         * Erases the this renderer and fills with a color.
         * @param clearColor The color to fill this renderer with.
         */
        clear( clearColor: number ): void;

        /**
         * Renders the provided object to this renderer's view.
         * @param displayObject The IDisplayObject to be rendered.
         */
        render( displayObject?: IDisplayObject ): void;

        /**
         * Binds the events to the display object.
         * @param object The display object to bind the event to.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        bindInteractionEventToObject( object: IDisplayObject, name: string, fn: Function, callerContext: any ): void;

        /**
         * Unbinds the events from the display object.
         * @param object The display object to unbind the event from.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        unbindInteractionEventFromObject( object: IDisplayObject, name: string, fn: Function, callerContext: any ): void;

        /**
         * Unbinds all interaction events from this object.
         * @param object The display object to unbind all event from.
         */
        unbindAllInteractionEventsFromObject( object: IDisplayObject ): void;
    }
}