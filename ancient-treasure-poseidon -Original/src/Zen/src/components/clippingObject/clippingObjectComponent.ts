module Zen {

    /**
     * Screen clipping object component.
     */
    export class ClippingObjectComponent extends BaseComponent {

        private _clippingObject: IClippingObject;
        private _mask: IShape;

        /**
         * Creates a new clipping object component.
         * @param config The configuration for this component.
         */
        public constructor( config: ClippingObjectComponentConfig ) {
            super( config );
        }

        /** Destroys this component. */
        public destroy(): void {
            // actual IClippingArea is destroyed in baseclass displayComponent
            super.destroy();
            this._clippingObject = undefined;
            this._mask = undefined;
        }

        /**
         * Performs initialization and linking routines on this component.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );
            this.gameObject.clippingAreaComponent = this;
            this._mask = ( this._config as ClippingObjectComponentConfig ).mask;
        }

        /**
         * Returns the clipping object adapter object.
         */
        public get clippingObject(): IClippingObject {
            return this._clippingObject;
        }

        /**
         * Gets the clipping object mask shape.
         */
        public get mask(): IShape {
            if ( this._clippingObject ) {
                return this._clippingObject.mask;
            } else {
                return this._mask;
            }
        }

        /**
         * Sets the clipping object mask shape.
         * @param value The shape to use for this clipping object.
         */
        public set mask( value: IShape ) {
            if ( this._clippingObject ) {
                this._clippingObject.mask = value;
            } else {
                this._mask = value;
            }
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            if ( !this.isLoaded ) {
                if ( this._mask !== undefined ) {
                    this._clippingObject = RenderManager.createAdapterObject<IClippingObject>( AdapterObjectType.CLIPPING_OBJECT, this._mask );
                    this.setDisplayObject( this._clippingObject );
                }
            }

            this._clippingObject.transform.copyFrom( this._config.transform );

            super.load();
        }

        /**
         * unloads everything built during load
         */
        public unload(): void {
            if ( this.isLoaded ) {
                if ( this._clippingObject ) {
                    this.gameObject.container.removeChild( this._clippingObject );
                    this._clippingObject.destroy();
                    this._clippingObject = undefined;
                    this._displayObject = undefined;
                }
                super.unload();
            }
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): ClippingObjectComponent {
            let cloneObj = new ClippingObjectComponent( this._config as ClippingObjectComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }
    }
}