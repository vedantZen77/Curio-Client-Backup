module Zen {

    /**
     * Creates a pixi renderer.
     */
    export class PixiRendererFactory implements IRendererFactory {

        // Contained within this constrcutor is a shim for Pixi v4.  It is placed here to keep
        // it close to the pixi dependency and ensure it is only applied once.
        public constructor() {

            // PixiJS DevTools compatibility shim for v4
            // In v4, renderers are WebGLRenderer/CanvasRenderer, not Renderer
            // DevTools expects PIXI.Renderer to exist, so we alias it
            if ( typeof PIXI !== "undefined" ) {
                // Create PIXI.Renderer alias for v4 compatibility
                // Use WebGLRenderer as the base since it's the primary renderer type
                if ( PIXI.WebGLRenderer && !( PIXI as any ).Renderer ) {
                    ( PIXI as any ).Renderer = PIXI.WebGLRenderer;
                }

                // Expose renderer instances for DevTools detection
                // DevTools looks for renderers in various places, so we'll maintain a registry
                if ( !( window as any ).__PIXI_DEVTOOLS__ ) {
                    ( window as any ).__PIXI_DEVTOOLS__ = {
                        renderers: [],
                        applications: []
                    };
                }
            }

            // The Spine class uses the Factory Method design pattern to create new instances of
            // various Pixi objects.  This shim wraps a few of these methods so that new instances
            // can be registered with a context restore callback and correct internal issues.

            // The newGraphics method creates a PIXI.Graphics object
            if ( PIXI.spine.Spine.prototype.newGraphics ) {

                // Replace newGraphics with the shim
                PIXI.spine.Spine.prototype.newGraphics = PixiRendererFactory.wrapWithContextRestoreShim(
                    PIXI.spine.Spine.prototype.newGraphics,

                    // The context restore callback for a PIXI.Graphics
                    // Refer to PixiGraphicsObject for more details
                    ( instance: any, renderer: PixiRenderer ) => {
                        const uid = renderer.uniqueId;
                        if ( !isNaN( uid ) ) {
                            delete instance._webGL[uid];
                        }
                    }
                );
            }

            // The newMesh method creates a PIXI.mesh.SimpleMesh object
            if ( PIXI.spine.Spine.prototype.newMesh ) {

                // Replace newMesh with the shim
                PIXI.spine.Spine.prototype.newMesh = PixiRendererFactory.wrapWithContextRestoreShim(
                    PIXI.spine.Spine.prototype.newMesh,

                    // The context restore callback for a PIXI.mesh.SimpleMesh
                    // Refer to PixiNineSlicePlane for more details (they use the same base class)
                    ( instance: any, renderer: PixiRenderer ) => {
                        const uid = renderer.uniqueId;
                        if ( !isNaN( uid ) ) {
                            delete instance._glDatas[uid];
                        }
                    }
                );
            }
        }

        /**
         * A helper method to take a Factory Method and yield a new Factory Method in which the
         * original is called internally, and the resulting instance is registered with the
         * renderer's context changed signal in order to apply some corrective logic on that instance.
         * Additionally, that instance's destroy is shimmed in order to remove the registration.
         * @param originalFactoryMethod The Factory Method which will be wrapped by the shim.
         * @param contextRestoreCallback What operation(s) to perform when a renderer's context
         *      restore occurs.
         */
        private static wrapWithContextRestoreShim<T extends IDestroyable>(
            originalFactoryMethod: ( ...params: any[] ) => T,
            contextRestoreCallback: ( instance: T, renderer: PixiRenderer ) => void
        ): ( ...params: any[] ) => T {

            // Returns the shim method to act as the original plus some injected logic
            return ( ...args: any[] ) => {

                // Create some instance using the same parameters passed in
                const instance = originalFactoryMethod.apply( this, args );

                // Pixi doesn't provide static access to the renderer, so we'll use the Zen wrapper
                const renderer = Zen.RenderManager.getRenderer();

                // This check is not strictly needed, but its a sanity-check and it'll narrow the
                // type within the conditional block to PixiRenderer
                if ( renderer instanceof PixiRenderer ) {

                    // Register this new instance for context restores
                    // NOTE: First bind parameter is for 'this' within callback; just coincidentally
                    // same name as 2nd parameter
                    renderer.subscribeToContextChanged( instance, contextRestoreCallback.bind( renderer, instance ) );

                    // Save the original destroy method to be shimmed below
                    const originalDestroy = instance.destroy;

                    // Shim this specific instance's destroy with one that will cleanup the context
                    // restore registration
                    instance.destroy = () => {
                        renderer.unsubscribeFromContextChanged( instance );

                        originalDestroy.call( instance );
                    };
                }

                // Return the modified instance
                return instance;
            };
        }

        /**
         * Gets a collection of renderers which are loaded by this factory from the
         * provided configuration.
         */
        public getRenderer(): IRenderer {
            return new PixiRenderer();
        }
    }

    // Auto-register the factory.
    RenderManager.registerFactory( new PixiRendererFactory() );
}