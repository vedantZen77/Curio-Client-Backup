module Zen {

    /**
     * Updates a UILabel's text.
     */
    export class SetUILabelTextBehavior extends ActivateOnMessageBehavior {

        /**
         * Casted config.
         */
        protected _config: SetUILabelTextBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SetUILabelTextBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IComponent, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( this._config.interpolateSkipMessages !== undefined ) {
                for ( const message of this._config.interpolateSkipMessages ) {
                    this.subscribe( message, this.skipOwnerInterpolations.bind( this ) );
                }
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            let uiLabel = this.owner as UILabel;
            let text: string = userData.text;
            let time: number = Utilities.exists( userData.time ) ? userData.time : 0;
            let delay: number = Utilities.exists( userData.delay ) ? userData.delay : 0;

            if ( ( time === 0 ) && ( delay === 0 ) ) {
                uiLabel.text = text;
            } else {
                uiLabel.interpolateText( parseFloat( text ), time, delay );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new SetUILabelTextBehavior( this._config as SetUILabelTextBehaviorConfig );
        }

        private skipOwnerInterpolations(): boolean {
            ( this.owner as UILabel ).skipInterpolations();
            return true;
        }
    }
}