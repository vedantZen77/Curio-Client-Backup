module Game {

    /**
     * Runs concurrent action queues to allow for symbol removal then insertion/cascading on both matrices at the same time.
     * 
     * The utility method {@link runConcurrentQueues} can be used to run multiple action queues at the same time, and then
     * run the given callback when they are all completed. This is used to run relevant cascading actions on both the main
     * view matrix and the bonus reel matrix in tandem.
     */
    export class PerformConcurrentMatrixCascadesAction extends Zen.BaseAction {

        /**
         * The slot result of the current cascade.
         */
        private _cascadeResult: Zen.Slots.ICascadeResult;

        /**
         * The index of the current cascade.
         */
        private _cascadeIndex: number;

        /**
         * Collection of action queues to be managed within this action.
         */
        private _actionQueues: Zen.ActionQueue[] = [];

        /**
         * Collection of managed queues which have been started.
         */
        private _startedQueues: Zen.Dictionary<boolean> = {};

        /**
         * Constructs a new instance of this action.
         * @param cascadeResult The slot result of the current cascade.
         * @param cascadeIndex The index of the current cascade.
         */
        public constructor( cascadeResult: Zen.Slots.ICascadeResult, cascadeIndex: number ) {
            super();
            this._cascadeResult = cascadeResult;
            this._cascadeIndex = cascadeIndex;
        }

        /**
         * Unloads resources held by this action.
         */
        public destroy(): void {
            this._cascadeResult = undefined;
            this._startedQueues = undefined;

            for ( const queue of this._actionQueues ) {
                queue.destroy();
                queue.clear();
            }
            this._actionQueues = undefined;

            super.destroy();
        }

        /**
         * Executes the behavior of this action.
         */
        public execute(): void {
            const removePositions = this.getRemovePositions( this._cascadeResult.explodePositions );
            const addedSymbols = this.getAddedSymbols();

            /**
             * STEP 1: Remove the symbols in both matrices.
             * These two action queues will run first, concurrently, removing the winning symbols from both matrices.
             */
            // Generate an action queue for removing symbols within the main matrix.
            const removeMainMatrixSymbolsActions = new Zen.ActionQueue( "RemoveMainMatrixSymbols" );
            removeMainMatrixSymbolsActions.add( new TweenFloatingSymbolsAction( this._cascadeResult ) );
            removeMainMatrixSymbolsActions.add( new Zen.Slots.RemoveSymbolsAction( GameDataContainer.SYMBOL_MATRIX_NAME, removePositions.mainMatrix ) );

            // Generate an action queue for removing symbols within the bonus matrix.
            const removeBonusMatrixSymbolsActions = new Zen.ActionQueue( "RemoveBonusMatrixSymbols" );
            removeBonusMatrixSymbolsActions.add( new Zen.Slots.RemoveSymbolsAction( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, removePositions.bonusMatrix ) );

            /**
             * STEP 2: Present the multiplier, if applicable (in free spins)
             * This will always run but the action queue should complete automatically if in base game.
             */
            const incrementMultiplierActions = new Zen.ActionQueue( "IncrementMultiplier" );
            new IncrementMultiplierActionBuilder( incrementMultiplierActions ).execute();

            /**
             * STEP 3: Perform any applicable cascade anticipation.
             * 
             */
            const cascadeAnticipationActions = new Zen.ActionQueue( "CascadeAnticipation" );
            cascadeAnticipationActions.add( new CascadeAnticipationSetupActionBuilder( this._cascadeIndex ) );

            /**
             * STEP 4: Cascade/insert the symbols in both matrices.
             * These two action queues will run concurrently, cascading existing symbols and inserting new ones into both matrices.
             */
            // Generate an action queue for cascading symbols within the main matrix.
            const cascadeMainMatrixSymbolsActions = new Zen.ActionQueue( "CascadeMainMatrixSymbols" );
            cascadeMainMatrixSymbolsActions.add( new CascadeAndInsertNewSymbolsAction(
                GameDataContainer.SYMBOL_MATRIX_NAME, addedSymbols.mainMatrix, true
            ) );

            // Generate an action queue for cascading symbols within the bonus matrix.
            const bonusReelCascadeAnimatorName = `${Zen.Slots.DefaultSymbolMatrixPhases.CASCADE}:${GameDataContainer.BONUS_SYMBOL_MATRIX_NAME}`;
            const bonusReelInsertNewAnimatorName = `${Zen.Slots.DefaultSymbolMatrixPhases.INSERT_NEW}:${GameDataContainer.BONUS_SYMBOL_MATRIX_NAME}`;

            const cascadeBonusMatrixSymbolsActions = new Zen.ActionQueue( "CascadeBonusMatrixSymbols" );
            cascadeBonusMatrixSymbolsActions.add( new CascadeAndInsertNewSymbolsAction(
                GameDataContainer.BONUS_SYMBOL_MATRIX_NAME, addedSymbols.bonusMatrix, false, bonusReelCascadeAnimatorName, bonusReelInsertNewAnimatorName
            ) );

            // Collect any jackpot tokens once the bonus matrix completes. There are no tokens on the main matrix.
            cascadeBonusMatrixSymbolsActions.add( new FlagTokensForCollectionAction() );

            // Concurrently run the two symbol removal (explosion) queues.
            this.runConcurrentQueues( [removeMainMatrixSymbolsActions, removeBonusMatrixSymbolsActions], () => {

                // If there were any actions to run to display the multiplier increment, do them before cascading.
                if ( incrementMultiplierActions.actionEntries.length > 0  && cascadeAnticipationActions.actionEntries.length > 0 ) {
                     // Subscribe to the multiplier increment queue so that when it completes, we perform the matrix cascades.
                     incrementMultiplierActions.subscribeToCompletion( this, () => {
                        // Run the cascade anticipation setup
                        cascadeAnticipationActions.execute();
                    } );

                    // Subscribe to the anticipation queue so that when it completes, we perform the matrix cascades.
                    cascadeAnticipationActions.subscribeToCompletion( this, () => {
                        // Once both of the cascading, multiplier, and cascade anticipation queues are complete, this action as a whole can complete as well.
                        this.runConcurrentQueues( [cascadeMainMatrixSymbolsActions, cascadeBonusMatrixSymbolsActions], this.complete.bind( this ) );
                    } );
 
                    incrementMultiplierActions.execute();
                    
                } else if ( incrementMultiplierActions.actionEntries.length > 0 ) {

                    // Subscribe to the multiplier increment queue so that when it completes, we perform the matrix cascades.
                    incrementMultiplierActions.subscribeToCompletion( this, () => {

                        // Once both of the cascading queues complete, this action as a whole can complete as well.
                        this.runConcurrentQueues( [cascadeMainMatrixSymbolsActions, cascadeBonusMatrixSymbolsActions], this.complete.bind( this ) );
                    } );

                    incrementMultiplierActions.execute();
                } else if ( cascadeAnticipationActions.actionEntries.length > 0 ) {

                    // Subscribe to the anticipation queue so that when it completes, we perform the matrix cascades.
                    cascadeAnticipationActions.subscribeToCompletion( this, () => {

                        // Once both of the cascading queues complete, this action as a whole can complete as well.
                        this.runConcurrentQueues( [cascadeMainMatrixSymbolsActions, cascadeBonusMatrixSymbolsActions], this.complete.bind( this ) );
                    } );

                    cascadeAnticipationActions.execute();
                } else {

                    // If there were no multiplier or anticipation actions, cascade immediately.
                    this.runConcurrentQueues( [cascadeMainMatrixSymbolsActions, cascadeBonusMatrixSymbolsActions], this.complete.bind( this ) );
                }
            } );
        }

        /**
         * Runs the given queues concurrently then calls the given complete callback once all are done.
         * @param queues The queues to run concurrently.
         * @param completionCallback The callback to run once all given queues complete running.
         */
        private runConcurrentQueues( queues: Zen.ActionQueue[], completionCallback: () => void ): void {
            this._actionQueues = queues;

            // Subscribe to all queue completions.
            for ( const queue of this._actionQueues ) {
                queue.subscribeToCompletion( this, () => {

                    // Remove the queue reference once it has completed.
                    // If there are none left, run the given completion callback.
                    Zen.ArrayUtilities.remove( this._actionQueues, queue );
                    if ( this._actionQueues.length === 0 ) {
                        completionCallback();
                    }
                } );
            }

            /**
             * Then, start all queues together. Slice the queue list in case any complete immediately.
             * If they do the above completion callback will run and they'd be removed from the list as we iterate it.
             * 
             * We could also traditionally solve this by iterating them in reverse, but we want to respect the order of
             * the provided queue list as the execution order could matter.
             */
            for ( const queue of this._actionQueues.slice() ) {
                this._startedQueues[queue.name] = true;
                queue.execute();
            }
        }

        /**
         * Returns the symbols to be added at each location, sorted by associated matrix.
         */
        private getAddedSymbols(): IMatrixData<Zen.NumericDictionary<string>> {
            const addedSymbols: IMatrixData<Zen.NumericDictionary<string>> = { bonusMatrix: [], mainMatrix: [] };
            const bonusMatrixStartIndex = GameUtilities.getBonusMatrixStartIndex();

            for ( const locationKey of Object.keys( this._cascadeResult.addedSymbols ) ) {
                const location = Number( locationKey );

                if ( location >= bonusMatrixStartIndex ) {
                    addedSymbols.bonusMatrix[location - bonusMatrixStartIndex] = this._cascadeResult.addedSymbols[location];
                } else {
                    addedSymbols.mainMatrix[location] = this._cascadeResult.addedSymbols[location];
                }
            }

            return addedSymbols;
        }

        /**
         * Gets the positions of the symbols to remove (in most cases, x/y/z = column/row/slice).
         * @param indices The symbol matrix indices to retrieve positions from.
         */
        private getRemovePositions( indices: number[] ): IMatrixData<Zen.Vector3[]> {
            const output: IMatrixData<Zen.Vector3[]> = { bonusMatrix: [], mainMatrix: [] };

            // If no removals sequences exist, boot.
            if ( !Zen.Utilities.exists( indices ) ) {
                return output;
            }

            const mainMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
            const mainProjector = mainMatrix.defaultProjector;

            const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME );
            const topProjector = bonusMatrix.defaultProjector;
            const bonusMatrixStartIndex = GameUtilities.getBonusMatrixStartIndex();

            for ( const index of indices ) {
                if ( index >= bonusMatrixStartIndex ) {
                    const absoluteIndex = topProjector.project( index - bonusMatrixStartIndex );
                    const pos3d = topProjector.unproject3d( absoluteIndex );
                    output.bonusMatrix.push( pos3d );
                } else {
                    const absoluteIndex = mainProjector.project( index );
                    const pos3d = mainProjector.unproject3d( absoluteIndex );
                    output.mainMatrix.push( pos3d );
                }
            }

            return output;
        }
    }
}