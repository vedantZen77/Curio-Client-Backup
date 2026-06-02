module Zen {

    /**
     * Triggers the fade out of a level
     */
    export class LevelFadeOutAction extends BaseAction {

        private _levelName: string;
        private _fadeDuration: number;
        private _actionQueue: Zen.IActionQueue;
        private _waitForFade: boolean;

        /**
         * Indicates if this action is listening.
         */
        public isListening: boolean = true;

        /**
         * Creates a new action instance which will fade out the target level when executed.
         * @param levelName The level name to fade in
         * @param fadeDuration The fade duration
         * @param waitForFade Whether the action should wait for the fade to complete before completing.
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
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): LevelFadeOutAction {
            const completeImmediately = Utilities.valueOrDefault( jsonConfiguration.completeImmediately, false );
            return new LevelFadeOutAction( jsonConfiguration.levelName, jsonConfiguration.fadeDuration, !completeImmediately );
        }

        /**
         * Executes this action.
         */
        public execute(): void {

            if ( !LevelManager.levelIsLoaded( this._levelName ) ) {
                this.complete();
                return;
            }

            let container = LevelManager.getLevelContainer( this._levelName );
            if ( container === undefined ) {
                this.complete();
                return;
            }

            this._actionQueue = new Zen.ActionQueue( "LevelFade" );

            this._actionQueue.clear();

            Tween.fromTo( container, this._fadeDuration, { alpha: 1.0 }, { alpha: 0.0 } ).onComplete( () => {
                Zen.Message.post( Zen.LevelMessage.UNLOAD, this._levelName );
            } );

            if ( this._waitForFade ) {
                this._actionQueue.add( new Zen.TimerSecondsAction( "LevelFadeOutActionTimer_" + this._levelName, this._fadeDuration ) );
            }

            this._actionQueue.add( new Zen.CallbackAction( this.complete.bind( this ) ) );

            this._actionQueue.execute();
        }
    }

    ActionManager.registerFactory( LevelFadeOutAction.fromJson, "fadeOutLevel" );
}
