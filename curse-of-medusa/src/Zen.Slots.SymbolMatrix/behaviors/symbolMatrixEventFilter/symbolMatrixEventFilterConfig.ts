module Zen.Slots {

    /**
     * Represents the configuration for an instance of the SymbolMatrixEventFilterBehavior class.
     */
    export class SymbolMatrixEventFilterBehaviorConfig extends BaseBehaviorConfig {

        private _requiredFileds: string[] = ["eventMessages"];
        private _optionalFields: string[] = ["filterSymbolNames", "filterIndices", "filterIndicesDataString", "outputMessages", "indexOutputMessageMap"];

        /**
         * The incoming messages to listen for from symbol matrix events.
         * Expects SymbolMatrixPhaseEventData to be included as the parcel.
         */
        public eventMessages: string[];

        /**
         * The symbol names to filter to.
         */
        public filterSymbolNames: string[];

        /**
         * The symbol cell indices to filter to.
         */
        public filterIndices: number[];

        /**
         * The symbol cell indices to filter to, accessed by querying the DataManager with the given string.
         */
        public filterIndicesDataString: string;

        /**
         * The output messages to send for events which pass the filter.
         * Sends the modified SymbolMatrixPhaseEventData as the parcel.
         */
        public outputMessages: IMessagePackage[];

        /**
         * A mapping of symbol cell indices to output messages. Both these and the generic output messages will be sent.
         * Sends the modified SymbolMatrixPhaseEventData as the parcel.
         */
        public indexOutputMessageMap: Dictionary<IMessagePackage[]>;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFileds );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            // Must include a form of output message.
            if ( !Utilities.exists( this.outputMessages ) && !Utilities.exists( this.indexOutputMessageMap ) ) {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "outputMessages", "Must contain outputMessages and/or indexOutputMessageMap." );
            }

            // Convert output messages to packages.
            if ( Utilities.existsAny( this.outputMessages ) ) {
                this.outputMessages = MessagePackage.fromJsonArray( this.outputMessages, MessagePostType.POST_PRIORITY );
            }

            // Convert mapped output messages to packages.
            for ( const index in this.indexOutputMessageMap ) {
                if ( this.indexOutputMessageMap.hasOwnProperty( index ) ) {
                    let mapping = this.indexOutputMessageMap[index];
                    if ( Utilities.existsAny( mapping ) ) {
                        mapping = MessagePackage.fromJsonArray( mapping, MessagePostType.POST_PRIORITY );
                    }
                }
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( SymbolMatrixEventFilterBehaviorConfig, SymbolMatrixEventFilterBehavior,
        "symbolMatrixEventFilter" ) );
}