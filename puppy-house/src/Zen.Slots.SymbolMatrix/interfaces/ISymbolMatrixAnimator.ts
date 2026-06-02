module Zen.Slots {

    /**
     * The public interface for a SymbolMatrixAnimator.
     */
    export interface ISymbolMatrixAnimator extends Zen.IDestroyable, Zen.IFactoryProduct {

        /**
         * Gets the symbol matrix this animator is attached to.
         */
        readonly symbolMatrix: Zen.Slots.ISymbolMatrix;

        /**
         * The name of this animator.
         */
        readonly name: string;

        /**
         * An optional, general-purpose numeric index that may assigned to this animator.
         */
        readonly index?: number;

        /**
         * The direction this animator operates in.
         */
        readonly direction: Zen.Vector3;

        /**
         * The symbol group attached and controlled by this animator.
         */
        readonly attachedSymbolGroup: SymbolGroup;

        /**
         * Retrieves the cells that are attached to this animator.
         */
        readonly attachedCells: ISymbolMatrixCell[];

        /**
         * The resulting symbol names that should be shown when this animator completes.
         */
        readonly resultSymbols: string[];

        /**
         * Signal: Dispatched when an animator has started. Animators with a start delay will
         * not dispatch this until the animator has actually started, not when it is created.
         */
        readonly onStart: Zen.ISignal;

        /**
         * Signal: Called when an animator's animation is complete. Note that this does
         * not denote that an animator is fully completed (and ready for destruction and
         * removal), since cases exist where we may want to still act/query an animator
         * after its animation is completed and before it should be destroyed.
         */
        readonly onAnimationComplete: Zen.ISignal;

        /**
         * Signal: Called when the animator has fully completed is ready to be removed
         * and destroyed.
         */
        readonly onComplete: Zen.ISignal;

        /**
         * Swaps the config on this animator, allowing for the configuration of an animator
         * to change during its lifecycle at runtime.
         */
        swapConfig( config: ISymbolMatrixAnimatorConfig ): void;

        /**
         * The update routine for this animator.
         * @param dt
         */
        update( dt: number ): void;

        /**
         * Starts this animator.
         * @param timings The timing information for the animator.
         */
        start( timings: ISymbolMatrixAnimatorTimings ): void;
    }
}