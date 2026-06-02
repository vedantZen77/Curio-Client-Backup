/// <reference path="richCountupScaleConfig.ts" />

module Zen.Slots {

    /**
     * Represents the configuration for an instance of the RichCountupBehavior class. This behavior 
     * handles the interpolation and modification of a BitmapTextComponent it is added to as a behavior.
     * It will post out the messages in it's configuration at the proper time based on the multiplier 
     * definitions for each message type. Other behaviors should be configured to respond to the messages 
     * posted if other effects are to occur during the rich countup sequence.
     * 
     * To start the countup behavior, send the count-up start message with a parcel of the IRichCountupStartData
     * data shape.
     */
    export class RichCountupBehaviorConfig extends BaseBehaviorConfig {

        /**
         * The amount to randomize the displayed win amount by. This is re-rolled every update and is used to help ensure large count-ups
         * don't appear static.
         */
        public maxRandomValueOffset: number = 150;

        /**
         * The win amount we must be counting at which the random value offset will be at max.
         */
        public maxRandomValueOffsetWinAmount: number = 500000;

        /**
         * The array of all countup tiers which can potentially be hit.
         */
        public tiers: RichCountupTierConfig[];

        /**
         * The message that should be posted when the countup holds before beginning. Attributes defined in the config are merged into
         * this default value. The parcel is always set to a RichCountupParcel containing countup data.
         */
        public holdMessages: IMessagePackage[];

        /**
         * The message that should be posted when the countup begins. Attributes defined in the config are merged into
         * this default value. The parcel is always set to a RichCountupParcel containing countup data.
         */
        public startMessages: IMessagePackage[];

        /**
         * The message that should be posted when the bounce ends.
         */
        public bounceCompleteMessages: IMessagePackage[];

        /**
         * The message that should be posted when the linger ends. Attributes defined in the config are merged into
         * this default value. The parcel is always set to a RichCountupParcel containing countup data. This isn't sent 
         * if linger time is set to zero.
         */
        public lingerCompleteMessages: IMessagePackage[];

        /**
         * The message that should be posted when the countup completes. Attributes defined in the config are merged into
         * this default value. The parcel is always set to a RichCountupParcel containing countup data.
         */
        public completionMessages: IMessagePackage[];

        /**
         * The message that should be posted when the countup is interrupted and 100% skipped. Attributes defined in the config are 
         * merged into this default value. The parcel is always set to a RichCountupParcel containing countup data.
         */
        public skippedMessages: IMessagePackage[];

        /**
         * The message that should be posted when the bounce step of the countup begins. Attributes defined in the config are 
         * merged into this default value. The parcel is always set to a RichCountupParcel containing countup data.
         */
        public bounceMessages: IMessagePackage[];

        /**
         * The messages that should be posted when the countup reaches its maximum value, either through natural progression
         * or through an interrupt.
         */
        public endMessages: IMessagePackage[];

        /**
         * The message code which should trigger countup, whose parcel should be of the IRichCountupStartData data shape.
         * Default: "StartCountup".
         */
        public triggerCode: string = "StartCountup";

        /**
         * The length of time the countup should hold for before beginning. This applies to all tiers but can be overriden per-tier as well.
         * This should be used to give some anticipation time to the countup for special tiers. Combine with holdMessage in the to trigger
         * other effects when the hold begins.
         */
        public holdDuration: number;

        /**
         * The message codes which should interrupt countup.
         */
        public interruptCodes: string[] = [];

        /**
         * The message codes which should pause countup timers.
         */
        public timerPauseCodes: string[] = [];

        /**
         * The message codes which should resume countup timers.
         * If "TRUE" is passed as the parcel to these messages, the current effects surrounding the timers end
         */
        public timerResumeCodes: string[] = [];

        /**
         * The minimum duration of the countup in seconds.
         */
        public minDuration: number;

        /**
         * The maximum duration of the countup in seconds.
         */
        public maxDuration: number;

        /**
         * The default amount of time the countup should linger when it reaches the totalWin amount before posting
         * the completion message.
         */
        public defaultLingerTime: DynamicConfigValue<number>;

        /**
         * The amount of time the countup should linger when interrupted before posting the completion message.
         */
        public interruptLingerTime: DynamicConfigValue<number>;

