module Zen {

    /**
     * An extension of the normal control transition state which can also define an animation.
     */
    export interface IUIControlAnimatedTransitionState extends IUIControlTransitionState {

        /**
         * The animation to play on this transition state's enabled display components.
         */
        animation: string;
    }
}