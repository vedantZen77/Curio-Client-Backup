module Zen {

    /**
     * Triggers level loading based on what is passed in the constructor. Active levels passed in the constructor will not be modified 
     * (with the exception of potential reordering).
     * This action waits until a message is recieved for all loadedLevels before completing.
     */
    export class LevelLoadAction extends BaseAction implements IMessageHandler {

        private _loadLevelNames: string[];
        private _subscriptions: Dictionary<number> = {};
        private _waitForLoad: boolean;
        private _waitCount: number = 0;

        /**
         * Indicates if this action is listening.
         */
        public isListening: boolean = true;

        /**
         * 
         * @param loadLevelNames The names of the levels to be loaded.
         * @param waitForLoad Indicates if this action should wait for all levels to load before completing. Default: true
         */
        public constructor( loadLevelNames: string[], waitForLoad: boolean = true ) {
            super();
            this._waitForLoad = waitForLoad;
            this._loadLevelNames = loadLevelNames;

            /* DEBUG_START */
            // Set debug params
            this.debugParams = { loadLevelNames, waitForLoad };
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): LevelLoadAction {
            return new LevelLoadAction( ArrayUtilities.wrapAsArray( jsonConfiguration.levelNames ), !jsonConfiguration.completeImmediately );
        }

        /**
         * Executes this action. This action is completed immediately if waitForLoad is false.
         */
        public execute(): void {

            if ( this._loadLevelNames.length === 0 ) {
                this.complete();
                return;
            }

            // For the first pass, subscribe to all the load messages first.
            if ( this._waitForLoad ) {

                // Only listen for levels which are not currently active.
                let waitLevels: string[] = [];
                for ( let levelName of this._loadLevelNames ) {
                    if ( !LevelManager.levelIsLoaded( levelName ) ) {
                        waitLevels.push( levelName );
                    }
                }
                for ( let loadName of waitLevels ) {
                    let code = LevelMessage.LEVEL_LOADED + loadName;
                    let id = MessagePublisher.subscribe( code, this.onMessage.bind( this ) );
                    this._subscriptions[code] = id;
                    this._waitCount++;
                }
            }

            if ( this._waitCount === 0 ) {
                this.complete();
            } else {
                // Actually trigger the loads. This should be done after the subscriptions above
                // to avoid any potential race conditions on level load.
                let levelChangeParcel = new Zen.LevelInfoParcel( this._loadLevelNames );
                Message.post( LevelMessage.LOAD, levelChangeParcel );

                // Complete immediately if not waiting for the load.
                if ( !this._waitForLoad ) {
                    this.complete();
                }
            }
        }

        /**
         * The message handler.
         * @param msg The message to be handled.
         */
        public onMessage( msg: IMessage ): boolean {
            let id = this._subscriptions[msg.code];
            if ( id !== undefined ) {
                zenDiagnostics.debug( "Level loaded: " + msg.code, this );
                MessagePublisher.unsubscribe( id );
                this._subscriptions[msg.code] = undefined;
                this._waitCount--;
            }

            if ( this._waitCount <= 0 ) {
                this.complete();
            }

            return false;
        }
    }

    ActionManager.registerFactory( LevelLoadAction.fromJson, "loadLevels" );
}
