module Game {

    /**
     * Simultaneously cascades a matrix's symbols and inserts its new ones. This entire sequence is treated as one matrix cascade phase,
     * and as such the timings of all symbols (both the cascaded ones and the inserted ones) will utilize configured cascade timings.
     */
    export class CascadeAndInsertNewSymbolsAction extends Zen.Slots.BaseSymbolMatrixPhaseAction {
        private _addedSymbols: Zen.NumericDictionary<string>;
        private _cascadingAnimatorConfigName: string;
        private _insertNewAnimatorConfigName: string;
        private _numAnimatorsComplete: number = 0;
        private _cascadeColumnsSimultaneously: boolean;
        private _animators: Zen.Slots.ISymbolMatrixAnimator[] = [];

        /**
         * Creates an instance of this action.
         * @param matrixName                    Name of the symbol matrix to perform a cascade on.
         * @param addedSymbols                  The symbols which should be added to the target matrix.
         * @param cascadeColumnsSimultaneously  If true, configured cascade delays between symbols will not carry over across columns, causing
         *                                      cascades to begin simultaneously for all columns.
         * @param cascadeAnimatorConfigName     (Optional) Name of animator configuration to use for cascaded symbols. Default: "cascade"
         * @param insertNewAnimatorConfigName   (Optional) Name of animator configuration to use for newly inserted symbols. Default: "insertNew"
         * @param phaseTimingKey                (Optional) The name of the timings group to use for this matrix phase. Default: "cascade"
         */
        public constructor(
            matrixName: string,
            addedSymbols: Zen.NumericDictionary<string>,
            cascadeColumnsSimultaneously: boolean,
            cascadeAnimatorConfigName: string = Zen.Slots.DefaultSymbolMatrixPhases.CASCADE,
            insertNewAnimatorConfigName: string = Zen.Slots.DefaultSymbolMatrixPhases.INSERT_NEW,
            phaseTimingKey: string = Zen.Slots.DefaultSymbolMatrixPhases.CASCADE
        ) {
            super(Zen.Slots.SymbolMatrixCascadePhaseEvent.CASCADE_STARTED, Zen.Slots.SymbolMatrixCascadePhaseEvent.CASCADE_ENDED, matrixName, phaseTimingKey);

            this._addedSymbols = addedSymbols;
            this._cascadeColumnsSimultaneously = cascadeColumnsSimultaneously;
            this._cascadingAnimatorConfigName = cascadeAnimatorConfigName;
            this._insertNewAnimatorConfigName = insertNewAnimatorConfigName;
        }

