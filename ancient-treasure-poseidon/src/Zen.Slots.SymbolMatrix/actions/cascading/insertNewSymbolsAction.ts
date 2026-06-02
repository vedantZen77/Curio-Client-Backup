/// <reference path="baseSymbolMatrixPhaseAction.ts" />

module Zen.Slots {

    /**
     * Action that performs an insert on a symbol matrix after cascades have been performed.
     */
    export class InsertNewSymbolsAction extends BaseSymbolMatrixPhaseAction {
        private _result: Zen.NumericDictionary<string>;
        private _animatorConfigName: string;
        private _numAnimators: number = 0;
        private _numAnimatorsComplete: number = 0;

        /**
         * Creates a InsertSymbolsAction instance.
         * @param matrixName            Name of the symbol matrix to perform an insert on.
         * @param result                Array of symbol names of all symbols of the final result.
         * @param animatorConfigName    (Optional) Name of animator configuration to use. Default: "insertNew"
         */
        public constructor(
            matrixName: string,
            result: Zen.NumericDictionary<string>,
            animatorConfigName: string = DefaultSymbolMatrixPhases.INSERT_NEW,
            phaseTimingKey: string = DefaultSymbolMatrixPhases.INSERT_NEW
        ) {
            super( SymbolMatrixCascadePhaseEvent.INSERT_NEW_STARTED, SymbolMatrixCascadePhaseEvent.INSERT_NEW_ENDED, matrixName, phaseTimingKey );
            this._result = result;
            this._animatorConfigName = animatorConfigName;
        }

        /**
         * Executes this action. Will complete when all insertions complete, or immediately if none are performed.
         */
        public execute(): void {

            // If there are no symbols to add, boot out.
            if ( !Zen.Utilities.exists( this._result ) ) {
                this.complete();
                return;
            }

            super.execute();

            // Get models
            const cascadingModel = this._matrix.getModel<SymbolMatrixCascadingModel>( SymbolMatrixModelTypes.CASCADING );

            // Insert on model
            cascadingModel.insert();

            // Obtain the animator configuration.
            let animatorConfig = Zen.DataManager.getValue<SymbolMatrixInsertAnimatorConfig>(
                SymbolsData.ANIMATOR_CONFIG, this._animatorConfigName );

            let animators: ISymbolMatrixInsertAnimator[] = [];

            let keys = Object.keys( this._result );
            for ( let key of keys ) {

                // Get cell
                let index = Number( key );
                let cell = this._matrix.getCellAt( index );
                this._affectedCells.push( cell );
                let pos = this._matrix.defaultProjector.unproject3d( index );

                // Create animator
                let animator = Zen.Factory.create<ISymbolMatrixInsertAnimator>( animatorConfig.animatorType,
                    {
                        name: `InsertAnimator_${pos.x}_${pos.y}_${pos.z}`,
                        matrix: this._matrix,
                        config: animatorConfig,
                        index,
                        isFullInsert: false
                    } );

                // Attach symbol group
                animator.attachSymbolGroup( SymbolGroup.createSymbolGroup( [cell.index] ) );

                // Set animator result
                animator.resultSymbols = [this._result[index]];

                // Listen for animator completion.
                animator.onAnimationComplete.registerListener( this, this.onAnimatorAnimationComplete.bind( this ) );

                // Add animator to matrix
                this._matrix.addAnimator( animator );

                // Save animator to array
                animators.push( animator );
            }

            this._numAnimators = animators.length;

            // Complete if no insertions performed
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
         * Signal: Animator animation complete.
         */
        private onAnimatorAnimationComplete(): void {
            this._numAnimatorsComplete++;

            if ( this._numAnimatorsComplete === this._numAnimators ) {
                this.onPhaseEnd();
                this.complete();
            }
        }
    }
}
