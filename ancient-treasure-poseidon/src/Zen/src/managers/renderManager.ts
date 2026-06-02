module Zen {

    /**
     * Manages a set of renderers for Zen. By default there are two renderers; one for the game world and one for
     * the UI. More may by added at a later time.
     */
    export class RenderManager {

        private static _factory: IRendererFactory;
        private static _isInitialized: boolean = false;
        private static _worldRenderer: IRenderer;
        private static _movingFrameRateAverageCount: number = 0;
        private static _averageFrameRateDecay: number = 0;
        private static _currentAverageFrameRate: number = 0;
        private static _currentDecayedAverageFrameRate: number = 0.0;

        /**
         * Creates a new instance of a render manager. Marked as private to enforce singleton pattern.
         */
        private constructor() {
        }

        /**
         * Registers the provided factory with this render manager. Only one renderer
         * factory may be registered.
         * @param factory {IRendererFactory} - The factory to be registered.
         */
        public static registerFactory( factory: IRendererFactory ): void {
            if ( !Utilities.exists( RenderManager._factory ) ) {
                RenderManager._factory = factory;
            } else {
                throw new Error( "Only one renderer factory may be registered at once." );
            }
        }

        /**
         * Performs startup routines on this render manager, which includes creating and
         * starting up the renderer.
         */
        public static startup(): void {
            RenderManager._worldRenderer = RenderManager._factory.getRenderer();
            if ( !Utilities.exists( RenderManager._worldRenderer ) ) {
                throw new Error( "RenderManager::startup() - No renderer has been created!" );
            }
        }

        /**
         * Performs initialization routines on this render manager.
         * @param gameConfig {IGameConfig} - The game configuration to be used during initialization.
         */
        public static initialize( gameConfig: IGameConfig ): void {
            if ( RenderManager._worldRenderer === undefined ) {
                throw new Error( "No renderer has been defined!" );
            }

            RenderManager._worldRenderer.initialize( Engine.game.jsonConfiguration );
            let isIOS: boolean = DeviceCapabilities.detectedOperatingSystem === OperatingSystem.IOS;

            // TODO: Move this to a browser handler
            if ( isIOS ) {

                // change the vieport to not allow auto resizing the viewport for split screen device feature
                let metas = document.getElementsByName( "viewport" );
                let metaElem: HTMLMetaElement;
                if ( metas && metas.length > 0 ) {
                    metaElem = metas[0] as HTMLMetaElement;
                }
                if ( !metaElem ) {
                    metaElem = document.createElement( "meta" );
                    metaElem.name = "viewport";
                    document.getElementsByTagName( "head" )[0].appendChild( metaElem );
                }
                if ( metaElem ) {
                    if ( metaElem.content.search( "shrink-to-fit" ) < 0 ) {
                        metaElem.content += ",shrink-to-fit=no";
                    }
                }
            }

            // Set the shared framerate within the underlying system.
            RenderManager._worldRenderer.setFrameRate( gameConfig.frameRate );

            RenderManager._isInitialized = true;
        }

        /**
         * Updates all renderers in this manager.
         * @param dt {number} - The delta time in milliseconds since the last frame.
         */
        public static update( dt: number ): void {
            if ( !RenderManager._isInitialized ) {
                return;
            }
            RenderManager._worldRenderer.render();
        }

        /**
         * Destroys all renderers.
         */
        public static destroy(): void {
            RenderManager._worldRenderer.destroy();
        }

        /**
         * Gets the width of this renderer.
         * @returns {number} - The width of this renderer.
         */
        public static getWidth(): number {
            return RenderManager._worldRenderer.width;
        }

        /**
         * Gets the height of this renderer.
         * @returns {number} - The height of this renderer.
         */
        public static getHeight(): number {
            return RenderManager._worldRenderer.height;
        }

        /**
         * Gets the browser position of this renderer.
         * @returns {Vector3} The browser position of this renderer.
         */
        public static getBrowserPosition(): Vector3 {
            return RenderManager._worldRenderer.browserPosition;
        }

        /**
         * Gets the world transform of this renderer.
         * @returns {Transform} The world transform of this renderer.
         */
        public static getWorldTransform(): Transform {
            return RenderManager._worldRenderer.worldTransform;
        }

        /**
         * Gets the local transform of this renderer.
         * @returns {Transform} - The local transform of this renderer.
         */
        public static getTransform(): Transform {
            return RenderManager._worldRenderer.transform;
        }

        /**
         * Retrieves the world renderer.
         * @returns {IRenderer} The renderer retrieved.
         */
        public static getRenderer(): IRenderer {
            return RenderManager._worldRenderer;
        }

        /**
         * Gets whether the underlying spine system auto updates.
         */
        public static getSpineGlobalAutoUpdate(): boolean {
            return RenderManager._worldRenderer.getSpineGlobalAutoUpdate();
        }

        /**
         * Sets whether the underlying spine system auto-updates or not.
         * @param value Whether the underlying spine system auto-updates or not.
         */
        public static setSpineGlobalAutoUpdate( value: boolean ): void {
            RenderManager._worldRenderer.setSpineGlobalAutoUpdate( value );
        }

        /**
         * Resizes the world Renderer.
         * @param windowWidth {number} The width of the window.
         * @param windowHeight {number} The height of the window.
         * @returns {IRenderer} Returns true if a resize was performed; otherwise false.
         */
        public static resize( windowWidth: number, windowHeight: number ): boolean {
            if ( RenderManager._worldRenderer === undefined ) {
                return false;
            }

            if ( RenderManager._isInitialized ) {
                return RenderManager.resizeInternal( windowWidth, windowHeight );
            }
            return false;
        }

        /**
         * Creates and returns the renderer-specific adapter object.
         * @param typeName The type name of the adapter object to retrieve.
         */
        public static createAdapterObject<T>( typeName: string, ...params: any[] ): T {
            return this.getRenderer().createAdapterObject<T>( typeName, ...params );
        }

        private static resizeInternal( windowWidth: number, windowHeight: number ): boolean {
            const viewport = Zen.DataManager.getValue<Padding>( Zen.ViewportData.VIEWPORT_OFFSETS );

            if ( viewport ) {
                windowWidth -= ( viewport.left + viewport.right );
                windowHeight -= ( viewport.top + viewport.bottom );

                RenderManager._worldRenderer.canvas.style.left = String( viewport.left ) + "px";
                RenderManager._worldRenderer.canvas.style.top = String( viewport.top ) + "px";
            } else {
                RenderManager._worldRenderer.canvas.style.left = "0px";
                RenderManager._worldRenderer.canvas.style.top = "0px";

            }

            // Resize the canvas.
            return RenderManager._worldRenderer.resize( windowWidth, windowHeight );
        }
    }
}