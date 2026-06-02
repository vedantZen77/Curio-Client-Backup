module Zen {

    /**
     * Class providing the update handler and name reference to an alreadt configured and named
     * RenderTexture.  By adding this behavior to a GameObject the texture named in the "textureName" 
     * attribute will render the owning displayable object to itself once each update cycle.
     */
    export class PixiRenderToTextureBehavior extends Zen.BaseBehavior {

        /**
         * The name of the RenderTexture to be used as a key to the named ITexture 
         * configured in the renderer configuration.
         */
        public textureName: string;

        /**
         * Returns a new RenderToTextureBehavior behavior instance. It should be attached to a GameObject
         * for proper use.
         * @param config
         */
        public constructor( config: PixiRenderToTextureBehaviorConfig ) {
            super( config );

            this.textureName = config.textureName;
            if ( this.textureName === undefined || this.textureName === "" ) {
                throw new Error( "PixiRenderToTextureBehavior requires textureName to be defined." );
            }
        }

        /**
         * Performs initialization and validation routines on this behavior.
         * @param owningComponent The component this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owningComponent: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owningComponent, components, behaviors );

            if ( !( this.owner instanceof Zen.GameObject ) ) {
                throw new Error( "Cannot link PixiRenderTexture to anything other than a GameObject." );
            }
        }

        /**
         * Renders the owning GameObject entity (owner) to the RenderTexture referenced in the textureName
         * attribute of this class.
         * @param dt delta time in seconds
         */
        public update( dt: number ): void {
            if ( PixiTexture.namedTextures[this.textureName] ) {
                ( PixiTexture.namedTextures[this.textureName] as PixiRenderTexture ).render( this.owner as GameObject );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new PixiRenderToTextureBehavior( this._config as PixiRenderToTextureBehaviorConfig );
        }
    }
}