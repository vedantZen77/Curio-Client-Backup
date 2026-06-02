/// <reference path="baseSymbolMatrixPhaseAction.ts" />

module Zen.Slots {

    /**
     * Action that performs a cascade on a symbol matrix.
     */
    export class CascadeSymbolsAction extends BaseSymbolMatrixPhaseAction {
        private _animatorConfigName: string;
        private _numAnimatorsComplete: number = 0;
        private _animators: SymbolMatrixCascadeAnimator[] = [];
        private _updateCellsImmediately: boolean;

        /**
         * Creates a CascadeSymbolsAction instance.
         * @param matrixName            Name of the symbol matrix to perform a cascade on.
         * @param animatorConfigName    (Optional) Name of animator configuration to use. Default: "cascade"
         * @param updateCellsImmediately (Optional) True if we should tell the generated animators to update their attached cells 
         *  to immediately include their new symbols rather than waiting until their animations complete.
         * @param phaseTimingKey        (Optional) The name of the timings group to use for this matrix phase. Default: "cascade"
         */
        public constructor(
            matrixName: string,
            animatorConfigName: string = DefaultSymbolMatrixPhases.CASCADE,
            updateCellsImmediately: boolean = false,
            phaseTimingKey: string = DefaultSymbolMatrixPhases.CASCADE
        ) {
            super( SymbolMatrixCascadePhaseEvent.CASCADE_STARTED, SymbolMatrixCascadePhaseEvent.CASCADE_ENDED, matrixName, phaseTimingKey );

            this._animatorConfigName = animatorConfigName;
            this._updateCellsImmediately = updateCellsImmediately;
        }

        /**
         * Executes this action. Will complete immediately when all cascades have completed, or immediately if none are performed.
         */
        public execute(): void {
            super.execute();

            // Get models
            const cascadingModel = this._matrix.getModel<SymbolMatrixCascadingModel>( SymbolMatrixModelTypes.CASCADING );

            // Cascade on model
            cascadingModel.cascade();

            // Get deltas table
            const deltas = cascadingModel.deltas;

            // Obtain the animator configuration.
            let animatorConfig = Zen.DataManager.getValue<SymbolMatrixCascadeAnimatorConfig>( SymbolsData.ANIMATOR_CONFIG, this._animatorConfigName );

            // Cascade on view
            for ( let x = 0; x < this._matrix.size.x; x++ ) {
                for ( let y = 0; y < this._matrix.size.y; y++ ) {
                    for ( let z = 0; z < this._matrix.size.z; z++ ) {
                        if ( this.vectorIsNonZero( deltas[x][y][z] ) ) {

                            // Get cell
                            let cell = this._matrix.getCellAt3d( x, y, z );
                            this._affectedCells.push( cell );

                            // Create animator
                            let animator = Zen.Factory.create<SymbolMatrixCascadeAnimator>( animatorConfig.animatorType,
                                {
                                    name: `CascadeAnimator_${x}_${y}_${z}`,
                                    matrix: this._matrix,
                                    config: animatorConfig
                                } );

                            // Attach symbol group
                            animator.attachSymbolGroup( SymbolGroup.createSymbolGroup( [cell.index] ) );

                            // Assign delta
                            animator.delta = deltas[x][y][z];

                            // Listen for animator completion
                            animator.onAnimationComplete.registerListener( this, this.onAnimatorAnimationComplete.bind( this ) );

                            // Add animator to matrix
                            this._matrix.addAnimator( animator );

                            // Save animator to array
                            this._animators.push( animator );
                        }
                    }
                }
            }

            // Immediately complete if no cascades
            if ( this._animators.length === 0 ) {
                this.complete();
                return;
            }

            // Send a message indicating this phase is starting.
            this.onPhaseStart();

            // Start the animators.
            this.startCascadingAnimators( this._animators );

            if ( this._updateCellsImmediately ) {
                this.updateAnimatorCells();
            }
        }

        /**
         * Signal: Animator animation complete.
         */
        private onAnimatorAnimationComplete(): void {
            this._numAnimatorsComplete++;

            if ( this._numAnimatorsComplete === this._animators.length ) {
                if ( !this._updateCellsImmediately ) {
                    this.updateAnimatorCells();
                }

                for ( const animator of this._animators ) {
                    animator.onComplete.emit( animator );
                }

                // Send an event notifying this phase is complete.
                this.onPhaseEnd();

                this.complete();
            }
        }

        /**
         * Updates all animators created by this action so that their animated symbols reside in their target cells.
         */
        private updateAnimatorCells(): void {

            const unresolvedAnimators = this._animators.slice();

            /**
             * When cascading multiple cells, there are often cases where one animator is animating its symbol into the attached cell of
             * another cascading animator. Iterate over them to repeatedly prioritize resolving ones whose target cell isn't the origin
             * cell of one of the other cascading animators.
             */
            while ( unresolvedAnimators.length > 0 ) {
                const numAnimators = unresolvedAnimators.length;

                for ( const animator of unresolvedAnimators ) {

                    // Check if the iterated animator is trying to cascade into the origin cell of another unresolved animator.
                    // If it conflicts with any cell, by default skip it so it gets picked up once its dependent animators resolve.
                    const conflictingAnimators = unresolvedAnimators.filter( ( otherAnimator ) => otherAnimator.attachedCells[0] === animator.getTargetCell() );
                    if ( conflictingAnimators.length === 0 ) {
                        animator.updateCellsByDelta();

                        // Removing from the iterated array could theoretically cause elements to be skipped over. That isn't an
                        // issue for the logic here as it isn't dependent on everything being caught on each iteration.
                        ArrayUtilities.remove( unresolvedAnimators, animator );
                    }
                }

                // If no animators resolved this iteration, then there's a circular dependency of some sort.
                // That's likely indicative of other problems, but avoid locking the loop by always resolving one in those cases.
                if ( numAnimators === unresolvedAnimators.length ) {
                    unresolvedAnimators.pop().updateCellsByDelta();
                }
            }
        }

        /**
         * Utility method that returns true if a vector has any non-zero component.
         * @param vector
         */
        private vectorIsNonZero( vector: Vector3 ): boolean {
            return !( vector.x === 0 && vector.y === 0 && vector.z === 0 );
        }
    }
}