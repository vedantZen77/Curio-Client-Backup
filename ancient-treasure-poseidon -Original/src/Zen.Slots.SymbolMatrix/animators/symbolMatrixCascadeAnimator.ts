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
     * A SymbolMatrix animator that performs "cascade" animation mechanics.
     */
    export class SymbolMatrixCascadeAnimator extends BaseSymbolMatrixAnimator<SymbolMatrixCascadeAnimatorConfig>
        implements ISymbolMatrixAnimator, IFactoryProduct {

        // Animation counters.
        private _numSymbolsToCascade = 0;
        private _numSymbolsCascaded = 0;
        private _cellData: ICellData[] = [];
        private _hasUpdatedCells: boolean = false;

        /**
         * Delta of positional cascade movement.
         */
        public delta: Vector3;

        /**
         * Animator type.
         */
        public type: string = "symbolMatrixCascadeAnimator";

        /**
         * Creates a SymbolMatrixCascadeAnimator instance.
         */
        public constructor() {
            super();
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
                this._numSymbolsToCascade++;

                // Get target cell
                let targetCell = this.getTargetCell( cell );

                // Get symbol
                let symbol = cell.getSymbol();

                // Move symbol
                let targetLocation = this.getTargetLocationForCell( targetCell ).getObjectWithComponents();
                let ease = Zen.Interpolate.InterpolateMap[this._config.ease];
                let tween = Zen.Tween.to( symbol.transform.position, cascadingTimings.duration, targetLocation, { delay: cascadingTimings.delay, ease } )
                    .onStart( this.onSymbolCascadeStart.bind( this ), [cell, symbol] )
                    .onComplete( this.onSymbolCascadeComplete.bind( this ), [cell, symbol] );
                this._cellData.push( { cell, tween } );
            }
        }

        /**
         * Updates the parent cell of any attached symbols, offset by the delta attached 
         * to this animator.
         */
        public updateCellsByDelta(): void {
            const newAttachedCellIndices = [];

            for ( const cell of this._attachedCells ) {

                // Get target cell
                const targetCell = this.getTargetCell( cell );
                newAttachedCellIndices.push( targetCell.index );

                // Transfer cell symbol ownership
                targetCell.setSymbol( cell.getSymbol() );
                cell.setSymbol( undefined );
            }

            this.attachSymbolGroup( SymbolGroup.createSymbolGroup( newAttachedCellIndices ) );
            this._hasUpdatedCells = true;
        }

        /**
         * If the animator has not started the actual cascade yet, this updates the tween delay to the passed in value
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
         * Returns whether the animator is still delaying before starting the cascade motion
         * @returns Whether the animator is still delaying before starting the cascade motion
         */
        public isDelaying( cell: ISymbolMatrixCell ): boolean {
            return this.getCellData( cell ).tween !== undefined;
        }

        /**
         * Returns the target cell that the symbol in the provided cell is moving towards based on this animator's delta.
         * @param cell The cell whose target cell should be retrieved.
         */
        public getTargetCell( cell: ISymbolMatrixCell = this._attachedCells[0] ): ISymbolMatrixCell {
            const coords = this._matrix.defaultProjector.unproject3d( cell.index, true );

            // If this animator has already reparented its animated symbol to its target cell, we don't need to add delta.
            // This will already be accounted for because the attached cell will have been updated to the target cell.
            if ( !this._hasUpdatedCells ) {
                coords.x += this.delta.x;
                coords.y += this.delta.y;
                coords.z += this.delta.z;
            }

            return this._matrix.getCellAt3d( coords.x, coords.y, coords.z, true );
        }

        /**
         * Returns the animation key to use for the cascade animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForCascadeAnimation(): string {
            return this._config.defaultCascadeAnimationKey.getValue();
        }

        /**
         * Returns the animation key to use for the land animation state.  Derived classes (typically in the game) can override
         * this to return a key based on arbitrary criteria.
         * @returns The animation key
         */
        protected getAnimationKeyForLandAnimation(): string {
            return this._config.defaultLandAnimationKey.getValue();
        }

        /**
         * Returns the target location symbols should be tweened to when cascading into the specified cell.
         * @param cell The cell whose target location will be retrieved.
         */
        protected getTargetLocationForCell( cell: ISymbolMatrixCell ): Zen.Vector3 {
            return cell.position.clone();
        }

        /**
         * Called when the cascade starts.
         * @param cell The affected cell.
         * @param symbol The affected symbol.
         */
        private onSymbolCascadeStart( cell: ISymbolMatrixCell, symbol: Zen.Slots.IDisplaySymbol ): void {
            const config = this._config as SymbolMatrixCascadeAnimatorConfig;
            this.getCellData( cell ).tween = undefined;

            if ( Zen.Utilities.exists( config.symbolContainerOnAnimatorStart ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, config.symbolContainerOnAnimatorStart );
            }

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.CASCADE, this.getAnimationKeyForCascadeAnimation() );

            // Notify anything interested that this symbol phase has started.
            let parcel = new SymbolPhaseEventData( CascadeSymbolPhaseEvent.SYMBOL_CASCADE_STARTED, cell );
            Zen.Message.postPriority( CascadeSymbolPhaseEvent.SYMBOL_CASCADE_STARTED, parcel );

            // Emit start signal 
            this.onStart.emit( this );
        }

        /**
         * Called when the cascade ends.
         * @param cell The affected cell.
         * @param symbol The affected symbol.
         */
        private onSymbolCascadeComplete( cell: ISymbolMatrixCell, symbol: Zen.Slots.IDisplaySymbol ): void {
            const config = this._config as SymbolMatrixCascadeAnimatorConfig;
            this._numSymbolsCascaded++;

            if ( Zen.Utilities.exists( config.symbolContainerOnAnimatorComplete ) ) {
                this._matrix.moveSymbolToSymbolContainer( symbol, config.symbolContainerOnAnimatorComplete );
            }

            // Set the animation state.
            symbol.setAnimationState( SymbolAnimationStates.LAND, this.getAnimationKeyForLandAnimation() );

            // Notify anything interested that this symbol phase has ended.
            let parcel = new SymbolPhaseEventData( CascadeSymbolPhaseEvent.SYMBOL_CASCADE_ENDED, cell );
            Zen.Message.postPriority( CascadeSymbolPhaseEvent.SYMBOL_CASCADE_ENDED, parcel );

            // All symbols cascaded
            if ( this._numSymbolsCascaded === this._numSymbolsToCascade ) {
                this.onAnimationComplete.emit( this );
            }
        }

        private getCellData( cell: ISymbolMatrixCell ) {
            return Zen.ArrayUtilities.find( this._cellData, ( data ) => data.cell === cell );
        }
    }
}