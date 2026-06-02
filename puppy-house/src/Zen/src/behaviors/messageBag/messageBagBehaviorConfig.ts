module Zen {
    /**
     * Represents the configuration for an instance of the MessageBagBehavior class. This behavior 
     * listens for a trigger message code and upon receiving it will post a random message from it's list
     * of messages.  In this ways various other message triggered behaviors may be triggered for randomized effects.
     * NOTE: You may NOT repost the trigger message from the collection of messages. This would, of course,
     * lead to and endless feedback loop.
     */
    export class MessageBagBehaviorConfig extends Zen.BaseBehaviorConfig {

        /**
         * A string that will cause this behavior to trigger the selection of a random message
         * from it's list of message codes.
         * Required.
         */
        public triggerCode: string[];

        /**
         * The mappings of messagePackages from which to select a single message from when triggered.
         * Adding parameter weight will weight the the frequency a given messagePackage is sent.
         * If you wish for sometimes a code to NOT be sent when triggered, provide 'null' (not as a string)
         * as a message code in your list.
         * Default: [];
         */
        public outputMessages: IMessagePackageWeightedConfig[] = [];

        /**
         * Whether or not you can post the same message twice in a row. Defaults to FALSE.
         */
        public allowRepeats: boolean = false;

        /**
         * The chance from 0 to 1 that messages will be posted when triggered.
         * a 0 means no chance, and a 1 means 100% chance that at least one of the message codes 
         * in the messages list will be posted (unless it is 'null' (not as a string)).
         * Default: 1.0 for 100% chance of selecting from the list.
         */
        public chanceToPost: number = 1.0;

        /**
         * The total weight of the messages in the bag, used in calculations
         */
        public totalWeight: number = 0.0;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Set up weighted message items in the bag
            if ( Utilities.exists( jsonConfiguration.outputMessages ) ) {
                this.outputMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.outputMessages );
                let messagePackages: IMessagePackageWeightedConfig[] = [];
                for ( let message of jsonConfiguration.outputMessages ) {

                    // Verify message packages
                    let rawPackage = new MessagePackage();
                    rawPackage.populateFromJson( message );

                    // Add weight back into verified packages
                    let weightedPackage: IMessagePackageWeightedConfig = ( rawPackage as unknown as IMessagePackageWeightedConfig );
                    if ( !Utilities.exists( message.weight ) ) {
                        weightedPackage.weight = 1;
                    } else {
                        weightedPackage.weight = message.weight;
                    }
                    messagePackages.push( weightedPackage );
                }
                this.outputMessages = messagePackages;
            }
            if ( this.outputMessages.length === 0 ) {
                throw new Error( "MessageBagBehaviorConfig: " + this.name + " - Must contain one or more outputMessages to pick from." );
            }
            if ( Utilities.exists( jsonConfiguration.triggerCode ) ) {
                if ( !Utilities.exists( jsonConfiguration.triggerCode ) ) {
                    throw new Error( "MessageBagBehaviorConfig: " + this.name + " - triggerCode must exist." );
                }
                this.triggerCode = ArrayUtilities.wrapAsArray( jsonConfiguration.triggerCode );
            }
            if ( Utilities.exists( jsonConfiguration.chanceToPost ) ) {
                if ( !Number( jsonConfiguration.chanceToPost )
                    || isNaN( Number( jsonConfiguration.chanceToPost ) )
                    || Number( jsonConfiguration.chanceToPost < 0 ) ) {
                    throw new Error( "MessageBagBehaviorConfig: " + this.name + " - chanceToPost must be a valid number equal to or greater than 0" );
                }
                this.chanceToPost = Number( jsonConfiguration.chanceToTest );
            }

            if ( Utilities.exists( jsonConfiguration.allowRepeats ) ) {
                this.allowRepeats = Boolean( jsonConfiguration.allowRepeats );
            }
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory( new BehaviorFactory( MessageBagBehaviorConfig, MessageBagBehavior, "messageBag" ) );
}