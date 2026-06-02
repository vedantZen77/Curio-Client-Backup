module Zen.GameServiceAdapter {

    /**
     * Data shape for new user override information.  If optionally defined in config, this will be used
     * instead of information provided in the packet
     */
    export interface INewUserOverrides{

        /**
         * The list of symbols (in symbol matrix order) to use instead of the refresh packet
         */
        symbols?: string[];

        /**
         * The reelStops to use instead of the refresh packet
         */
        reelStops?: number[];
        
        /**
         * The reelSet to use instead of the refresh packet
         */
        reelSet?: string;
    }

    /**
     * Configuration data container, specific for Anvil
     */
    export class AnvilConfiguration extends ASFConfiguration {

        /**
         * Collection of feature properties. Referenced both by ASFClient internally as well as game client
         */
        public featureInfo: AnvilFeatureConfiguration;

        /**
         * A dynamic config value which can return the name of the feature from which reel results are pulled when
         * building the spin result. If not provided the reel set in the packet's slotData will be used as a fallback.
         */
        public reelResultOverrides: Zen.DynamicConfigValue<string>;

        /**
         * TRUE if wins from additional spin results should be included in the primary wins.
         */
        public useAdditionalWins: boolean = false;

        /**
         * (Optional) A dictionary of xml attribute names that can be customized per game
         * Needed because attribute names keep changing per game, and this way they can be specified in serviceConfig
         */
        public packetAttributeOverrides: Dictionary<string>;

        /**
         * (Optional) A mapping of symbol names to other symbol names which are a subtype of the mapped symbol.
         * Used when deriving reel stops to determine equivalent symbols for a given symbol type.
         */
        public symbolSubtypes: Zen.Dictionary<string[]>;

        /**
         * (Optional) If true, generated {@link AnvilVisibleArea} instances will attempt to automatically determine
         * their reel stops based on the active reel set and landed symbols if the reel stops aren't provided.
         */
        public deriveReelStopsIfNotProvided: boolean;

        /**
         * (Optional) If provided, contains overrides to use in place of information provided by the packet, but only
         * in the case of a newUser and during a refresh
         */
        public newUserOverrides: INewUserOverrides;

        /**
         * (Optional) A dynamic config value that can return a reelSet to use if the reelSet provided by the service
         * is not a valid option.  This can occur if a reelSet in the service is "virtual" where on bonus entry it may
         * specify (for example) a "Respin" reelSet, but that is not a valid selection, and on the 1st spin of respins, the
         * service does eventually provide a valid reelSet.  Given the way Zen is built, a valid reelSet must always be
         * specified, so this provides a way to override the "virtual" reelSet.
         */
        public defaultReelSetIfSpecifiedDoesNotExist: DynamicConfigValue<string>;

        /**
         * Populate this container with a configuration provided as a JSON object
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ): void {
            super.configureFromJSON( json );

            // Re-parse these and use the newer class
            if ( Utilities.exists( json.gameStates ) ) {
                this.gameStates = [];
                for ( let jsonState of json.gameStates ) {
                    let state = new AnvilGameStateDefinition();
                    state.configureFromJSON( jsonState );
                    this.gameStates.push( state );
                }
            }

            this.featureInfo = new AnvilFeatureConfiguration( json.featureInfo );
            this.reelResultOverrides = new Zen.DynamicConfigValue( json.reelResultOverrides );
            this.symbolSubtypes = json.symbolSubtypes ?? {};
            this.deriveReelStopsIfNotProvided = json.deriveReelStopsIfNotProvided ?? false;
            this.defaultReelSetIfSpecifiedDoesNotExist = new Zen.DynamicConfigValue( json.defaultReelSetIfSpecifiedDoesNotExist );
            this.useAdditionalWins = json.useAdditionalWins ?? false;
            this.packetAttributeOverrides = json.packetAttributeOverrides ?? {};
            this.newUserOverrides = json.newUserOverrides;
        }
    }
}
