module Game {

    /**
     * The GameUtilities provides utility classes that are specific to this game.
     */
    export class GameUtilities {

        /**
         * Attempts to enable the spin button and console based on if the appropriate conditions are met:
         *      - Bet must be valid
         *      - There is no active free game OR the active free game is not about to complete
         *      - Autoplay is not active
         * @returns True if the conditions passed and the console controls were enabled.
         */
        public static attemptToEnableConsole(): boolean {

            const autoPlayActive: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.AutoPlayData.IS_ACTIVE );
            const gameState: GameStates = Zen.DataManager.getValue( Zen.Slots.GameServiceData.GAME_STATE ) as GameStates;
            const consoleEnableStates: GameStates[] = Zen.DataManager.getValue( Zen.Slots.GameData.CONSOLE_ENABLED_GAME_STATES );
            const currentFreeGameOffer = Zen.Slots.FreeGamesUtilities.getCurrentOffer();

            // Can only enable outside of autoplay and in the appropriate configured game states.
            if ( autoPlayActive === false && consoleEnableStates.indexOf( gameState ) !== -1 ) {

                // ... and as long as we are not at the end of free games.
                if ( !currentFreeGameOffer || !( currentFreeGameOffer.gamesRemaining <= 0 ) ) {

                    // Before enabling controls or the spin button we must ensure the bet has not become invalid
                    if ( Zen.DataManager.getValue<boolean>( Zen.Slots.BetData.IS_BET_VALID ) ) {

                        // Notify the spin button that the game is ready for input
                        Zen.Message.postPriority( Zen.Console.SpinButtonMessages.CHANGE_STATE_MESSAGE,
                            { newState: Zen.Console.SpinButtonStates.STATE_READY_TO_SPIN } );

                        // Notify the console bar that the game is ready for input
                        Zen.Message.postPriority( Zen.Console.ConsoleMessage.ENABLE_CONSOLE_CONTROLS );

                        return true;
                    }
                }
            }

            return false;
        }

        /**
         * Returns the symbol list for the main vis area based on the current spin result.
         * @param state (Optional) Used to specify whether the initial state or end state of the bonus reel (after all cascades) should be retrieved.
         *  Defaults to "end" state.
         */
        public static getMainReelSymbols( state: "initialState" | "endState" = "endState" ): string[] {
            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );

            let symbolList: string[];
            if ( state === "initialState" && spinResult.cascades !== undefined ) {
                symbolList = spinResult.cascades[0].startState;
            } else {
                symbolList = spinResult.reelState.symbolList;
            }

