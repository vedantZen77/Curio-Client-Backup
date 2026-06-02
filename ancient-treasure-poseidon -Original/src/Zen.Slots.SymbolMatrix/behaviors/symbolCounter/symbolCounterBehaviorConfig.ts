module Zen.Slots {

    /**
     * Represents the configuration for an instance of the SymbolCounterBehavior class.
     */
    export class SymbolCounterBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * The name of the symbol matrix which should be referenced.
         */
        public symbolMatrixName: string = "symbolMatrix";

        /**
         * Patterns to search for on symbol names to be counted.
         */
        public patternMatch: string[];

        /**
         * If true, count only the first symbol on a reel, even if more than one may be present
         * Default: true
         */
        public firstOnly: boolean = true;

        /**
         * If quick spin is on, instead of posting a message when each group
         * lands it will post the highest reached outMessage and all of
         * the messagesOnAllGroups messages when resetting.
         */
        public collapseInQuickSpin: boolean;

        /**
         * If a quick stop is requested, instead of posting a message when each group
         * lands it will post the highest reached outMessage and all of
         * the messagesOnAllGroups messages when resetting.
         */
        public collapseInQuickStop: boolean;

        /**
         * TRUE if the symbols must be aligned at the same height on each reel.
         * FALSE if the symbols can be at any vertical position.
         */
        public requiresAlignment: boolean;

        /**
         * The groups to match by the order they come in. For example, a value of [0, 1] will only match
         * the first two groups that arrive, or [1, 3] will only match the 2nd and 4th.
         */
        public matchedGroups: number[];

        /**
         * TRUE if we should stop counting when a group lands which is missing the symbol.
         * FALSE if we should always count symbols which land regardless of gaps.
         */
        public stopOnMissedGroup: boolean;

        /**
         * An array of message codes which reset the count when received.
         */
        public resetMessages: string[];

        /**
         * A string that can be used through the DataManager to get the number of symbols
         * that can fit into a particular reel.
         */
        public reelHeightsToken?: string;

        /**
         * An array of messages to be sent when the count has incremented. The array index
         * corresponds to the current matching count.
         */
        public outMessages: Zen.MessagePackage[];

        /**
         * An array of messages to be sent when the count has incremented. Every message
         * in the array will be posted for every matched group.
         */
        public messagesOnAllGroups: Zen.MessagePackage[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Zen.Utilities.exists( jsonConfiguration.firstOnly ) ) {
                this.firstOnly = Boolean( jsonConfiguration.firstOnly );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.symbolMatrixName ) ) {
                this.symbolMatrixName = jsonConfiguration.symbolMatrixName;
            }

            if ( Zen.Utilities.exists( jsonConfiguration.patternMatch ) ) {
                this.patternMatch = Zen.ArrayUtilities.wrapAsArray( jsonConfiguration.patternMatch );
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "patternMatch" );
            }

            if ( Zen.Utilities.exists( jsonConfiguration.resetMessages ) ) {
                this.resetMessages = jsonConfiguration.resetMessages;
            } else {
                throw new Zen.MissingConfigFieldError( this, this.name, "resetMessages" );
            }

            if ( !Zen.Utilities.exists( jsonConfiguration.outMessages ) &&
                !Zen.Utilities.exists( jsonConfiguration.messagesOnAllGroups ) ) {
                throw new Error( "SymbolCounterBehaviorConfig " + this.name + " doesn't include any outMessages or "
                    + "messagesOnAllGroups. A value should be specified for either one of these fields or both." );
            } else {
                if ( Zen.Utilities.exists( jsonConfiguration.outMessages ) ) {
                    this.outMessages = Zen.MessagePackage.fromJsonArray( jsonConfiguration.outMessages, this.defaultPostType );
                }
                if ( Zen.Utilities.exists( jsonConfiguration.messagesOnAllGroups ) ) {
                    this.messagesOnAllGroups = Zen.MessagePackage.fromJsonArray( jsonConfiguration.messagesOnAllGroups, this.defaultPostType );
                }
            }

            if ( Zen.Utilities.exists( jsonConfiguration.reelHeightsToken ) ) {
                this.reelHeightsToken = jsonConfiguration.reelHeightsToken;
            }

            this.collapseInQuickSpin = jsonConfiguration.collapseInQuickSpin;
            this.collapseInQuickStop = jsonConfiguration.collapseInQuickStop;
            this.requiresAlignment = jsonConfiguration.requiresAlignment;
            this.matchedGroups = jsonConfiguration.matchedGroups;
            this.stopOnMissedGroup = jsonConfiguration.stopOnMissedGroup;
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( SymbolCounterBehaviorConfig, SymbolCounterBehavior, "symbolCounter" ) );
}