        /**
         * How early the messages for a tier should be sent out. This is multiplied by the current count-up rate, then by the
         * bet, making it start roughly the same amount of time early regardless of count-up speed.
         */
        public earlyStartFactor: number = 0.5;

        /**
         * The configuration of a tween which will be run on the owning text component and triggered when 
         * the countup should run.
         */
        public tweenConfig: Zen.ITweenConfig;

        /**
         * The minimum countup rate, which will be used if the win amount is the same as the lowest win tier.
         */
        public minCountupRate: DynamicConfigValue<number>;

        /**
         * The maximum countup rate, which will be used if the win amount is the same as the highest win tier.
         */
        public maxCountupRate: DynamicConfigValue<number>;

        /**
         * A mapping of message codes to the amount of time the current linger should jump down to if that message comes in while lingering.
         * If not lingering or the linger time is already below the mapped number, no action is taken.
         */
        public lingerSkipMessageMap: Dictionary<number>;

        /**
         * Whether or not to allow interrupting of the linger time.
         */
        public allowLingerInterrupt: boolean = true;

        /**
         * Evenly distributed tiers
         */
        public evenlyDistributedTiers: RichCountupTierConfig[] = [];

        /**
         * Array of component names to update when the text changes.
         * If this is not provided in the configuration, it defaults to the parent component of the behavior
         */
        public textComponents: string[];

        /**
         * Mapping of scaling configurations to the names of each text component controlled by this behavior.
         * Aligns with the textComponents array.
         */
        public componentTextScale: Dictionary<RichCountupScaleConfig> = {};

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( Utilities.exists( jsonConfiguration.tiers ) ) {
                this.tiers = [];
                for ( let jsonTier of jsonConfiguration.tiers ) {
                    let tier = new RichCountupTierConfig( this.defaultPostType );
                    tier.populateFromJson( jsonTier );
                    this.tiers.push( tier );
                }
                RichCountupBehaviorConfig.organizeTiers( this.tiers, this.name, "tiers" );
            }

            if ( Utilities.exists( jsonConfiguration.evenlyDistributedTiers ) ) {
                this.evenlyDistributedTiers = [];
                for ( let jsonTier of jsonConfiguration.evenlyDistributedTiers ) {
                    let tier = new RichCountupTierConfig( this.defaultPostType );
                    tier.populateFromJson( jsonTier );
                    this.evenlyDistributedTiers.push( tier );
                }
                RichCountupBehaviorConfig.organizeTiers( this.evenlyDistributedTiers, this.name, "evenlyDistributedTiers" );
            }

            if ( Utilities.exists( jsonConfiguration.bounceMessages ) ) {
                this.bounceMessages = MessagePackage.fromJsonArray( jsonConfiguration.bounceMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.endMessages ) ) {
                this.endMessages = MessagePackage.fromJsonArray( jsonConfiguration.endMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.startMessages ) ) {
                this.startMessages = MessagePackage.fromJsonArray( jsonConfiguration.startMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.holdMessages ) ) {
                this.holdMessages = MessagePackage.fromJsonArray( jsonConfiguration.holdMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.bounceCompleteMessages ) ) {
                this.bounceCompleteMessages = MessagePackage.fromJsonArray( jsonConfiguration.bounceCompleteMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.lingerCompleteMessages ) ) {
                this.lingerCompleteMessages = MessagePackage.fromJsonArray( jsonConfiguration.lingerCompleteMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.completionMessages ) ) {
                this.completionMessages = MessagePackage.fromJsonArray( jsonConfiguration.completionMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.skippedMessages ) ) {
                this.skippedMessages = MessagePackage.fromJsonArray( jsonConfiguration.skippedMessages, this.defaultPostType );
            }

            if ( Utilities.exists( jsonConfiguration.triggerCode ) ) {
                this.triggerCode = String( jsonConfiguration.triggerCode );
            }

            if ( Utilities.exists( jsonConfiguration.interruptCodes ) ) {
                this.interruptCodes = jsonConfiguration.interruptCodes;
            } else if ( Utilities.exists( jsonConfiguration.interruptCode ) ) {
                this.interruptCodes = [String( jsonConfiguration.interruptCode )];
            }

            if ( Utilities.exists( jsonConfiguration.timerPauseCodes ) ) {
                this.timerPauseCodes = jsonConfiguration.timerPauseCodes;
            }

