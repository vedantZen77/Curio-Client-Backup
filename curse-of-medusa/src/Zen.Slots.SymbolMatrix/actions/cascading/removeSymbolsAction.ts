/// <reference path="baseSymbolMatrixPhaseAction.ts" />

module Zen.Slots {

    /**
     * Action that performs a remove on a symbol matrix.
     */
    export class RemoveSymbolsAction extends BaseSymbolMatrixPhaseAction {
        private _positions: Zen.Vector3[];
        private _animatorConfigName: string;
        private _numAnimators: number = 0;
        private _numAnimatorsComplete: number = 0;

        /**
         * Creates a RemoveSymbolsAction instance.
         * @param matrixName            Name of the symbol matrix to perform a remove on.
         * @param positions             The positions on the matrix to be removed.
         * @param animatorConfigName    (Optional) Name of animator configuration to use. Default: "remove"
         * @param phaseTimingKey        (Optional) The name of the timings group to use for this matrix phase. Default: "remove"
         */
        public constructor(
            matrixName: string,
            positions: Zen.Vector3[],
            animatorConfigName: string = DefaultSymbolMatrixPhases.REMOVE,
            phaseTimingKey: string = DefaultSymbolMatrixPhases.REMOVE
        ) {
            super( SymbolMatrixCascadePhaseEvent.REMOVE_STARTED, SymbolMatrixCascadePhaseEvent.REMOVE_ENDED, matrixName, phaseTimingKey );

            this._positions = positions;
            this._animatorConfigName = animatorConfigName;

            if ( !Utilities.exists( positions ) ) {
                throw new Error( "A valid `positions` vector must be passed to RemoveSymbolsAction." );
            }
        }

        /**
         * Executes this action.Will complete immediately when all removals have completed, or immediately if none are performed.
         */
        public execute(): void {
            super.execute();

            // Get cascading model
            const cascadingModel = this._matrix.getModel<SymbolMatrixCascadingModel>( SymbolMatrixModelTypes.CASCADING );

            // Remove on model
            cascadingModel.remove( this._positions );

            // Obtain the animator configuration.
            let animatorConfig = Zen.DataManager.getValue<SymbolMatrixRemoveAnimatorConfig>(
                SymbolsData.ANIMATOR_CONFIG, this._animatorConfigName
            );

            let animators: SymbolMatrixRemoveAnimator[] = [];

            // Remove on view
            for ( let pos of this._positions ) {

                // Get cell
                let cell = this._matrix.getCellAt3d( pos.x, pos.y, pos.z );
                this._affectedCells.push( cell );

                // Create animator
                let animator = Zen.Factory.create<SymbolMatrixRemoveAnimator>( animatorConfig.animatorType,
                    {
                        name: `RemoveAnimator_${pos.x}_${pos.y}_${pos.z}`,
                        matrix: this._matrix,
                        config: animatorConfig
                    } );

                // Attach symbol group
                animator.attachSymbolGroup( SymbolGroup.createSymbolGroup( [cell.index] ) );

                // Listen for animator completion
                animator.onComplete.registerListener( this, this.onAnimatorAnimationComplete.bind( this ) );

                // Add animator to matrix
                this._matrix.addAnimator( animator );

                // Save animator to array
                animators.push( animator );
            }

            this._numAnimators = animators.length;

            // Immediately complete if no symbols removed
            if ( this._positions.length === 0 ) {
                this.complete();
                return;
            }

            // Send a message indicating this phase is starting.
            this.onPhaseStart();

            // Start the animators.
            this.startCascadingAnimators( animators );
        }

        /**
         * Signal: Animator animation complete.
         */
        private onAnimatorAnimationComplete(): void {
            this._numAnimatorsComplete++;

            if ( this._numAnimatorsComplete === this._numAnimators ) {

                // Send an event notifying this phase is complete.
                this.onPhaseEnd();

                this.complete();
            }
        }
    }
}