namespace Zen.CasinoSystemAdapter.WinHistory {

    /**
     * Selects which win history displays will be visible at any given time.
     */
    export class WinHistoryDisplaySelectorBehavior extends TriggerOnMessageBehavior {

        /**
         * Whether or not this behavior has run for the first time.
         */
        private _hasRun: boolean = false;

        private _controlledDisplays: WinHistoryDisplay[] = [];

        private _shownDisplays: WinHistoryDisplay[] = [];

        private _timerName: string;

        /**
         * Casted config.
         */
        protected _config: WinHistoryDisplaySelectorBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: WinHistoryDisplaySelectorBehaviorConfig ) {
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

            // Get all associated history display references.
            for ( const name of this._config.displayNames ) {
                const targetDisplay: IGameObject = ( this.owningGameObject.level.getObject( name ) );

                if ( targetDisplay === undefined || !( targetDisplay instanceof WinHistoryDisplay ) ) {
                    zenDiagnostics.error( "WinHistoryDisplaySelectorBehavior::initialize Could not find valid WinHistoryDisplay with name " + name );
                }

                this._controlledDisplays.push( targetDisplay as WinHistoryDisplay );
            }

            // Select the initial displays to show.
            if ( this._config.initialDisplayNames ) {
                for ( const name of this._config.initialDisplayNames ) {
                    this._shownDisplays.push( ArrayUtilities.getNamedElement( this._controlledDisplays, name ) as WinHistoryDisplay );
                }
            } else {
                this.selectInitialDisplays();
            }

            // Sub to messages
            this.subscribeAll( this._config.doPauseTimerMessages, this.pauseTimer.bind( this ) );
            this.subscribeAll( this._config.doResumeTimerMessages, this.resumeTimer.bind( this ) );
            this.subscribeAll( this._config.doTransitionMessages, this.onTransitionMessage.bind( this ) );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            // If we haven't run yet, kick off the initial displays.
            if ( !this._hasRun ) {

                for ( const display of this._shownDisplays ) {

                    // Send any transition in messages for this display.
                    this.sendTransitionPackages( this._config.onTransitionInMessages, display.name );

                    display.startDisplay();
                }

                this._hasRun = true;

                if ( this._config.swapTimerDuration !== undefined ) {
                    this._timerName = this.name + ":SwapTimer";
                    TimerManager.startTimer( this._timerName, this._config.swapTimerDuration, this.transitionNextDisplays.bind( this ) );
                }

                return;
            }

            // Select and start new displays.
            this.transitionNextDisplays();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): WinHistoryDisplaySelectorBehavior {
            return new WinHistoryDisplaySelectorBehavior( this._config );
        }

        /**
         * Randomly selects initial displays when none were specified.
         */
        private selectInitialDisplays(): void {

            // Find which new selections are available.
            let availableSelections: WinHistoryDisplay[] = this._controlledDisplays.slice();

            // Select and start the new selections.
            for ( let index = 0; index < this._config.numberOfConcurrentDisplays; index++ ) {
                let selection: WinHistoryDisplay = ArrayUtilities.getRandomElement( availableSelections );
                this._shownDisplays.push( selection );
                ArrayUtilities.remove( availableSelections, selection );
            }
        }

        /**
         * Starts newly selected displays and stops those being pushed out.
         * @param displayIndices (Optional) The array of indices of displays to transition in.
         */
        private transitionNextDisplays( displayIndices?: number[] ): void {

            // Randomly select if nothing was specified.
            if ( displayIndices === undefined ) {

                // Find which new selections are available.
                let availableSelections: WinHistoryDisplay[] = ArrayUtilities.exclusion( this._shownDisplays, this._controlledDisplays );

                // Select and start the new selections.
                for ( let index = 0; index < this._config.numberOfSwappedDisplays; index++ ) {

                    let selection: WinHistoryDisplay = ArrayUtilities.getRandomElement( availableSelections );

                    // Send any transition in messages for this display.
                    this.sendTransitionPackages( this._config.onTransitionInMessages, selection.name );
                    this._shownDisplays.push( selection );
                    ArrayUtilities.remove( availableSelections, selection );
                    selection.startDisplay();
                }
            } else {

                // Start the specified selections.
                for ( const index of displayIndices ) {

                    // Do nothing if we're already showing this one.
                    let selection: WinHistoryDisplay = this._controlledDisplays[index];
                    if ( ArrayUtilities.contains( this._shownDisplays, selection ) ) {
                        continue;
                    }

                    // Send any transition in messages for this display.
                    this.sendTransitionPackages( this._config.onTransitionInMessages, selection.name );

                    this._shownDisplays.push( selection );
                    selection.startDisplay();
                }
            }

            // Remove and stop the oldest elements until we're down to the count we want.
            while ( this._shownDisplays.length > this._config.numberOfConcurrentDisplays ) {

                // Send any transition out messages for this display.
                this.sendTransitionPackages( this._config.onTransitionOutMessages, this._shownDisplays[0].name );

                this._shownDisplays[0].stopDisplay();

                this._shownDisplays.splice( 0, 1 );
            }

            // Restart the swap timer.
            if ( this._timerName ) {
                TimerManager.restartTimer( this._timerName );
            }
        }

        /**
         * Sends out all transition message packages in the correct format.
         * @param packages The packages to send.
         */
        private sendTransitionPackages( packages: IMessagePackage[], displayName: string ): void {
            for ( const pack of packages ) {
                const originalCode: string = pack.code;
                pack.code += ( ":" + displayName );
                Message.postPackage( pack, displayName, this );
                pack.code = originalCode;
            }
        }

        private pauseTimer( message: IMessagePackage ): boolean {

            // Pause the swap timer.
            if ( this._timerName ) {
                TimerManager.pauseTimer( this._timerName );
            }

            return true;
        }

        private resumeTimer( message: IMessagePackage ): boolean {

            // Resume the swap timer.
            if ( this._timerName ) {
                TimerManager.resumeTimer( this._timerName );
            }

            return true;
        }

        /**
         * Handles doTransitionMessages. Transitions to new displays.
         * @param message The triggering message. Allows for an array of indices of which displays to transition in to be sent as the parcel.
         */
        private onTransitionMessage( message: IMessagePackage ): boolean {

            let displayIndices: number[];
            if ( message.parcel instanceof Array ) {
                displayIndices = message.parcel;
            }
            this.transitionNextDisplays( displayIndices );

            return true;
        }
    }
}