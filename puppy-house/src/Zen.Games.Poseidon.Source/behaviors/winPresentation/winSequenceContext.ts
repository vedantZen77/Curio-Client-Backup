module Game {

    /**
     * The context provided by a win presentation phase with the details of how to present
     * an award sequence.
     */
    export class WinSequenceContext {

        /**
         * The win sequence(s) to show.
         */
        public winSequences: Zen.Slots.IWinSequence[] = [];

        /**
         * The animation state for all winning symbols in the sequence(s).
         */
        public winningSymbolState: string = Zen.Slots.SymbolAnimationStates.WIN;

        /**
         * The animation state for all non-winning symbols in the sequence(s).
         * All visArea symbols set this state.  Winning symbols are overwritten
         * with the winningSymbolState.
         */
        public nonWinningSymbolState: string = Zen.Slots.SymbolAnimationStates.NONWIN;

        /**
         * (Optional) The animation state for all visArea symbols upon completion
         * of the award sequence.  If not provided, this defaults to
         * Zen.Slots.SymbolAnimationStates.STATIC.
         */
        public sequenceCompleteSymbolState?: string;

        /**
         * TRUE to turn on paylines for all sequences provided for the duration of the
         * sequence presentation.
         */
        public showPaylines: boolean = false;

        /**
         * TRUE to include the win amount for each shown payline for the duration of the
         * sequence presentation.
         */
        public showWinAmount: boolean = false;

        /**
         * TRUE to turn on winboxes for all symbols of any sequence provided for the
         * duration of the sequence presentation.
         */
        public showWinBoxes: boolean = false;

        /**
         * Presentation timers
         */
        public timers: WinPresentationTimers;

        /**
         * The name of the symbol matrix which this presentation context is associated with. May not exist,
         * but if it does then presentation behaviors should only act on the context if it's associated with the same matrix as them.
         */
        public symbolMatrix: string;

        /**
         * Creates a new WinSequenceContext
         */
        public constructor( timers: WinPresentationTimers ) {
            this.timers = new WinPresentationTimers();

            if ( timers !== undefined ) {
                if ( timers.initialDelay >= 0 ) {
                    this.timers.initialDelay = timers.initialDelay;
                }
                if ( timers.duration >= 0 ) {
                    this.timers.duration = timers.duration;
                }
            }
        }

        /**
         * Returns a WinSequenceContext with the same values as this one.
         */
        public clone(): WinSequenceContext {
            const context = new WinSequenceContext( this.timers.clone() );
            context.winSequences = Zen.ArrayUtilities.clone( this.winSequences );
            context.winningSymbolState = this.winningSymbolState;
            context.nonWinningSymbolState = this.nonWinningSymbolState;
            context.sequenceCompleteSymbolState = this.sequenceCompleteSymbolState;
            context.showPaylines = this.showPaylines;
            context.showWinAmount = this.showWinAmount;
            context.showWinBoxes = this.showWinBoxes;
            context.symbolMatrix = this.symbolMatrix;

            return context;
        }

        /**
         * Returns true if the provided state should be replaced with a height-specific animation.
         */
        public static requiresHeightAwareState( state: string ): boolean {
            return (
                state === "static" ||
                state === Zen.Slots.SymbolAnimationStates.STATIC ||
                state === "win" ||
                state === Zen.Slots.SymbolAnimationStates.WIN ||
                state === "nonwin" ||
                state === Zen.Slots.SymbolAnimationStates.NONWIN
            );
        }
    }
}