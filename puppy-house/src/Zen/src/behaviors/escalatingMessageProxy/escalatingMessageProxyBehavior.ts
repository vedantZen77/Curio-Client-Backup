module Zen {

    /**
     * Behavior that, when it receives a message, sends a message from an array and 
     * increments the position in the array
     */
    export class EscalatingMessageProxyBehavior extends BaseBehavior {

        private _messageList: MessagePackage[];
        private _mode: EscalatingMessageProxyMode = EscalatingMessageProxyMode.SILENT;
        private _position: number = 0;

        /**
         * The behavior's configuration
         */
        protected _config: EscalatingMessageProxyBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: EscalatingMessageProxyBehaviorConfig ) {
            super( config );

            this._config = config;

            this._messageList = config.messageList;
            this._mode = config.mode;

            this._position = 0;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._messageList = undefined;
            this._mode = undefined;
            this._config = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            if ( this._config.incrementMessageCodes ) {
                for ( let code of this._config.incrementMessageCodes ) {
                    this.subscribe( code, this.onIncrementMessage.bind( this ) );
                }
            }

            if ( this._config.resetMessageCodes ) {
                for ( let code of this._config.resetMessageCodes ) {
                    this.subscribe( code, this.onResetMessage.bind( this ) );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new EscalatingMessageProxyBehavior( this._config as EscalatingMessageProxyBehaviorConfig );
        }

        private onIncrementMessage( message: Zen.IMessage ): boolean {
            if ( this._position < this._messageList.length ) {
                Zen.Message.postPackage( this._messageList[this._position++] );
            } else {
                switch ( this._mode ) {
                    case EscalatingMessageProxyMode.SILENT:
                        break;
                    case EscalatingMessageProxyMode.REPEAT_LAST:
                        Zen.Message.postPackage( this._messageList[this._messageList.length - 1] );
                        break;
                    case EscalatingMessageProxyMode.LOOP:
                        this._position = 0;
                        Zen.Message.postPackage( this._messageList[this._position++] );
                        break;
                }
            }
            return true;
        }

        private onResetMessage( message: Zen.IMessage ): boolean {
            this._position = 0;
            return true;
        }
    }
}
