module Zen.Slots {

    /**
     * Filters all incoming symbol events and outputs only the ones specified.
     */
    export class SymbolEventFilterBehavior extends BaseBehavior {

        /**
         * Casted config.
         */
        protected _config: SymbolEventFilterBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SymbolEventFilterBehaviorConfig ) {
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
         * @param message The user data which can be passed along with the trigger event.
         */
        public trigger( message: IMessage ): boolean {

            // Ensure we were sent a parcel to filter.
            if ( !Utilities.exists( message.parcel ) ) {
                zenDiagnostics.error( "SymbolEventFilterBehavior: Event message " + message.code + " sent with no symbol data parcel." );
                return true;
            }

            // Ensure the parcel is symbol phase event data.
            let eventData: SymbolPhaseEventData = ( message.parcel as SymbolPhaseEventData );
            if ( !Utilities.exists( eventData.affectedCell ) ) {
                zenDiagnostics.error( "SymbolEventFilterBehavior: Event message " + message.code + " must have a parcel of type SymbolPhaseEventData." );
                return true;
            }

            // Filter the indices if we have any.
            if ( Utilities.existsAny( this._config.filterIndices ) ) {
                if ( this._config.filterIndices.indexOf( eventData.affectedCell.index ) === -1 ) {
                    return true;
                }
            }

            // Filter the indices if we have any.
            if ( Utilities.exists( this._config.filterIndicesDataString ) ) {
                let filterIndices = Zen.DataManager.getValue<number[]>( this._config.filterIndicesDataString );
                if ( Utilities.exists( filterIndices ) && filterIndices.indexOf( eventData.affectedCell.index ) === -1 ) {
                    return true;
                }
            }

            // Filter the names if we have any.
            if ( Utilities.existsAny( this._config.filterSymbolNames ) ) {
                if ( this._config.filterSymbolNames.indexOf( eventData.affectedCell.getSymbol().symbolName ) === -1 ) {
                    return true;
                }
            }

            // The filter passed. Send the output on the same frame with the same parcel.
            if ( Utilities.exists( this._config.outputMessages ) ) {
                Zen.Message.postPackages( this._config.outputMessages, eventData );
            }

            // If we have any mapped outputs for this index, send those too.
            let map: Dictionary<IMessagePackage[]> = this._config.indexOutputMessageMap;
            if ( Utilities.exists( map ) && Utilities.existsAny( map[eventData.affectedCell.index] ) ) {
                Zen.Message.postPackages( map[eventData.affectedCell.index], eventData );
            }

            return true;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): SymbolEventFilterBehavior {
            return new SymbolEventFilterBehavior( this._config as SymbolEventFilterBehaviorConfig );
        }
    }
}