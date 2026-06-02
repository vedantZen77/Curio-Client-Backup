module Game {

    // tslint:disable

    interface ISymbolSortContainer {
        symbol: Zen.Slots.IDisplaySymbol;
        state: string;
        priority: number;
    }

    /**
     * Win presentation summary behavior
     */
    export class WinPresentationSequenceBehavior extends Zen.BaseBehavior {

        private _depthOrder: any[];

        /**
         * Casted config.
         */
        protected _config: WinPresentationSequenceBehaviorConfig;

        /**
         * The symbol matrix to use in the presentation.
         */
        protected _symbolMatrix: Zen.Slots.ISymbolMatrix;

        /**
         * The action queue for win sequences.
         */
        protected _actionQueue: Zen.ActionQueue;

        /**
         * Reference to the container for the symbol win cycle, where the winning symbols exist during win presentation.
         */
        protected _winCycleParent: Zen.IGameObject;

        /**
         * Cached name of the timer used to delay the beginning of a win sequence.
         */
        protected _initialDelayTimerName: string;

        /**
         * Cached name of the timer used to delay the presentation of each win sequence.
         */
        protected _presentDelayTimerName: string;

        /**
         * The symbol animation state to apply to all visArea symbols just before completing a win sequence presentation.
         */
        protected _sequenceCompleteSymbolState: string;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this behavior.
         */
        public constructor( config: WinPresentationSequenceBehaviorConfig ) {
            super( config );

            this._initialDelayTimerName = this.name + ":InitialDelay";
            this._presentDelayTimerName = this.name + ":WinSequenceTimer";
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._symbolMatrix = undefined;
            this._winCycleParent = undefined;

            if ( this._actionQueue !== undefined ) {
                this._actionQueue.destroy();
                this._actionQueue = undefined;
            }

            super.destroy();
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            this._actionQueue = new Zen.ActionQueue( this.name );

            /* DEBUG_START */
            this._actionQueue.attachLogger( new Zen.ActionLogger( this._actionQueue ) );
            /* DEBUG_END */

            // Use a query to get a reference to the configured symbol matrix.
            this._symbolMatrix = Zen.Slots.SymbolMatrix.getInstance( this._config.symbolMatrixName );

            if ( Zen.StringUtilities.isNullOrEmpty( this._config.winCycleContainerName ) ) {
                this._winCycleParent = this._symbolMatrix;
            } else {
                this._winCycleParent = this.owningGameObject.level.getObject( this._config.winCycleContainerName );
            }

            this.subscribe( WinSequence.Operations.DO_SHOW_SEQUENCE, this.onShowSequence.bind( this ) );
            this.subscribe( WinSequence.Operations.DO_INTERRUPT_SEQUENCE, this.onInterrupt.bind( this ) );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new WinPresentationSequenceBehavior( this._config );
        }

        /**
         * Handler to start the presentation of an individual win sequence.
         * @param message The parcel should be a WinSequenceContext.
         */
        private onShowSequence( message: Zen.IMessage ): boolean {
            const context = ( message.parcel as WinSequenceContext );
            if ( Zen.Utilities.exists( context.symbolMatrix ) && context.symbolMatrix !== this._symbolMatrix.name ) {
                return false;
            }

            this._actionQueue.clear();

            this.presentSequence( context );

            this._actionQueue.add( new Zen.CallbackAction( this.complete.bind( this ) ) );
            this._actionQueue.execute();

            return true;
        }

        /**
         * Present an individual win sequence based on the context provided.
         * @param context The details for how to present the win sequence.
         */
        private presentSequence( context: WinSequenceContext ): void {

            // Cache the symbol state to apply on presentation completion
            this._sequenceCompleteSymbolState = context.sequenceCompleteSymbolState ?? Zen.Slots.SymbolAnimationStates.STATIC;

            // Set of all visArea positions from the provided win sequences, indexed by visArea position
            const winStatesByVisIndex: string[] = [];
            const nonWinStatesByVisIndex: string[] = [];

            // Collection of symbol and win information to facilitate layer ordering for the sequence
            const symbolMap = Zen.DataManager.getValue<Zen.NumericDictionary<SymbolPresentationInfo>>( WinPresentation.Data.SYMBOL_MAP );
            const symbolArray: SymbolPresentationInfo[] = [];

            // Initialize the symbol array
            const numSymbolsInVisArea = this._symbolMatrix.size.x * this._symbolMatrix.size.y;
            if ( symbolMap ) {
                for ( let i = 0; i < numSymbolsInVisArea; i++ ) {
                    symbolMap[i].isWinningSymbol = false;
                    symbolArray.push( symbolMap[i] );
                }
            }

            // Populate the win symbol states and symbol array with win information by position
            for ( const sequence of context.winSequences ) {
                for ( const position of sequence.positions ) {

                    // Index by position to create a set of unique positions
                    winStatesByVisIndex[position] = context.winningSymbolState;

                    if ( symbolArray[position] ) {
                        symbolArray[position].isWinningSymbol = true;
                    }
                }
            }

            // Populate the non-win symbol states by position
            for ( let i = 0; i < numSymbolsInVisArea; i++ ) {
                if ( winStatesByVisIndex[i] !== undefined ) {
                    continue;
                }

                nonWinStatesByVisIndex[i] = context.nonWinningSymbolState;
            }

            // Sort the symbols for proper Z-order and apply
            // NOTE: This approach assumes all symbols are parented to the same container
            // symbolArray.sort( SymbolSorter.sort );
            for ( let i = 0; i < symbolArray.length; i++ ) {
                this._winCycleParent.setChildIndex( symbolArray[i].symbol, i );
            }

            // ---------------- Start of win sequence presentation ----------------

            // Apply a pre-sequence delay, if requested
            if ( context.timers.initialDelay > 0 ) {
                this._actionQueue.add( new Zen.TimerSecondsAction( this._initialDelayTimerName, context.timers.initialDelay ) );
            }

            // Show paylines for all provided win sequences, if requested
            if ( context.showPaylines ) {

                for ( const sequence of context.winSequences ) {
                    const showPaylineParcel = {
                        paylineId: sequence.payline,
                        symbolCount: sequence.positions.length
                    };
                    this._actionQueue.add( new Zen.MessagePostAction(
                        WinSequence.Operations.DO_SHOW_PAYLINE, showPaylineParcel, true ) );
                }
            }

            // Show win amounts for all provided win sequences, if requested
            if ( context.showWinAmount ) {

                // If exactly 1 provided win sequence then post the sequence itself
                // This may happen along with the below DO_SHOW_WIN_AMOUNT posting
                if ( context.winSequences.length === 1 ) {
                    this._actionQueue.add( new Zen.MessagePostAction(
                        WinSequence.Operations.DO_SHOW_PAYLINE_INFO, context.winSequences[0], true ) );
                }

                // For each provided win sequence post a formatted win amount
                for ( const sequence of context.winSequences ) {
                    const winAmountText = Zen.CurrencyManager.formatWinDisplay( sequence.winAmount, false );

                    const showWinAmountParcel = {
                        text: winAmountText,
                        paylineId: sequence.payline,
                        symbolCount: sequence.positions.length
                    };
                    this._actionQueue.add( new Zen.MessagePostAction(
                        WinSequence.Operations.DO_SHOW_WIN_AMOUNT, showWinAmountParcel, true ) );
                }
            }

            // If SHOW_PAYLINE_INFO wasn't posted above then post with undefined to clear the display
            if ( !context.showWinAmount || context.winSequences.length !== 1 ) {
                this._actionQueue.add( new Zen.MessagePostAction(
                    WinSequence.Operations.DO_SHOW_PAYLINE_INFO, undefined, true ) );
            }

            // Show win boxes for all provided win sequences, if requested
            if ( context.showWinBoxes ) {

                // Show win boxes for all positions in the passed win sequence(s)
                this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Operations.DO_SHOW_WIN_BOXES, winStatesByVisIndex, true ) );
            }

            // Move exploding symbols to a different symbol container if one was configured.
            if ( this._config.winningSymbolsContainer ) {
                this._actionQueue.add( new MoveSymbolsToSymbolContainerAction(
                    this._config.symbolMatrixName,
                    Object.keys( winStatesByVisIndex ).map( ( key ) => Number( key ) ),
                    this._config.winningSymbolsContainer )
                );
            }

            // Set all winning vis area symbols to their win state
            const currentFeature = Zen.DataManager.getValue<GameFeature>( General.Data.CURRENT_FEATURE );
            this._actionQueue.add( new SetWinCycleSymbolsToAnimationStateAction( winStatesByVisIndex, this._symbolMatrix, currentFeature ) );

            if ( this._config.sortSymbols ) {
                this._depthOrder = Zen.Engine.game.gameConfig.configSettings["symbolDepthOrder"];

                let symbols: ISymbolSortContainer[] = [];

                for ( let i = 0; i < numSymbolsInVisArea; ++i ) {

                    let state: string;
                    if ( winStatesByVisIndex[i] !== undefined ) {
                        state = winStatesByVisIndex[i];
                    } else if ( nonWinStatesByVisIndex[i] !== undefined ) {
                        state = nonWinStatesByVisIndex[i];
                    }

                    const cell = this._symbolMatrix.getCellAt( i );
                    if ( cell ) {
                        const symbol = cell.getSymbol();
                        symbols.push( { symbol, state, priority: this.getDepthPriority( symbol.symbolName ) } );
                    }
                }

                this.doSort( symbols, context );
            }

            // Show the winning symbols for the configured amount of time
            this._actionQueue.add( new Zen.TimerSecondsAction( this._presentDelayTimerName, context.timers.duration ) );
        }

        /**
         * Handler for interrupting an win sequence presentation.
         * @param message
         */
        private onInterrupt( message: Zen.IMessage ): boolean {

            if ( this._actionQueue.isRunning ) {
                this.complete();
                return true;
            }

            return false;
        }

        /**
         * Restores display state and posts complete.
         */
        private complete(): void {

            Zen.TimerManager.stopTimer( this._initialDelayTimerName );
            Zen.TimerManager.stopTimer( this._presentDelayTimerName );

            this._actionQueue.clear();

            // Revert all visArea symbols to their post-presentation state
            // TODO Remove if determined to not be needed.
            // this._actionQueue.add( new SetVisAreaSymbolsToAnimationStateAction( this._symbolMatrix.name, this._sequenceCompleteSymbolState ) );

            // Hide all effects: paylines, line win amounts, win boxes
            this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Operations.DO_HIDE_EFFECTS, undefined, true ) );

            // Post that the win sequence is complete and presentation has been reverted to a known state
            this._actionQueue.add( new Zen.MessagePostAction( WinSequence.Notifications.ON_SEQUENCE_COMPLETED, undefined, true ) );

            this._actionQueue.execute();
        }

        private doSort( symbols: ISymbolSortContainer[], context: WinSequenceContext ): void {
            symbols.sort( ( symbolContainer1, symbolContainer2 ) => {

                // Always-on-top symbols (e.g. Wild) stay in front even when non-winning
                const aAlwaysOnTop = Zen.ArrayUtilities.contains( GameDataContainer.ALWAYS_ON_TOP_SYMBOL_NAMES, symbolContainer1.symbol.symbolName );
                const bAlwaysOnTop = Zen.ArrayUtilities.contains( GameDataContainer.ALWAYS_ON_TOP_SYMBOL_NAMES, symbolContainer2.symbol.symbolName );
                if ( aAlwaysOnTop !== bAlwaysOnTop ) {
                    return ( aAlwaysOnTop ? 1 : -1 );
                }

                if ( symbolContainer1.state !== symbolContainer2.state ) {
                    return ( ( symbolContainer1.state === context.nonWinningSymbolState ) ? -1 : 1 );
                }

                // If the priorities are different, sort based on that
                if ( symbolContainer1.priority !== symbolContainer2.priority ) {
                    return symbolContainer1.priority - symbolContainer2.priority;
                }

                const pos1 = symbolContainer1.symbol.transform.position;
                const pos2 = symbolContainer2.symbol.transform.position;

                if ( pos1.x !== pos2.x ) {
                    return ( pos2.x - pos1.x );
                } else {
                    return ( pos2.y - pos1.y );
                }
            } );

            for ( let i = 0; i < symbols.length; ++i ) {
                symbols[i].symbol.getParent().setChildIndex( symbols[i].symbol, i );
            }
        }

        // Gets the depth priority from the symbol's index within the configured `depthOrder` array.
        // Symbols lowers in the array have a higher priority/index, and are sorted in front.
        private getDepthPriority( symbolName: string ): number {
            for ( let index = 0; index < this._depthOrder.length; ++index ) {
                const stringOrArray = this._depthOrder[index];
                if ( Array.isArray( stringOrArray ) ) {
                    if ( Zen.ArrayUtilities.contains( stringOrArray, symbolName ) ) {
                        return index;
                    }
                } else {
                    if ( this._depthOrder[index] === symbolName ) {
                        return index;
                    }
                }
            }
            return -1;
        }
    }
}