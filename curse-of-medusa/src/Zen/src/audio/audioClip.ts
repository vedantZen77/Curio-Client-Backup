module Zen {

    /**
     * Contains information about a singular sound, better known as a clip. An [[AudioSpriteInfo]] is made up of many 
     * of these clips. Clips themselves do not have the asset data, but parent [[AudioSpriteInfo]] instances have the 
     * name of the asset that can be retrieved through the [[AudioStore]].
     */
    export class AudioClip {

        /**
         * A simple, identifiable, and globally unique name for this clip (cannot be the same name as any other clip).
         */
        public name: string;

        /**
         * The start position of this clip within its asset in seconds.
         */
        public start: number;

        /**
         * The duration of this clip in seconds.
         */
        public duration: number;

        /**
         * Stands up a new audio clip. Params can be passed in with instantiation or assigned later since the fields are public.
         * @param name Optional. A simple, identifiable, and unique name that this audio clip can be referenced by.
         * @param start Optional. The start position of this clip within the asset in seconds.
         * @param duration Optional. The duration of this clip in seconds.
         */
        public constructor( name?: string, start?: number, duration?: number ) {
            this.name = name;
            this.start = start;
            this.duration = duration;
        }

        /**
         * Shortcut for calculating the end point of this clip within the asset (start + duration).
         * returns The end position of this clip within its asset in seconds.
         */
        public get end(): number {
            return this.start + this.duration;
        }
    }
}