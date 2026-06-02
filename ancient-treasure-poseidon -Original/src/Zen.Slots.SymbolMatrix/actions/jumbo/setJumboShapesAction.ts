module Zen.Slots {

    /**
     * Parameters for SetJumboShapesAction.
     */
    interface ISetJumboShapesActionParams {

        /**
         * Name of the symbol matrix to act on.
         */
        matrixName: string;

        /**
         * The name of the jumbo shapes to be set.
         */
        shapes: string;
    }

    /**
     * Sets the shapes (by name) on the jumbo modifier.
     */
    export class SetJumboShapesAction extends Zen.BaseAction {
        private _params: ISetJumboShapesActionParams;

        /**
         * Creates a SetJumboShapesAction instance.
         * @param params Action parameters of type ISetJumboShapesActionParams
         */
        public constructor( params: ISetJumboShapesActionParams ) {
            super();
            this._params = params;
        }

        /**
         * Executes this action. Completes immediately.
         */
        public execute(): void {
            const { matrixName, shapes } = this._params;

            // Get symbol matrix.
            const matrix = SymbolMatrix.getInstance( matrixName );

            // Get jumbo modifier
            const jumboModifier = matrix.getModifier<Zen.Slots.SymbolMatrixJumboModifier>( Zen.Slots.SymbolMatrixModifierTypes.JUMBO );

            // Set shapes and constraints
            jumboModifier.currentShapes = shapes;

            /* DEBUG_START */
            this.debugParams = shapes;
            /* DEBUG_END */

            this.complete();
        }
    }

}
