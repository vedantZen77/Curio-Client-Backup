module Zen.Slots {
 
    /**
     * A base class to be inherited by classes which implement symbol matrix phase logic (Ex: CascadeSymbolsAction)
     * Responsible for constructing and sending phase start/end messages and their accompanying parcels.
     */
    export abstract class BaseSymbolMatrixPhaseAction extends Zen.BaseAction {
 
        /** The name of the symbol matrix this action works against. */
        protected _matrixName: string;
 
        /** The collection of cells affected by this phase. Constructed by inheriting class during execute. */
        protected _affectedCells: ISymbolMatrixCell[] = [];
 
        /** The instance of the symbol matrix this action works against. */
        protected _matrix: ISymbolMatrix;
 
        /** The name of the start event. Ex: SymbolMatrixCascadePhaseEvent.CASCADE_STARTED */
        protected _startEventName: string;
 
        /** The name of the end event. Ex: SymbolMatrixCascadePhaseEvent.CASCADE_ENDED */
        protected _endEventName: string;
 
        /**
         * The key to use for calculating timings for this matrix phase.
         */
        protected _phaseTimingKey: string;
 
        /**
         * Creates a new BaseSymbolMatrixPhaseAction.
         * @param startEventName    The name of the start event. Ex: SymbolMatrixCascadePhaseEvent.CASCADE_STARTED
         * @param endEventName      The name of the end event. Ex: SymbolMatrixCascadePhaseEvent.CASCADE_ENDED
         * @param matrixName        The name of the symbol matrix this action works against.
         * @param phaseTimingKey    The name of the timings group to use for this matrix phase.
         */
        public constructor( startEventName: string, endEventName: string, matrixName: string, phaseTimingKey: string ) {
            super();
 
            this._matrixName = matrixName;
            this._startEventName = startEventName;
            this._endEventName = endEventName;
            this._phaseTimingKey = phaseTimingKey;
        }
 
        /**
         * Performs destruction routines on this action.
         */
        public destroy(): void {
            this._matrix = undefined;
            this._affectedCells = undefined;
            super.destroy();
        }
 
        /**
         * Sets up some base data required by execute of inheriting classes. Should be called
         * before inheriting execute logic is executed.
         */
        public execute(): void {
            this._matrix = SymbolMatrix.getInstance( this._matrixName );
        }
 
        /**
         * Sends a message that this phase is complete. The context of this message is a SymbolMatrixPhaseEventData.
         */
        protected onPhaseStart(): void {
            let phaseData = new SymbolMatrixPhaseEventData( this._startEventName, this._matrix, this._affectedCells );
            Zen.Message.postPriority( this._startEventName, phaseData, this );
        }
 
        /**
         * Sends a message that this phase is complete. The context of this message is a SymbolMatrixPhaseEventData.
         */
        protected onPhaseEnd(): void {
            let phaseData = new SymbolMatrixPhaseEventData( this._endEventName, this._matrix, this._affectedCells );
            Zen.Message.postPriority( this._endEventName, phaseData, this );
        }
 
        /** Starts animators after a calculated delay. */
        protected startCascadingAnimators( animators: ISymbolMatrixAnimator[], phase: string = this._phaseTimingKey ) {
 
            if ( this._affectedCells.length !== animators.length ) {
                throw new Error( "Should be one animator per cell" );
            }
            let cascadingDelayCalculator = this._matrix.getDefaultCalculator<ISymbolMatrixAnimatorCascadingDelayCalculator>(
                SymbolMatrixCalculatorCategories.CASCADING_DELAY );
            if ( !Utilities.exists( cascadingDelayCalculator ) ) {
                throw new Error( "No cascading delay calculator was configured" );
            }
            let delays = cascadingDelayCalculator.calculateDelays( this._affectedCells, phase );
            if ( delays.length !== animators.length ) {
                throw new Error( "Should be one delay per animator" );
            }
 
            let spinModes = this._matrix.getModel<SymbolMatrixSpinModesModel>( SymbolMatrixModelTypes.MODES );
            let timing = Zen.DataManager.getValue<SymbolMatrixModeTimingConfig>( SymbolsData.TIMINGS, spinModes.mode );
            let timingConfig = timing.getPhaseTimingConfig( phase ) as BaseCascadingTimingConfig;
 
            // Check if turboSpin is enabled - if so, set duration to 0
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );
            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;
            let durationOfSymbolAnimation: number;
            if ( isTurboSpin ) {
                durationOfSymbolAnimation = 0;
            } else {
                durationOfSymbolAnimation = timingConfig.getTimeConfig( SymbolMatrixTimeTypes.DURATION_OF_SYMBOL_ANIMATION ) as number;
            }
 
            // Start the animators.
            for ( let i = 0; i < animators.length; ++i ) {
                // TODO: Perhaps the tween time here should also be calculated by the Delay Calculator (and rename that).
                // That would allow for varying this tween time based on game-specific conditions (e.g., anticipation).
                animators[i].start( new SymbolMatrixCascadingAnimatorTimings( delays[i], durationOfSymbolAnimation ) );
            }
        }
    }
}