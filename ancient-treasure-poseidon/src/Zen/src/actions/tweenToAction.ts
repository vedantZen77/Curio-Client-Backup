module Zen {
    /**
     * Plays a tween and completes on its completion
     */
    export class TweenToAction extends BaseAction {
        private _targetObject: object;
        private _duration: number;
        private _to: TweenTargets;
        private _options: ITweenOptions;
        private _completeImmediately: boolean;

        /**
         * Constructs a new TweenToAction
         * @param targetObject The object to tween.
         * @param duration How long the tween will take to complete overall.
         * @param to A mapping of tweened fields to the values they should tween to.
         * @param options The tween's extra options (e.g. loop, bounce, period).
         * @param completeImmediately Whether to call completion immediately, without waiting for the animation to complete.
         */
        public constructor( targetObject: object, duration: number, to: TweenTargets, options?: ITweenOptions, completeImmediately?: boolean ) {
            super();
            this._targetObject = targetObject;
            this._duration = duration;
            this._to = to;
            this._options = options;
            this._completeImmediately = completeImmediately;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): TweenToAction {

            // Search down the context for an object, component, or behavior (in that order) with the provided target name.
            const targetName = jsonConfiguration.target;
            let targetObject: any;
            if ( linkingObject.name === targetName ) {
                targetObject = linkingObject;
            }
            if ( targetObject === undefined ) {
                targetObject = linkingObject.getObject( targetName );
            }
            if ( targetObject === undefined ) {
                targetObject = linkingObject.getComponentByName( targetName );
            }
            if ( targetObject === undefined ) {
                targetObject = linkingObject.getBehavior( targetName );
            }

            // If a target object was found, build the targets and options object and create the tween action.
            if ( targetObject !== undefined ) {
                const completeImmediately = ( jsonConfiguration.completeImmediately ?? false );
                const parsedTweenConfig = new TweenConfig( jsonConfiguration );
                return new TweenToAction( targetObject, parsedTweenConfig.duration, parsedTweenConfig.to, parsedTweenConfig.options, completeImmediately );
            } else {
                throw new Error( "TweenToAction::fromJson() - Unable to find target object " + targetName + " within tree of " + linkingObject );
            }
        }

        /**
         * Executes this action. This action is completed when the tween completes unless completeImmediately is true.
         */
        public execute(): void {
            let tween: Tween = Tween.to( this._targetObject, this._duration, this._to, this._options );

            if ( this._completeImmediately ) {
                this.complete();
            } else {
                tween.onComplete( this.complete.bind( this ) );
            }
        }
    }

    ActionManager.registerFactory( TweenToAction.fromJson, "tweenTo" );
}