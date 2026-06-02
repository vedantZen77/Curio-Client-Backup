module Zen {

    /**
     * Interface to implementors that handle spine events.
     */
    export interface ISpineEventHandler extends IAdapterObject {
        
        /**
         * Custom event handler, check entry.data for the fired event and entry.trackIndex for the track index
         */
        event( entry: any, event: any ): void;

        /**
         * When a track completes, this event is triggered.  Use entry.trackIndex for the track, and entry.loopsCount() for the
         * number of times the track has completed.
         */
        complete( entry: any ): void;

        /**
         * Triggered when a track starts.
         */
        start( entry: any ): void;

        /**
         * Triggered when an animation ends.
         */
        end( entry: any ): void;

        /**
         * Triggered when an animation is disposed and no longer available.
         */
        dispose( entry: any ): void;

        /**
         * Triggered when an animation is interrupted.
         */
        interrupted( entry: any ): void;

    }
}