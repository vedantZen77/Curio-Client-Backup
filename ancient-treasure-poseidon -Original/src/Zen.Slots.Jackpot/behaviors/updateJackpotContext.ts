module Zen.Slots.Jackpot {

    /**
     * On message, collects the jackpot token context from the data manager and updates the jackpot handler.
     * WARNING: This overwrites what is there, so the current context will not be maintained.
     */
    export class UpdateJackpotContextBehavior extends Zen.TriggerOnMessageBehavior {

        /** Casted config */
        protected _config: UpdateJackpotContextConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: UpdateJackpotContextConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            // Get the context from the data manager.
            let tokenCollection: any = Zen.DataManager.getValue( Zen.Slots.GameServiceData.TOKEN, this._config.contextName );

            // Do nothing if we have no information from the data manager.
            if ( !Zen.Utilities.exists( tokenCollection ) ) {
                if ( this._config.clearIfUndefined ) {
                    tokenCollection = 0;
                } else {
                    return;
                }
            }

            // Get the collected tokens. First try to parse the number directly, then try to parse this as an array of collected tokens.
            let tokens: number = NumberUtilities.parseInt( tokenCollection );
            if ( isNaN( tokens ) ) {
                tokens = tokenCollection.tokenIDsAwarded?.length;
            }

            // Do nothing if we weren't able to parse the data as it was given.
            if ( !Zen.Utilities.exists( tokens ) || isNaN( tokens ) ) {
                zenDiagnostics.warn( `UpdateJackpotContextBehavior.trigger:: Unable to parse jackpot token number from context ${ this._config.contextName }.` +
                    "\nContext returned: ", tokenCollection );
                return;
            }

            // Calculate the tier from the number of collected tokens, if we have an amount per tier.
            let tier: number = 0;
            if ( this._config.tokensToGrowOverrides !== undefined && Object.keys( this._config.tokensToGrowOverrides ).length > 0 ) {

                // Calculate the tier if the thresholds are variable per tier.
                let tokensToGrow: number;
                while ( tokens > 0 ) {

                    // Get the threshold for this tier, or the default if one isn't supplied.
                    tokensToGrow = ( this._config.tokensToGrowOverrides[tier] ?? this._config.tokensToGrowPot );

                    // If we don't have enough to grow again, break and leave the token remainder.
                    if ( tokens < tokensToGrow ) {
                        break;
                    }

                    // Grow to the next tier. Remove the spent tokens.
                    tier++;
                    tokens -= tokensToGrow;

                    // Keep tokens from going negative.
                    tokens = Math.max( 0, tokens );
                }
            } else {

                // Simply calculate the tier if there's only one threshold.
                tier += Math.floor( tokens / this._config.tokensToGrowPot );

                // Get the remainder of the tokens toward the next tier.
                tokens = tokens % this._config.tokensToGrowPot;
            }

            // If we have a max growth tier, cap it to that.
            if ( Utilities.exists( this._config.potGrowthTiers ) ) {
                tier = Math.min( tier, this._config.potGrowthTiers );
            }

            // Create the jackpot context object.
            // The indices of collected tokens are not given by the data manager.
            let jackpotContext: Zen.Slots.Jackpot.IJackpotContext = {
                awardedTokenIndices: undefined,
                jackpotGrowthTier: tier,
                numberTokensDeposited: tokens
            };

            // Send the update message.
            Zen.Message.postPriority( Zen.Slots.Jackpot.JackpotMessages.SET_JACKPOT_CONTEXT, jackpotContext );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new UpdateJackpotContextBehavior( this._config );
        }
    }
}