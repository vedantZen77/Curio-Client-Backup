module Zen.Slots {

    /**
     * Filters all incoming symbol matrix phase events and outputs only the ones specified.
     */
    export class SymbolMatrixEventFilterBehavior extends BaseBehavior {

        private _filteredData: SymbolMatrixPhaseEventData;

        /**
         * Casted config.
         */
        protected _config: SymbolMatrixEventFilterBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SymbolMatrixEventFilterBehaviorConfig ) {
            super( config );

            this._config = config;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy() {
            super.destroy();
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Subscribe to all incoming symbol event messages.
            this.subscribeAll( this._config.eventMessages, this.trigger.bind( this ) );
        }

        /**
         * Triggers the behavior of this component.
         * @param message Message information which triggered this.
         */
        public trigger( message: IMessage ): boolean {

            // Verify the sent data is a valid SymbolMatrixPhaseEventData.
            this.verifySentData( message );

            // The data isn't valid, so we can't do anything.
            if ( this._filteredData === undefined ) {
                return true;
            }

            // Filter the passed in data based on the configured conditions.
            this.filterData();

            // None of the symbols passed the filter, so ditch.
            if ( this._filteredData.affectedCells.length === 0 ) {
                return true;
            }

            // Send the filtered event data with all configured message outputs.
            this.sendEventData();

            return true;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): SymbolMatrixEventFilterBehavior {
            return new SymbolMatrixEventFilterBehavior( this._config as SymbolMatrixEventFilterBehaviorConfig );
        }

        /**
         * Verify the sent data is a valid SymbolMatrixPhaseEventData.
         * @param message The massage object sent with data.
         */
        private verifySentData( message: IMessage ): void {

            // Ensure we were sent a parcel to filter.
            if ( !Utilities.exists( message.parcel ) ) {
                zenDiagnostics.error( "SymbolMatrixEventFilterBehavior: Event message " + message.code + " sent with no symbol matrix data parcel." );
                this._filteredData = undefined;
                return;
            }

            // Ensure the parcel is symbol matrix phase event data.
            let eventData: SymbolMatrixPhaseEventData = ( message.parcel as SymbolMatrixPhaseEventData );
            if ( !Utilities.exists( eventData.affectedCells ) ) {
                zenDiagnostics.error( "SymbolEventFilterBehavior: Event message " + message.code + " must have a parcel of type SymbolMatrixPhaseEventData." );
                this._filteredData = undefined;
                return;
            }

            // Save the event data for filtration.
            // Copy the eventData.
            // This behavior modifies _filteredData
            // and will change the message parcel if just
            // assigned to _filteredData
            if ( Zen.Utilities.exists( this._filteredData ) ) {
                // Reuse the _filteredData object to save the 
                // garbage collector
                this._filteredData.phaseEventName = eventData.phaseEventName;
                this._filteredData.symbolMatrix = eventData.symbolMatrix;
                this._filteredData.affectedCells = eventData.affectedCells;
            } else {
                // If _filteredData hasn't been created, create it here
                this._filteredData = new SymbolMatrixPhaseEventData(
                    eventData.phaseEventName,
                    eventData.symbolMatrix,
                    eventData.affectedCells );
            }
        }

        /**
         * Filter the passed in data based on the configured conditions.
         */
        private filterData(): void {

            // Filter all of the cells within the matrix phase to just those which match the parameters.
            let filteredCells: ISymbolMatrixCell[] = [];
            for ( let cell of this._filteredData.affectedCells ) {
                cell = cell as ISymbolMatrixCell;

                // Filter the indices if we have any.
                if ( Utilities.existsAny( this._config.filterIndices ) ) {
                    if ( this._config.filterIndices.indexOf( cell.index ) === -1 ) {
                        continue;
                    }
                }

                // Filter the indices from the data manager if we have any.
                if ( Utilities.exists( this._config.filterIndicesDataString ) ) {
                    let filterIndices = Zen.DataManager.getValue<number[]>( this._config.filterIndicesDataString );
                    if ( Utilities.exists( filterIndices ) && filterIndices.indexOf( cell.index ) === -1 ) {
                        continue;
                    }
                }

                // Filter the names if we have any.
                if ( Utilities.existsAny( this._config.filterSymbolNames ) ) {
                    if ( this._config.filterSymbolNames.indexOf( cell.getSymbol().symbolName ) === -1 ) {
                        continue;
                    }
                }

                // The filter passed, so add this cell to the filtered array.
                filteredCells.push( cell );
            }

            // Save the filtered cells to the filtered data.
            this._filteredData.affectedCells = filteredCells;
        }

        /**
         * Send the filtered event data with all configured message outputs.
         */
        private sendEventData(): void {

            // Send the output on the same frame with the filtered parcel.
            if ( Utilities.exists( this._config.outputMessages ) ) {
                Zen.Message.postPackages( this._config.outputMessages, this._filteredData );
            }

            // If we have any mapped outputs for this index, send those too.
            let map: Dictionary<IMessagePackage[]> = this._config.indexOutputMessageMap;
            if ( !Utilities.exists( map ) ) {
                return;
            }

            // Check each filtered cell to see if it has an associated mapping and send each.
            for ( const cell of this._filteredData.affectedCells ) {
                if ( Utilities.exists( map[cell.index] ) ) {
                    Zen.Message.postPackages( map[cell.index], this._filteredData );
                }
            }
        }
    }
}