            return symbolList;
        }

        /**
         * Returns the index at which the bonus reel's symbols begin to appear in the symbol list.
         * This can be used to convert positions for the bonus reel into matrix space for the bonus symbol matrix.
         */
        public static getBonusMatrixStartIndex(): number {
            const mainMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
            const bonusMatrixStartIndex = ( mainMatrix.size.x * mainMatrix.size.y ) + 1;
            return bonusMatrixStartIndex;
        }

        /**
         * Returns the four symbols that would appear in the bonus reel based on the current spin result.
         * @param state (Optional) Used to specify whether the initial state or end state of the bonus reel (after all cascades) should be retrieved.
         *  Defaults to "end" state.
         */
        public static getBonusMatrixSymbols( state: "initialState" | "endState" = "endState" ): string[] {
            const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME );
            const symbolList = GameUtilities.getMainReelSymbols( state );
            const startIndex = GameUtilities.getBonusMatrixStartIndex();

            return symbolList.slice( startIndex, ( startIndex + bonusMatrix.size.x ) );
        }

        /**
         * Returns the indices of any scatter symbols that are residing in the bonus reel.
         * @param symbolList The symbol list to pull the bonus reel symbols from. If not provided, the symbols currently
         *  in the bonus reel symbol matrix will be used.
         */
        public static getBonusMatrixScatterSymbolPositions( symbolList?: string[] ): number[] {
            const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME );
            let bonusReelSymbols: string[];

            if ( symbolList === undefined ) {
                bonusReelSymbols = bonusMatrix.getCells().map( cell => cell.getSymbol().symbolName );
            } else {
                const startIndex = GameUtilities.getBonusMatrixStartIndex();
                bonusReelSymbols = symbolList.slice( startIndex, ( startIndex + bonusMatrix.size.x ) );
            }

            const indexList: number[] = [];
            for ( let i = 0; i < bonusReelSymbols.length; ++i ) {
                if ( Zen.ArrayUtilities.contains( GameDataContainer.FEATURE_SYMBOL_NAMES, bonusReelSymbols[i] ) ) {
                    indexList.push( i );
                }
            }

            return indexList;
        }

        /**
         * Builds a filtered partial spin result for the bonus reel results.
         * Primarily used for retrigger anticipation analysis
         */
        public static getBonusMatrixSpinResult(): Zen.Slots.ISpinResult {
            // needs: reelState.symbolList and cascades.(startState, cascadePositions, endState, addedSymbols) for anticipation
            const fullSpinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
            let bonusGroupSymbolList: string[] = GameUtilities.getBonusMatrixSymbols( "initialState" );
            const startIndex = GameUtilities.getBonusMatrixStartIndex();

            let cascades: Zen.Slots.ICascadeResult[];
            if ( fullSpinResult.cascades ) {
                cascades = [];
                const bonusMatrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.BONUS_SYMBOL_MATRIX_NAME );
                for ( const cascade of fullSpinResult.cascades ) {
                    // Anticipation needs filtered: startState, cascadePositions, endState, addedSymbols
                    let startState: string[] = [];
                    for ( let index: number = startIndex; index <= startIndex + bonusMatrix.size.x; index++ ) {
                        startState.push( cascade.startState[index] );
                    }

                    let cascadePositions: Zen.NumericDictionary<number> = {};
                    for ( const key in cascade.cascadePositions ) {
                        if ( cascade.cascadePositions.hasOwnProperty( key ) ) {
                            continue;
                        }
                        let numericKey = parseInt( key, 10 );
                        if ( numericKey >= startIndex ) {
                            cascadePositions[key] = cascade.cascadePositions[key];
                        }
                    }

                    let endState: string[] = [];
                    for ( let index: number = startIndex; index <= startIndex + bonusMatrix.size.x; index++ ) {
                        endState.push( cascade.endState[index] );
                    }

                    let addedSymbols: Zen.NumericDictionary<string> = {};
                    for ( const key in cascade.addedSymbols ) {
                        if ( cascade.cascadePositions.hasOwnProperty( key ) ) {
                            continue;
                        }
                        let numericKey = parseInt( key, 10 );
                        if ( numericKey >= startIndex ) {
                            addedSymbols[key] = cascade.addedSymbols[key];
                        }
                    }

                    // explode positions is needed to fulfill interface requirements, filter it also.
                    let explodePositions: number[] = [];
                    for ( const explodeIndex of cascade.explodePositions ) {
                        if ( explodeIndex >= startIndex ) {
                            explodePositions.push( explodeIndex );
                        }
                    }

                    const currentCascade: Zen.Slots.ICascadeResult = {
                        // Carry over some items to fulfill interface
                        id: cascade.id,
                        isFeatureTrigger: cascade.isFeatureTrigger,

                        // add calculated fields
                        explodePositions,
                        startState,
                        endState,
                        addedSymbols,
                        cascadePositions
                    };
                    cascades.push( currentCascade );
                }
            }

            const reelState: Zen.Slots.IReelState = {
                reelStops: null,
                symbolList: bonusGroupSymbolList
            };

            const result: Zen.Slots.ISpinResult = {
                reelState,
                cascades,

                // fulfill interface
                winAmount: 0,
                totalWinAmount: 0
            };

            return result;
        }

        /**
         * Converts a win sequence context to one which will only operate on the bonus matrix.
         * This includes conversions of the symbol indices to match those present in the bonus matrix.
         * @param winContext The win sequence context to convert.
         */
        public static convertWinContextToBonusMatrixWinContext( winContext: WinSequenceContext ): WinSequenceContext {
            const bonusMatrixWinContext = winContext.clone();
            const bonusMatrixStartIndex = GameUtilities.getBonusMatrixStartIndex();

            bonusMatrixWinContext.symbolMatrix = GameDataContainer.BONUS_SYMBOL_MATRIX_NAME;

            // Filter win sequences so that they don't contain symbols/positions located on the main matrix.
            for ( const sequence of bonusMatrixWinContext.winSequences ) {
                for ( let i = ( sequence.positions.length - 1 ); i >= 0; --i ) {

                    // If within the bounds of the bonus matrix's positions, convert it to a 0-indexed position.
                    if ( sequence.positions[i] >= bonusMatrixStartIndex ) {
                        sequence.positions[i] -= bonusMatrixStartIndex;
                    } else {

                        // If targeting the main matrix, remove the symbols.
                        sequence.positions.splice( i, 1 );
                        sequence.symbols.splice( i, 1 );
                    }
                }
            }

            return bonusMatrixWinContext;
        }

        /**
         * Gets the win amount of the current spin purely awarded by cascades.
         */
        public static getCascadesWinAmount(): number {
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            let winAmount = 0;

            for ( const cascade of ( spinResult.cascades ?? [] ) ) {
                winAmount += cascade.totalWinAmount;
            }

            return winAmount;
        }

        /**
         * Gets the total win amount of the current spin.
         * @param gameState The game state whose win amount is being retrieved. 
         */
        public static getSpinWinAmount( gameState: GameStates ): number {

            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );

            // In base game, the total win amount should be an accurate summation of spin winnings + bonus winnings.
            if ( gameState === GameStates.BONUS_COMPLETE_BASE_GAME ) {
                return spinResult.totalWinAmount;

            } else {

                // Otherwise, we are in free spins, so the totalWinAmount will include wins from previous spins.
                // Filter this down so we only include the results from this wager's cascades + the potential bonus winnings.
                const bonusGame: Zen.Slots.IBonusGame = Zen.DataManager.getValue( Zen.Slots.BonusGameData.CURRENT_GAME );
                const winAmount = ( bonusGame?.winAmount ?? 0 ) + GameUtilities.getCascadesWinAmount();

                return winAmount;
            }
        }

        /**
         * Sorts all symbols in the matrix based on the sy
         */
        public static sortSymbols(): void {
            const matrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
            const symbols = matrix.getCells().map( cell => cell.getSymbol() );
            symbols.sort( SymbolSorter.sort );
            for ( let i = 0; i < symbols.length; ++i ) {
                matrix.setChildIndex( symbols[i], i );
            }
        }
    }
}