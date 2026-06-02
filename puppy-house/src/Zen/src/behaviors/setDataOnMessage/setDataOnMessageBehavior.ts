module Zen {

    /**
     * Sets a value on the DataManager when the associated message(s) are sent.
     */
    export class SetDataOnMessageBehavior extends BaseBehavior {

        private _nodes: IDataOnMessage[];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SetDataOnMessageBehaviorConfig ) {
            super( config );

            this._nodes = config.dataOnMessages.slice();
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._nodes.length = 0;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            for ( const node of this._nodes ) {
                this.subscribe( node.message, this.onMessageReceived.bind( this ) );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new SetDataOnMessageBehavior( this._config as SetDataOnMessageBehaviorConfig );
        }

        /**
         * Message received.
         * @param msg 
         */
        private onMessageReceived( msg: IMessage ): boolean {

            let someValueWasSet = false;
            for ( const node of this._nodes ) {
                if ( node.message === msg.code ) {
                    DataManager.setValue( node.dataKey, node.value );
                    someValueWasSet = true;
                }
            }

            return someValueWasSet;
        }
    }
}