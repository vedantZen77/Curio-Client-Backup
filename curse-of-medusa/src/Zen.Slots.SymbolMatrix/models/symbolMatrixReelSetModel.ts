module Zen.Slots {

    /**
     * The SymbolMatrixSymbolReelModel is responsible for storing a collection of all ReelStrips (BaseGame_1, BaseGame_2, etc)
     * which can then be specified to define an active ReelSet. A ReelSet is a collection of ReelStrips, where as a
     * ReelStrip is a collection of symbol names.
     * 
     * Additionally, the SymbolMatrixReelSetModel provides a mechanism to query an individual symbol or a list of symbols
     * from the active ReelSet.
     */
    export class SymbolMatrixReelSetModel extends BaseSymbolMatrixModel implements ISymbolMatrixModel {

        // A collection of all symbol strips that can be used to create a symbol set.
        private _reelStrips: Zen.Dictionary<string[]>;

        // The currently active symbol set (collection of symbol strips).
        private _activeReelSet: string[][] = [];

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._reelStrips = undefined;
            this._activeReelSet = undefined;

            super.destroy();
        }

        /**
         * Factory product type.
         */
        public get type(): string {
            return SymbolMatrixModelTypes.REELSET;
        }

        /**
         * Applies the params for this factory product.
         */
        public applyParams(params: SymbolMatrixModelConfig): void {
            super.applyParams(params);
        }

        /**
         * Initializes this modifier.
         * @param matrix
         */
        public initialize(matrix: ISymbolMatrix): void {
            super.initialize(matrix);

            this._dataProvider = (this._matrix as SymbolMatrix).getModelDataProvider(this._config.dataProvider);

            // Get configured symbol sets
            const reelStrips = this._dataProvider.reelStrips;

            // Get initial reel state
            const reelState = this._dataProvider.initialReelState;

            // console.log(
            //     "[SymbolMatrixReelSetModel] this._dataProvider: ",
            //     this._dataProvider
            // );

            // Add all reel strips and set initially active reel set
            this.addReelStrips(reelStrips);
            this.setActiveReelSet(reelState.reelSet, this._config.direction === Zen.Direction.vertical ? this._matrix.size.x : this._matrix.size.y);
        }

        /**
         * Adds a collection of symbol sets.
         * @param reelStrips 
         */
        public addReelStrips(reelStrips: Zen.Dictionary<string[]>): void {
            this._reelStrips = reelStrips;
        }

        /**
         * Sets the active symbol set.
         * @param reelSetName Name of the symbol set (BaseGame, FreeSpins, etc)
         * @param count         The number of symbol strips to be added from this set (can be thought of as the width)
         */
        public setActiveReelSet(reelSetName: string, count: number): void {
            zenDiagnostics.debug("[SymbolMatrixReelSetModel] Setting symbol set:", reelSetName);

            // Clear symbol sets
            this._activeReelSet = [];

            for (let i = 0; i < count; i++) {

                // Get symbol strip name
                const reelStripName = this.getReelStripName(reelSetName, i);

                // Get symbol strip
                const reelStrip = this._reelStrips[reelStripName];

                // Set symbol strip if exists
                if (Utilities.exists(reelStrip)) {
                    this._activeReelSet.push(reelStrip);
                } else {
                    throw new Error("[SymbolMatrixReelSetModel] ReelStrip not found. reelSet=" + reelSetName + " reelStripName=" + reelStripName);
                }
            }
        }

        /**
         * Gets the length of a reel strip.
         * @param reelStripIndex The index of the reel strip for which to get the length.
         * @returns The length of the reel strip.
         */
        public getActiveReelStripLength(reelStripIndex: number): number {
            return this._activeReelSet?.[reelStripIndex]?.length;
        }

        /**
         * Gets a reel strip from the name of the reel set and the index of the reel strip.
         * @param reelSetName The name of the reel set.
         * @param reelStripIndex The index of the reel strip.
         * @returns The reel strip, as an array of symbol names.
         */
        public getReelStrip(reelSetName: string, reelStripIndex: number): string[] {
            return this._reelStrips[this.getReelStripName(reelSetName, reelStripIndex)];
        }

        /**
         * Retrieves a symbol from the active symbol set.
         * @param x The symbol strip to query. Can be thought of as the column.
         * @param y The index within the symbol strip to query. Can be thought of as the row.
         */
        public getSymbolAt(x: number, y: number): string {

            // Get reel strip
            let reelStrip = this._config.direction === Zen.Direction.vertical ? this._activeReelSet[x] : this._activeReelSet[y];

            // Ensure symbol strip exists
            if (Utilities.exists(reelStrip)) {

                // Return symbol (wrapped)
                return reelStrip[Zen.NumberUtilities.mod(this._config.direction === Zen.Direction.vertical ? y : x, reelStrip.length)];

            } else {

                // Symbol strip does not exist, throw a soft error and return undefined
                throw new Error("[SymbolMatrixReelSetModel] ReelStrip doesn't exist at index: " + x);
            }
        }

        /**
         * Returns a list of symbols, starting at the passed x,y index with the length of count.
         * @param x         The reel strip to query from the active reel strip. Can be thought of as the column.
         * @param y         The index within the reel strip to query. Can be thought of as the row.
         * @param count     The number of symbols to return, starting at the passed x,y location.
         */
        public getSymbolsAt(x: number, y: number, count: number): string[] {
            const output = [];
            for (let i = 0; i < count; i++) {
                if (this._config.direction === Zen.Direction.vertical) {
                    output.push(this.getSymbolAt(x, y + i));
                } else {
                    output.push(this.getSymbolAt(x + i, y));
                }
            }

            return output;
        }

        /**
         * Gets the name of a reel strip from the name of the reel set and the index of the reel strip.
         * @param reelSetName The name of the reel set.
         * @param reelStripIndex The index of the reel strip.
         * @returns The name of the reel strip.
         */
        private getReelStripName(reelSetName: string, reelStripIndex: number): string {

            // Reel strips are defined as {reelSetName}_X, where X is a 1-based index. E.g. BaseGame_1, BaseGame_2, etc.
            return `${reelSetName}_${reelStripIndex + 1}`;
        }
    }
}
