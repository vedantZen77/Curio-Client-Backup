module Zen.Console {

    /**
     * Behavior to trigger draggable spin button to move to target location
     */
    export class MoveSpinButtonToTargetBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MoveSpinButtonToTargetBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            let control: DraggableSpinButton = this.owner as DraggableSpinButton;

            if ( control.uiParent.isVisible ) {
                let target: DraggableSpinButtonTarget = userData as DraggableSpinButtonTarget;
                control.targetIndex = target.index;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new MoveSpinButtonToTargetBehavior( this._config as MoveSpinButtonToTargetBehaviorConfig );
        }

    }
}