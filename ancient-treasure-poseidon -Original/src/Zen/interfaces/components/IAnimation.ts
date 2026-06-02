module Zen {

    /**
     * Data shape of an animation definition.
     */
    export interface IAnimation {

        /** The animation's unique name. */
        name: string;

        /** The duration of the animation in seconds. */
        duration: number;
    }
}