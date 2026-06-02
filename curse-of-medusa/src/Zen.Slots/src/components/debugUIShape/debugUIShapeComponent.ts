module Zen.Console {

    /**
     * A debug shape component that constrains itself to a UI control for visualization and
     * debugging purposes.
     */
    export class DebugUIShapeComponent extends Zen.GraphicsComponent {

        /**
         * Creates a new instance of a DebugUIShapeComponent.
         * @param config
         */
        public constructor( config: DebugUIShapeComponentConfig ) {
            super( config );
        }

        /**
         * Performs initialization and linking routines on this component.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            this.subscribe( "SHOW_DEBUG_UI", this.onShowDebugUI.bind( this ) );
            this.subscribe( "HIDE_DEBUG_UI", this.onHideDebugUI.bind( this ) );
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
        public clone(): DebugUIShapeComponent {
            let clone = new DebugUIShapeComponent( this._config as DebugUIShapeComponentConfig );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Allows for this shape to be drawn when received.
         * @param msg
         */
        private onShowDebugUI( msg: Zen.IMessage ): boolean {
            this.isVisible = true;
            this.isActive = true;
            return true;
        }

        /**
         * Disallows for this shape to be drawn when received.
         * @param msg
         */
        private onHideDebugUI( msg: Zen.IMessage ): boolean {
            this.isVisible = false;
            this.isActive = false;
            return true;
        }
    }
}