module Zen {
    /**
     * Plays a Spine animation and completes on its completion
     */
    export class SpineAnimationAction extends BaseAction {
        private _animator: IAnimationComponent;
        private _animationName: string;
        private _loop: boolean;
        private _skin: string;
        private _track: number;
        private _completeImmediately: boolean;

        /**
         * Constructs a new SpineAnimationAction
         * @param animator The Spine animation component that will play this animation.
         * @param animationName The name of the animation to play. If none is set, it will playNext.
         * @param loop Whether to loop this animation. NOTE: This will cause completeImmediately
         *             to be true regardless of what you set, as loops never complete otherwise.
         * @param skin The skin to apply
         * @param track The track on which to play
         * @param completeImmediately Whether to call completion immediately, without waiting for the animation to complete.
         */
        public constructor( animator: IAnimationComponent, animationName?: string, loop?: boolean, skin?: string,
            track?: number, completeImmediately?: boolean ) {
            super();
            this._animator = animator;
            this._animationName = animationName;
            this._loop = loop;
            this._skin = skin;
            this._track = track;

            if ( this._loop ) {
                // Since loops are infinite, complete immediately, so whatever code needs to decide when to interrupt the loop can proceed
                this._completeImmediately = true;
            } else {
                this._completeImmediately = completeImmediately;
            }

            /* DEBUG_START */
            this.debugParams = { animationName, skin };
            /* DEBUG_END */
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): SpineAnimationAction {
            const animator: IAnimationComponent = linkingObject.getComponentByName( jsonConfiguration.animator );
            return new SpineAnimationAction( animator, jsonConfiguration.animationName, jsonConfiguration.loop, jsonConfiguration.skin,
                jsonConfiguration.trackIndex, jsonConfiguration.completeImmediately );
        }

        /**
         * Executes this action. This action is completed when the Spine animation completes.
         */
        public execute(): void {
            if ( this._animationName !== undefined ) {
                this._animator.findAndPlay( this._animationName, this._loop, this._skin, this._track );
            } else {
                this._animator.playNext();
            }

            if ( this._completeImmediately ) {
                Zen.TimerManager.startUniqueTimer( `${ this._animator.uniqueName }:${ this._animationName }:CompleteImmediatelyTimer`, 0,
                    this.complete.bind( this ) );
            } else {
                this._animator.addContextualCompletionCallback( this.complete.bind( this ), this._track );
            }
        }

        /**
         * Completes this action. Clears the Spine animation callback and notified the owning queue.
         */
        public complete(): void {
            super.complete();
        }
    }

    ActionManager.registerFactory( SpineAnimationAction.fromJson, "spineAnimation" );
}