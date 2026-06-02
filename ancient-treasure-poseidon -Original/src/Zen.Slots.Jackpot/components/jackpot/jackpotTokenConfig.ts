namespace Zen.Slots.Jackpot {

    /**
     * Configuration for jackpot tokens awarded by symbols.
     */
    export class JackpotTokenConfig extends BaseConfig {

        /**
         * The fields required in this config.
         */
        private _requiredFields: string[] = ["tokenAwardAnimatorName", "setupMessages", "playTokenAwardMessages", "numberTokenAwardAnimators",
            "tokenDepositAnimationMappings"];

        /**
         * The fields optional in this config.
         */
        private _optionalFields: string[] = ["tokenAwardSymbolMessages", "tokenDirectAwardMessages", "tokensToGrowPot", "tokensToGrowOverrides",
            "potGrowthTiers", "collapseCollectedTokens"];

        /**
         * The name of the animation component that displays awarded tokens traveling from the vis area to the pot
         */
        public tokenAwardAnimatorName: string;

        /** 
         * The messages which reset the token award to prepare for the next sequence.
         */
        public setupMessages: string[];

        /**
         * [Optional] The codes for the messages sent by symbols which award a jackpot token.
         */
        public tokenAwardSymbolMessages: string[];

        /**
         * [Optional] The codes for the messages sent that directly award a token.
         */
        public tokenDirectAwardMessages: string[];

        /**
         * The codes for messages that tell the jackpot it's time to play the token award animations.
         * This will likely be the end of the spin or cascade.
         */
        public playTokenAwardMessages: string[];

        /**
         * The mapping of vis area indices to their associated token direct deposit to pot animation names.
         */
        public tokenDepositAnimationMappings: NumericDictionary<string>;

        /**
         * The number of needed token award animators. This should be the maximum number of token award animations that will be on screen at once.
         */
        public numberTokenAwardAnimators: number;

        /**
         * [Optional] The number of tokens needed to cause the pot to grow to the next fill level.
         * If this isn't set, it is assumed the jackpot is static and does not fill up with coins.
         */
        public tokensToGrowPot: number;

        /**
         * [Optional] Overrides to the normal number of tokens to cause the pot to grow to the next fill level.
         * The key is the current tier to grow from, and the value is the number of tokens required to grow to the next.
         * If this isn't set, it is assumed the jackpot is static and does not fill up with coins.
         */
        public tokensToGrowOverrides: NumericDictionary<number>;

        /**
         * [Optional] The number of tiers the jackpot coin fill has.
         * If this isn't set, it is assumed the jackpot is static and does not fill up with coins.
         */
        public potGrowthTiers: number;

        /**
         * [Optional] Whether to collapse the number of collected tokens to equal 1 per spin, regardless of how many landed.
         * Only use this if the game math evaluates and counts all tokens within a spin as only 1 toward evaluation.
         * DEFAULT: False
         */
        public collapseCollectedTokens: boolean = false;

        /**
         * The name of this token config.
         */
        public name: string;

        /**
         * Constructs an instance of this config.
         * @param name The name of this token config.
         * @param jsonConfiguration The JSON configuration to populate this object from.
         */
        public constructor( name: string, jsonConfiguration: any ) {
            super();
            this.name = name;
            this.populateFromJson( jsonConfiguration );
        }

        /**
         * Populates this config's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );

            // These are the entry point messages, so you need at least one form of them.
            if ( !Utilities.exists( jsonConfiguration.tokenAwardSymbolMessages ) && !Utilities.exists( jsonConfiguration.tokenDirectAwardMessages ) ) {
                throw new Zen.MissingConfigFieldError( this, this.name, "tokenAwardSymbolMessages", "Jackpot tokenConfig configured without either tokenAwardSymbolMessages or tokenDirectAwardMessages." );
            }

            // These are intertwined, so you must have either both or neither
            if ( ( Utilities.exists( jsonConfiguration.tokensToGrowPot ) && !Utilities.exists( jsonConfiguration.potGrowthTiers ) )
                || ( !Utilities.exists( jsonConfiguration.tokensToGrowPot ) && Utilities.exists( jsonConfiguration.potGrowthTiers ) ) ) {
                throw new Zen.MissingConfigFieldError( this, this.name, "tokensToGrowPot", "Jackpot tokenConfig configured while having either tokensToGrowPot or potGrowthTiers, but not both." );
            }
        }
    }
}