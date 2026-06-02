module Zen {

    /**
     * Proxies a message by listening for an input(s) messages, and posts the configured
     * output message(s) when they are received.
     */
    export class MessageProxyBehavior extends BaseBehavior {

        /**
         * Casted config instance for local references.
         */
        protected _config: MessageProxyBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MessageProxyBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._config = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );
            this.subscribeAll( this._config.inputs, this.onTriggerMessage.bind( this ) );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( message: IMessage ): void {

            for ( const eachCase of this._config.cases ) {

                // If no conditions are passed, or the conditions have passed, send output messages.
                // Otherwise, send output on failure messages.
                if ( this.allConditionsPassed( message, eachCase ) ) {
                    Zen.Message.postPackages( eachCase.outputs, message.parcel, message.parcel );
                    if ( this._config.stopOnFirstPassingCase ) {
                        break;
                    }
                } else {
                    Zen.Message.postPackages( eachCase.outputsOnFailure, message.parcel, message.parcel );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new MessageProxyBehavior( this._config as MessageProxyBehaviorConfig );
        }

        /**
         * Tests all configured conditions. Returns true if all passing, false if not.
         */
        private allConditionsPassed( message: IMessage, conditionCase: MessageProxyCaseConfig ): boolean {

            // If the parcel itself isn't an object that can be evaluated against, wrap it in an object with the parcel
            // in its "parcel" field. This lets instances check the parcel directly for non-object parcels.
            let evaluateTarget = message.parcel;
            if ( !ObjectUtilities.isObject( message.parcel ) ) {
                evaluateTarget = {
                    parcel: message.parcel
                };
            }
            return conditionCase.conditions?.evaluate( evaluateTarget ) ?? true;
        }
    }
}