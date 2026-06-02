module Zen.Console {

    /**
     * The root game object of console dialogs, that will listen for messages and show
     * 
     */
    export class ConsoleDialogs extends UIPanel {

        /**
         * The messages sent or received by this controller.
         */
        public static readonly MESSAGES = {

            /**
             * Closes all dialogs.
             */
            CloseAllDialogs: "CLOSE_ALL_DIALOGS",
        };

        private _dialogNames: Dictionary<string>;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ConsoleDialogsConfig ) {
            super( config );

            this._dialogNames = config.dialogs;
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): ConsoleDialogs {
            const clone = new ConsoleDialogs( this._config as ConsoleDialogsConfig );
            return clone;
        }

        /**
         * Performs initialization and component linking operations.
         * @param components The dictionary of components to link against.
         * @param behaviors The dictionary of behaviors to link against.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            // Subscribe to messages which show dialogs
            for ( const dialogName of Object.keys( this._dialogNames ) ) {
                this.subscribe( dialogName, this.onDialogMessage.bind( this ) );
            }

            // Subscribe to generic CLOSE_ALL_DIALOGS messages
            this.subscribe( ConsoleDialogs.MESSAGES.CloseAllDialogs, this.onCloseAllDialogs.bind( this ) );
        }

        /**
         * Show dialog message received.
         * @param msg
         */
        private onDialogMessage( msg: IMessage ): boolean {
            const dialogName: string = this._dialogNames[msg.code];
            const dialog = this.getObject( dialogName ) as UIControl;
            dialog.isVisible = true;

            if ( msg.parcel !== undefined ) {
                for ( let key of Object.keys( msg.parcel ) ) {
                    const value = msg.parcel[key];
                    const dialogLabel: UILabel = this.getObject( dialogName + "_" + key ) as UILabel;
                    if ( dialogLabel instanceof UILabel ) {
                        dialogLabel.text = value;
                    }
                }
            }

            dialog.invalidate();
            this.invalidate();

            return true;
        }

        /**
         * Close all dialogs message received.
         * @param msg
         */
        private onCloseAllDialogs( msg: IMessage ): boolean {
            for ( const child of this.content.children ) {
                child.isVisible = false;
            }
            return true;
        }
    }
}