module Zen.CasinoSystemAdapter {

    /**
     * Auto play configuration
     */
    export class AutoPlayConfiguration {
        /**
         * TRUE if autoplay is enabled
         */
        public enabled: boolean = false;

        /**
         * TRUE if the "custom" autoplay dialog must always be shown
         * Not available as a config option in Titan, based on win limits in Titan VShim.
         */
        public alwaysDisplayCustomScreen: boolean = false;

        /**
         * Array of spin values
         */
        public spinCountPresets: number[] = [10, 25, 50, 100];

        /**
         * TRUE if the "custom" option is available.
         * Not available as a config option in Titan, turned off always in Titan VShim.
         */
        public hasCustom: boolean = false;

        /**
         * TRUE if the "until stop" option is available.
         * Not available as a config option in Titan, turned off always in Titan VShim.
         */
        public readonly untilStop: boolean = false;

        /**
         * Maximum number of spins before autoplay stop automatically
         */
        public maxSpinsUntilStop: number;

        /**
         * TRUE if the jackpot is available (currently unused)
         */
        public stopOnJackpotWinOptionRequired: boolean = false;

        /**
         * TRUE if win limits are required
         */
        public winLimitRequired: boolean = false;

        /**
         * List of valid win limits, or "None" if none provided
         */
        public winLimitAmounts: ( string | number )[];

        /**
         * Default win limit amount
         */
        public winLimitDefault: string | number;

        /**
         * TRUE if loss limits are required
         */
        public lossLimitRequired: boolean = false;

        /**
         * List of valid loss limits, or "None" if none provided
         */
        public lossLimitAmounts: ( string | number )[];

        /**
         * Default loss limit amount
         */
        public lossLimitDefault: string | number;

        /**
         * TRUE to allow custom autoplay in Free Games
         */
        public allowCustomInFreeGames: boolean = false;

        /**
         * Populate the configuration with the given JSON object
         * @param json The JSON configuration
         */
        public configureFromJSON( json: any ) {
            if ( json ) {
                if ( Utilities.exists( json.enabled ) ) {
                    this.enabled = Boolean( json.enabled );
                }

                if ( Utilities.exists( json.spinCountPresets ) ) {
                    this.spinCountPresets = json.spinCountPresets;
                }

                if ( Utilities.exists( json.maxSpinsAllowed ) ) {
                    let value = Number( json.maxSpinsAllowed );
                    if ( !isNaN( value ) && ( value > 0 ) ) {
                        this.maxSpinsUntilStop = value;
                    }
                }

                if ( Utilities.exists( json.stopOnJackpotWinOptionRequired ) ) {
                    this.stopOnJackpotWinOptionRequired = Boolean( json.stopOnJackpotWinOptionRequired );
                }

                if ( Utilities.exists( json.winLimitRequired ) ) {
                    this.winLimitRequired = Boolean( json.winLimitRequired );
                }

                if ( this.winLimitRequired ) {
                    if ( Utilities.exists( json.winLimitPresets ) ) {
                        this.winLimitAmounts = [];
                        for ( let value of json.winLimitPresets ) {
                            this.winLimitAmounts.push( isNaN( value ) ? value : Number( value ) );
                        }
                    }

                    if ( Utilities.exists( json.winLimitDefault ) ) {
                        let value = json.winLimitDefault;
                        this.winLimitDefault = isNaN( value ) ? value : Number( value );
                    }
                }

                if ( Utilities.exists( json.lossLimitRequired ) ) {
                    this.lossLimitRequired = Boolean( json.lossLimitRequired );
                }

                if ( this.lossLimitRequired ) {
                    if ( Utilities.exists( json.lossLimitPresets ) ) {
                        this.lossLimitAmounts = [];
                        for ( let value of json.lossLimitPresets ) {
                            this.lossLimitAmounts.push( isNaN( value ) ? value : Number( value ) );
                        }
                    }

                    if ( Utilities.exists( json.lossLimitDefault ) ) {
                        let value = json.lossLimitDefault;
                        this.lossLimitDefault = isNaN( value ) ? value : Number( value );
                    }
                }
            }

            this.validateConfiguration();
        }

        /**
         * Validate the configuration settings
         */
        private validateConfiguration(): void {
            if ( !this.winLimitRequired ) {
                this.winLimitAmounts = undefined;
                this.winLimitDefault = undefined;
            }

            if ( !this.lossLimitRequired ) {
                this.lossLimitAmounts = undefined;
                this.lossLimitDefault = undefined;
            }

            if ( !this.enabled ) {
                this.alwaysDisplayCustomScreen = false;
            } else {
                this.alwaysDisplayCustomScreen = ( this.winLimitRequired || this.lossLimitRequired );
            }

            this.hasCustom = this.alwaysDisplayCustomScreen;
        }
    }
}