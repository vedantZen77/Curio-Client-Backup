module Zen {

    /**
     * The adapter level renderer for PIXI.js.
     * used by the RendererManager as an adapter into PIXI.WebGLRenderer | PIXI.CanvasRenderer
     */
    export class PixiRenderer extends BaseRenderer {

        private _pixiRenderer: PIXI.WebGLRenderer | PIXI.CanvasRenderer;

        private _onContextChangedSignal: BaseSignal;

        // This is a temporary collection of references; it will be set to undefined after initialization.
        private _renderTextures: IRenderTexture[] = [];

        private _movingFrameRateAverageCount: number = 0;
        private _currentAverageFrameRate: number = 0;

        /**
         * Creates a new instance of a Pixi renderer.
         * @param config The configuration to be used during the creation of this renderer.
         */
        public constructor() {

            super();

            // Create the internal root object.
            this._stage = new PixiContainerObject();
            this._stage.name = "rendererRoot_" + this._name;
            this._stage.renderer = this;
        }

        /**
         * Returns background color of this renderer
         */
        public get backgroundColor(): Color {
            if ( this._isInitialized ) {
                return Color.fromNumber( ( this._internalRenderer as PIXI.SystemRenderer ).backgroundColor );
            }
            return undefined;
        }

        /**
         * Sets the background color of this renderer.
         * @param color The color of the background to be set.
         */
        public set backgroundColor( color: Color ) {
            if ( this._isInitialized ) {
                ( this._internalRenderer as PIXI.SystemRenderer ).backgroundColor = color.toNumber();
            }
        }

        /**
         * Returns whether this renderer should clear before rendering.
         */
        public get clearBeforeRender(): boolean {
            if ( this._isInitialized ) {
                return this._internalRenderer.clearBeforeRender;
            }
            return undefined;
        }

        /**
         * Sets whether this renderer should clear before rendering.
         * @param value Whether the renderer should clear before rendering.
         */
        public set clearBeforeRender( value: boolean ) {
            if ( this._isInitialized ) {
                this._internalRenderer.clearBeforeRender = value;
            }
        }

        /**
         * Returns whether the drawing buffer is retained after rendering.
         */
        public get preserveDrawingBuffer(): boolean {
            if ( this._isInitialized ) {
                return this._internalRenderer.preserveDrawingBuffer;
            } else {
                return undefined;
            }
        }

        /**
         * Sets whether the buffer is retained after rendering.
         * @param value Affects whether or not the contents of the stencil buffer is retained after rendering.
         */
        public set preserveDrawingBuffer( value: boolean ) {
            if ( this._isInitialized ) {
                this._internalRenderer.preserveDrawingBuffer = value;
            }
        }

        /**
         * Object collection of blend modes that are useful to this renderer.
         */
        public get blendModes(): any {
            if ( this._isInitialized ) {
                return this._internalRenderer.blendModes;
            }
            return undefined;
        }

        /**
         * Returns whether the canvas is transparent or not
         */
        public get transparent(): boolean {
            if ( this._isInitialized ) {
                return this._internalRenderer.transparent;
            } else {
                return undefined;
            }
        }

        /**
         * Sets whether the canvas used in this renderer is transparent or not.
         * @param value whether the canvas used in this renderer is transparent or not.
         */
        public set transparent( value: boolean ) {
            if ( this._isInitialized ) {
                this._internalRenderer.transparent = value;
            }
        }

        /**
         * Returns whether or not coordinates are rounded to the nearest pixel or not.
         */
        public get roundPixels(): boolean {
            if ( this._isInitialized ) {
                return this._internalRenderer.roundPixels;
            }
            return undefined;
        }

        /**
         * If set to true, Math.floor() to x and y position values for objects rendered to this canvas will be applied
         * stopping pixel level interpolation. All pixel location values will be treated as integers. Handy for crisp art
         * and speed on legacy devices.
         * @param value Whether rounded pixels are used.
         */
        public set roundPixels( value: boolean ) {
            if ( this._isInitialized ) {
                this._internalRenderer.roundPixels = value;
            }
        }

        /**
         * Returns the resolution of the canvas
         */
        public get resolution(): number {
            if ( this._isInitialized ) {
                return this._internalRenderer.resolution;
            }
            return undefined;
        }

        /**
         * Sets the resolution of the canvas
         * @param bool: The resolution to be set to
         */
        public set resolution( res: number ) {
            if ( this._isInitialized ) {
                this._internalRenderer.resolution = res;
            }
        }

        /**
         * A Pixi-specific utility to query the version of the dependency.  This is valuable to determine
         * support for certain internal details between Pixi v4 and Pixi v5.
         */
        public get version(): string {
            return PIXI.VERSION;
        }

        /**
         * A Pixi-specific utility to query the internal context ID when using WebGL.  This is valuable to
         * properly resolve the WebGL context restore glitch issue.  If the renderer has not been
         * initialized or is using Canvas then NaN is returned.
         */
        public get uniqueId(): number {
            if ( Utilities.exists( this._pixiRenderer ) && this._pixiRenderer instanceof PIXI.WebGLRenderer ) {
                return this._pixiRenderer.CONTEXT_UID;
            }
            return Number.NaN;
        }

        /**
         * Performs initialization routines on this renderer.
         * @param jsonConfiguration The JSON configuration to load from.
         */
        public initialize( jsonConfiguration: any ): void {
            // Create the config object.

            if ( Utilities.exists( jsonConfiguration.renderers.pixi ) ) {
                this._config = new PixiRendererConfig();

                // TODO: Should only be one of these in config.
                this._config.populateFromJson( jsonConfiguration.renderers.pixi[0] );
            }

            let config: PixiRendererConfig = this._config as PixiRendererConfig;
            if ( config === undefined ) {
                throw new Error( "No configuration is present in this pixi renderer during intialization." );
            }

            Zen.Message.postPriority( Zen.RendererMessage.ON_CONFIGURE_RENDERER, config );

            // Setup render textures.
            if ( config.renderTextures ) {
                for ( let cfg of config.renderTextures ) {

                    let renderTexture: PixiRenderTexture = new PixiRenderTexture( cfg.size.x, cfg.size.y, this );
                    this._renderTextures.push( renderTexture );

                    // It is assumed here that an overwriting is meant to occur if a named texture already exists.
                    PixiTexture.namedTextures[cfg.name] = renderTexture;

                }
            }

            let backgroundColor: Color;
            if ( config.backgroundColor !== undefined ) {
                backgroundColor = Color.fromString( config.backgroundColor );
            } else {
                backgroundColor = Color.transparent;
            }

            // Pixi options construction
            let options: PIXI.RendererOptions = {
                antialias: config.antiAlias,
                autoResize: config.autoResize,
                backgroundColor: backgroundColor.toNumber(),
                preserveDrawingBuffer: config.preserveDrawingBuffer,
                transparent: config.transparent
            };

            let devicePixelResolution = window.devicePixelRatio ? window.devicePixelRatio : 1;
            if ( Engine.game.gameConfig.useDevicePixelResolution ) {
                options.resolution = devicePixelResolution;
                if ( Engine.game.gameConfig.limitMaximumPixelResolution ) {

                    // Limit the mobile pixel resolution to maximum value in config in the event of very high DPI device.
                    if ( options.resolution > Engine.game.gameConfig.maximumPixelResolution ) {
                        options.resolution = Engine.game.gameConfig.maximumPixelResolution;
                    }
                }
            } else {
                options.resolution = 1;
            }

            let hasCanvas = false;
            if ( config.elementName !== undefined ) {
                // If this is iOS then add the touch Action to prevent being able to scroll out.
                let canvas = document.getElementById( config.elementName ) as HTMLCanvasElement;
                if ( DeviceCapabilities.detectedOperatingSystem === OperatingSystem.IOS ) {
                    canvas.style.touchAction = "none";
                }

                // Set up the main canvasRenderer as a property of _renderer with a key of _mainName value ("game" or the game name)
                if ( canvas ) {
                    options.view = canvas;
                    hasCanvas = true;
                }
            }

            let forceCanvas: boolean = config.rendererType === PixiRendererType.CANVAS_2D;
            this._autoResize = this.config.autoResize;

            // Create the internal renderer.
            this._internalRenderer = PIXI.autoDetectRenderer( config.width, config.height, options, forceCanvas );

            this._pixiRenderer = this._internalRenderer as PIXI.WebGLRenderer;
            if ( this._internalRenderer !== undefined ) {
                this._isInitialized = true;
                this._internalRenderer.autoResize = this._autoResize;

                // Makes pointerMove only register when actually over a control.
                this._pixiRenderer.plugins.interaction.moveWhenInside = true;
            }

            this._canvas = ( this._internalRenderer as PIXI.SystemRenderer ).view;
            if ( !hasCanvas ) {
                document.body.appendChild( this._canvas );
            }

            // Call initialize on any renderTextures associated with this renderer
            for ( let texture of this._renderTextures ) {
                texture.initialize();
            }

            // Initialize spine
            PixiSpineAnimation.globalAutoUpdate = Engine.game.gameConfig.getConfigSetting<boolean>( "spineGlobalAutoUpdate", false );

            // When using WebGL, listen for context restores to recover properly
            if ( this._pixiRenderer instanceof PIXI.WebGLRenderer ) {
                this._pixiRenderer.on( "context", this.handleContextChanged, this );
            }

            // Register adapter object factories.
            this.registerFactories();

            super.initialize( jsonConfiguration );
        }

        /**
         * Subscribes a function which will be triggered via callback if a context restore occurs.
         * A context restore is only possible when using WebGL, but registering for Canvas is safe
         * and will simply never trigger the callback.
         * @param listener The object which is listening for the event.
         * @param callback The function that will be called when the event occurs.  The callback is passed an
         *      instance of this renderer.
         */
        public subscribeToContextChanged( listener: ISignalListener, callback: ( renderer: this ) => void ): void {
            if ( this._onContextChangedSignal === undefined ) {
                this._onContextChangedSignal = new BaseSignal();
            }
            this._onContextChangedSignal.registerListener( listener, callback );
        }

        /**
         * Unsubscribes a listener which was previously subscribed to the context restore event.
         * @param listener The object which was listening for the event.
         */
        public unsubscribeFromContextChanged( listener: ISignalListener ): void {
            if ( this._onContextChangedSignal === undefined ) {
                return;
            }
            this._onContextChangedSignal.unregisterListener( listener );
        }

        /**
         * Indicates whether the provided listener is listening for the context restore event.
         * @param parent The object whose listening status should be checked.
         * @returns True if the provided object is listening to this event, otherwise false.
         */
        public isListeningForContextChanged( parent: ISignalListener ): boolean {
            if ( this._onContextChangedSignal === undefined ) {
                return false;
            }
            return this._onContextChangedSignal.isListening( parent );
        }

        /**
         * Gets the current average frames per second being rendered.
         */
        public getCurrentAverageFPS(): number {
            this._movingFrameRateAverageCount++;
            this._currentAverageFrameRate +=
                ( PIXI.ticker.shared.FPS ) + this._currentAverageFrameRate / this._movingFrameRateAverageCount;
            return this._currentAverageFrameRate;
        }

        /**
         * Sets the frame rate to be used by this renderer.
         * @param frameRate The frame rate to be used.
         */
        public setFrameRate( frameRate: number ): void {

            // make sure we tell pixi that the animations and particle effects run at our fixed fps as well.
            // if we want a different framerate for movie clip and effects, we set the speed of each of these components
            // as a scaled factor of this ticker speed.  for example, if our game runs at 30fps fixed, and we want
            // a movie clip to run at 15fps we'd need to set the movie clip component speed to 0.5.
            // This would be half of our target 30 fixed fps.
            PIXI.ticker.shared.minFPS = frameRate;
            PIXI.ticker.shared.speed = frameRate / ( PIXI.settings.TARGET_FPMS * 1000.0 );
        }

        /**
         * Assigns a new PIXI.Texture to ._pixiTexture (getter is .internalTexture) representing
         * the renderable object renderable after being rendered to this renderer as it would appear if rendered
         * to the screen by the renderer. It then leverages Texture to wrap this into a new Texture
         * instance and returns the same as a ITexture interfaced object.
         * @param renderable Indicates whether the canvas is renderable or not.
         * @param scaleMode The scale mode used when scaling the renderer.
         * @param resolution The resolution of the renderer.
         * @returns The generated texture.
         */
        public generateTexture( renderable: IDisplayObject, scaleMode: number, resolution: number ): ITexture {
            if ( this._isInitialized ) {
                let gen: PIXI.SystemRenderer = this._internalRenderer as PIXI.SystemRenderer;
                if ( typeof ( gen as any ).generateTexture !== "undefined" ) {

                    // Using type 'any' due to source possibly being compiled with a version of PIXI without generateTexture
                    this._internalTexture = ( gen as any ).generateTexture( renderable.internalData, scaleMode, resolution );

                    // Return a Zen texture from our internal pixi texture
                    return PixiTexture.fromRenderer( this );
                } else {
                    zenDiagnostics.error( "ERROR: This version of PIXI does not support canvasRenderer.generateTexture() " +
                        "through PIXI.SystemRenderer - aborting operation." );
                    return undefined;
                }
            } else {
                zenDiagnostics.error( "CanvasRenderer has no valid WebGL or 2D context. Operation ignored" );
                return undefined;
            }
        }

        /**
         * Destroys the texture data in the given asset.
         * @param asset The texture asset to be destroyed.
         */
        public destroyTextureAsset( asset: Asset ): void {
            let texture: PixiTexture = ( asset.assetData as PixiTexture );
            if ( Utilities.exists( texture ) ) {
                texture.destroy();
            }
        }

        /**
         * Helper function that creates a sprite that will contain a texture from the PixiTextureCache based on the frameId
         * The frame ids are created when a PixiTexture packer file has been loaded
         * Used by SpriteComponent, TilingSpriteComponent, SpriteSheet and other PixiTexture methods
         * @param frameId {string} - The ID of the frame to take the texture from
         * @param suppressError {boolean} - Suppresses any errors which may occur
         * @returns {ITexture} - The new PixiTexture
         */
        public textureFromFrame( frameId: string, suppressError?: boolean ): ITexture {
            return PixiTexture.fromFrame( frameId, suppressError );
        }

        /**
         * Creates a texture from a Base-64 data stream
         * Used by AssetMgr, SpineAnimation, PreloadJS and basic texture loading
         * @param data {string} - The Base-64 data stream
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new PixiTexture
         */
        public textureFromImageData( data: string, id: string ): ITexture {
            return PixiTexture.fromImageData( data, id );
        }

        /**
         * Creates a texture from an image element
         * Used by PreloadJS and basic texture loading
         * @param img {HTMLImageElement} - The image the texture is created from
         * @param id {string} - The id that the texture will be stored against.
         * @returns {ITexture} - The new PixiTexture
         */
        public textureFromImageElement( img: HTMLImageElement, id: string ): ITexture {
            return PixiTexture.fromImageElement( img, id );
        }

        /**
         * Creates a texture from an image element
         * Used by SpineAnimation, PreloadJS and basic texture loading
         * @param img {ITexture} - The image the texture is created from.
         * @param id {string} - The id that the texture will be stored against.
         * @param frame {number[]} - The frame co-ordinates to use.
         * @param origin {number[]} - Defines a rectangle for the area of the original texture.
         * @param trim {number[]} - Defines a rectangle of trimming from the original texture.
         * @param rotate {boolean} - Indicates how the texture was rotated by texture packer.
         * @returns {Texture} - The new PixiTexture
         */
        public textureFromImageElementExtended( img: ITexture, id: string, frame?: number[], origin?: number[], trim?: number[], rotate?: boolean ): ITexture {
            return PixiTexture.fromImageElementExtended( img, id, frame, origin, trim, rotate );
        }

        /**
         * Helper function that creates a base texture from a named mapping (dictionary) of textures.
         * This is useful when the Texture instance reference exists in a dictionary of uniquely named
         * textures such as that used for RenderTextures. TilingSprites use this when a tiling version
         * of a sprite is needed that also has a requirement of being from a generated texture base.
         * @param textureName the string name of the texture as it appears in the PixiTexture map namedTextures
         */
        public textureFromName( textureName: string ): ITexture {
            return PixiTexture.fromNamedTexture( textureName );
        }

        /**
         * Adds a sprite sheet to the PIXI and asset manager texture caches
         * Used by AssetMgr, PreloadJS and asset collection loading
         * @param id {string} - id to cache the sprite sheet under
         * @param jsonData {any} - The JSON definition of the sprite sheet
         * @returns The list of frame IDs in the sprite sheet
         */
        public addSpriteSheet( id: string, jsonData: any ): string[] {
            return PixiTexture.addSpriteSheet( id, jsonData );
        }

        /**
         * Loads a spine sequence using the given data.
         * @param key The asset key.
         * @param assetData The asset data.
         * @returns The asset for the spine sequence.
         */
        public loadSpineSequence( key: string, assetData: any ): Zen.Asset {
            return PixiSpineAnimation.loadSpineSequence( key, assetData );
        }

        /**
         * Loads a bitmapped font using the given data.
         * @param key The asset key.
         * @param fontXml The asset data.
         * @returns The asset for the bitmap font
         */
        public loadBitmapFont( key: string, fontXml: string ): Zen.Asset {
            return PixiBitmapTextElement.loadBitmapFont( key, fontXml );
        }

        /**
         * Returns a particle emitter created by the renderer.
         * @param container The container to attach the particle emitter to.
         * @param configurationData The particle emitter configuration data.
         */
        public getParticleEmitter( container: IContainerObject, configurationData: ParticleEmitterComponentConfig ): IParticleEmitter {
            return new PixiParticleEmitter( container, configurationData.artJson, configurationData.configJson );
        }

        /**
         * Creates and returns an adapter-specific level container.
         */
        public getLevelContainer(): ILevelContainer {
            return new PixiLevelContainer();
        }

        /**
         * Creates and returns an adapter-specific container.
         */
        public getContainer(): IContainerObject {
            return new PixiContainerObject();
        }

        /**
         * Creates a clipping object given the provided shape data.
         * @param shape The shape to create the clipping object from.
         */
        public getClippingObject( shape: IShape ): IClippingObject {
            return new PixiClippingObject( shape );
        }

        /**
         * Resizes the canvas used by this renderer to the specified width and height.
         * @param width The new width of the canvas used by this renderer.
         * @param height The new height of the canvas used by this renderer.
         */
        public resize( width: number, height: number ): boolean {
            if ( this._isInitialized ) {
                let res = this._internalRenderer.resolution;
                let needsResize: boolean = ( ( this._internalRenderer.width !== ( width * res ) ) || ( this._internalRenderer.height !== ( height * res ) ) );

                this._internalRenderer.resize( width, height );
                super.resize( width, height );
                return needsResize;
            }
            return false;
        }

        /**
         * Renders the provided object to this renderer's view. If not object is provided, the stage is rendered instead.
         * @param displayObject The IDisplayObject to be rendered. If not provided, the stage is rendered instead.
         */
        public render( displayObject?: IDisplayObject ): void {
            if ( this._isInitialized ) {
                super.render( displayObject );
                if ( displayObject === undefined ) {
                    this._pixiRenderer.render( this.stage.internalData as PIXI.DisplayObject );
                } else {
                    this._pixiRenderer.render( displayObject.internalData as PIXI.DisplayObject );
                }
            }
        }

        /**
         * Gets whether the underlying spine system auto updates.
         */
        public getSpineGlobalAutoUpdate(): boolean {
            return PixiSpineAnimation.globalAutoUpdate;
        }

        /**
         * Sets whether the underlying spine system auto-updates or not.
         * @param value Whether the underlying spine system auto-updates or not.
         */
        public setSpineGlobalAutoUpdate( value: boolean ): void {
            PixiSpineAnimation.globalAutoUpdate = value;
        }

        /**
         * Converts adapter-specific blend mode number to human-readable string.
         * @param mode The numeric mode to convert to string.
         */
        public numericBlendModeToString( mode: number ): string {
            return PixiBlendModeUtilities.getString( mode );
        }

        /**
         * Converts human-readable string to adapter-specific blend mode number.
         * @param mode The string mode to convert to number.
         */
        public stringBlendModeToNumber( mode: string ): number {
            return PixiBlendModeUtilities.getBlendMode( mode ) as number;
        }

        /**
         * Erases the this renderer and fills with a color.
         * @param clearColor The color to fill this renderer with.
         */
        public clear( clearColor?: number ): void {
            if ( this._isInitialized ) {
                if ( typeof ( this._internalRenderer as any ).clear !== "undefined" ) {
                    ( this._internalRenderer as any ).clear( clearColor );
                } else {
                    zenDiagnostics.warn( "The version of PIXI.js does not support renderer clear(clr).  clear operation ignored." );

                    // TODO: in this case do things the old fashiuoned way, remove any scenegraph and fill the renderer
                    // up with a .width x .height rectangle of clearColor pixels (or none if clearColor is undefined)
                }
            } else {
                zenDiagnostics.warn( "Attempt to call clear(clr) on a nonexistent renderer." );
            }
        }

        /**
         * Performs pre-update logic on this renderer. Called once before the first update loop.
         */
        public preupdate(): void {
        }

        /**
         * Destroys this renderer, releasing all resources held by it. If renderable textures were generated, they are also destroyed.
         */
        public destroy(): void {
            if ( this._isInitialized ) {
                if ( this._pixiRenderer instanceof PIXI.WebGLRenderer ) {
                    this._pixiRenderer.off( "context", this.handleContextChanged, this );
                }
                this._pixiRenderer = undefined;
                if ( this._onContextChangedSignal ) {
                    this._onContextChangedSignal.destroy();
                }
                this._onContextChangedSignal = undefined;
                if ( this._internalTexture ) {
                    this._internalTexture.destroy( false );
                }
                this._internalTexture = undefined;
                if ( this._internalRenderer ) {

                    // Below removes the DOM element also.
                    this._internalRenderer.destroy( true );
                }
                this._internalRenderer = undefined;
                this._isInitialized = false;
            }
        }

        /**
         * Binds the events to the display object.
         * @param object The display object to bind the event to.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        public bindInteractionEventToObject( object: IDisplayObject, name: string, fn: Function, callerContext: any ): void {

            // Setup the pixi object for user interactivity.
            if ( !object.internalData.interactive ) {
                object.internalData.interactive = true;
            }
            object.internalData.on( name, fn, callerContext );
        }

        /**
         * Unbinds the events from the display object.
         * @param object The display object to unbind the event from.
         * @param name Name of the event.
         * @param fn Callback for event.
         * @param callerContext Context of caller.
         */
        public unbindInteractionEventFromObject( object: IDisplayObject, name: string, fn: Function, callerContext: any ): void {

            // Remove user interactivity from the pixi sprite.
            if ( !object.internalData.interactive ) {
                object.internalData.interactive = false;
            }
            object.internalData.off( name, fn, callerContext );
        }

        /**
         * Unbinds all interaction events from this object.
         * @param object The display object to unbind all event from.
         */
        public unbindAllInteractionEventsFromObject( object: IDisplayObject ): void {

            if ( Utilities.exists( object.internalData ) ) {
                object.internalData.interactive = false;
                // TODO: this will only remove "accepted" names.  Calling removeAllListeners() without arguments should remove them all
                for ( let eventName of InteractionUtilities.interactionEventNames ) {
                    object.internalData.removeAllListeners( eventName as PIXI.interaction.InteractionEventTypes );
                }
            }
        }

        /**
         * Callback which is invoked when the screen is resized and autoResize is set to true.
         */
        protected onAutoResizeChanged(): void {
            if ( this._internalRenderer !== undefined ) {
                this._internalRenderer.autoResize = this._autoResize;
                this._width = this._internalRenderer.width;
                this._height = this._internalRenderer.height;
            }
        }

        private registerFactories(): void {
            this.registerAdapterFactory( new PixiAnimatedSpriteFactory() );
            this.registerAdapterFactory( new PixiClippingObjectFactory() );
            this.registerAdapterFactory( new PixiGlowFilterFactory() );
            this.registerAdapterFactory( new PixiBloomFilterFactory() );
            this.registerAdapterFactory( new PixiBlurFilterFactory() );
            this.registerAdapterFactory( new PixiDisplacementFilterFactory() );
            this.registerAdapterFactory( new PixiGraphicsObjectFactory() );
            this.registerAdapterFactory( new PixiNineSlicePlaneFactory() );
            this.registerAdapterFactory( new PixiSpineAnimationFactory() );
            this.registerAdapterFactory( new PixiSpineEventHandlerFactory() );
            this.registerAdapterFactory( new PixiSpriteFactory() );
            this.registerAdapterFactory( new PixiBitmapTextElementFactory() );
            this.registerAdapterFactory( new PixiSystemTextElementFactory() );
            this.registerAdapterFactory( new PixiTextureFactory() );
            this.registerAdapterFactory( new PixiTilingSpriteFactory() );
            this.registerAdapterFactory( new PixiVideoClipFactory() );
        }

        private handleContextChanged(): void {
            this._onContextChangedSignal.emit( this );
        }
    }
}