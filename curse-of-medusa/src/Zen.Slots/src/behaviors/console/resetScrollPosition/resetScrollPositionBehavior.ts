module Zen.Console {

    /**
     * Resets the scroll position to the attached
     */
    export class ResetScrollPositionBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ResetScrollPositionBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            let scrollPanel: UIScrollablePanel = this.owningGameObject as UIScrollablePanel;
            scrollPanel.setScrollHorizontal( 0, true );
            scrollPanel.setScrollVertical( 0, true );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ResetScrollPositionBehavior( this._config as ResetScrollPositionBehaviorConfig );
        }
    }
}