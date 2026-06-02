module Game {

    /**
     * A strategy implementation for the win presentation that encapsulates much of the flow-related conditions and details
     * for a particular presentation.  This includes:
     * - Which, and the order of, phases to present.
     * - How to handle countup completion.
     * - How to handle win presentation interrupts.
     * - When to loop or complete automatically.
     * - When to permit the greater task/presentation to advance.
     * - The values provided to each phase of the presentation.
     */
    export interface IWinPresentationDriver extends Zen.IFactoryProduct, Zen.IDestroyable {

        /**
         * Triggers the driver to evaluate the win presentation context, determine its presentation sequencing, and
         * begin to act upon that presentation.
         * @param context Mostly cached helper values relevant to the win presentation for the latest game outcome.
         * @param unblockCallback Callback method to call when the particular driver implementation determines that the
         *      flow-blocking portion of the presentation has completed.  The contract requires that drivers will not
         *      call this after calling the completeCallback and may not call this at all.
         * @param completeCallback Callback method to call when the particular driver implementation has completed,
         *      cleaned itself up, and no longer has anything meaningful to do.  The contract requires that this
         *      callback implies flow unblocking if the unblockCallback has not previously been called and that the
         *      owner can destroy this object immediately, thus its call should be a terminating statement of the logic.
         */
        start( context: WinPresentationContext, unblockCallback: () => void, completeCallback: () => void ): void;

        /**
         * Incoming signal that any countup associated with the win presentation has reached its target value.
         */
        handleCountupComplete(): void;

        /**
         * Incoming signal that any message associated with hard termination of the win presentation has occurred.
         */
        handleInterrupt(): void;
    }
}
