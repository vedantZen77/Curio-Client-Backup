module Game {

    /**
     * Defines anticipation timings for a specified case.
     */
    export interface IAnticipationTimingControlTimingPreset {

        /**
         * The landing delay for an anticipating symbol group
         */
        delay: number;

        /**
         * The landing delay for a non anticipating symbol group
         */
        noHitDelay: number;

        /**
         * (Optional) An additional set of conditions to match this preset
         */
        conditions?: Zen.IConditionalDefinition;
    }


    /**
     * Maps an IAnticipationTimingControlTimingPreset to a collection of anticipation IDs.
     */
    export interface IAnticipationTimingControlTimingMap {

        /**
         * A list of anticipation ID strings to map to a timing preset.
         */
        anticipationIDs: string[];

        /**
         * The name of the timing preset group to use.
         */
        timingPresetName: string;
    }


    /**
     * Configuration for {@link AnticipationTimingControlBehavior}. Provides needed timing map and preset information.
     */
    export class AnticipationTimingControlBehaviorConfig extends Zen.TriggerOnMessageBehaviorConfig {

        /**
         * The symbol matrix mode to switch to when anticipating.
         */
        public symbolMatrixMode: string;

        /**
         * The name of the symbol group set in symbolsConfig that this will reference.
         * Usually should reference the visible symbol groups.
         */
        public symbolMatrixSymbolGroupSet: string;

        /**
         * The set of timing preset groups. These are mapped via the "timingMap".
         */
        public timingPresets: Zen.Dictionary<IAnticipationTimingControlTimingPreset[]>;

        /**
         * A list of mappings of various anticipations to the the proper timing preset groups.
         */
        public timingMap: IAnticipationTimingControlTimingMap[];

        /**
         * The prefix of the symbol matrix animator names. Will automatically attach group index when searching for the animator.
         * DEFAULT: "Animator_"
         */
        public animatorPrefix: string = "Animator_";

        /**
         * The name of the symbol matrix to refer to.
         * DEFAULT: GameDataContainer.SYMBOL_MATRIX_NAME
         */
        public symbolMatrixName: string = GameDataContainer.SYMBOL_MATRIX_NAME;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );
            this.retrieveRequiredFields( jsonConfiguration, ["symbolMatrixMode", "timingPresets", "timingMap", "symbolMatrixSymbolGroupSet"] );
            this.retrieveOptionalFields( jsonConfiguration, ["animatorPrefix", "symbolMatrixName"] );
        }

    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( AnticipationTimingControlBehaviorConfig, AnticipationTimingControlBehavior, "anticipationTimingControl" )
    );
}