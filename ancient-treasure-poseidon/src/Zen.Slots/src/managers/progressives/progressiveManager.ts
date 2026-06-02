module Zen.Slots {

    /** A constant for the name of the timer used to retrieve progressive updates. */
    const zenSlotsProgressiveTimerName: string = "ZEN_SLOTS_PROGRESSIVE_TIMER";

    /** The name of the progressive config file. */
    const progressiveConfigFile: string = "progressiveConfig.json";

    /**
     * Manages progressive jackpots in slot type games. This is not initialized if the
     * asset (progressiveConfig.json) does not exist.
     */
    export class ProgressiveManager {

        /** The configuration for this manager. */
        private static _config: ProgressiveManagerConfig;

        /** A flag to determine if certain actions should be taken or not. Only set if initialize is called. */
        private static _isInitialized: boolean = false;

        /** Indicates if this manager is paused. */
        private static _isPaused: boolean = false;

        /** Interval in seconds. Defaults to 10, overridden by server value. */
        private static _postbackInterval: number = 10;

        /** A copy of the current progressive state. */
        private static _state: Slots.IProgressiveState;

        /** A collection of progressive counters, one per jackpot. */
        private static _counters: Dictionary<ProgressiveCounter> = {};

        /** Determines if currently on the first request. */
        private static _isFirstRequest: boolean = true;

        /**
         * Initializes the progressive manager given the provided configuration.
         * @param config The configuration to be used during initialization.
         */
        public static initialize( config: ProgressiveManagerConfig ): void {

            ProgressiveManager._config = config;

            // Subscribe to manual update messages.
            for ( let m of ProgressiveManager._config.updateTriggerMessages ) {
                MessagePublisher.subscribe( m, ProgressiveManager.onUpdateTrigger );
            }

            // Listen for the server response.
            MessagePublisher.subscribe( Zen.ServerMessage.RECEIVED_RESPONSE, ProgressiveManager.onServerResponseReceived );

            // Listen for load complete.
            MessagePublisher.subscribe( Zen.ClientServiceMessage.LOAD_COMPLETE, ProgressiveManager.onLoadComplete );

            // Listen for start and stop messages.
            MessagePublisher.subscribe( ProgressiveMessage.START, ProgressiveManager.onStartMessage );
            MessagePublisher.subscribe( ProgressiveMessage.STOP, ProgressiveManager.onStopMessage );

            // Initial progressive data
            ProgressiveManager._state = DataManager.getValue<Slots.IProgressiveState>( ProgressiveData.STATE );

            // Stand up the instances of the counters to be used later.
            for ( let pc of ProgressiveManager._config.progressiveCounters ) {

                // Note that the refresh packet may not have been recieved yet, so the client offset may not yet be set.
                // To handle this, it is re-passed every time the state is reset.
                ProgressiveManager._counters[pc.id] = new ProgressiveCounter( pc, ProgressiveManager._state.clientOffset );
            }

            ProgressiveManager._isInitialized = true;

            ProgressiveManager.onRefresh();
        }

        /**
         * Stops progressive updates.
         */
        public static stop(): void {
            if ( ProgressiveManager._isInitialized && !ProgressiveManager._isPaused ) {

                // We want to be able to stop making automatic requests without actually stopping
                // the latest progressive response from being rolled up to, so don't pause the counters
                /*for ( let pc of ProgressiveManager._config.progressiveCounters ) {
                    ProgressiveManager._counters[pc.id].pause();
                }*/

                // Stop the update request timer.
                TimerManager.stopTimer( zenSlotsProgressiveTimerName );

                ProgressiveManager._isPaused = true;
            }
        }

        /**
         * Starts progressive updates.
         * @param requestServerUpdate Indicates if resuming should also immediately request an update from the server. Default: true.
         */
        public static start( requestServerUpdate: boolean = true ): void {
            if ( ProgressiveManager._isInitialized && ProgressiveManager._isPaused ) {

                // Allow paused counters to resume increasing; non-paused counters are unaffected
                for ( let pc of ProgressiveManager._config.progressiveCounters ) {
                    ProgressiveManager._counters[pc.id].resume();
                }

                // Immediately request an update from the server.
                if ( requestServerUpdate ) {
                    ProgressiveManager.requestUpdate();
                }

                ProgressiveManager._isPaused = false;

                // Reset and kick off the timer.
                ProgressiveManager.resetTimer();
            }
        }

        /**
         * Called on "refresh", which is technically on initialize.
         */
        private static onRefresh(): void {

            if ( !ProgressiveManager._isInitialized ) {
                return;
            }

            // Update the initial progressive state.
            ProgressiveManager._state = DataManager.getValue<Slots.IProgressiveState>( ProgressiveData.STATE );

            ProgressiveManager._postbackInterval = ProgressiveManager._state.minPoll / 1000;

            // Update counters for each jackpot.
            for ( let jackpot of ProgressiveManager._state.jackpots ) {

                let id = jackpot.uniqueId;

                // Throw an error if no counter exists for the given id.
                if ( !Utilities.exists( ProgressiveManager._counters[id] ) ) {
                    throw new Error( "There is no configured counter for jackpot id:" + id );
                }

                // Reset the state for this counter.
                ProgressiveManager._counters[id].resetState( jackpot.startAmount, jackpot.amount, ProgressiveManager._state.clientOffset, true );

                // Message to update the displayed infobar message for the award won by another player.
                if ( jackpot.wasAwardedExternally ) {
                    Zen.Message.post( Zen.Slots.ProgressiveMessage.DO_CHANGE_INFOBAR_DISPLAY, { displayId: `Jackpot_${jackpot.uniqueId}` } );
                }
            }

            ProgressiveManager.resetTimer();
        }

        /**
         * Update counters.
         */
        private static updateJackpotCounters( forceReset: boolean = false ): void {

            if ( !ProgressiveManager._isInitialized ) {
                return;
            }

            // Update counters for each jackpot.
            for ( let jackpot of ProgressiveManager._state.jackpots ) {

                const id = jackpot.uniqueId;
                const counter = ProgressiveManager._counters[id];

                // Throw an error if no counter exists for the given id.
                if ( !Utilities.exists( counter ) ) {
                    throw new Error( "There is no configured counter for jackpot id:" + id );
                }

                // If this jackpot was reset by any player (including this player) or
                // if the new target is less than the current display, even without a reset
                // The client is dumb; if the server value were to drop then the client needs to represent that
                const resetThisJackpot = jackpot.hasBeenAwarded || jackpot.amount < counter.displayValue;

                // Reset the state for this counter if either on the first request or if it has been awarded..
                if ( ProgressiveManager._isFirstRequest || forceReset || resetThisJackpot ) {
                    counter.resetState( jackpot.startAmount, jackpot.amount, ProgressiveManager._state.clientOffset, forceReset );
                } else {
                    counter.updateState( jackpot.amount, ProgressiveManager._state.clientOffset );
                }

                // Send reset messages for awarded jackpots
                if ( jackpot.wasAwardedExternally ) {
                    Zen.Message.post( Zen.Slots.ProgressiveMessage.DO_CHANGE_INFOBAR_DISPLAY, { displayId: `Jackpot_${jackpot.uniqueId}` } );
                }
            }

            ProgressiveManager._isFirstRequest = false;

            ProgressiveManager.resetTimer();
        }

        /**
         * Stops the update timer if it exists and restarts it.
         */
        private static resetTimer(): void {
            TimerManager.stopTimer( zenSlotsProgressiveTimerName );

            // Only allow the timer to start when the manager is not paused
            // This protects against a response received after the pause from restarting the timer
            if ( !this._isPaused ) {
                TimerManager.startTimer( zenSlotsProgressiveTimerName, ProgressiveManager._postbackInterval, ProgressiveManager.onTimerExpired );
            }
        }

        /**
         * Callback for when the update timer expires.
         */
        private static onTimerExpired(): void {
            ProgressiveManager.requestUpdate();
            ProgressiveManager.resetTimer();
        }

        /**
         * Performs a server request for progressive state update.
         */
        private static requestUpdate(): void {
            if ( !ServerManager.sendRequest( Zen.Slots.Messages.REQUEST_PROGRESSIVE_INFO ) ) {
                zenDiagnostics.warn( "Service not active when progressive packet request was sent." );
            }
        }

        /**
         * Handles Zen.Slots.SlotGameData.RESPONSE_RECEIVED.
         * @param message The message to be handled. Context must be a Zen.PacketRequestParcel.
         */
        private static onServerResponseReceived( message: IMessage ): boolean {
            let request = message.parcel as Zen.PacketRequestParcel;

            if ( request.requestType === Zen.Slots.Messages.REQUEST_PROGRESSIVE_INFO ) {
                ProgressiveManager._state = DataManager.getValue<Slots.IProgressiveState>( ProgressiveData.STATE );
                ProgressiveManager.updateJackpotCounters();
            }

            return true;
        }

        /**
         * Called when the game load is complete. This is to ensure the jackpot values are populated.
         * @param message The message to be handled. Context is ignored.
         */
        private static onLoadComplete( message: IMessage ): boolean {
            ProgressiveManager.updateJackpotCounters( true );
            return true;
        }

        /**
         * Called when an update trigger message is recieved.
         * @param message The message which triggered this callback.
         */
        private static onUpdateTrigger( message: IMessage ): boolean {
            if ( ProgressiveManager._isInitialized ) {
                ProgressiveManager.resetTimer();
                ProgressiveManager.requestUpdate();
            }

            return true;
        }

        /**
         * Called when stop message is recieved.
         * @param message The message which triggered this callback.
         */
        private static onStopMessage( message: IMessage ): boolean {
            ProgressiveManager.stop();
            return true;
        }

        /**
         * Called when start message is recieved.
         * @param message The message which triggered this callback.
         */
        private static onStartMessage( message: IMessage ): boolean {
            ProgressiveManager.start();
            return true;
        }
    }
}