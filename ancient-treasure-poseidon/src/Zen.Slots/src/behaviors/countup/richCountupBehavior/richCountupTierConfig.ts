module Zen.Slots {

    /**
     * Represents the configuration options for a single tier of rich countup.
     */
    export class RichCountupTierConfig extends BaseConfig {

        /**
         * The default post type that should be used when message packages that don't
         * explicitly configure the post type are parsed. 
         */
        private _defaultPostType: MessagePostType;

        /**
         * The assets that this tier is dependent on. If they are not fulfilled,
         * the tier's message is not sent
         */
        public assetDependencies?: string[];

        /**
         * The message that should be posted when the counting phase of the count up begins with this as the highest tier.
         */
        public messagesOnStart: IMessagePackage[];

        /**
         * The messages that should be posted when this tier is hit.
         * NOTE: if the @deprecated field `message` exists in the config, then it will be used to populate messagesOnHit
         */
        public messagesOnHit: IMessagePackage[];

        /**
         * The message that should be posted when this tier is interrupted into, i.e. this is only sent when an active count up is interrupted
         * and this tier was both the highest tier and had not yet been reached via the natural progression of the count up.
         */
        public messagesOnHitViaInterrupt: IMessagePackage[];

        /**
         * The message that should be posted when the counting phase of the count up completes with this as the highest tier.
         */
        public countingCompleteMessages: IMessagePackage[];

        /**
         * The message that should be posted when the linger phase of the count up completes with this as the highest tier.
         */
        public lingerCompleteMessages: IMessagePackage[];

        /**
         * The multiple of a bet that is required to hit this tier.
         */
        public multipleThreshold: DynamicConfigValue<number>;

        /**
         * The minimum countup rate to control countup speed while in this tier.
         */
        public minCountupRate: number;

        /**
         * The maximum countup rate to control countup speed while in this tier.
         */
        public maxCountupRate: number;

        /**
         * The early start factor override to use while in this tier.
         */
        public earlyStartFactor: number;

        /**
         * The length of time the countup should hold for if this was the highest tier hit. This can be used to give
         * some anticipation time to the countup for special tiers. Combine with holdMessage in the main config to trigger
         * other effects when the hold begins.
         */
        public holdDuration: number;

        /**
         * Whether or not this tier should be captured as an actual hit tier. If not, highestTierHit in the rich
         * countup parcel will never contain this value and it will purely be used to modify count-up values.
         */
        public isVirtual: boolean;

        /**
         * Whether countup should occur at all if this is the highest tier hit.
         * If false, the countup will immediately jump to the linger phase, displaying the max value.
         */
        public doCountup: boolean;

        /**
         * The linger time to use when the count up ends on this specific tier.
         */
        public lingerTime?: DynamicConfigValue<number>;

        /**
         * The linger time to use when a count up of this tier is interrupted.
         */
        public interruptLingerTime?: DynamicConfigValue<number>;

        /**
         * Creates a new RichCountupTierConfig, and set's the optional defaultPostType.
         * @param defaultPostType The default post type for any messagePackages
         */
        public constructor( defaultPostType: MessagePostType = MessagePostType.POST ) {
            super();
            this._defaultPostType = defaultPostType;
        }

        /**
         * Populates this object's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            this.assetDependencies = jsonConfiguration.assetDependencies;

            // If the @deprecated "message" field exists, then use it to populate messagesOnHit.
            if ( Utilities.exists( jsonConfiguration.message ) ) {
                this.messagesOnHit = MessagePackage.fromJsonArray( jsonConfiguration.message, this._defaultPostType );
            } else if ( Utilities.exists( jsonConfiguration.messagesOnHit ) ) {
                this.messagesOnHit = MessagePackage.fromJsonArray( jsonConfiguration.messagesOnHit, this._defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.messagesOnStart ) ) {
                this.messagesOnStart = MessagePackage.fromJsonArray( jsonConfiguration.messagesOnStart, this._defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.messagesOnHitViaInterrupt ) ) {
                this.messagesOnHitViaInterrupt = MessagePackage.fromJsonArray( jsonConfiguration.messagesOnHitViaInterrupt, this._defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.countingCompleteMessages ) ) {
                this.countingCompleteMessages = MessagePackage.fromJsonArray( jsonConfiguration.countingCompleteMessages, this._defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.lingerCompleteMessages ) ) {
                this.lingerCompleteMessages = MessagePackage.fromJsonArray( jsonConfiguration.lingerCompleteMessages, this._defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.multipleThreshold ) ) {
                this.multipleThreshold = new DynamicConfigValue<number>( jsonConfiguration.multipleThreshold );
            }

            if ( Utilities.exists( jsonConfiguration.lingerTime ) ) {
                this.lingerTime = new DynamicConfigValue<number>( jsonConfiguration.lingerTime );
            }

            if ( Utilities.exists( jsonConfiguration.interruptLingerTime ) ) {
                this.interruptLingerTime = new DynamicConfigValue<number>( jsonConfiguration.interruptLingerTime );
            }

            this.retrieveOptionalFields(
                jsonConfiguration,
                ["minCountupRate", "maxCountupRate", "earlyStartFactor", "holdDuration", "isVirtual", "doCountup"]
            );
        }
    }
}