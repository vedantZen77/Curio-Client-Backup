module Game {

    /**
     * Moves symbols from symbol matrix to win presentation, then adjusts visibility on both.
     * Performs the opposite on interrupt.
     */
    export class MoveSymbolsToWinPresentationBehavior extends Zen.TriggerOnMessageBehavior {

        private _symbolMatrix: Zen.Slots.ISymbolMatrix;
        private _numSymbolsInVisArea: number;
        private _paylineContainerName: string;
        private _paylineTextContainerName: string;
        private _paylineContainer: Zen.IGameObject;
        private _paylineTextContainer: Zen.IGameObject;

        /**
         * Casted config
         */
        protected _config: MoveSymbolsToWinPresentationBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MoveSymbolsToWinPresentationBehaviorConfig ) {
            super( config );

            this._paylineContainerName = config.paylineContainerName;
            this._paylineTextContainerName = config.paylineTextContainerName;

            for ( let message of this._config.interruptMessages ) {
                this.subscribe( message, this.onInterrupt.bind( this ) );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            Zen.DataManager.setValue( WinPresentation.Data.SYMBOL_MAP, undefined );
            super.destroy();
            this._symbolMatrix = undefined;
            this._paylineContainer = undefined;
            this._paylineTextContainer = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Use a query to get a reference to the configured symbol matrix.
            this._symbolMatrix = Zen.Slots.SymbolMatrix.getInstance( this._config.symbolMatrixName );

            this._numSymbolsInVisArea = this._symbolMatrix.size.x * this._symbolMatrix.size.y;

            let symbolMap: Zen.NumericDictionary<SymbolPresentationInfo> = {};
            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );

            for ( let i = 0; i < spinResult.reelState.symbolList.length; i++ ) {

                let displaySymbolConfig = new Zen.Slots.DisplaySymbolConfig();
                let json: any = {};
                json.name = `symbol_${i}_replace`;

                displaySymbolConfig.populateFromJson( json );

                let newSymbol: Zen.Slots.IDisplaySymbol = new Zen.Slots.DisplaySymbol( displaySymbolConfig );
                this.owningGameObject.addChild( newSymbol );
                newSymbol.initialize( components, behaviors );

                symbolMap[i] = new SymbolPresentationInfo( newSymbol, i );
            }

            Zen.DataManager.setValue( WinPresentation.Data.SYMBOL_MAP, symbolMap );
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            if ( this._paylineContainerName !== undefined ) {
                this._paylineContainer = this.owningGameObject.level.getObject( this._paylineContainerName );
            }

            if ( this._paylineTextContainerName !== undefined ) {
                this._paylineTextContainer = this.owningGameObject.level.getObject( this._paylineTextContainerName );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            let symbolMap = Zen.DataManager.getValue<Zen.NumericDictionary<SymbolPresentationInfo>>( WinPresentation.Data.SYMBOL_MAP );
            let symbolArray: SymbolPresentationInfo[] = [];

            for ( let i = 0; i < this._numSymbolsInVisArea; i++ ) {

                if ( symbolMap[i] === undefined ) {
                    continue;
                }

                let replacementSymbol: Zen.Slots.IDisplaySymbol = symbolMap[i].symbol;

                let cell: Zen.Slots.ISymbolMatrixCell = this._symbolMatrix.getCellAt( i );
                let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

                // replacementSymbol.swap( symbol.symbolName );
                // replacementSymbol.setAnimationState( Zen.Slots.SymbolAnimationStates.IDLE );

                replacementSymbol.transform.position.x = this._symbolMatrix.transform.position.x + cell.position.x;
                replacementSymbol.transform.position.y = this._symbolMatrix.transform.position.y + cell.position.y;

                // Instead of swapping a symbol, temporarily steal it from the symbol matrix. This way the state comes with it as-is.
                // Just remember to return it before the symbol matrix wakes up again or it will be displeased with your chicanery.
                let stolenSymbol = symbol.stealSymbolContent();
                replacementSymbol.returnStolenSymbolContent( stolenSymbol );

                // Also need to copy the symbol name over here as well.
                replacementSymbol.symbolName = symbol.symbolName;
                symbolArray.push( new SymbolPresentationInfo( replacementSymbol, i ) );
            }

            // Sort the symbols based on expected Z-order
            // symbolArray.sort( SymbolSorter.sort );
            for ( let i = 0; i < symbolArray.length; i++ ) {
                this.owningGameObject.setChildIndex( symbolArray[i].symbol, i );
            }

            // Notify listeners that the symbols have been stolen.
            Zen.DataManager.setValue( WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX, true );

            this._symbolMatrix.isVisible = false;
            this.owningGameObject.isVisible = true;
            if ( this._paylineContainer ) {
                this._paylineContainer.isVisible = true;
            }
            if ( this._paylineTextContainer ) {
                this._paylineTextContainer.isVisible = true;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new MoveSymbolsToWinPresentationBehavior( this._config as MoveSymbolsToWinPresentationBehaviorConfig );
        }

        /**
         * Interrupts the replacement symbols behavior.
         * This will hide all replacements and show the symbol matrix symbols
         */
        public onInterrupt(): boolean {

            this._symbolMatrix.isVisible = true;
            this.owningGameObject.isVisible = false;
            if ( this._paylineContainer ) {
                this._paylineContainer.isVisible = false;
            }
            if ( this._paylineTextContainer ) {
                this._paylineTextContainer.isVisible = false;
            }

            if ( Zen.DataManager.getValue<boolean>( WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX ) ) {

                let symbolMap = Zen.DataManager.getValue<Zen.NumericDictionary<SymbolPresentationInfo>>( WinPresentation.Data.SYMBOL_MAP );
                let symbolArray: SymbolPresentationInfo[] = [];

                // Quick! Put the symbols back before the symbol matrix finds out!
                for ( let i = 0; i < this._numSymbolsInVisArea; i++ ) {

                    if ( symbolMap[i] === undefined ) {
                        continue;
                    }

                    let replacementSymbol: Zen.Slots.IDisplaySymbol = symbolMap[i].symbol;

                    let cell: Zen.Slots.ISymbolMatrixCell = this._symbolMatrix.getCellAt( i );
                    let symbol = cell.getSymbol();

                    let stolenSymbol = replacementSymbol.stealSymbolContent();
                    symbol.returnStolenSymbolContent( stolenSymbol );

                    // Also switch back to the appropriate state. Static in most cases, except ones that have idle.
                    // Ensure that all symbols have idle config, even if that just points to static.
                    symbol.setAnimationState( Zen.Slots.SymbolAnimationStates.IDLE );

                    symbolArray.push( new SymbolPresentationInfo( symbol, i ) );
                }

                // Sort the symbols based on expected Z-order
                // symbolArray.sort( SymbolSorter.sort );
                for ( let i = 0; i < symbolArray.length; i++ ) {
                    this._symbolMatrix.setChildIndex( symbolArray[i].symbol, i );
                }

                // Notify listeners that the symbols are back.
                Zen.DataManager.setValue( WinPresentation.Data.SYMBOLS_TAKEN_FROM_MATRIX, false );
                Zen.Message.postPriority( SymbolLayer.Notifications.ON_RETURNED_TO_MATRIX );
            }

            return true;
        }
    }
}