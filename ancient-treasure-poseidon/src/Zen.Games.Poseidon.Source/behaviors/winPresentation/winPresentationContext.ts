module Game {

    /**
     * The context for showing the win presentation
     */
    export class WinPresentationContext {

        /**
         * Game-specific identifier of the win presentation driver configuration to use for the latest outcome's
         * win presentation situation.
         */
        public driverName: string;

        /**
         * The current game state according to the latest packet response.
         */
        public gameState: string;

        /**
         * The spin result
         */
        public spinResult: Zen.Slots.ISpinResult;

        /**
         * Whether this is a refresh case or not
         */
        public isRefresh: boolean;

        /**
         * The win sequence collection
         */
        public winSequenceCollection: Zen.Slots.IWinSequenceCollection;

        /**
         * The trigger sequence collection
         */
        public triggerSequenceCollection: Zen.Slots.IWinSequenceCollection;

        /**
         * The cascade index of the spin result.
         */
        public cascadeIndex: number;

        /**
         * Indicates if this win presentation context has win sequences.
         */
        public get hasWinSequences(): boolean {
            return Zen.Utilities.exists( this.winSequenceCollection?.sequences ) &&
                this.winSequenceCollection.sequences.length > 0;
        }

        /**
         * Indicates if this win presentation context has trigger sequences.
         */
        public get hasTriggerSequences(): boolean {
            return Zen.Utilities.exists( this.triggerSequenceCollection?.sequences ) &&
                this.triggerSequenceCollection.sequences.length > 0;
        }
    }
}