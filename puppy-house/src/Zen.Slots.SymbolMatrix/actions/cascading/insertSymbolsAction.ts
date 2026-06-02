/// <reference path="baseSymbolMatrixPhaseAction.ts" />

module Zen.Slots {

    /**
     * Action that performs an insert on a symbol matrix.
     */
    export class InsertSymbolsAction extends BaseSymbolMatrixPhaseAction {
        private _result: string[];
        private _animatorConfigName: string;
        private _numAnimators: number = 0;
        private _numAnimatorsComplete: number = 0;

        /**
         * Creates a InsertSymbolsAction instance.
         * @param matrixName            Name of the symbol matrix to perform an insert on.
         * @param result                Array of symbol names of all symbols of the final result.
         * @param animatorConfigName    (Optional) Name of animator configuration to use. Default: "insert"
         * @param phaseTimingKey        (Optional) The name of the timings group to use for this matrix phase. Default: "insert"
         */
        public constructor(
            matrixName: string,
            result: string[],
            animatorConfigName: string = DefaultSymbolMatrixPhases.INSERT,
            phaseTimingKey: string = DefaultSymbolMatrixPhases.INSERT
        ) {
            super( SymbolMatrixCascadePhaseEvent.INSERT_STARTED, SymbolMatrixCascadePhaseEvent.INSERT_ENDED, matrixName, phaseTimingKey );
            this._result = result;
            this._animatorConfigName = animatorConfigName;
        }

        /**
         * Executes this action. Will complete when all insertions complete, or immediately if none are performed.
         */
        public execute(): void {
            super.execute();

            // Get models
            const cascadingModel = this._matrix.getModel<SymbolMatrixCascadingModel>( SymbolMatrixModelTypes.CASCADING );

            // Insert on model
            cascadingModel.insert();

            // Get insertion table
            const insertions = cascadingModel.insertions;

            // Obtain the animator configuration.
            let animatorConfig = Zen.DataManager.getValue<SymbolMatrixInsertAnimatorConfig>(
                SymbolsData.ANIMATOR_CONFIG, this._animatorConfigName
            );

            let animators: ISymbolMatrixInsertAnimator[] = [];

            for ( let x = 0; x < this._matrix.size.x; x++ ) {
                for ( let y = 0; y < this._matrix.size.y; y++ ) {
                    for ( let z = 0; z < this._matrix.size.z; z++ ) {
                        if ( insertions[x][y][z] !== 0 ) {

                            // Get cell
                            let cell = this._matrix.getCellAt3d( x, y, z );
                            this._affectedCells.push( cell );

                            // Create animator
                            let animator = Zen.Factory.create<ISymbolMatrixInsertAnimator>( animatorConfig.animatorType,
                                {
                                    name: `InsertAnimator_${x}_${y}_${z}`,
                                    matrix: this._matrix,
                                    config: animatorConfig,
                                    isFullInsert: true
                                } );

                            // Attach symbol group
                            animator.attachSymbolGroup( SymbolGroup.createSymbolGroup( [cell.index] ) );

                            // Set animator result
                            animator.resultSymbols = [this._result[cell.index]];

                            // Listen for animator completion.
                            animator.onAnimationComplete.registerListener( this, this.onAnimatorAnimationComplete.bind( this ) );

                            // Add animator to matrix
                            this._matrix.addAnimator( animator );

                            // Save animator to array
                            animators.push( animator );
                        }
                    }
                }
            }

            this._numAnimators = animators.length;

            // Complete if no insertions performed
            if ( this._numAnimators === 0 ) {
                this.complete();
                return;
            }

            // Notify that this phase is starting.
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

                // Notify that this phase is ending.
                this.onPhaseEnd();
                this.complete();
            }
        }
    }
}
