module Zen.Console {

    /**
     * Binds a toggle button to a settings value.   
     */
    export class SettingsToggleButtonBehavior extends BaseBehavior {

        private _dataKey: string;
        private _selectedMessage: string;
        private _deselectedMessage: string;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SettingsToggleButtonBehaviorConfig ) {
            super( config );

            this._dataKey = config.dataKey;
            this._selectedMessage = config.selectedMessage;
            this._deselectedMessage = config.deselectedMessage;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            // TODO Add additional parameters to the clone if necessary for your class, otherwise remove this override method.
            return new SettingsToggleButtonBehavior( this._config as SettingsToggleButtonBehaviorConfig );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Listen for selected message if set
            if ( Utilities.exists( this._selectedMessage ) ) {
                this.subscribe( this._selectedMessage, this.onSelectedMessage.bind( this ) );
            }

            // Listen for deslected message if set
            if ( Utilities.exists( this._deselectedMessage ) ) {
                this.subscribe( this._deselectedMessage, this.onDeselectedMessage.bind( this ) );
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();
            this.updateFromDataValue();
        }

        /**
         * Updates the toggle button's selected value based on the setting in the data manager.
         */
        private updateFromDataValue(): void {
            let control: UIToggleButton = this.owner as UIToggleButton;
            let value = Zen.DataManager.getValue( this._dataKey );

            if ( value ) {
                control.select( false );
            } else {
                control.deselect( false );
            }
        }

        /**
         * Message received denoting the owner toggle button should be selected.
         * @param msg
         */
        private onSelectedMessage( msg: IMessage ): boolean {
            if ( this._selectedMessage === msg.code ) {
                this.updateFromDataValue();
                return true;
            }

            return false;
        }

        /**
         * Message received denoting the owner toggle button should be deselected.
         * @param msg
         */
        private onDeselectedMessage( msg: IMessage ): boolean {
            if ( this._deselectedMessage === msg.code ) {
                this.updateFromDataValue();
                return true;
            }

            return false;
        }
    }
}