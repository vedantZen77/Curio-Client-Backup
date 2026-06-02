/// <reference path="../cascade/ICascadeResult.ts" />
/// <reference path="IReelState.ts" />
/// <reference path="../winSequence/IExtraWin.ts" />

module Zen.Slots {

    /**
     * Container for a spin result
     */
    export interface ISpinResult {

        /**
         * The reel state
         * 
         * NOTE: In a cascade game, this would be considered the "initial" state.
         */
        readonly reelState: IReelState;

        /**
         * (Optional) All other reel states. 
         */
        readonly additionalReelStates?: IReelState[];

        /**
         * (Optional) Array of cascade results
         * 
         * NOTE: In a regular "spinning reels" game, this is not used.
         */
        readonly cascades?: ICascadeResult[];

        /**
         * The amount won in CREDITS
         */
        readonly winAmount: number;

        /**
         * The total win amount in CREDITS. Used by a feature (free spins)
         */
        readonly totalWinAmount: number;

        /**
         * (Optional) Collection of win sequences
         * 
         * NOTE: In a cascading reel game, this is not used.
         */
        readonly winSequences?: IWinSequenceCollection;

        /**
         * (Optional) Collection of win sequences that triggered a feature
         * 
         * NOTE: In a cascading reel game, this is not used.
         */
        readonly triggerSequences?: IWinSequenceCollection;

        /**
         * (Optional) Collection of special win sequences that are provided but the packet,
         * but otherwise aren't treated as actual win sequences in terms of win presentation.
         */
        readonly specialSequences?: IWinSequenceCollection;

        /**
         * (Optional) Collection of potential win sequences that are provided by the packet.
         */
        readonly potentialSequences?: IWinSequenceCollection;

        /**
         * Number of total free spins awarded after all cascades
         */
        readonly freeSpinsAwarded?: number;

        /**
         * Array of additional wins that do not qualify as win sequences
         */
        readonly extraWins?: IExtraWin[];

        /**
         * (Optional) The active multiplier for this spin. May not exist.
         */
        readonly activeMultiplier?: number;

        /**
         * (Optional) The upcoming multiplier for the next feature. May not exist.
         */
        readonly nextMultiplier?: number;
    }
}