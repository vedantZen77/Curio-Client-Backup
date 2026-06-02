module Zen.Slots {

    /**
     * Listens for messages that trigger random result symbol replacement, and then determines if any symbols
     * should be replaced.  Replacement information is made available via a data key.
     */
    export class RandomResultSymbolReplacementBehavior extends BaseBehavior implements IDataProvider {

        private _data: IRandomResultSymbolReplacementData = {};
        private _matrix: ISymbolMatrix;
        private _numReels: number;
        private _padding: number;
        private _paddedSize: number;

        /**
         * Casted config of this behavior.
         */
        protected _config: RandomResultSymbolReplacementBehaviorConfig;

        /**
         * Creates a new instance of a RandomResultSymbolReplacementBehavior.
         * @param config The configuration to be used for this behavior.
         */
        public constructor( config: RandomResultSymbolReplacementBehaviorConfig ) {
            super( config );
            this._config = config;

            this._matrix = SymbolMatrix.getInstance( this._config.symbolMatrixName );

            if ( this._config.isHorizontal ) {
                this._numReels = this._matrix.size.y;
                this._padding = this._matrix.padding.x;
                this._paddedSize = this._matrix.paddedSize.x;
            } else {
                this._numReels = this._matrix.size.x;
                this._padding = this._matrix.padding.y;
                this._paddedSize = this._matrix.paddedSize.y;
            }
        }

        /**
         * Performs destruction routines on this behavior.
         */
        public destroy(): void {
            Zen.DataManager.unregisterProvider( this );
            this._matrix = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         * @param other Any special parameters needed by custom behavior subclasses.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );
            Zen.DataManager.registerProvider( this );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): RandomResultSymbolReplacementBehavior {
            return new RandomResultSymbolReplacementBehavior( this._config );
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();
            this.subscribeAll( this._config.messagesToDetermineReplacements, this.onDetermineReplacements.bind( this ) );
        }

        /**
         * Requests a value from the data provider
         * @param propertyName The property name of the value to retrieve
         * @returns The value
         */
        public getValue<T>( propertyName: string, param?: any ): T {
            let value: any;

            switch ( propertyName ) {
                case Zen.Slots.SymbolMatrixData.RANDOM_RESULT_SYMBOL_REPLACEMENT_DATA:
                    value = this._data;
                    break;
            }
            return ( value as T );
        }

        /**
         * Returns a boolean indicating if the feature is available for the current spin.
         * Default behavior is to return true, but the game can override to selectively
         * disallow the feature.  Note that even if the feature is available, the result symbols
         * still must meet the configured criteria for the feature to actually activate.
         * @returns Whether the feature is available.
         */
        protected isFeatureAvailableForCurrentSpin() {
            return true;
        }

        private onDetermineReplacements( message: IMessage ): boolean {

            this.clearReplacementData();

            if ( this.isFeatureAvailableForCurrentSpin() ) {

                // Get the result symbols from the spin result
                const resultSymbols = this.getResultSymbolsFromSpinResult();

                // Get just the vis area from the result symbols
                const visArea = resultSymbols.map( ( reel ) => reel.slice( this._padding, this._paddedSize - this._padding ) );

                // Attempt a random replacement
                if ( this.tryReplaceResultSymbols( visArea ) ) {

                    // If successful, splice the replaced vis area into the result symbols
                    this._data.visAreaIncludingPaddingWithReplacements = resultSymbols.map( ( reel, i ) => {
                        reel = reel.slice();
                        reel.splice( this._padding, this._data.visAreaWithReplacements[i].length, ...this._data.visAreaWithReplacements[i] );
                        return reel;
                    } );
                }
            }

            return true;
        }

        private clearReplacementData() {
            this._data = {};
        }

        private getResultSymbolsFromSpinResult() {

            const spinResult: ISpinResult = Zen.DataManager.getValue<ISpinResult>( SlotData.SPIN_RESULT );
            const reelSetModel: SymbolMatrixReelSetModel = this._matrix.getModel<SymbolMatrixReelSetModel>( SymbolMatrixModelTypes.REELSET );

            const resultSymbols = [];
            for ( let i = 0; i < this._numReels; ++i ) {
                const startPosition: number = spinResult.reelState.reelStops[i] - this._padding;
                resultSymbols.push( reelSetModel.getSymbolsAt( i, startPosition, this._paddedSize ) );
            }

            return resultSymbols;
        }

        private tryReplaceResultSymbols( visAreaSymbols: string[][] ): boolean {

            // Get all the positions in the vis area that contain a symbol that's eligible for replacement
            let eligiblePositions: number[][] = [];
            for ( let i = 0; i < visAreaSymbols.length; ++i ) {
                for ( let j = 0; j < visAreaSymbols[i].length; ++j ) {
                    if ( this._config.symbolReplacements[visAreaSymbols[i][j]] ) {
                        eligiblePositions.push( [i, j] );
                    }
                }
            }
            const numSourceSymbols = eligiblePositions.length;

            // Get the merged tier data (merge all tiers in order if the number of source symbols requirement is met).
            const tierData = BaseConfig.getTieredConfig( this._config.tiers, ( tier ) => numSourceSymbols >= tier.numSourceSymbols, "shallow" );

            // Early out if the minimum requirements are not met
            if ( tierData === undefined ) {
                return false;
            }

            // Get the number of symbols to replace as a random portion of the eligible symbols.
            // As a failsafe, ensure it's at least the min number of passes (so no passes are empty),
            // and at most the number of available symbols.
            const numSymbolsToReplace = NumberUtilities.clamp(
                Math.round( NumberUtilities.getRandomNumber(
                    tierData.minPortionOfSymbolsToReplace * numSourceSymbols,
                    tierData.maxPortionOfSymbolsToReplace * numSourceSymbols ),
                ),
                tierData.minPasses, numSourceSymbols );

            // Shuffle the eligible positions, and then take a subset based on how many
            // symbols need to be replaced
            ArrayUtilities.shuffleArray( eligiblePositions );
            eligiblePositions = eligiblePositions.slice( 0, numSymbolsToReplace );

            // Get the number of symbols that should be replaced in each pass
            const numPasses = NumberUtilities.getRandomInt( tierData.minPasses, tierData.maxPasses );
            const possibleNumSymbolsPerPass = NumberUtilities.getPossiblePartitionSizes(
                numSymbolsToReplace, numPasses, tierData.maxDifferenceInReplacementsPerPass, tierData.minReplacementsPerPass );
            const numSymbolsPerPass = ArrayUtilities.getRandomElement( possibleNumSymbolsPerPass );
            ArrayUtilities.shuffleArray( numSymbolsPerPass );

            // Split the positions to be replaced into multiple passes
            this._data.replacedVisAreaPositions = [];
            for ( let passIndex = 0; passIndex < numPasses; ++passIndex ) {
                this._data.replacedVisAreaPositions.push( eligiblePositions.splice( 0, numSymbolsPerPass[passIndex] ) );
            }

            // Fill in the data for the vis area with replacements
            this._data.visAreaWithReplacements = visAreaSymbols;
            for ( let passIndex = 0; passIndex < numPasses; ++passIndex ) {
                for ( let symbolIndex = 0; symbolIndex < numSymbolsPerPass[passIndex]; ++symbolIndex ) {
                    const pos = this._data.replacedVisAreaPositions[passIndex][symbolIndex];
                    const sourceSymbolName = this._data.visAreaWithReplacements[pos[0]][pos[1]];
                    const randomTargetSymbolName = ArrayUtilities.getRandomElement( this._config.symbolReplacements[sourceSymbolName] );
                    this._data.visAreaWithReplacements[pos[0]][pos[1]] = randomTargetSymbolName;
                }
            }

            return true;
        }
    }
}