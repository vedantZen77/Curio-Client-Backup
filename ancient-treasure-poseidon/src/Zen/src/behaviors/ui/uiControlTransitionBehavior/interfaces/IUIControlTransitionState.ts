module Zen {

    /**
     * The definition of an entry in the transition states map.
     */
    export interface IUIControlTransitionState {

        /**
         * The alpha to set the owning control to.
         */
        alpha: number;

        /**
         * The scale to set the owning control to.
         */
        scale: Vector2;

        /**
         * The display component on the control which should be enabled.
         */
        displayComponent: string | string[];

        /**
         * The text color all labels within the owning control should be set to.
         */
        labelFill: string;

        /**
         * The alpha all labels within the owning control should be set to.
         */
        labelAlpha: number;

        /**
         * overrides for the transition state to be used instead of the default
         * if the previous transition state is defined here
         */
        previousStateTransitions: Dictionary<IUIControlTransitionState>;
    }
}