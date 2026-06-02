module Zen {
    /**
     * Custom spine event handler.  This is the default event handler for spine animations in Zen.
     * This handler will route received events to the PixiSpineAnimationComponent provided which will then
     * generate the Zen messages that are generated in response to the events.
     */
    export class PixiSpineEventHandler implements ISpineEventHandler {
        private _spineAnimation: SpineAnimationComponent;

        /**
         * Custom spine event handler.  This is the default event handler for spine animations in Zen.
         * @param animation the PixiSpineAnimationComponent that this event handler will handle events for
         */
        public constructor( animation: SpineAnimationComponent ) {
            if ( !animation ) {
                throw new Error( "SpineAnimationHandler: Attempted event handler creation without" +
                    " passing a valid PixiSpineAnimationComponent instance in constructor." );
            }
            this._spineAnimation = animation;
        }

        /**
         * Does not return anything, but is here to satisfy IAdapterObject.
         */
        public get internalData(): any {
            return undefined;
        }

        /**
         * Performs destruction routines on this object.
         */
        public destroy(): void {
            this._spineAnimation = undefined;
        }

        /**
         * Custom event handler, check entry.data for the fired event and entry.trackIndex for the track index
         */
        public event( entry: PIXI.spine.core.TrackEntry, event: any ): void {
            this._spineAnimation.onEvent( ( entry as ITrackEntry ), event );
        }

        /**
         * When a track completes, this event is triggered.  Use entry.trackIndex for the track, and entry.loopsCount() for the
         * number of times the track has completed.
         */
        public complete( entry: PIXI.spine.core.TrackEntry ): void {
            if ( entry.animation && !( entry.animation.duration === 0 && entry.loop ) ) {
                this._spineAnimation.onComplete( ( entry as ITrackEntry ) );
            }
        }

        /**
         * Triggered when a track starts.
         */
        public start( entry: PIXI.spine.core.TrackEntry ): void {
            this._spineAnimation.onStart( ( entry as ITrackEntry ) );
        }

        /**
         * Triggered when an animation ends.
         */
        public end( entry: PIXI.spine.core.TrackEntry ): void {
            this._spineAnimation.onEnd( ( entry as ITrackEntry ) );
        }
        /**
         * Triggered when an animation is disposed and no longer available.
         */
        public dispose( entry: PIXI.spine.core.TrackEntry ): void {
            this._spineAnimation.onDispose( ( entry as ITrackEntry ) );
        }

        /**
         * Triggered when an animation is interrupted.
         */
        public interrupted( entry: PIXI.spine.core.TrackEntry ): void {
            this._spineAnimation.onInterrupted( ( entry as ITrackEntry ) );
        }
    }
}