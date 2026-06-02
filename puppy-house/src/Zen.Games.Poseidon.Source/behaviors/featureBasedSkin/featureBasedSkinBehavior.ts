module Game {

    /**
     * Controls the skin on the owner based on the current feature.
     */
    export class FeatureBasedSkinBehavior extends Zen.TriggerOnMessageBehavior {

        /**
         * Casted config reference.
         */
        protected _config: FeatureBasedSkinBehaviorConfig;

        /**
         * Casted owner reference.
         */
        public owner: Zen.SpineAnimationComponent;

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            if ( !( owner instanceof Zen.SpineAnimationComponent ) ) {
                throw new Zen.InvalidAttachmentError( this, Zen.SpineAnimationComponent );
            }

            if ( owner.userData?.skinByFeature === undefined ) {
                throw new Zen.MissingConfigFieldError( this, owner.name, "userData.skinByFeature", "FeatureBasedSkinBehavior expects a 'skinByFeature' " +
                    "mapping in the owning component's user data defining which skin to apply in each game feature." );
            }

            super.initialize( owner, components, behaviors );
            this.trigger();
        }

        /**
         * Determines the current skin to apply
         * @param userData (Optional) The user data passed to the trigger. Unused by this subclass.
         */
        public trigger( userData?: any ): void {
            super.trigger( userData );

            const currentFeature = Zen.DataManager.getValue<GameFeature>( General.Data.CURRENT_FEATURE );
            const skinForFeature = this.owner.userData.skinByFeature[currentFeature];

            if ( skinForFeature ) {
                this.owner.skin = skinForFeature;
            }
        }

        /**
         * Returns a new instance of this behavior using the same configuration.
         */
        public clone(): FeatureBasedSkinBehavior {
            return new FeatureBasedSkinBehavior( this._config );
        }
    }
}