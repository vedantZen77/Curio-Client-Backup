namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * A customized game object to display progressive win history messages.
     */
    export class WinHistoryDisplay extends Zen.GameObject {

        /**
         * The array of available text component references.
         */
        private _textComponents: BaseTextComponent[] = [];

        /**
         * The index of the currently shown text component.
         */
        private _shownComponentIndex: number = 0;

        /**
         * The index of the currently shown text entry.
         */
        private _shownTextIndex: number;

        /**
         * The name of the currently running delay timer.
         */
        private _currentTimerName: string;

        /**
         * Whether or not the display is currently running.
         */
        private _isRunning: boolean = false;

        /**
         * Casted config reference.
         */
        protected _config: WinHistoryDisplayConfig;

        /**
         * Creates a new instance of this game object using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: WinHistoryDisplayConfig ) {
            super( config );
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this._config = undefined;
        }

        /**
         * Clones this game object, standing it up with a fresh instance of it using the same configuration.
         * @returns The cloned instance.
         */
        public clone(): WinHistoryDisplay {
            return new WinHistoryDisplay( this._config );
        }

        /**
         * Performs initialization and linking routines on this component.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {

            // Find the text component template.
            let templateText: ComponentDefinition = Zen.Engine.components[this._config.textComponentName];
            if ( !Utilities.exists( templateText ) ) {
                throw new Error( "WinHistoryDisplay:: Cannot find text component " + templateText );
            }

            // Create the text components.
            let textComponent: BaseTextComponent;
            for ( let index = 0; index < 2; index++ ) {

                // Clone the original text component.
                textComponent = ( templateText.clone() as BaseTextComponent );
                this._textComponents.push( textComponent );
                this.addComponent( textComponent );

                textComponent.initialize( components, behaviors );
            }

            super.initialize( components, behaviors );
        }

        /**
         * Invoked after the game object is loaded and one frame before the update cycle begins.
         */
        public preupdate(): void {
            super.preupdate();

            // Handle autoplay.
            if ( this._config.autoplay ) {

                // Call a transition to kick off the loop.
                this.doTextTransition();

                // Set the running flag.
                this._isRunning = true;
            }

            // Subscribe to messages.
            this.subscribeAll( this._config.messages?.doStartDisplay, this.onStart.bind( this ) );
            this.subscribeAll( this._config.messages?.doStopDisplay, this.onStop.bind( this ) );
            this.subscribeAll( this._config.messages?.doTransition, this.onTransitionMessage.bind( this ) );
        }

        /**
         * Start the display presentation.
         */
        public startDisplay(): void {

            // Do nothing if we're already running.
            if ( this._isRunning ) {
                return;
            }

            // Call a transition to kick off the loop.
            this.doTextTransition();

            // Set the running flag.
            this._isRunning = true;
        }

        /**
         * Stop the currently running display and clear the text.
         */
        public stopDisplay() {

            // Do nothing if we're already stopped.
            if ( !this._isRunning ) {
                return;
            }

            // Transition out displayed text.
            Tween.fromJson( this._textComponents[this._shownComponentIndex], this._config.outroTweenConfig );

            // Remove timer.
            if ( this._currentTimerName ) {
                TimerManager.stopTimer( this._currentTimerName );
                this._currentTimerName = undefined;
            }

            // Set the running flag.
            this._isRunning = false;
        }

        /**
         * Perform the next text transition and set up the timer for the one after.
         * @param nextTextIndex (Optional) The index of the next text definition to show.
         */
        private doTextTransition( nextTextIndex?: number ): void {

            // Transition out displayed text.
            Tween.fromJson( this._textComponents[this._shownComponentIndex], this._config.outroTweenConfig );

            // Get the next text.
            this._shownComponentIndex = ( ++this._shownComponentIndex % 2 );
            let nextText = this._textComponents[this._shownComponentIndex];
            nextText.text = this.getNextString( nextTextIndex );

            // If we couldn't find anything to display, clear the next text. We'll try again when it loops around.
            if ( nextText.text === undefined || nextText.text === "" ) {
                nextText.text = "";

                // Message to clear this display.
                Message.postPackages( this._config.messages.onClearDisplay );
            } else {

                // Transition in the next text and message about it.
                Message.postPackages( this._config.messages?.onTransition );
                Tween.fromJson( this._textComponents[this._shownComponentIndex], this._config.introTweenConfig );
            }

            // Set the next timer.
            if ( this._config.displayDuration ) {
                this._currentTimerName = this.uniqueName + ":SwapDelayTimer" + this._shownTextIndex;
                TimerManager.startTimer( this._currentTimerName, this._config.displayDuration, this.doTextTransition.bind( this ) );
            }
        }

        /**
         * Get the string to display next.
         * @param nextTextIndex (Optional) The index of the next text definition to show.
         * @returns The string to display.
         */
        private getNextString( nextTextIndex?: number ): string {

            // Select next text config to pull from.
            let rawHistoryData: any;
            let nextTextConfig: WinHistoryTextConfig;

            // If we weren't specified an index, randomly select one.
            if ( nextTextIndex === undefined ) {

                let availableIndices: number[] = [];

                // Create an array of the indices of the text components we have so we can randomly try them until we find valid history data to show.
                for ( let index = 0; index < this._config.textConfigs.length; index++ ) {

                    // If we don't allow repetition, don't add the currently shown index.
                    if ( !this._config.allowTextRepetition && index === this._shownTextIndex ) {
                        continue;
                    }

                    availableIndices.push( index );
                }

                // Whether the chosen message is something we have sufficient data to show.
                let canShowMessage: boolean = false;

                do {

                    // Get a random available index and remove it from the list.
                    nextTextIndex = ArrayUtilities.getRandomElement( availableIndices );
                    ArrayUtilities.remove( availableIndices, nextTextIndex );

                    // Try to get history information for the display at that index.
                    nextTextConfig = this._config.textConfigs[nextTextIndex];
                    rawHistoryData = DataManager.getValue<number>( nextTextConfig.dataManagerId, nextTextConfig.dataManagerParam );

                    // Determine whether we have sufficient data to show this message.
                    if ( rawHistoryData !== undefined ) {

                        // If we have data and it doesn't need currency parsing, it's good to show.
                        if ( nextTextConfig.doCurrencyParsing !== true ) {
                            canShowMessage = true;

                            // If we don need currency parsing, the received value must be a number greater than 0 to be shown.
                        } else if ( !isNaN( Number( rawHistoryData ) ) && rawHistoryData > 0 ) {
                            canShowMessage = true;
                        }
                    }

                    // If this didn't work and we're out of things to try, warn and bail out. We'll try again next time around.
                    if ( canShowMessage === false && availableIndices.length === 0 ) {
                        zenDiagnostics.warn( "WinHistoryDisplay::getNextString Could not find an available string to display for " + this.name );
                        return undefined;
                    }

                    // Keep retrying if there was no win history to show.
                } while ( canShowMessage === false );
            } else {

                // Try to get history information for the display at that index.
                nextTextConfig = this._config.textConfigs[nextTextIndex];
                rawHistoryData = DataManager.getValue<number>( nextTextConfig.dataManagerId, nextTextConfig.dataManagerParam );

                // If this didn't work, warn and bail out. We'll try again next time around.
                if ( rawHistoryData === undefined ) {
                    zenDiagnostics.warn( "WinHistoryDisplay::getNextString Could not find an available string to display for " + this.name );
                    return undefined;
                }
            }

            this._shownTextIndex = nextTextIndex;

            // Get the localized string.
            let nextString: string = Zen.LocalizationManager.localizeString( nextTextConfig.stringId );

            // Append the data manager value.
            let dataValue: string;
            if ( nextTextConfig.doCurrencyParsing ) {
                dataValue = CurrencyManager.formatCurrency( ( rawHistoryData as number ), false );
            } else {
                dataValue = ( rawHistoryData as string );
            }
            nextString = nextString + " " + dataValue;

            return nextString;
        }

        private onStart( message: IMessagePackage ): boolean {

            this.startDisplay();
            return true;
        }

        private onStop( message: IMessagePackage ): boolean {

            this.stopDisplay();
            return true;
        }

        /**
         * Handles doTransition messages. Causes this display to transition.
         * @param message The triggering message. Allows a numeric parcel with the index of the text to transition to.
         */
        private onTransitionMessage( message: IMessagePackage ): boolean {

            let nextTextIndex: number;
            if ( typeof message.parcel === "number" ) {
                nextTextIndex = message.parcel;
            }

            this.doTextTransition( nextTextIndex );

            return true;
        }
    }
}