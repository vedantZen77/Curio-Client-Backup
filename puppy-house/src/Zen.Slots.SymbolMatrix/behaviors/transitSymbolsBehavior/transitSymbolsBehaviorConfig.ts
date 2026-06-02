module Zen.Slots {

    /**
     * Represents the configuration for an instance of the TransitSymbolsBehavior class.
     */
    export class TransitSymbolsBehaviorConfig extends BaseBehaviorConfig {

        /** The name of the symbol matrix */
        public matrixName: string;

        /** A list of messages that cause the transitSymbols behavior to acquire the appropriate timing configuration */
        public messagesToAcquireTimings: string[];

        /** A list of messages that cause the transitSymbols behavior to start spawning symbols to transit */
        public messagesToStart: string[];

        /** A list of messages that cause the transitSymbols behavior to taper off the spawning of symbols to transit */
        public messagesToTaper: string[];

        /** A list of messages that cause the transitSymbols behavior to stop spawning symbols to transit */
        public messagesToStop: string[];

        /**
         * A list of messages that cause the transitSymbols behavior to refresh its choosing of the symbol sequences.  A common use case
         * is to list the Zen.ServerMessage.RECEIVED_RESPONSE message, which happens when the spin result packet is received.  If
         * `useActualReelStripsForSymbolSequencesIfNotOverridden` is true, this will ensure that the reels for the incoming insert are used
         * as soon as possible.
         */
        public messagesToResetSymbolSequences: string[];

        /** The direction that stacked symbols go.  This is typically a unit vector in the direction opposite the transit/insert motion */
        public stackDirection: Vector3;

        /** A collection of the active transit profiles */
        public transitProfiles: Dictionary<TransitSymbolsTransitProfileConfig>;

        /** A collection of the timing configs */
        public timings: Dictionary<TransitSymbolsTimingConfig>;

        /** A map of symbol sequences, indexed by name.  Each symbol sequence represents a list of symbols that the transiting symbols pull from. */
        public symbolSequenceProfiles: Dictionary<string[]>;

        /**
         * The name of the default symbol sequence to use.  This can be overridden if the reel set and transit profile are specified in
         * overrideSymbolSequenceProfiles, or if useActualReelStripsForSymbolSequencesIfNotOverridden is true.
         */
        public defaultSymbolSequenceProfile: string;

        /** Allows for configuring particular reel sets and transit profiles to use a symbol sequence other than the default one. */
        public overrideSymbolSequenceProfiles: TransitSymbolsOverrideSymbolSequenceProfileConfig[];

        /**
         * If true, the actual reel strips from the Math will be used if available instead of the defaultSymbolSequenceProfile.
         * overrideSymbolSequenceProfiles still takes precedence over the actual reel strips.
         */
        public useActualReelStripsForSymbolSequencesIfNotOverridden: boolean;

        /**
         * A map of weight profiles, indexed by name.  Each weight profile configures the weights that are used to randomly select
         * the starting index within the selected symbol sequence.
         */
        public weightProfiles: Dictionary<TransitSymbolsWeightProfileConfig>;

        /**
         * The name of the default weight profile to use.  This can be overridden if the reel set and transit profile are specified in
         * overrideWeightProfiles.
         */
        public defaultWeightProfile: string;

        /** Allows for configuring particular reel sets and transit profiles to use a weight profile other than the default one. */
        public overrideWeightProfiles: TransitSymbolsOverrideWeightProfileConfig[];

        /**
         * A list of configurations for how particular symbols should be stacked together when transiting if they are stacked
         * within the symbol sequence
         */
        public symbolStacks: TransitSymbolsSymbolStackConfig[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.matrixName ) ) {
                this.matrixName = jsonConfiguration.matrixName;
            }

            if ( Utilities.exists( jsonConfiguration.messagesToAcquireTimings ) ) {
                this.messagesToAcquireTimings = jsonConfiguration.messagesToAcquireTimings;
            }

            if ( Utilities.exists( jsonConfiguration.messagesToStart ) ) {
                this.messagesToStart = jsonConfiguration.messagesToStart;
            }

            if ( Utilities.exists( jsonConfiguration.messagesToTaper ) ) {
                this.messagesToTaper = jsonConfiguration.messagesToTaper;
            }

            if ( Utilities.exists( jsonConfiguration.messagesToStop ) ) {
                this.messagesToStop = jsonConfiguration.messagesToStop;
            }

            if ( Utilities.exists( jsonConfiguration.messagesToResetSymbolSequences ) ) {
                this.messagesToResetSymbolSequences = jsonConfiguration.messagesToResetSymbolSequences;
            }

            if ( Utilities.exists( jsonConfiguration.stackDirection ) ) {
                this.stackDirection = Zen.Vector3.fromJson( jsonConfiguration.stackDirection );
            }

            if ( Utilities.exists( jsonConfiguration.transitProfiles ) ) {
                this.transitProfiles = {};
                for ( let key of Object.keys( jsonConfiguration.transitProfiles ) ) {
                    this.transitProfiles[key] = new TransitSymbolsTransitProfileConfig();
                    this.transitProfiles[key].populateFromJson( jsonConfiguration.transitProfiles[key] );
                }
            }

            if ( Utilities.exists( jsonConfiguration.timings ) ) {
                this.timings = {};
                for ( let key of Object.keys( jsonConfiguration.timings ) ) {
                    this.timings[key] = new TransitSymbolsTimingConfig();
                    this.timings[key].populateFromJson( jsonConfiguration.timings[key] );
                }
            }

            if ( Utilities.exists( jsonConfiguration.symbolSequenceProfiles ) ) {
                this.symbolSequenceProfiles = jsonConfiguration.symbolSequenceProfiles;
            }

            if ( Utilities.exists( jsonConfiguration.defaultSymbolSequenceProfile ) ) {
                this.defaultSymbolSequenceProfile = jsonConfiguration.defaultSymbolSequenceProfile;
            }

            if ( Utilities.exists( jsonConfiguration.overrideSymbolSequenceProfiles ) ) {
                this.overrideSymbolSequenceProfiles = [];
                for ( let jsonProfile of jsonConfiguration.overrideSymbolSequenceProfiles ) {
                    let profile = new TransitSymbolsOverrideSymbolSequenceProfileConfig();
                    profile.populateFromJson( jsonProfile );
                    this.overrideSymbolSequenceProfiles.push( profile );
                }
            }

            if ( Utilities.exists( jsonConfiguration.useActualReelStripsForSymbolSequencesIfNotOverridden ) ) {
                this.useActualReelStripsForSymbolSequencesIfNotOverridden = Boolean( jsonConfiguration.useActualReelStripsForSymbolSequencesIfNotOverridden );
            }

            if ( Utilities.exists( jsonConfiguration.weightProfiles ) ) {
                this.weightProfiles = {};
                for ( let key of Object.keys( jsonConfiguration.weightProfiles ) ) {
                    this.weightProfiles[key] = new TransitSymbolsWeightProfileConfig();
                    this.weightProfiles[key].populateFromJson( jsonConfiguration.weightProfiles[key] );
                }
            }

            if ( Utilities.exists( jsonConfiguration.defaultWeightProfile ) ) {
                this.defaultWeightProfile = jsonConfiguration.defaultWeightProfile;
            }

            if ( Utilities.exists( jsonConfiguration.overrideWeightProfiles ) ) {
                this.overrideWeightProfiles = [];
                for ( let jsonProfile of jsonConfiguration.overrideWeightProfiles ) {
                    let profile = new TransitSymbolsOverrideWeightProfileConfig();
                    profile.populateFromJson( jsonProfile );
                    this.overrideWeightProfiles.push( profile );
                }
            }

            // While populating from the json, record the max desired stack size of any symbol
            let maxStackSize = 0;
            if ( Utilities.exists( jsonConfiguration.symbolStacks ) ) {
                this.symbolStacks = [];
                for ( let jsonSymbolStack of jsonConfiguration.symbolStacks ) {
                    let symbolStack = new TransitSymbolsSymbolStackConfig();
                    symbolStack.populateFromJson( jsonSymbolStack );
                    this.symbolStacks.push( symbolStack );
                    maxStackSize = Math.max( maxStackSize, symbolStack.maxStackSize );
                }
            }

            // Verify that every timing config configures a delay between transits for every stack size
            // up to and including the max configured stack size
            for ( let key of Object.keys( this.timings ) ) {
                let timingConfig = this.timings[key];
                for ( let stackSize = 1; stackSize <= maxStackSize; ++stackSize ) {
                    assert(
                        Utilities.exists( timingConfig.delayBetweenTransitsForStackSize[stackSize] ),
                        `Stack size of ${maxStackSize} configured in "symbolStacks", but timing context "${key}"` +
                        ` does not provide "delayBetweenTransitsForStackSize" for a stack of that size.` );
                }
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( TransitSymbolsBehaviorConfig, TransitSymbolsBehavior, "transitSymbols" ) );
}