/// <reference path="../../activateOnMessage/activateOnMessageBehavior.ts" />
/// <reference path="../../baseBehavior.ts" />
/// <reference path="../../../core/gameEntity.ts" />

module Zen {

    /**
     * Behavior that toggles the visibility of the GameEntity it is attached to
     * when one of the configured messages is received, but inverts the visibility value.
     *
     * This is useful when you want a component to hide when another component shows,
     * based on the same message.
     *
     *   { show: true }  -> hidden (inverted)
     *   { show: false } -> visible (inverted)
     */
    export class SetUIVisibilityInvertedBehavior extends ActivateOnMessageBehavior {

        /**
         * Casted config.
         */
        protected _config: SetUIVisibilityInvertedBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SetUIVisibilityInvertedBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize(
            owner: IComponent,
            components: ComponentDictionary,
            behaviors: BehaviorDictionary,
            other?: any
        ): void {
            super.initialize( owner, components, behaviors, other );

            if ( !( this.owner instanceof GameEntity ) ) {
                throw new Error( `SetUIVisibilityInvertedBehavior (${this.name}) must be attached to a GameEntity.` );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            // Determine desired visibility from the parcel, then invert it.
            let visible: boolean;

            if ( userData && ( userData.show !== undefined ) ) {
                visible = !Boolean( userData.show ); // Invert the value
            } else if ( userData && ( userData.visibility !== undefined ) ) {
                visible = !Boolean( userData.visibility ); // Invert the value
            } else if ( userData && ( userData.isVisible !== undefined ) ) {
                visible = !Boolean( userData.isVisible ); // Invert the value
            } else {
                // Default if nothing provided - invert true to false
                visible = false;
            }

            // Use this.owner (public property from BaseBehavior) and cast to GameEntity
            const owner = this.owner as GameEntity;
            if ( owner ) {
                owner.isVisible = visible;
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new SetUIVisibilityInvertedBehavior( this._config as SetUIVisibilityInvertedBehaviorConfig );
        }
    }
}

