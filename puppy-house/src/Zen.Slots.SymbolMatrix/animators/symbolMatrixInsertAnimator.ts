/// <reference path="baseSymbolMatrixAnimator.ts" />

module Zen.Slots {

    /** Data for each of the attached cells */
    interface ICellData {

        /** The attached cell */
        cell: ISymbolMatrixCell;

        /** The corresponding tween */
        tween: Tween;
    }

    /**
     * A SymbolMatrix animator that performs "insert" animation mechanics via a tween.
     */
    export class SymbolMatrixInsertAnimator extends BaseSymbolMatrixAnimator<SymbolMatrixInsertAnimatorConfig>
        implements ISymbolMatrixInsertAnimator, IFactoryProduct {

        // Animation counters
        private _numSymbolsToInsert = 0;
        private _numSymbolsInserted = 0;
        private _cellData: ICellData[] = [];
        private _isFullInsert: boolean;

        /**
         * Creates a SymbolMatrixInsertAnimator instance.
         */
        public constructor() {
            super();
        }

        /**
         * Applies parameters to this factory product.
         * @param params The parameters
         */
        public applyParams( params: any ): void {
            super.applyParams( params );

            this._isFullInsert = params.isFullInsert;
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            super.destroy();
            this._cellData = undefined;
        }

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        public start( timings: ISymbolMatrixAnimatorTimings ): void {
            const cascadingTimings = timings as SymbolMatrixCascadingAnimatorTimings;

            for ( const cell of this._attachedCells ) {

                if ( Zen.Utilities.exists( cell.getSymbol() ) ) {
                    Diagnostics.error( "Cell already has a symbol:", cell );
                }

                let symbol = this._matrix.getSymbol();
                cell.setSymbol( symbol );
                this._matrix.addChild( symbol );

                // Show symbol result
                symbol.swap( this.resultSymbols[this._numSymbolsToInsert] );
                if ( this._config.animationStateUponInsertion !== undefined ) {
                    symbol.setAnimationState( this._config.animationStateUponInsertion );
                }

                this._matrix.operate( SymbolMatrixOperations.REPLACE_SYMBOL, {
                    cells: [cell],
                    symbols: [symbol.symbolName],
                    reelStripIndex: this._attachedSymbolGroup.groupIndex,
                    numShiftsUntilStop: 0
                } );

                // Set initial pre-animation position
                symbol.alpha = 1;
                symbol.isVisible = true;
                symbol.transform.position = this.getStartPosition( cell );

                // Animate to cell
                let tweenTargets = this.getTargetLocationForCell( cell ).getObjectWithComponents();
                let ease = Zen.Interpolate.InterpolateMap[this._config.ease];
                let tween = Zen.Tween.to( symbol.transform.position, cascadingTimings.duration, tweenTargets, { delay: cascadingTimings.delay, ease } )
                    .onStart( this.onSymbolInsertStart.bind( this, cell ) )
                    .onComplete( this.onSymbolInsertComplete.bind( this, cell ) );
                this._cellData.push( { cell, tween } );

                this._numSymbolsToInsert++;
            }
        }

        /**
         * If the animator has not started the actual insert yet, this updates the tween delay to the passed in value
         * @param delay The new delay to use, if the animator has not started yet
         */
        public overrideDelay( cell: ISymbolMatrixCell, delay: number ) {
            let cellData = this.getCellData( cell );
            if ( cellData.tween !== undefined ) {
                cellData.tween.options.delay = delay;
                cellData.tween.restart();
            }
        }

        /**
         * Returns whether the animator is still delaying before starting the insert motion
         * @returns Whether the animator is still delaying before starting the insert motion
         */
        public isDelaying( cell: ISymbolMatrixCell ): boolean {
            return this.getCellData( cell ).tween !== undefined;
        }

        /**
         * Returns the animation key to use for the insert animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForInsertAnimation(): string {
            return this._config.defaultInsertAnimationKey;
        }

        /**
         * Returns the animation key to use for the land animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForLandAnimation(): string {
            return this._config.defaultLandAnimationKey;
        }

        /**
         * Returns the cell size to use for insert calculations.
         */
        protected getCellSize(): Zen.Vector3 {
            return this._matrix.defaultCellConfig.size;
        }

        /**
         * Returns a vector indicating the target location for symbols inserted into the specified cell.
         * @param cell The cell whose target location will be retrieved.
         */
        protected getTargetLocationForCell( cell: ISymbolMatrixCell ): Zen.Vector3 {
            return cell.position.clone();
        }

        /**
         * Returns the position a symbol should start tweening from when inserted into the given cell.
         * @param cell The cell whose symbol is being inserted.
         */
        protected getStartPosition( cell: ISymbolMatrixCell ): Zen.Vector3 {
            const startPosition = cell.position.clone().add( this._config.offset );

            // If resetSymbolSizeMultiplier is defined, further offset the reset position.
            if ( Utilities.exists( this._config.resetSymbolSizeMultiplier ) ) {
                const cellSize = this.getCellSize();
                startPosition.x += cell.index * cellSize.x * this._config.resetSymbolSizeMultiplier.x;
                startPosition.y += cell.index * cellSize.y * this._config.resetSymbolSizeMultiplier.y;
                startPosition.z += cell.index * cellSize.z * this._config.resetSymbolSizeMultiplier.z;
            }

            return startPosition;
        }

        /**
         * Called when the insert starts.
         * @param cell The affected cell.
         */
        private onSymbolInsertStart( cell: ISymbolMatrixCell ): void {
            let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();
            this.getCellData( cell ).tween = undefined;

            if ( Zen.Utilities.exists( this._config.symbolContainerOnAnimatorStart ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, this._config.symbolContainerOnAnimatorStart );
            }

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.INSERT, this.getAnimationKeyForInsertAnimation() );

            // Notify anything interested that this symbol phase has started.
            let event = this._isFullInsert ? CascadeSymbolPhaseEvent.SYMBOL_INSERT_STARTED : CascadeSymbolPhaseEvent.SYMBOL_INSERT_NEW_STARTED;
            let parcel = new SymbolPhaseEventData( event, cell );
            Zen.Message.postPriority( event, parcel );

            // Emit start signal 
            this.onStart.emit( this );
        }

