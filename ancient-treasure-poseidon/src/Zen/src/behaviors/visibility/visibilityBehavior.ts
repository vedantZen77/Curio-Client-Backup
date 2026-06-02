module Zen {

    /**
     * A behavior that, when triggered, shows or hides visibility of the component to which it is attached.
     */
    export class VisibilityBehavior extends Zen.BaseBehavior {

        /**
         * Creates a new message post behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: VisibilityBehaviorConfig ) {
            super( config );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            if ( userData !== undefined ) {
                this.owner.isVisible = Boolean( userData );
            } else {
                this.owner.isVisible = !this.owner.isVisible;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new VisibilityBehavior( this._config as VisibilityBehaviorConfig );
        }
    }
}