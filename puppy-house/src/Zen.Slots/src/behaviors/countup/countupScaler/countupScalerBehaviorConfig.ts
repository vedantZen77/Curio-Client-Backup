/// <reference path="ICountupScalerTier.ts" />

module Zen.Slots {

    /**
     * Configuration options for CountupScalerBehavior
     */
    export class CountupScalerBehaviorConfig extends BaseBehaviorConfig {

        /**
         * Message codes that reset the object's scale. Only have effect if the
         * current game state is defined within 'resetGameStates'
         */
        public resetMessages: string[];

        /**
         * Message code that explicitly sets the value
         */
        public setValueMessage: string;

        /**
         * Game states that respect the reset message codes
         */
        public resetGameStates: string[];

        /**
         * The duration of the scaling tween when it starts
         */
        public tweenDuration: number = 0.5;

        /**
         * Array of tier definitions that specify the scaling percentage per tier.
         * Must be in ascending order.
         */
        public tiers: ICountupScalerTier[];

        /**
         * Names of 'richCountup' types that this behavior is associated with
         */
        public linkedCountups: string[];

        /**
         * The parent object's default scale
         */
        public defaultScale: number = 1.0;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.resetMessages ) ) {
                this.resetMessages = jsonConfiguration.resetMessages;
            }

            if ( Utilities.exists( jsonConfiguration.setValueMessage ) ) {
                this.setValueMessage = jsonConfiguration.setValueMessage;
            }

            if ( Utilities.exists( jsonConfiguration.resetGameStates ) ) {
                this.resetGameStates = jsonConfiguration.resetGameStates;
            }

            if ( Utilities.exists( jsonConfiguration.tweenDuration ) ) {
                this.tweenDuration = Number( jsonConfiguration.tweenDuration );
            }

            if ( Utilities.exists( jsonConfiguration.tiers ) ) {
                this.tiers = jsonConfiguration.tiers.sort( ( tier1: ICountupScalerTier, tier2: ICountupScalerTier ) => {
                    if ( tier1.betMultiplier === undefined || tier2.betMultiplier === undefined ) {
                        // This is required to be inline to return the name of the behavior.
                        throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "betMultiplier" );
                    }
                    let a = tier1.betMultiplier;
                    let b = tier2.betMultiplier;
                    return a - b;
                } );

                for ( let tier of this.tiers ) {
                    tier.onHitMessages = MessagePackage.fromJsonArray( tier.onHitMessages as any );
                }
            }

            if ( Utilities.exists( jsonConfiguration.linkedCountups ) ) {
                this.linkedCountups = jsonConfiguration.linkedCountups;
            }

            if ( Utilities.exists( jsonConfiguration.defaultScale ) ) {
                this.defaultScale = Number( jsonConfiguration.defaultScale );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( CountupScalerBehaviorConfig, CountupScalerBehavior, "countupScaler" ) );
}