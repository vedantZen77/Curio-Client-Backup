module Zen {

    /**
     * This behavior listens for a trigger message code and upon receiving it will post a random message from it's list
     * of messages.  In this ways various other message triggered behaviors may be triggered for randomized effects.
     * NOTE: You may NOT repost the trigger message from the collection of messages. This would, of course,
     * lead to and endless feedback loop.
     */
    export class MessageBagBehavior extends Zen.BaseBehavior {

        private _lastMessagePackagePosted: IMessagePackage;

        /**
         * A string that will cause this behavior to trigger the selection of a random message
         * from it's list of message codes.
         * Required.
         */
        public triggerCodes: string[];

        /**
         * The mappings of message codes from which to select a single message from when triggered.
         * If you wish for sometimes a code to NOT be sent when triggered, provide "undefined" or "null"
         * as a message code in your list.
         * Default: [];
         */
        public messages: IMessagePackageWeighted[] = [];

        /**
         * Whether or not you can post the same message twice in a row.
         */
        public allowRepeats: boolean = false;

        /**
         * The chance from 0 to 1 that messages will be posted when triggered.
         * a 0 means no chance, and a 1 means 100% chance that at least one of the message codes 
         * in the messages list will be posted (unelss it is "undefined" or "null").
         * Default: 1.0 for 100% chance of selecting from the list.
         */
        public chanceToPost: number = 1.0;

        /**
         * The total weight of the messages in the bag, used in calculations
         */
        public totalWeight: number = 0.0;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessageBagBehaviorConfig ) {
            super( config );

            this.messages = [];

            if ( config.triggerCode ) {
                this.triggerCodes = config.triggerCode;
            }

            if ( config.chanceToPost ) {
                this.chanceToPost = Number( config.chanceToPost );
            }

            if ( Utilities.exists( config.allowRepeats ) ) {
                this.allowRepeats = Boolean( config.allowRepeats );
            }

            // Set up message package items in the bag
            if ( config.outputMessages ) {
                let messageConfigs = config.outputMessages;
                let messagePackages = [];
                let bagWeight = 0.0;
                for ( let packageConfig of messageConfigs ) {

                    // Convert weights into thresholds
                    let weightedPackage: IMessagePackageWeighted = ( packageConfig as unknown as IMessagePackageWeighted );
                    weightedPackage.threshold = bagWeight;

                    // Set selection threshold
                    weightedPackage.threshold += Number( packageConfig.weight );

                    // Add item to bag and update total weight
                    bagWeight = weightedPackage.threshold;
                    messagePackages.push( weightedPackage );
                }
                this.totalWeight = bagWeight;
                this.messages = messagePackages;

                // Prevent self activating
                let count = messageConfigs.length;
                for ( let i = 0; i < count; i++ ) {
                    for ( let code of this.triggerCodes ) {
                        if ( messageConfigs[i].code === code ) {
                            throw new Error( "MessageBag:" + this.name + " - ERROR: You may not set any of the messages in the messages list " +
                                "to the same value as the triggerCode!" );
                        }
                    }
                }
            }
        }

        /**
         * Releases resources held by this behavior. ( In this case only the messages array )
         */
        public destroy(): void {
            super.destroy();
            this.messages.length = 0;
            this.triggerCodes = undefined;
        }

        /**
         * Returns a new clone of this behavior instance.
         */
        public clone(): MessageBagBehavior {
            return new MessageBagBehavior( this._config as MessageBagBehaviorConfig );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );
            for ( let code of this.triggerCodes ) {
                this.subscribe( code, this.trigger.bind( this ) );
            }
        }

        /**
         * Triggers the behavior of this component causing a random message from the associated messages list to be posted.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): boolean {
            this.findAndPost();
            return true;
        }

        /**
         * Randomly choose a message index based on weight thresholds and return it
         * If no messages are within threshold, the first index is selected
         */
        private selectRandomIndex(): number {
            let random = Math.random() * this.totalWeight;
            let index = 0;
            for ( let message of this.messages ) {
                if ( random <= message.threshold ) {
                    break;
                } else {
                    index++;
                }
            }
            return index;
        }

        private findAndPost(): void {

            // Randomly decide to skip posting according to the chanceToPost property
            if ( this.chanceToPost < Math.random() ) {
                return;
            }

            let index: number;

            // Try to post different messages if the behavior is set to not post the same message twice in a row.
            do {

                // Select a random message index
                index = this.selectRandomIndex();

            } while ( this.allowRepeats === false && Utilities.exists( this._lastMessagePackagePosted )
            && this.messages.length > 1 && this.messages[index] === this._lastMessagePackagePosted );

            // Don't send a message if the one selected has null as the code
            if ( this.messages[index].code === null ) {
                return;
            }

            // Send the output message
            let sendMessageFunction: Function = Zen.Message[this.messages[index].postType];
            sendMessageFunction( this.messages[index].code, this.messages[index].parcel );
            this._lastMessagePackagePosted = this.messages[index];
        }
    }
}