            if ( Utilities.exists( jsonConfiguration.timerResumeCodes ) ) {
                this.timerResumeCodes = jsonConfiguration.timerResumeCodes;
            }

            if ( Utilities.exists( jsonConfiguration.holdDuration ) ) {
                this.holdDuration = Number( jsonConfiguration.holdDuration );
            }

            if ( Utilities.exists( jsonConfiguration.minDuration ) ) {
                this.minDuration = Number( jsonConfiguration.minDuration );
            }

            if ( Utilities.exists( jsonConfiguration.maxDuration ) ) {
                this.maxDuration = Number( jsonConfiguration.maxDuration );
            }

            this.minCountupRate = new DynamicConfigValue( jsonConfiguration.minCountupRate );
            this.maxCountupRate = new DynamicConfigValue( jsonConfiguration.maxCountupRate );

            if ( Utilities.exists( jsonConfiguration.earlyStartFactor ) ) {
                this.earlyStartFactor = Number( jsonConfiguration.earlyStartFactor );
            }

            this.defaultLingerTime = new DynamicConfigValue( jsonConfiguration.defaultLingerTime ?? 1 );

            this.interruptLingerTime = new DynamicConfigValue( jsonConfiguration.interruptLingerTime );

            if ( Utilities.exists( jsonConfiguration.lingerSkipMessageMap ) ) {
                this.lingerSkipMessageMap = jsonConfiguration.lingerSkipMessageMap;
            }

            if ( Utilities.exists( jsonConfiguration.allowLingerInterrupt ) ) {
                this.allowLingerInterrupt = jsonConfiguration.allowLingerInterrupt;
            }

            if ( Utilities.exists( jsonConfiguration.maxRandomValueOffset ) ) {
                this.maxRandomValueOffset = jsonConfiguration.maxRandomValueOffset;
            }

            if ( Utilities.exists( jsonConfiguration.maxRandomValueOffsetWinAmount ) ) {
                this.maxRandomValueOffsetWinAmount = jsonConfiguration.maxRandomValueOffsetWinAmount;
            }

            if ( Utilities.exists( jsonConfiguration.tween ) ) {
                this.tweenConfig = jsonConfiguration.tween;
            } else {
                throw new Error( "RichCountupBehavior: " + this.name + " is missing a 'tween' configuration " +
                    "describing how it should tween the countup value." );
            }

            if ( Utilities.exists( jsonConfiguration.textComponents ) ) {
                this.textComponents = jsonConfiguration.textComponents;
            }

            if ( Utilities.exists( jsonConfiguration.componentTextScale ) ) {
                for ( let key of Object.keys( jsonConfiguration.componentTextScale ) ) {
                    if ( ( this.textComponents !== undefined ) && ( this.textComponents.indexOf( key ) < 0 ) ) {
                        this.textComponents.push( key );
                    }

                    let scaleConfig = new RichCountupScaleConfig();
                    scaleConfig.populateFromJson( key, jsonConfiguration.componentTextScale[key] );
                    this.componentTextScale[scaleConfig.componentName] = scaleConfig;
                }
            } else if ( Utilities.exists( jsonConfiguration.textScale ) ) {
                if ( this.textComponents !== undefined ) {
                    for ( let componentName of this.textComponents ) {
                        let scaleConfig = new RichCountupScaleConfig();
                        scaleConfig.populateFromJson( componentName, jsonConfiguration );
                        this.componentTextScale[scaleConfig.componentName] = scaleConfig;
                    }
                } else {
                    let scaleConfig = new RichCountupScaleConfig();
                    scaleConfig.populateFromJson( "owner", jsonConfiguration );
                    this.componentTextScale[scaleConfig.componentName] = scaleConfig;
                }
            }
        }

        private static organizeTiers( tiers: RichCountupTierConfig[], name: string, fieldName: string ) {
            let hasAtLeastOneTierWithDynamicValue = false;
            tiers.forEach( ( tier ) => {
                hasAtLeastOneTierWithDynamicValue = hasAtLeastOneTierWithDynamicValue || ( !tier.multipleThreshold.isConstant() );
            } );

            if ( !hasAtLeastOneTierWithDynamicValue ) {
                tiers.sort( ( tier1, tier2 ) => tier1.multipleThreshold.getValue() - tier2.multipleThreshold.getValue() );
            }
        }
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory( RichCountupBehaviorConfig, RichCountupBehavior, "richCountup" ) );
}