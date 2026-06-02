module Zen {

    /**
     * Represents the configuration for an instance of the TweenOnMessageBehavior class. This behavior can 
     * apply the tweens supplied as temporary tweenBehaviors attached to it's parent object.
     */
    export class TweenOnMessageBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * Represents whether this is a flattened, legacy version of the TweenOnMessageBehavior where the entire config
         * was configured as a single tween entry rather than containing an array of them.
         */
        private _isFlattenedConfig: boolean = false;

        /**
         * (Optional) All configured entries, each containing tweens and the messages which trigger them in various ways.
         * See {@link TweenOnMessageBehaviorEntry}.
         * 
         * If not included, the behavior itself can be configured as a singular entry.
         */
        public tweenEntries: ITweenOnMessageBehaviorEntry[] = [];

        /**
         * (Optional) Trigger conditions that must be met for any entries to be triggered.
         */
        public triggerConditions: Zen.IConditionalDefinition;

        /**
         * If true, all tweens on the owning object will be cleared out or paused when the behavior triggers.
         */
        public clearTweensOnTrigger: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveOptionalField( jsonConfiguration, "clearTweensOnTrigger" );

            this.triggerConditions = jsonConfiguration.triggerConditions;

            // If an array of entries was configured, parse all of them.
            if ( Zen.Utilities.exists( jsonConfiguration.tweenEntries ) ) {
                for ( const entryConfig of jsonConfiguration.tweenEntries ) {
                    this.tweenEntries.push( entryConfig );
                }
            } else {

                // Fallback to treating the entire config as a singular entry.
                // This maintains backwards compatibility with existing behavior instances.
                this.tweenEntries.push( jsonConfiguration );

                this._isFlattenedConfig = true;
            }
        }

        /**
         * Returns whether or not this config is structured in a flattened format, where the entire config should
         * be treated as a singular entry.
         * @returns Whether or not this config is structured in a flattened format.
         */
        public get isFlattenedConfig(): boolean {
            return this._isFlattenedConfig;
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( TweenOnMessageBehaviorConfig, TweenOnMessageBehavior, "tweenOnMessage" ) );
}