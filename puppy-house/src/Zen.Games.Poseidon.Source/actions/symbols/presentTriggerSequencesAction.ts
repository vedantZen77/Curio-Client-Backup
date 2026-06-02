module Game {

    /**
     * Plays trigger animations on feature trigger symbols.
     */
    export class PresentTriggerSequencesAction extends Zen.BaseAction {

        private _actions: Zen.IActionQueue;

        /**
         * Creates a new instance of this action.
         */
        public constructor() {
            super();

            this._actions = new Zen.ActionQueue( "PresentTriggerSequences" );

            /* DEBUG_START */
            this._actions.attachLogger( new Zen.ActionLogger( this._actions ) );
            /* DEBUG_END */
        }

        /**
         * Cleans up references held by this action.
         */
        public destroy(): void {
            super.destroy();
            if ( this._actions !== undefined ) {
                this._actions.clear();
                this._actions.destroy();
                this._actions = undefined;
            }
        }

        /** Names of scatter-type symbols that should use summaryHeight animations during trigger. */
        private static readonly SCATTER_SYMBOL_NAMES: string[] = [
            "SuperScatter", "Scatter", "SuperScatterAB", "ScatterAB"
        ];

        /**
         * Executes this action.
         */
        public execute(): void {
            const spinResult = Zen.DataManager.getValue<Zen.Slots.ISpinResult>( Zen.Slots.SlotData.SPIN_RESULT );
            const triggerSequences = spinResult.triggerSequences ?? spinResult.cascades?.[spinResult.cascades.length - 1].triggerSequences;

            if ( !Zen.Utilities.exists( triggerSequences ) || triggerSequences.sequences.length === 0 ) {
                this.complete();
                return;
            }

            const triggerPositions: number[] = [].concat( ...triggerSequences.sequences.map( sequence => sequence.positions ) );

            // Separate scatter/superscatter positions from other trigger symbols
            const matrix = Zen.Slots.SymbolMatrix.getInstance( GameDataContainer.SYMBOL_MATRIX_NAME );
            const scatterPositions: number[] = [];
            const otherPositions: number[] = [];

            for ( const pos of triggerPositions ) {
                const cell = matrix.getCellAt( pos );
                const symbol = cell ? cell.getSymbol() : undefined;
                if ( symbol && PresentTriggerSequencesAction.SCATTER_SYMBOL_NAMES.indexOf( symbol.symbolName ) >= 0 ) {
                    scatterPositions.push( pos );
                } else {
                    otherPositions.push( pos );
                }
            }

            // Set non-scatter trigger symbols to normal TRIGGER state
            if ( otherPositions.length > 0 ) {
                this._actions.add( new SetIndexedSymbolsToAnimationStateAction(
                    GameDataContainer.SYMBOL_MATRIX_NAME, Zen.Slots.SymbolAnimationStates.TRIGGER, otherPositions
                ) );
            }

            // Set scatter/superscatter trigger symbols to summaryHeight/summaryTurboHeight
            if ( scatterPositions.length > 0 ) {
                this.applyScatterTriggerAnimations( matrix, scatterPositions );
            }

            this._actions.add( new ApplyGameTimingAction( "triggerPresentationDuration" ) );
            this._actions.add( new Zen.CallbackAction( this.complete.bind( this ) ) );
            this._actions.execute();
        }

        /**
         * Applies height-aware summaryHeight or summaryTurboHeight animations
         * to scatter/superscatter symbols at the given positions.
         */
        private applyScatterTriggerAnimations( matrix: Zen.Slots.ISymbolMatrix, positions: number[] ): void {
            const reelHeights = Zen.DataManager.getValue<number[]>(
                Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS
            );

            // Determine if turbo spin is active
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>(
                Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE
            );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>(
                Zen.Slots.SystemSettingData.TURBO_SPIN
            );
            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;

            for ( const pos of positions ) {
                const cell = matrix.getCellAt( pos );
                const symbol = cell ? cell.getSymbol() : undefined;
                if ( !symbol ) {
                    continue;
                }

                const columnIndex = Math.floor( pos / matrix.size.y );
                const symbolHeight = ( reelHeights && reelHeights[columnIndex] !== undefined )
                    ? reelHeights[columnIndex]
                    : 4;
                const clampedHeight = Math.max( 2, Math.min( 8, symbolHeight ) );

                const symbolContent = symbol.symbolContent;
                let stateToApply: string;

                if ( isTurboSpin ) {
                    const turboStateName = "summaryTurboHeight" + clampedHeight;
                    if ( symbolContent && symbolContent.animationStates && symbolContent.animationStates[turboStateName] ) {
                        stateToApply = turboStateName;
                    } else {
                        // Fall back to normal summaryHeight if turbo state doesn't exist
                        stateToApply = "summaryHeight" + clampedHeight;
                    }
                } else {
                    stateToApply = "summaryHeight" + clampedHeight;
                }

                // Apply the state directly to the symbol
                try {
                    symbol.setAnimationState( stateToApply );
                } catch ( error ) {
                    // Silently handle missing states
                }
            }
        }

        /**
         * Skips this action. Does not trigger `complete` of this action.
         */
        public skip(): void {
            this._actions.skip();
            super.skip();
        }
    }
}