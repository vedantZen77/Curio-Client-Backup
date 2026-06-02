/// <reference path="../../activateOnMessage/activateOnMessageBehavior.ts" />
/// <reference path="../../baseBehavior.ts" />
/// <reference path="../../../core/gameEntity.ts" />

module Zen {

    /**
     * Behavior that toggles the visibility of the GameEntity it is attached to
     * when one of the configured messages is received.
     *
     * Unlike the built-in "visibilityOnMessage" behavior (which uses a static
     * visibility flag from config), this behavior can read a dynamic boolean
     * from the message parcel:
     *
     *   { show: true }  -> visible
     *   { show: false } -> hidden
     *
     * If `show` is not provided, it falls back to `visibility` or `isVisible`
     * fields on the parcel, and finally defaults to `true`.
     */
    export class SetUIVisibilityBehavior extends ActivateOnMessageBehavior {

        /**
         * Casted config.
         */
        protected _config: SetUIVisibilityBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SetUIVisibilityBehaviorConfig ) {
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
                throw new Error( `SetUIVisibilityBehavior (${this.name}) must be attached to a GameEntity.` );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            // Determine desired visibility from the parcel.
            // Prefer explicit "show" field, otherwise fall back to "visibility" / "isVisible".
            let visible: boolean;

            if ( userData && ( userData.show !== undefined ) ) {
                visible = Boolean( userData.show );
            } else if ( userData && ( userData.visibility !== undefined ) ) {
                visible = Boolean( userData.visibility );
            } else if ( userData && ( userData.isVisible !== undefined ) ) {
                visible = Boolean( userData.isVisible );
            } else {
                // Default if nothing provided.
                visible = true;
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
            return new SetUIVisibilityBehavior( this._config as SetUIVisibilityBehaviorConfig );
        }
    }
}
