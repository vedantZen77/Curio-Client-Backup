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
        public constructor(cascadeResult: Zen.Slots.ICascadeResult, cascadeIndex: number) {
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

            for (const queue of this._actionQueues) {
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
            // Check if ultimate maxways animation is playing - if so, wait for it to complete
            const ULTIMATE_MAXWAYS_PLAYING_KEY = "Game.Maxways.UltimateMaxwaysPlaying";
            const isUltimateMaxwaysPlaying = Zen.DataManager.getValue<boolean>( ULTIMATE_MAXWAYS_PLAYING_KEY );

            if ( isUltimateMaxwaysPlaying ) {
                // Wait for ultimate maxways animation to complete before cascading
                this.subscribe(
                    "Game.Maxways.Operations.DO_HIDE_ULTIMATE_MAXWAYS_ANIMATION",
                    this.onUltimateMaxwaysComplete.bind(this)
                );
                return;
            }

            // No ultimate maxways animation, proceed with cascade
            this.performCascade();
        }

        /**
         * Called when ultimate maxways animation completes.
         */
        private onUltimateMaxwaysComplete(message?: Zen.IMessage): boolean {
            this.performCascade();
            return false;
        }

        /**
         * Performs the actual cascade operation.
         */
        private performCascade(): void {
            const removePositions = this.getRemovePositions(this._cascadeResult.explodePositions);
            const addedSymbols = this.getAddedSymbols();

            // Generate an action queue for removing symbols within the main matrix.
            const removeMainMatrixSymbolsActions = new Zen.ActionQueue("RemoveMainMatrixSymbols");
            removeMainMatrixSymbolsActions.add(new TweenFloatingSymbolsAction(this._cascadeResult));
            removeMainMatrixSymbolsActions.add(new Zen.Slots.RemoveSymbolsAction(GameDataContainer.SYMBOL_MATRIX_NAME, removePositions));
            removeMainMatrixSymbolsActions.add(new ApplyBlastToInsertDelayAction());

            // Generate an action queue for cascading symbols within the main matrix.
            const cascadeMainMatrixSymbolsActions = new Zen.ActionQueue("CascadeMainMatrixSymbols");
            cascadeMainMatrixSymbolsActions.add(new CascadeAndInsertNewSymbolsAction(
                GameDataContainer.SYMBOL_MATRIX_NAME, addedSymbols, true
            ));

            // Run removal first, then cascade
            this.runConcurrentQueues([removeMainMatrixSymbolsActions], () => {
                this.runConcurrentQueues([cascadeMainMatrixSymbolsActions], () => {
                    this.complete();
                });
            });
        }



        /**
         * Runs the given queues concurrently then calls the given complete callback once all are done.
         * @param queues The queues to run concurrently.
         * @param completionCallback The callback to run once all given queues complete running.
         */
        private runConcurrentQueues(queues: Zen.ActionQueue[], completionCallback: () => void): void {
            this._actionQueues = queues;

            // Subscribe to all queue completions.
            for (const queue of this._actionQueues) {
                queue.subscribeToCompletion(this, () => {

                    // Remove the queue reference once it has completed.
                    // If there are none left, run the given completion callback.
                    Zen.ArrayUtilities.remove(this._actionQueues, queue);
                    if (this._actionQueues.length === 0) {
                        completionCallback();
                    }
                });
            }

            /**
             * Then, start all queues together. Slice the queue list in case any complete immediately.
             * If they do the above completion callback will run and they'd be removed from the list as we iterate it.
             * 
             * We could also traditionally solve this by iterating them in reverse, but we want to respect the order of
             * the provided queue list as the execution order could matter.
             */
            for (const queue of this._actionQueues.slice()) {
                this._startedQueues[queue.name] = true;
                queue.execute();
            }
        }

        /**
         * Returns the symbols to be added at each location, sorted by associated matrix.
         */
        private getAddedSymbols(): Zen.NumericDictionary<string> {
            const addedSymbols: Zen.NumericDictionary<string> = {};
            const mainMatrix = Zen.Slots.SymbolMatrix.getInstance(GameDataContainer.SYMBOL_MATRIX_NAME);
            const maxIndex = mainMatrix.size.x * mainMatrix.size.y * mainMatrix.size.z;

            for (const locationKey of Object.keys(this._cascadeResult.addedSymbols)) {
                const location = Number(locationKey);

                // Skip indices that are beyond the main matrix (bonus matrix positions)
                if (location >= maxIndex) {
                    continue;
                }

                addedSymbols[location] = this._cascadeResult.addedSymbols[location];
            }

            return addedSymbols;
        }



        /**
         * Gets the positions of the symbols to remove (in most cases, x/y/z = column/row/slice).
         * @param indices The symbol matrix indices to retrieve positions from.
         */
        private getRemovePositions(indices: number[]): Zen.Vector3[] {
            const output: Zen.Vector3[] = [];

            // If no removals sequences exist, boot.
            if (!Zen.Utilities.exists(indices)) {
                return output;
            }

            const mainMatrix = Zen.Slots.SymbolMatrix.getInstance(GameDataContainer.SYMBOL_MATRIX_NAME);
            const mainProjector = mainMatrix.defaultProjector;
            const maxIndex = mainMatrix.size.x * mainMatrix.size.y * mainMatrix.size.z;

            for (const index of indices) {
                // Skip indices that are beyond the main matrix (bonus matrix positions)
                if (index >= maxIndex) {
                    continue;
                }

                const absoluteIndex = mainProjector.project(index);
                const pos3d = mainProjector.unproject3d(absoluteIndex);

                // Validate position is within matrix bounds
                if (pos3d.x >= 0 && pos3d.x < mainMatrix.size.x &&
                    pos3d.y >= 0 && pos3d.y < mainMatrix.size.y &&
                    pos3d.z >= 0 && pos3d.z < mainMatrix.size.z) {
                    output.push(pos3d);
                }
            }

            return output;
        }
 }
}