module Zen.Console {

    /**
     * Panel grid for the bet content.
     */
    export class DesktopConsolePanelGridAutoplay extends DesktopConsolePanelGrid {

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DesktopConsolePanelGridConfig ) {
            super( config );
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
            return Zen.DataManager.getValue( Zen.Slots.AutoPlayData.SPIN_AMOUNTS );
        }

        /**
         * Formats the button text.
         */
        protected formatButton( button: UIButton, label: UILabel ): void {
            let prefix = LocalizationManager.getString( "Console_Autoplay_Lbl_XPrefix" );
            let suffix = LocalizationManager.getString( "Console_Autoplay_Lbl_XSuffix" );
            label.text = prefix + button.userData + suffix;
        }
    }
}