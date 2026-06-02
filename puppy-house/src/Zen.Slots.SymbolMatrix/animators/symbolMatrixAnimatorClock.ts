module Zen.Slots {

    /**
     * The SymbolMatrixAnimatorClock is a specialized "timer-like" class which manages multiple time
     * countdowns. It supports "modes" (e.g. default, quick, anticipation) as well as "phases"
     * (e.g. start, stop). This allows a SymbolMatrixAnimator to not worry about having to manage
     * multiple times, instead it only needs to concern itself with setting the modes and phases.
     * This makes cases where modes may change mid spin very easy and hassle-free within an animator.
     */
    export class SymbolMatrixAnimatorClock implements Zen.IDestroyable {

        private _times: Zen.Dictionary<Zen.Dictionary<number>> = {};
        private _mode: string = SymbolMatrixModes.DEFAULT;
        private _phase: string = DefaultSymbolMatrixPhases.START;
        private _timingModesMap: Dictionary<string>;

        /**
         * Creates a SymbolMatrixAnimatorClock instance. By default, this calculates time based on timingIndex
         * and modes[currentMode].phases.symbolGroupDelay.
         * @param timingIndex The look-up index this clock should associate itself with.
         * @param modes The input mode-time configurations. mode->phase->timings[]
         * @param timingModesMap A map of animation profile names keyed by modes.
         */
        public constructor( timingIndex: number, modes: Zen.Dictionary<Zen.Dictionary<number[]>>, timingModesMap: Dictionary<string> ) {
            this._timingModesMap = timingModesMap;

            const modeKeys = Object.keys( modes );

            for ( let mode of modeKeys ) {
                this._times[mode] = {};
                const phaseKeys = Object.keys( modes[mode] );

                for ( let phase of phaseKeys ) {

                    // Get timing for the index
                    this._times[mode][phase] = modes[mode][phase][timingIndex];
                }
            }
        }

        /**
         * Destroys this instance.
         */
        public destroy(): void {
            this._times = undefined;
        }

        /**
         * Update tick, decrements the time of the current time.
         * @param deltaTime
         */
        public update( deltaTime: number ): void {
            this._times[this._mode][this._phase] -= deltaTime;
        }

        /**
         * Sets the mode of this clock.
         * @param mode  The mode to set the clock to (ex default, quick, anticipation).
         */
        public setMode( mode: string ): void {
            Zen.assert( ( Zen.Utilities.exists( this._timingModesMap[mode] ) && ( Zen.Utilities.exists( this._times[mode] ) ) ), "Mode not found: " + mode );
            this._mode = this._timingModesMap[mode];
        }

        /**
         * Sets the phase of this clock.
         * @param phase The phase to set the clock to (ex start, stop)
         */
        public setPhase( phase: string ): void {
            this._phase = phase;
        }

        /**
         * Retrieves the current active time.
         */
        public getTime(): number {
            return this._times[this._mode][this._phase];
        }

        /**
         * Retrieves a time, allowing for a specified input phase.
         * @param phase The phase to to retrieve timings for (ex start, stop).
         */
        public getPhaseTime( phase: string ): number {
            return this._times[this._mode][phase];
        }

        /**
         * Retrieves a time, allowing for a specified input mode.
         * @param mode  The mode to to retrieve timings for (ex default, quick, anticipation).
         */
        public getModeTime( mode: string ): number {
            return this._times[mode][this._phase];
        }

        /**
         * Clears all times, setting them all to 0.
         */
        public clear(): void {
            const keys = Object.keys( this._times );
            for ( let mode of keys ) {
                for ( let phase of Object.keys( this._times[mode] ) ) {
                    this._times[mode][phase] = 0;
                }
            }
        }

        /**
         * Update the time for the inputted mode and phase.
         * @param time Seconds remaining for the timer to be updated.
         * @param mode The mode to look for. If not provided, will use current mode.
         * @param phase The phase to look for. If not provided, will use current phase.
         */
        public setTimes( time: number, mode?: string, phase?: string ) {
            if ( !mode ) {
                mode = this._mode;
            }

            if ( !phase ) {
                phase = this._phase;
            }
            this._times[mode][phase] = time;
        }
    }
}