        /**
         * Executes this action. Will complete immediately when all cascades have completed, or immediately if none are performed.
         */
        public execute(): void {
            super.execute();

            // Reset counters for this execution
            this._numAnimatorsComplete = 0;
            this._animators = [];

            // Gather data required for performing the cascades.
            const cascadingModel = this._matrix.getModel<Zen.Slots.SymbolMatrixCascadingModel>(Zen.Slots.SymbolMatrixModelTypes.CASCADING);

            // Grab the config for the specified cascading animator.
            const cascadeAnimatorConfig = Zen.DataManager.getValue<Zen.Slots.SymbolMatrixCascadeAnimatorConfig>(
                Zen.Slots.SymbolsData.ANIMATOR_CONFIG, this._cascadingAnimatorConfigName
            );

            // Cascade the model and grab the resulting deltas.
            cascadingModel.cascade();
            const deltas = cascadingModel.deltas;

            // Cascade within the specified column.
            for (let x = 0; x < this._matrix.size.x; x++) {
                for (let y = 0; y < this._matrix.size.y; y++) {
                    for (let z = 0; z < this._matrix.size.z; z++) {

                        // Skip if deltas array is not properly initialized
                        if (!deltas[x] || !deltas[x][y] || !deltas[x][y][z]) {
                            continue;
                        }

                        // If the delta at this position is a zero-length vector, the cell won't cascade.
                        if (!this.vectorIsNonZero(deltas[x][y][z])) {
                            continue;
                        }

                        const cell = this._matrix.getCellAt3d(x, y, z);

                        // Create and set up animator to cascade just this cell by the given deleta.
                        const animator = Zen.Factory.create<Zen.Slots.SymbolMatrixCascadeAnimator>(cascadeAnimatorConfig.animatorType,
                            {
                                name: `CascadeAnimator_${x}_${y}_${z}`,
                                matrix: this._matrix,
                                config: cascadeAnimatorConfig
                            });

                        animator.attachSymbolGroup(Zen.Slots.SymbolGroup.createSymbolGroup([cell.index], x));
                        animator.delta = deltas[x][y][z];

                        // Save the animator and register a listener for when it's complete.
                        // This action completes once all animators complete.
                        animator.onAnimationComplete.registerListener(this, this.onAnimatorAnimationComplete.bind(this));
                        this._affectedCells.push(animator.getTargetCell());
                        this._animators.push(animator);

                        // Remove existing animator with same name if it exists (prevents duplicate errors)
                        const existingAnimator = this._matrix.getAnimator(animator.name);
                        if (existingAnimator) {
                            this._matrix.removeAnimator(animator.name);
                        }

                        // Finish by adding the animator to matrix now that it's all set up.
                        this._matrix.addAnimator(animator);
                    }
                }
            }

            // Reassign the cells of all of the generated cascade animators immediately.
            // This reassign their affect symbols into their respective target cells.
            this.updateAnimatorCells(this._animators as Zen.Slots.SymbolMatrixCascadeAnimator[]);

            // Grab the config for the specified insertion animator.
            const insertNewAnimatorConfig = Zen.DataManager.getValue<Zen.Slots.SymbolMatrixInsertAnimatorConfig>(
                Zen.Slots.SymbolsData.ANIMATOR_CONFIG, this._insertNewAnimatorConfigName
            );

            // Insert on model.
            cascadingModel.insert();

            // Insert on view.
            const keys = Object.keys(this._addedSymbols);
            for (const key of keys) {

                // Get data related to the cell which will be inserted into.
                const index = Number(key);
                const cell = this._matrix.getCellAt(index);
                const pos = this._matrix.defaultProjector.unproject3d(index);

                // Create and set up an animator to insert into the given cell.
                const animator = Zen.Factory.create<Zen.Slots.ISymbolMatrixInsertAnimator>(insertNewAnimatorConfig.animatorType,
                    {
                        name: `InsertAnimator_${pos.x}_${pos.y}_${pos.z}`,
                        matrix: this._matrix,
                        config: insertNewAnimatorConfig,
                        index,
                        isFullInsert: false
                    });

                animator.attachSymbolGroup(Zen.Slots.SymbolGroup.createSymbolGroup([cell.index], pos.x));
                animator.resultSymbols = [this._addedSymbols[index]];

                // Save the animator and register a listener for when it's complete.
                // This action completes once all animators complete.
                animator.onAnimationComplete.registerListener(this, this.onAnimatorAnimationComplete.bind(this));
                this._affectedCells.push(cell);
                this._animators.push(animator);

                // Remove existing animator with same name if it exists (prevents duplicate errors)
                const existingAnimator = this._matrix.getAnimator(animator.name);
                if (existingAnimator) {
                    this._matrix.removeAnimator(animator.name);
                }

                // Finish by adding the animator to matrix now that it's all set up.
                this._matrix.addAnimator(animator);

            }

            // Immediately complete if no animators were generated.
            if (this._animators.length === 0) {
                this.complete();
                return;
            }

            // Send a message indicating this phase is starting.
            this.onPhaseStart();

            // Start the animators.
            this.startCascadingAnimators(this._animators);

            GameUtilities.sortSymbols();
        }

