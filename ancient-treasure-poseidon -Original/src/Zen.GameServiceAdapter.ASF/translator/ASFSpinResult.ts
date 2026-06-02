/// <reference path="../dataTypes/slots/winSequences/ASFWinSequenceResult.ts" />

module Zen.GameServiceAdapter {

    /**
     * Container for a spin result
     */
    export class ASFSpinResult extends ASFWinSequenceResult implements Zen.Slots.ISpinResult {

        /**
         * The reel state
         *
         * NOTE: In a cascade game, this would be considered the "initial" state.
         */
        public reelState: Zen.Slots.IReelState;

        /**
         * (Optional) All other reel states. 
         */
        public additionalReelStates?: Zen.Slots.IReelState[];

        /**
         * (Optional) Array of cascade results
         */
        public cascades?: Zen.Slots.ICascadeResult[];

        /**
         * Array of additional wins that do not qualify as win sequences. This collection is 
         * specific to the "Slot" section of the packet
         */
        public extraWins?: Zen.Slots.IExtraWin[];

        /**
         * (Optional) The active multiplier for this spin. May not exist.
         */
        public activeMultiplier?: number;

        /**
         * (Optional) The upcoming multiplier for the next feature. May not exist.
         */
         public nextMultiplier?: number;
    }
}