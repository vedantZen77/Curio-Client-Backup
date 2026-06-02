module Zen.Wubius {

    /**
     * Data container to store information about an ongoing volume fade for a sound. An [[IAudioCore]] stores one of 
     * these in its playback contexts when it is experience a fade.
     */
    export class WubiusFadeContext {

        /**
         * The volume the fade should start at.
         */
        public readonly fromVolume: number;

        /**
         * The volume the fade should end at. Playback continues at this volume once the fade ends (unless loop or stopOnEnd is true, of course).
         */
        public readonly toVolume: number;

        /**
         * How long the fade should take in seconds.
         */
        public readonly duration: number;

        /**
         * True if the sound be forcibly stopped when the fade completes.
         */
        public readonly stopOnEnd: boolean;

        /**
         * How far we have progressed through the fade. Increases in fade steps until it reaches duration.
         */
        public currentTime: number;

        /**
         * We need to skip the first frame of fades to ensure that the Audio API is properly updated with the right values before processing.
         */
        public hasSkippedFrame: boolean;

        /**
         * Initializes a new instance of [[WubiusFadeContext]].
         * @param fromVolume The volume the fade should start at.
         * @param toVolume The volume the fade should end at. Playback continues at this volume once the fade ends 
         * (unless loop or stopOnEnd is true, of course).
         * @param duration How long the fade should take in seconds.
         * @param stopOnEnd True if the clip should be forcibly stopped when the fade completes.
         */
        public constructor( fromVolume: number, toVolume: number, duration: number, stopOnEnd: boolean ) {
            this.fromVolume = fromVolume;
            this.toVolume = toVolume;
            this.duration = duration;
            this.stopOnEnd = stopOnEnd;
            this.currentTime = 0;
            this.hasSkippedFrame = false;
        }
    }
}