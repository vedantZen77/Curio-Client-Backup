module Game {

    /**
     * Behavior for a persistent manager that handles a spin result's entire win presentation.
     */
    export class WinPresentationManagerBehavior extends Zen.BaseBehavior {

        private _activeDriver: IWinPresentationDriver;
        private _hasDriverUnblocked: boolean = false;

        /**
         * Casted config
         */
        protected _config: WinPresentationManagerBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this instance.
         */
        public constructor( config: WinPresentationManagerBehaviorConfig ) {
            super( config );
        }

        /**
         * Releases resources held by this instance.
         */
        public destroy(): void {
            this._activeDriver?.destroy();
            this._activeDriver = undefined;

            super.destroy();
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // One-time registration for all incoming messages to their proper handlers
            this.subscribeAll( this._config.doStartMessages, this.doStartHandler.bind( this ) );
            this.subscribeAll( this._config.doCountupCompleteMessages, this.doCountupCompleteHandler.bind( this ) );
            this.subscribeAll( this._config.doInterruptMessages, this.doInterruptHandler.bind( this ) );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new WinPresentationManagerBehavior( this._config );
        }

        /**
         * Handles the incoming signal that somebody wants to start a win presentation.  The parcel of the message
         * is required to be a WinPresentationContext for the presentation to start.  In that context is a driverName
         * property which must be populated with a valid driver defined through this instance's config.  The driver
         * is constructed, some win presentation variables are reset, and then the driver is given control to
         * handle the presentation sequencing.
         * @param message Triggering message which must contain a WinPresentationContext parcel.
         */
        private doStartHandler( message: Zen.IMessage ): boolean {

            // Error if the parcel is invalid
            if ( !( message.parcel instanceof WinPresentationContext ) ) {
                throw new Error( `WinPresentationManagerBehavior: Invalid parcel with triggering message '${message.code}'.` );
            }

            // Attempt to construct the requested driver
            const context = message.parcel;
            this._activeDriver = this.getDriver( context.driverName );

            // Error if a driver could not be constructed
            if ( !Zen.Utilities.exists( this._activeDriver ) ) {
                throw new Error( `WinPresentationManagerBehavior: Failed to create driver named '${context.driverName}'.` );
            }

            // Clear variables in preparation for starting a new win presentation
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.WIN_PRESENTATION_INTERRUPT, undefined );
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.WIN_PRESENTATION_PHASE, undefined );
            Zen.DataManager.setValue( WinPresentation.Data.FIRST_WIN_CYCLE_COMPLETE, false );
            this._hasDriverUnblocked = false;

            // Pass control to the driver to start the win presentation
            this._activeDriver.start( context, this.driverUnblockHandler.bind( this ), this.driverCompleteHandler.bind( this ) );

            return true;
        }

        /**
         * Helper method to lookup and construct an IWinPresentationDriver through the generic Factory.
         * The configuration for that driver from this instance's config is used to construct the driver.
         * @param name Name of the driver defined in this instance's config to be constructed.
         */
        private getDriver( name: string ): IWinPresentationDriver {

            // Look up the configuration for the requested driver and abort if no config was found
            const driverConfig = this._config.driverConfigs[name];
            if ( !Zen.Utilities.exists( driverConfig ) ) {
                return undefined;
            }

            // Construct, initialize, and return an instance of the requested driver
            return Zen.Factory.create<IWinPresentationDriver>( driverConfig.type, driverConfig );
        }

        /**
         * Handles the incoming signal that, as far as the win presentation is concerned, the countup
         * has completed.  This handler does nothing if a win presentation is not currently in progress.
         * The effect of a countup completing depends upon the active presentation.
         * @param message Triggering message; unused in this implementation.
         */
        private doCountupCompleteHandler( message: Zen.IMessage ): boolean {

            // Abort if the win presentation is not running
            if ( !Zen.Utilities.exists( this._activeDriver ) ) {
                return false;
            }

            this._activeDriver.handleCountupComplete();
            return true;
        }

        /**
         * Handles the incoming signal that some win-presentation-terminating interruption has occurred.
         * This handler does nothing if a win presentation is not currently in progress.  The effect of
         * an interrupt generally depends upon the active presentation, however most presentations will
         * terminate immediately.
         * @param message Triggering message; unused in this implementation.
         */
        private doInterruptHandler( message: Zen.IMessage ): boolean {

            // Abort if the win presentation is not running
            if ( !Zen.Utilities.exists( this._activeDriver ) ) {
                return false;
            }

            this._activeDriver.handleInterrupt();
            return true;
        }

        /**
         * The callback from the current driver instance once its sequenced presentation has reached a
         * point in which flow external to the win presentation may advance.
         */
        private driverUnblockHandler(): void {

            // Check that the finished messages have not already posted for the current win presentation
            if ( !this._hasDriverUnblocked ) {
                this._hasDriverUnblocked = true;
                Zen.Message.postPackages( this._config.onFinishedMessages );
            }
        }

        /**
         * The callback from the current driver instance once it has completed its presentation and is
         * ready to be estroyed and forgotten.
         */
        private driverCompleteHandler(): void {

            // Ensure the finished messages always post before the cleared messages
            this.driverUnblockHandler();

            this._activeDriver?.destroy();
            this._activeDriver = undefined;

            // Final win presentation variable cleanup
            Zen.DataManager.setValue( Zen.Slots.WinPresentationData.WIN_PRESENTATION_PHASE, undefined );
            Zen.DataManager.setValue( WinPresentation.Data.FIRST_WIN_CYCLE_COMPLETE, false );

            // Post that the win presentation has been completely cleared and is done running
            Zen.Message.postPackages( this._config.onClearedMessages );
        }
    }
}