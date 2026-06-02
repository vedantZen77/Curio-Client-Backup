module Zen.Console {

    /**
     * A debug shape component that constrains itself to a UI control for visualization and
     * debugging purposes.
     */
    export class DynamicUIShapeComponent extends Zen.GraphicsComponent {

        /**
         * Creates a new instance of a DynamicUIShapeComponent.
         * @param config
         */
        public constructor( config: DynamicUIShapeComponentConfig ) {
            super( config );
        }

        /**
         * Performs initialization and linking routines on this component.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( components, behaviors );
        }

        /**
         * Performs update routines on this level.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {
            super.update( dt );

            if ( this.isVisible ) {
                let control = this.gameObject as Zen.UIControl;
                let controlContent = control.content;

                this._displayObject.transform.position.x = controlContent.transform.position.x;
                this._displayObject.transform.position.y = controlContent.transform.position.y;

                this._displayObject.width = control.size.width;
                this._displayObject.height = control.size.height;

                this.gameObject.container.addChild( this._displayObject );
            }
        }

        /**
         * Returns a clone of this object.
         */
        public clone(): DynamicUIShapeComponent {
            let clone = new DynamicUIShapeComponent( this._config as DynamicUIShapeComponentConfig );
            clone.cloneFrom( this );
            return clone;
        }
    }
}