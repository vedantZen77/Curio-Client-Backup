module Zen {

    /**
     * Triggers the fade in of a level
     */
    export class LevelFadeInAction extends BaseAction {

        private _levelName: string;
        private _fadeDuration: number;
        private _waitForFade: boolean;
        private _actionQueue: Zen.IActionQueue;

        /**
         * Indicates if this action is listening.
         */
        public isListening: boolean = true;

        /**
         * Action constructor
         * @param levelName The level name to fade in
         * @param fadeDuration The fade duration
         * @param waitForFade TRUE to wait for the fade to complete
         */
        public constructor( levelName: string, fadeDuration: number, waitForFade: boolean = true ) {
            super();
            this._levelName = levelName;
            this._fadeDuration = fadeDuration;
            this._waitForFade = waitForFade;

            /* DEBUG_START */
            this.debugParams = { levelName, fadeDuration, waitForFade };
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): LevelFadeInAction {
            const completeImmediately = Utilities.valueOrDefault( jsonConfiguration.completeImmediately, false );
            return new LevelFadeInAction( jsonConfiguration.levelName, jsonConfiguration.fadeDuration, !completeImmediately );
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            let container = LevelManager.getLevelContainer( this._levelName );
            if ( container === undefined ) {
                this.complete();
                return;
            }

            this._actionQueue = new Zen.ActionQueue( "LevelFade" );

            this._actionQueue.clear();

            if ( !LevelManager.levelIsLoaded( this._levelName ) ) {
                container.isVisible = false;
                this._actionQueue.add( new Zen.MessagePostAction( Zen.LevelMessage.LOAD, this._levelName ) );
                this._actionQueue.add( new Zen.MessageListenAction( Zen.LevelMessage.LEVEL_LOADED + this._levelName ) );
            }

            this._actionQueue.add( new Zen.CallbackAction( this.doTweenFade.bind( this ) ) );

            if ( this._waitForFade ) {
                this._actionQueue.add( new Zen.TimerSecondsAction( "LevelFadeInActionTimer_" + this._levelName, this._fadeDuration ) );
            }

            this._actionQueue.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actionQueue.execute();
        }

        /**
         * Callback for initiating the tween on the level container.
         */
        private doTweenFade(): void {
            if ( LevelManager.levelIsLoaded( this._levelName ) ) {
                let container = LevelManager.getLevelContainer( this._levelName );
                if ( container !== undefined ) {
                    container.isVisible = true;
                    container.alpha = 0.0;
                    Tween.fromTo( container, this._fadeDuration, { alpha: 0.0 }, { alpha: 1.0 } );
                }
            }
        }
    }

    ActionManager.registerFactory( LevelFadeInAction.fromJson, "fadeInLevel" );
}
