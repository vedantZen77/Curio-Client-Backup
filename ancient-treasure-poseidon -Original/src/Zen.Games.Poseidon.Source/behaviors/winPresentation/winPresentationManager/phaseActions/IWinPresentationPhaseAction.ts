module Game {

    /**
     * Action to sequence a win presentation phase.
     */
    export interface IWinPresentationPhaseAction extends Zen.IAction {

        /**
         * Identifier for the phase handled by this action.
         */
        readonly phase: WinPresentation.Phase;

        /**
         * TRUE if this phase can be skipped.
         */
        readonly canSkip: boolean;
    }
}