        /**
         * Called when the insert ends.
         * @param cell The affected cell.
         */
        private onSymbolInsertComplete( cell: ISymbolMatrixCell ): void {
            this._numSymbolsInserted++;

            let symbol: Zen.Slots.IDisplaySymbol = cell.getSymbol();

            if ( Zen.Utilities.exists( this._config.symbolContainerOnAnimatorComplete ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, this._config.symbolContainerOnAnimatorComplete );
            }

            // Set the (height-aware) land animation state.
            const coords = this._matrix.defaultProjector.unproject3d( cell.index, true );
            const columnIndex = coords.x;
            const symbolContent = symbol.symbolContent;
            let stateToApply: string = SymbolAnimationStates.LAND;

            const currentState = symbol.getAnimationState ? symbol.getAnimationState() : "";
            const heightStateMatch = currentState && currentState.match( /^Height([2-8])$/ );
            if ( heightStateMatch ) {
                stateToApply = currentState;
                // console.log(
                //     "[LandDebug][InsertTween] PRESERVE_HEIGHT",
                //     "| Symbol:", symbol.symbolName,
                //     "| CellIndex:", cell.index,
                //     "| Column:", columnIndex,
                //     "| CurrentState:", currentState,
                //     "| AppliedState:", stateToApply
                // );
            } else if ( symbolContent && symbolContent.animationStates ) {
                let hasLandHeightStates = false;
                for ( let height = 2; height <= 8; height++ ) {
                    const landHeightStateName = "land" + height;
                    if ( symbolContent.animationStates[landHeightStateName] ) {
                        hasLandHeightStates = true;
                        break;
                    }
                }

                const reelHeights = Zen.DataManager.getValue<number[]>(
                    Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS
                );

                if ( hasLandHeightStates && Array.isArray( reelHeights ) ) {
                    const symbolHeight =
                        reelHeights[columnIndex] !== undefined ? reelHeights[columnIndex] : 4;
                    const clampedHeight = Math.max( 2, Math.min( 8, symbolHeight ) );
                    const landHeightStateName = "land" + clampedHeight;

                    if ( symbolContent.animationStates[landHeightStateName] ) {
                        stateToApply = landHeightStateName;
                        // console.log(
                        //     "[LandDebug][InsertTween] HEIGHT_LAND",
                        //     "| Symbol:", symbol.symbolName,
                        //     "| CellIndex:", cell.index,
                        //     "| Column:", columnIndex,
                        //     "| ReelHeight:", symbolHeight,
                        //     "| AppliedState:", stateToApply
                        // );
                    } else {
                        // console.log(
                        //     "[LandDebug][InsertTween] FALLBACK_LAND_NO_HEIGHT",
                        //     "| Symbol:", symbol.symbolName,
                        //     "| CellIndex:", cell.index,
                        //     "| Column:", columnIndex,
                        //     "| ReelHeight:", symbolHeight,
                        //     "| AppliedState:", stateToApply
                        // );
                    }
                } else {
                    // console.log(
                    //     "[LandDebug][InsertTween] FALLBACK_LAND_NO_CONFIG",
                    //     "| Symbol:", symbol.symbolName,
                    //     "| CellIndex:", cell.index,
                    //     "| Column:", columnIndex,
                    //     "| HasLandHeightStates:", hasLandHeightStates,
                    //     "| HasReelHeights:", !!reelHeights,
                    //     "| AppliedState:", stateToApply
                    // );
                }
            }

            if ( stateToApply === SymbolAnimationStates.LAND ) {
                // console.log(
                //     "[LandDebug][InsertTween] APPLY_LAND",
                //     "| Symbol:", symbol.symbolName,
                //     "| CellIndex:", cell.index,
                //     "| Column:", columnIndex,
                //     "| LandKey:", this.getAnimationKeyForLandAnimation()
                // );
                symbol.setAnimationState( SymbolAnimationStates.LAND, this.getAnimationKeyForLandAnimation() );
            } else {
                symbol.setAnimationState( stateToApply );
            }

            // Notify anything interested that this symbol phase has ended.
            let event = this._isFullInsert ? CascadeSymbolPhaseEvent.SYMBOL_INSERT_ENDED : CascadeSymbolPhaseEvent.SYMBOL_INSERT_NEW_ENDED;
            let parcel = new SymbolPhaseEventData( event, cell );
            Zen.Message.postPriority( event, parcel );

            // All symbols inserted
            if ( this._numSymbolsInserted === this._numSymbolsToInsert ) {
                this.onAnimationComplete.emit( this );
                this.onComplete.emit( this );
            }
        }

        private getCellData( cell: ISymbolMatrixCell ) {
            return Zen.ArrayUtilities.find( this._cellData, ( data ) => data.cell === cell );
        }
    }
}
