module Zen {

    /**
     * Data shape for the animation entry on one animation track.
     */
    export interface ITrackEntry {

        /** The animation playing on this track. */
        animation: IAnimation;

        /** Seconds when this animation starts, both initially and after looping. Defaults to 0. */
        animationStart: number;

        /** The time at which the current animation ends. Defaults to the animation duration. */
        animationEnd: number;

        /** If true, the animation will repeat. If false it will not, instead its last frame is applied if played beyond its duration. */
        loop: boolean;

        /** The index of the track where this track entry is either current or queued. */
        trackIndex: number;

        /** Current time in seconds this track entry has been the current track entry. */
        trackTime: number;
    }
}