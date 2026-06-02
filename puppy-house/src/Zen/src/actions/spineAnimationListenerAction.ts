module Zen {
    /**
     * Completes when the specified Spine animator completes
     */
    export class SpineAnimationListenerAction extends BaseAction {
        private _animator: IAnimationComponent;
        private _trackIndex: number;
        private _useSequenceCompleteCallback: boolean;

        /**
         * Constructs a new SpineAnimationListenerAction
         * @param animator The Spine animation component that will be listened to.
         * @param useSetCompleteCallback Whether to use an onSetComplete callback rather than onComplete.
         */
        public constructor( animator: IAnimationComponent, trackIndex?: number, useSequenceCompleteCallback?: boolean ) {
            super();
            this._animator = animator;
            this._trackIndex = trackIndex;
            this._useSequenceCompleteCallback = useSequenceCompleteCallback;
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param jsonConfiguration The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( jsonConfiguration: any, linkingObject?: IGameObject ): SpineAnimationListenerAction {
            const animator: IAnimationComponent = linkingObject.getComponentByName( jsonConfiguration.animator );
            return new SpineAnimationListenerAction( animator, jsonConfiguration.trackIndex, jsonConfiguration.listenForSequence );
        }

        /**
         * Executes this action. This action is completed when the Spine animation completes.
         */
        public execute(): void {
            if ( this._useSequenceCompleteCallback === true ) {
                this._animator.addOnSequenceCompleteCallback( this.complete.bind( this ) );
            } else {
                this._animator.addOnCompleteCallback( this.complete.bind( this, this._trackIndex ) );
            }
        }

        /**
         * Completes this action. Clears the Spine animation callback and notified the owning queue.
         */
        public complete(): void {
            super.complete();
        }
    }

    ActionManager.registerFactory( SpineAnimationListenerAction.fromJson, "spineAnimationListener" );
}