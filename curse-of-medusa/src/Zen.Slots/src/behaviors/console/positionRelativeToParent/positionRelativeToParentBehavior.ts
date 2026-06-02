module Zen.Console {

    /**
     * Positions a UIControl relative to its parent in normalized space. 
     */
    export class PositionRelativeToParentBehavior extends TriggerOnMessageBehavior {

        private _normalizedX: number;
        private _normalizedY: number;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: PositionRelativeToParentBehaviorConfig ) {
            super( config );
            if ( config.normalizedPosition.x ) {
                this._normalizedX = config.normalizedPosition.x;
            }
            if ( config.normalizedPosition.y ) {
                this._normalizedY = config.normalizedPosition.y;
            }

        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            // Get control
            const uiControl: UIControl = this.owningGameObject as UIControl;
            const uiParent: UIControl = uiControl.uiParent;

            if ( uiParent.isVisible ) {
                if ( this._normalizedX ) {
                    uiControl.transform.position.x = uiParent.size.width * this._normalizedX;
                }
                if ( this._normalizedY ) {
                    uiControl.transform.position.y = uiParent.size.height * this._normalizedY;
                }
                Zen.Message.postPriority( DraggableSpinButton.TARGET_POSITION_CHANGED );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new PositionRelativeToParentBehavior( this._config as PositionRelativeToParentBehaviorConfig );
        }
    }
}