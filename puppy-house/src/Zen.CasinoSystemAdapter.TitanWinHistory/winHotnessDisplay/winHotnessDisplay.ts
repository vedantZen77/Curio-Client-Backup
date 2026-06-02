namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Displays win hotness info on message.
     */
    export class WinHotnessDisplayBehavior extends TriggerOnMessageBehavior {

        /**
         * The displays for showing win hotness.
         */
        private _controlledDisplays: IGameEntity[] = [];

        private _shownTextIndex: number;

        /**
         * Casted config.
         */
        protected _config: WinHotnessDisplayBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: WinHotnessDisplayBehaviorConfig ) {
            super( config );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Get the level this is in
            let level = this.owningGameObject.level;

            // Get all associated history display references.
            for ( const config of this._config.textConfigs ) {

                // Check if it's a component first.
                let targetDisplay: IGameEntity = level.getComponentByName( config.textName );
                if ( targetDisplay === undefined ) {

                    // Check next for objects
                    targetDisplay = level.getObject( config.textName );
                    if ( targetDisplay === undefined ) {
                        zenDiagnostics.error( "WinHotnessDisplayBehavior::initialize Could not find valid component with name " + config.textName );
                    }
                }

                this._controlledDisplays.push( targetDisplay );
            }

            // Sub to messages.
            this.subscribeAll( this._config.doTierTransitionMessages, this.onTierTransitionMessage.bind( this ) );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            // Select and start new display.
            this.transitionNextDisplay();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): WinHotnessDisplayBehavior {
            return new WinHotnessDisplayBehavior( this._config );
        }

        /**
         * Shows newly selected display and hides that being pushed out.
         * @param nextTextIndex (Optional) The index of the next text element to show.
         */
        private transitionNextDisplay( nextTextIndex?: number ): void {

            if ( nextTextIndex === undefined ) {

                let nextTextConfig: WinHotnessTextConfig;
                let isHot: boolean;
                let availableIndices: number[] = [];

                // Create an array of the indices of the components we have so we can randomly try them until we find valid hotness data to show.
                for ( let index = 0; index < this._controlledDisplays.length; index++ ) {
                    availableIndices.push( index );
                }

                do {

                    // Get a random available index and remove it from the list.
                    nextTextIndex = ArrayUtilities.getRandomElement( availableIndices );
                    ArrayUtilities.remove( availableIndices, nextTextIndex );

                    // Try to get hotness information for the display at that index.
                    nextTextConfig = this._config.textConfigs[nextTextIndex];
                    isHot = DataManager.getValue<boolean>( WinHistoryData.IS_HOT, nextTextConfig.dataManagerParam );

                    // If this didn't work and we're out of things to try, show nothing and try again next time.
                    if ( isHot !== true && availableIndices.length === 0 ) {
                        nextTextIndex = undefined;
                        break;
                    }

                    // Keep retrying if this one isn't hot
                } while ( isHot !== true );
            }

            // Hide the old hotness message.
            if ( this._shownTextIndex !== undefined ) {
                this._controlledDisplays[this._shownTextIndex].isVisible = false;
                Message.postPackages( this._config.textConfigs[this._shownTextIndex].onHideMessages,
                    this._config.textConfigs[this._shownTextIndex].textName, this );
            }

            // Show the new hotness message.
            this._shownTextIndex = nextTextIndex;
            if ( this._shownTextIndex !== undefined ) {
                this._controlledDisplays[this._shownTextIndex].isVisible = true;
                Message.postPackages( this._config.textConfigs[this._shownTextIndex].onDisplayMessages,
                    this._config.textConfigs[this._shownTextIndex].textName, this );
            }
        }

        /**
         * Handles incoming doTierTransitionMessages. Transitions to the specified hotness tier.
         * @param message The incoming message. Expects a numeric parcel for the tier to transition to.
         */
        private onTierTransitionMessage( message: IMessagePackage ): boolean {

            if ( typeof message.parcel !== "number" ) {
                zenDiagnostics.warn( "WinHotnessDisplayBehavior::onTierTransitionMessage doTierTransitionMessage sent without a numeric parcel." );
                return true;
            }

            this.transitionNextDisplay( message.parcel );

            return true;
        }
    }
}