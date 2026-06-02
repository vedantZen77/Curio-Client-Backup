module Zen.Console {

    /**
     * A debug shape component that constrains itself to the attached symbol matrix's boundary.
     */
    export class DebugSymbolMatrixBoundaryShapeComponent extends Zen.GraphicsComponent {

        /**
         * Creates a new instance of a DebugSymbolMatrixBoundaryShapeComponent.
         * @param config
         */
        public constructor( config: DebugSymbolMatrixBoundaryShapeComponentConfig ) {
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

            /* DEBUG_START */

            let matrix = this.gameObject as Zen.Slots.ISymbolMatrix;
            let cell = matrix.getCellAt( 0 );
            let boundary = cell.getBoundary();

            this._displayObject.transform.position.x = boundary.position.x;
            this._displayObject.transform.position.y = boundary.position.y;

            this._displayObject.width = boundary.size.x;
            this._displayObject.height = boundary.size.y;

            this.gameObject.container.addChild( this._displayObject );

            /* DEBUG_END */
        }

        /**
         * Returns a clone of this object.
         */
        public clone(): DebugSymbolMatrixBoundaryShapeComponent {
            let clone = new DebugSymbolMatrixBoundaryShapeComponent( this._config as DebugSymbolMatrixBoundaryShapeComponentConfig );
            clone.cloneFrom( this );
            return clone;
        }
    }
}