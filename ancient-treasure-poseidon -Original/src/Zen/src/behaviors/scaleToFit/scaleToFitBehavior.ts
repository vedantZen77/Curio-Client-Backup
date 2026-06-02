module Zen {
    /**
     * Scales the display object it is added to so that it will fit within the described bounds from configuration.
     * It will translate and scale the text in such a way that it fits within the box.
     */
    export class ScaleToFitBehavior extends Zen.BaseBehavior {

        private _owner: IComponent;

        /**
         * the bounding box in the 2 dimensional space relative to the owning object this behavior is added.
         * Default: bounds object initialized to zeroes
         */
        public bounds: IDisplayBounds;

        /**
         * The vertical and horizontal alignment that should be followed when positioning an item within the bounds.
         */
        public align: IDisplayAlignment;

        /**
         * If set to true, ignore any alignment for this behavior and perform scale only.
         * Any alignment in the config will still be included in the config it will just be ignored
         * by the behavior (this way you can turn this on and off without having to retype alignment data).
         * Default: false
         */
        public scaleOnly: boolean = false;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ScaleToFitBehaviorConfig ) {
            super( config );
            this.bounds = config.bounds;
            this.align = config.align;
            this.scaleOnly = config.scaleOnly;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this.bounds = undefined;
            this._owner = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            if ( !( this.owner instanceof BaseComponent ) ) {
                throw new Error( "ScaleToFitBehavior: You may only attach this behavior [" + this.name +
                    "] to a valid BaseComponent-derived object" );
            }

            this._owner = ( this.owner as any ) as IComponent;
        }

        /**
         * Updates this behavior. Called automatically by the framework once every update cycle.
         * @param dt delta time in seconds since the last update call
         */
        public update( dt: number ): void {
            super.update( dt );
            let wScale = this.widthCheck();
            let hScale = this.heightCheck();
            let scale = Math.min( wScale, hScale );

            if ( scale !== this._owner.displayObject.transform.scale.x ) {
                if ( !this.scaleOnly ) {
                    this.updateAlignment( scale );
                }
                this._owner.displayObject.transform.scale.setValues( scale, scale, scale );
            }
        }

        /**
         * Translates the owning component within the constraints supplied in the bounds configuration parameter.
         * You may optionally pass a scale factor to be calculated into the result.
         * @param scale a number representing the scaling factor that you wish to factor into the calculations
         */
        public updateAlignment( scale?: number ): void {
            let width;
            let height;

            let ownerDisplayObject = this._owner.displayObject;

            if ( scale ) {
                width = ownerDisplayObject.width * scale;
                height = ownerDisplayObject.height * scale;
            } else {
                width = ownerDisplayObject.width;
                height = ownerDisplayObject.height;
            }

            switch ( this.align.horizontal ) {

                case Zen.HorizontalAlignment.LEFT:
                    ownerDisplayObject.transform.position.x = this.bounds.position.x;
                    break;

                case Zen.HorizontalAlignment.CENTER:
                    ownerDisplayObject.transform.position.x = this.bounds.position.x + ( ( this.bounds.size.x - width ) / 2 );
                    break;

                case Zen.HorizontalAlignment.RIGHT:
                    ownerDisplayObject.transform.position.x = this.bounds.position.x + ( ( this.bounds.size.x - width ) );
                    break;
            }

            switch ( this.align.vertical ) {

                case Zen.VerticalAlignment.TOP:
                    ownerDisplayObject.transform.position.y = this.bounds.position.y;
                    break;

                case Zen.VerticalAlignment.MIDDLE:
                    ownerDisplayObject.transform.position.y = this.bounds.position.y + ( ( this.bounds.size.y - height ) / 2 );
                    break;

                case Zen.VerticalAlignment.BOTTOM:
                    ownerDisplayObject.transform.position.y = this.bounds.position.y + ( ( this.bounds.size.y - height ) );
                    break;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new ScaleToFitBehavior( this._config as ScaleToFitBehaviorConfig );
        }

        // Checks the width of the parent object and returns the local scale that would make it
        // fit within the width constraints.
        private widthCheck(): number {
            let ownerDisplayObject = this._owner.displayObject;
            let currentScale: number = ownerDisplayObject.transform.scale.x;
            let currentWidth: number = ownerDisplayObject.width / currentScale;
            let targetWidth: number = this.bounds.size.x;
            let newScale: number = currentScale;

            if ( !( targetWidth > 0 ) && !( targetWidth < 0 ) ) {

                // There is no target width so return the currentScale
                return currentScale;
            }

            if ( currentWidth > targetWidth ) {
                let ratio = targetWidth / currentWidth;
                newScale = ratio;
            } else {
                newScale = currentScale;
            }

            return newScale;
        }

        // Checks the height of the parent object and returns the local scale that would make it 
        // fit within the height constraints.
        private heightCheck(): number {
            let ownerDisplayObject = this._owner.displayObject;
            let currentScale: number = ownerDisplayObject.transform.scale.y;
            let currentHeight: number = ownerDisplayObject.height / currentScale;
            let targetHeight: number = this.bounds.size.y;
            let newScale: number = currentScale;

            if ( !( targetHeight > 0 ) && !( targetHeight < 0 ) ) {

                // There is no target height so return the currentScale
                return currentScale;
            }

            if ( currentHeight > targetHeight ) {
                let ratio = targetHeight / currentHeight;
                newScale = ratio;
            } else {
                newScale = currentScale;
            }

            return newScale;
        }
    }
}