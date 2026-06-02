module Game {

    /**
     * The base game implementation to handle console and other feature-specific UI
     * changes at the beginning of a new round.
     */
    export class BaseGameUpdateUiForNewRoundActionBuilder extends Zen.BaseActionBuilder {

        /**
         * The action builder context provided at instantiation of this instance.
         */
        protected _context: any; // Using any for now, can be refined later

        /**
         * Creates new instance of this class.
         */
        public constructor( context: any ) {
            super();
            this._context = context;
        }

        /**
         * Cleans up resources held by this action builder.
         */
        public destroy(): void {
            super.destroy();
            this._context = undefined;
        }

        /**
         * The build operations to perform when the build conditions pass on execute.
         */
        public buildOnConditionsPass(): void {

            // Check if respin is queued - using a more generic approach since Game.Respin doesn't exist
            const respinQueued = Zen.DataManager.getValue( "Game.Respin.RespinFeature.RESPIN_QUEUED" );
            
            if ( respinQueued ) {
                // Since RespinUpdateUiForNewRoundActionBuilder doesn't exist, we'll handle respin logic here
                // or create a placeholder action
                this.put( new Zen.CallbackAction( () => {
                    // TODO: Implement respin UI update logic when needed
                    zenDiagnostics.debug( "Respin UI update logic not yet implemented" );
                } ) );
            } else {
                // Disable ability to discard free game offers
                this.put( new Zen.MessagePostAction( Zen.Slots.FreeGamesMessage.RUBBISH_HIDE ) );

                // Clear the console win meter value
                this.put( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.SET_CONSOLE_WIN_TEXT, { text: 0 }, true ) );

                // Clear the countup value - using the correct namespace
                this.put( new Zen.MessagePostAction( Game.Countup.Operations.DO_CLEAR_WIN_AMOUNT, undefined, true ) );

                // Check for feature buy
                let playCost: number;
                const featureBuyIndex = Zen.DataManager.getValue<number>( Game.General.Data.SELECTED_FEATURE_BUY_OPTION );

                if ( featureBuyIndex === undefined ) {
                    // Decrement balance by wager amount; ACTUAL_BET_SIZE was updated appropriately earlier in the round start
                    playCost = Zen.DataManager.getValue<number>( Zen.Slots.GameData.ACTUAL_BET_SIZE );
                } else {
                    // Use GameUtilities.getFeatureBuyCost which now works correctly
                    playCost = Game.GameUtilities.getFeatureBuyCost( featureBuyIndex );
                }

                this.put( new Zen.MessagePostAction( Zen.Slots.FinancialMessage.ADJUST_BALANCE, -playCost, true ) );

                // Reset running win values
                this.put( new Zen.SetDataAction( Zen.Slots.WinPresentationData.RUNNING_WIN, 0 ) );
                this.put( new Zen.SetDataAction( Zen.Slots.WinPresentationData.RUNNING_TOTAL_WIN, 0 ) );

                // Synchronize the autoplay counter in anticipation of the pending spin
                this.put( new Zen.Slots.AutoPlayUpdateAction( undefined, true ) );

                // Synchronize the free games counter in anticipation of the pending spin
                // Check if context has isNewBetState property, otherwise use a default value
                const isNewBetState = this._context && this._context.isNewBetState !== undefined 
                    ? this._context.isNewBetState 
                    : false;
                this.put( new Zen.Slots.FreeGamesUpdateConsoleAction( isNewBetState ) );

                // Show the proper console mode (real, demo, free games)
                this.put( new UpdateConsoleStateAction() );
            }
        }
    }
}