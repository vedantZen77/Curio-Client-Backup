module Zen.Console {

    /**
     * A grid of elements in a desktop console panel, for example the autoplay counts or bet counts.
     */
    export abstract class DesktopConsolePanelGrid extends UIScrollablePanel {

        private _buttonTemplate: UIButton;
        private _componentMap: Zen.ComponentDictionary;
        private _behaviorMap: Zen.BehaviorDictionary;

        /**
         * The button clones that populate the panel.
         */
        protected _buttons: UIButton[] = [];
        /**
         * The button labels that populate the panel.
         */
        protected _buttonLabels: UILabel[] = [];

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: DesktopConsolePanelGridConfig ) {
            super( config );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this._buttonTemplate = undefined;
            this._componentMap = undefined;
            this._behaviorMap = undefined;

            this._buttons = undefined;
            this._buttonLabels = undefined;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            this._componentMap = components;
            this._behaviorMap = behaviors;
        }

        /**
         * Invoked once after the game object is loaded one frame before the update cycle begins.
         */
        public preupdate(): void {
            super.preupdate();

            this.populateButtons();
        }

        /**
         * Retrieves the values to be populated by the buttons.
         */
        public get buttons(): UIButton[] {
            return this._buttons;
        }

        /**
         * Retrieves the labels of all the buttons.
         */
        public get buttonLabels(): UILabel[] {
            return this._buttonLabels;
        }

        /**
         * Updates the text labels in all buttons
         */
        public updateButtonLabels(): void {
            let values: Zen.Slots.IBetData[] = this.getValues();
            for ( let i = 0; i < values.length; i++ ) {
                let button = this._buttons[i];
                button.userData = values[i];

                let label = this._buttonLabels[i];
                this.formatButton( button, label );
            }
        }

        /**
         * Retrieves the values to be populated by the buttons.
         */
        protected abstract getValues(): any;

        /**
         * Formats the button text.
         */
        protected abstract formatButton( button: UIButton, label: UILabel ): void;

        /**
         * Populates the buttons of this panel.
         */
        protected populateButtons(): void {
            let values: Zen.Slots.IBetData[] = this.getValues();

            if ( !Utilities.exists( values ) ) {
                return;
            }

            this._buttonTemplate = this.content.children[0] as UIButton;
            this.content.removeChild( this._buttonTemplate );

            for ( let i = 0; i < values.length; i++ ) {
                let clone = this._buttonTemplate.clone();
                clone.name = clone.name + "_" + i;
                this.addChild( clone );

                clone.userData = values[i];

                let label = this.getButtonTextField( clone.name + "_Label_" + i );
                this.formatButton( clone, label );
                clone.addChild( label );

                clone.initialize( this._componentMap, this._behaviorMap );
                clone.load();
                clone.preupdate();

                this._buttons.push( clone );
                this._buttonLabels.push( label );
            }

            this.invalidate();
        }

        /**
         * Retrieves a button text field.
         */
        private getButtonTextField( name: string ): UILabel {

            let labelConfig = new UILabelConfig();
            let desktopConsolePanelGridConfig: DesktopConsolePanelGridConfig = this._config as DesktopConsolePanelGridConfig;
            desktopConsolePanelGridConfig.labelConfig.name = name;
            labelConfig.populateFromJson( desktopConsolePanelGridConfig.labelConfig );

            return new UILabel( labelConfig );
        }
    }
}