        /** 
         * Starts the given animators after a calculated delay. 
         */
        protected startCascadingAnimators(animators: Zen.Slots.ISymbolMatrixAnimator[], phase: string = this._phaseTimingKey) {
            const cascadingDelayCalculator = this._matrix.getDefaultCalculator<Zen.Slots.ISymbolMatrixAnimatorCascadingDelayCalculator>(
                Zen.Slots.SymbolMatrixCalculatorCategories.CASCADING_DELAY
            );

            Zen.assertExists(cascadingDelayCalculator, "No cascading delay calculator was configured");

            // Gather information needed for animator timings.
            const spinModes = this._matrix.getModel<Zen.Slots.SymbolMatrixSpinModesModel>(Zen.Slots.SymbolMatrixModelTypes.MODES);
            const timing = Zen.DataManager.getValue<Zen.Slots.SymbolMatrixModeTimingConfig>(Zen.Slots.SymbolsData.TIMINGS, spinModes.mode);
            const timingConfig = timing.getPhaseTimingConfig(phase) as Zen.Slots.BaseCascadingTimingConfig;

            // A local method which performs cascades on just the passed in animators.
            // Delays will be zero-based for each set of animators passed in.
            const startCascadingAnimatorsImpl = (affectedAnimators: Zen.Slots.ISymbolMatrixAnimator[]) => {

                // Calculate delays for the cells in the given animators.
                const affectedCells = affectedAnimators.map(animator => animator.attachedCells[0]);
                const delays = cascadingDelayCalculator.calculateDelays(affectedCells, phase);
                Zen.assert(delays.length === affectedCells.length, "Should be one delay per animator");

                // When turbo is on, use configurable duration (e.g. 0 for instant). Use same turbo source as win driver.
                const isTurboSpin = Zen.DataManager.getValue<boolean>( Zen.Slots.GameData.DO_TURBO_SPIN ) === true
                    || Zen.DataManager.getValue<boolean>( Game.General.Data.FORCED_TURBO_ACTIVE ) === true;
                const durationOfSymbolAnimation = isTurboSpin
                    ? ( ( GameDataContainer.timings && Zen.Utilities.exists( GameDataContainer.timings.turboCascadeSymbolDuration ) )
                        ? GameDataContainer.timings.turboCascadeSymbolDuration
                        : 0 )
                    : ( timingConfig.getTimeConfig( Zen.Slots.SymbolMatrixTimeTypes.DURATION_OF_SYMBOL_ANIMATION ) as number );

                // Start the animators.
                for (let j = 0; j < affectedAnimators.length; ++j) {
                    const animator = affectedAnimators[j];
                    try {
                        animator.start(new Zen.Slots.SymbolMatrixCascadingAnimatorTimings(
                            delays[j],
                            durationOfSymbolAnimation
                        ));
                    } catch (error) {
                        // Mark as complete immediately to prevent hang when animator fails to start
                        // Don't access error properties to avoid circular reference JSON issues
                        this.onAnimatorAnimationComplete();
                    }
                }
            };

            // Calculate timings per-column if appropriate.
            if (this._cascadeColumnsSimultaneously) {
                for (let i = 0; i < this._matrix.size.x; ++i) {

                    // Filter the animators whose affected cell matches the iteration value.
                    // Then request only those cells to cascade, such that the timings per-column will be zero-based.
                    const columnAnimators = animators.filter((animator) => {
                        const cellPosition3d = this._matrix.defaultProjector.unproject3d(animator.attachedCells[0].index);
                        return (cellPosition3d.x === i);
                    });
                    startCascadingAnimatorsImpl(columnAnimators);
                }
            } else {
                startCascadingAnimatorsImpl(animators);
            }
        }

        /**
         * Callback for when any animator completes.
         * Once all animators have completed the action can complete.
         */
        private onAnimatorAnimationComplete(): void {
            this._numAnimatorsComplete++;

            if (this._numAnimatorsComplete === this._animators.length) {
                for (const animator of this._animators) {
                    if (animator instanceof Zen.Slots.SymbolMatrixCascadeAnimator) {
                        animator.onComplete.emit(animator);
                    }
                }

                // Send an event notifying this phase is complete.
                this.onPhaseEnd();

                this.complete();
            }
        }

        /**
         * Signals to the given cascade animators that they should reassign the symbols in their attached cells to their
         * respective target cells. The animators will then updated their attached cells to the new target cells.
         */
        private updateAnimatorCells(animators: Zen.Slots.SymbolMatrixCascadeAnimator[]): void {

            const unresolvedAnimators = animators.slice();

            /**
             * When cascading multiple cells, there are often cases where one animator is animating its symbol into the attached cell of
             * another cascading animator. Iterate over them to repeatedly prioritize resolving ones whose target cell isn't the origin
             * cell of one of the other cascading animators.
             */
            while (unresolvedAnimators.length > 0) {
                const numAnimators = unresolvedAnimators.length;

                for (const animator of unresolvedAnimators) {

                    // Check if the iterated animator is trying to cascade into the origin cell of another unresolved animator.
                    // If it conflicts with any cell, by default skip it so it gets picked up once its dependent animators resolve.
                    const conflictingAnimators = unresolvedAnimators.filter((otherAnimator) => otherAnimator.attachedCells[0] === animator.getTargetCell());
                    if (conflictingAnimators.length === 0) {
                        animator.updateCellsByDelta();

                        // Removing from the iterated array could theoretically cause elements to be skipped over. That isn't an
                        // issue for the logic here as it isn't dependent on everything being caught on each iteration.
                        Zen.ArrayUtilities.remove(unresolvedAnimators, animator);
                    }
                }

                // If no animators resolved this iteration, then there's a circular dependency of some sort.
                // That's likely indicative of other problems, but avoid locking the loop by always resolving one in those cases.
                if (numAnimators === unresolvedAnimators.length) {
                    unresolvedAnimators.pop().updateCellsByDelta();
                }
            }
        }

        /**
         * Utility method that returns true if a vector has any non-zero component.
         * @param vector The vector whose length will be checked.
         */
        private vectorIsNonZero(vector: Zen.Vector3): boolean {
            return !(vector.x === 0 && vector.y === 0 && vector.z === 0);
        }
    }
}