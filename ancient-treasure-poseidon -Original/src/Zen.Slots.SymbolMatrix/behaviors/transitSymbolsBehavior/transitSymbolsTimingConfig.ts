module Zen.Slots {

    /** Contains configuration data for controlling the timing of transitting symbols */
    export class TransitSymbolsTimingConfig {

        /**
         * The time unit size, used to make the time configuration more user friendly,
         * and also to provide a simple way to uniformly adjust the timing
         */
        public timeUnitSize: number;

        /**
         * A map, keyed by transit profile name, with values indicating a range of the number of time units that should be waited before spawning
         * the first transit symbol after the behavior has been told to "start".
         */
        public initialDelayAfterStartForTransitProfile: Dictionary<Maths.NumberRange>;

        /**
         * A map, keyed by transit profile name, with values indicating the number of time units after the behavior has been told to "taper",
         * that it can no longer spawn transit symbols.
         */
        public endTimeAfterTaperForTransitProfile: Dictionary<number>;

        /**
         * A map, keyed by stack size, with values indicating a range of the number of time units that should be waited after spawning a stack of symbols,
         * before spawning the next stack of symbols.  The stack size key is for the size of the current stack.  Typically, the longer the stack,
         * the more the next stack should be delayed (to give the current stack more time to get out of the way).
         */
        public delayBetweenTransitsForStackSize: NumericDictionary<Maths.NumberRange>;

        /**
         * Populates fields from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            if ( Utilities.exists( jsonConfiguration.timeUnitSize ) ) {
                this.timeUnitSize = Number( jsonConfiguration.timeUnitSize );
            }

            if ( Utilities.exists( jsonConfiguration.initialDelayAfterStartForTransitProfile ) ) {
                this.initialDelayAfterStartForTransitProfile = this.getDictionaryOfRanges( jsonConfiguration.initialDelayAfterStartForTransitProfile );
            }

            if ( Utilities.exists( jsonConfiguration.endTimeAfterTaperForTransitProfile ) ) {
                this.endTimeAfterTaperForTransitProfile = jsonConfiguration.endTimeAfterTaperForTransitProfile;
            }

            if ( Utilities.exists( jsonConfiguration.delayBetweenTransitsForStackSize ) ) {
                this.delayBetweenTransitsForStackSize = this.getDictionaryOfRanges( jsonConfiguration.delayBetweenTransitsForStackSize );
            }
        }

        private getDictionaryOfRanges( jsonConfiguration: any ) {

            let dict: Dictionary<Maths.NumberRange> = {};

            for ( let key of Object.keys( jsonConfiguration ) ) {
                let range = new Maths.NumberRange( 0 );
                range.populateFromJson( jsonConfiguration[key] );
                dict[key] = range;
            }

            return dict;
        }
    }
}