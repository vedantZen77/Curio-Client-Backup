module Zen.Console {

    /**
     * Panel grid for the bet content.
     */
    export class DesktopConsolePanelGridBet extends DesktopConsolePanelGrid {

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DesktopConsolePanelGridConfig ) {
            super( config );
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): DesktopConsolePanelGridBet {
            const clone = super.clone();
            return clone as DesktopConsolePanelGridBet;
        }

        /**
         * Retrieves the values to be populated by the buttons.
         */
        protected getValues(): any {
            return Zen.DataManager.getValue( Zen.Slots.BetData.BET_VALUES );
        }

        /**
         * Formats the button text.
         */
        protected formatButton( button: UIButton, label: UILabel ): void {

            // Select button if current bet size
            if ( button.userData.betSize === DataManager.getValue( Zen.Slots.BetData.BET_SIZE ) ) {
                ( button as UIToggleButton ).select( false );
            }

            // Set label text
            label.text = button.userData.betSize;
        }
    }
}