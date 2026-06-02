module Zen {

    /**
     * Data shape for blend targets
     */
    export interface ISpineBlendTargets {

        /**
         * The name of the animation to blend from
         */
        fromAnimationName: string;

        /**
         * The name of the animation to blend to
         */
        toAnimationName: string;

        /**
         * Duration of the blend (in seconds)
         */
        duration: number;
    }
}