/// <reference path="baseSymbolMatrixPhaseAction.ts" />

module Zen.Slots {

    /**
     * Action that performs a release on a symbol matrix.
     */
    export class ReleaseSymbolsAction extends BaseSymbolMatrixPhaseAction {
        private _animatorConfigName: string;
        private _numAnimators: number = 0;
        private _numAnimatorsComplete: number = 0;

        /**
         * Creates a ReleaseSymbolsAction instance.
         * @param matrixName            Name of the symbol matrix to perform a release on.
         * @param animatorConfigName    (Optional) Name of animator configuration to use. Default: "release"
         * @param phaseTimingKey        (Optional) The name of the timings group to use for this matrix phase. Default: "release"
         */
        public constructor(
            matrixName: string,
            animatorConfigName: string = DefaultSymbolMatrixPhases.RELEASE,
            phaseTimingKey: string = DefaultSymbolMatrixPhases.RELEASE
        ) {
            super( SymbolMatrixCascadePhaseEvent.RELEASE_STARTED, SymbolMatrixCascadePhaseEvent.RELEASE_ENDED, matrixName, phaseTimingKey );
            this._animatorConfigName = animatorConfigName;
        }

        /**
         * Executes this action. Will complete immediately when all releases have completed, or immediately if none are performed.
         */
        public execute(): void {
            super.execute();

            // Get models
            const cascadingModel = this._matrix.getModel<SymbolMatrixCascadingModel>( SymbolMatrixModelTypes.CASCADING );

            // Release on model
            cascadingModel.release();

            // Obtain the animator configuration.
            let animatorConfig = Zen.DataManager.getValue<SymbolMatrixReleaseAnimatorConfig>(
                SymbolsData.ANIMATOR_CONFIG, this._animatorConfigName
            );

            let animators: SymbolMatrixReleaseAnimator[] = [];

            // Release on view
            let count = this._matrix.size.x * this._matrix.size.y * this._matrix.size.z;
            for ( let cellIndex = 0; cellIndex < count; cellIndex++ ) {

                // Get cell
                let cell = this._matrix.getCellAt( cellIndex );
                this._affectedCells.push( cell );
                let pos = this._matrix.defaultProjector.unproject3d( cellIndex );

                // Create animator
                let animator = Zen.Factory.create<SymbolMatrixReleaseAnimator>( animatorConfig.animatorType,
                    {
                        name: `ReleaseAnimator_${pos.x}_${pos.y}_${pos.z}`,
                        matrix: this._matrix,
                        config: animatorConfig
                    } );

                // Attach symbol group
                animator.attachSymbolGroup( SymbolGroup.createSymbolGroup( [cell.index] ) );

                // Listen for animator completion.
                animator.onAnimationComplete.registerListener( this, this.onAnimatorComplete.bind( this ) );

                // Add animator to matrix
                this._matrix.addAnimator( animator );

                // Save animator to array
                animators.push( animator );
            }

            this._numAnimators = animators.length;

            // Immediately complete if no operations performed
            if ( this._numAnimators === 0 ) {
                this.complete();
                return;
            }

            // Send a message indicating this phase is starting.
            this.onPhaseStart();

            // Start the animators.
            this.startCascadingAnimators( animators );
        }

        /**
         * Signal: Animator complete
         */
        private onAnimatorComplete(): void {
            this._numAnimatorsComplete++;

            if ( this._numAnimatorsComplete === this._numAnimators ) {

                // Send an event notifying this phase is complete.
                this.onPhaseEnd();

                this.complete();
            }
        }
    }
}