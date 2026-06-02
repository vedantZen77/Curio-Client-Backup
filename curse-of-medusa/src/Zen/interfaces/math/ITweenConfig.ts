module Zen {

    /**
     * Represents the data shape of the configuration of a tween for a TweenBehavior.
     */
    export interface ITweenConfig extends IOrientableObjectConfig {

        /**
         * A mapping of paths to fields to their starting values. Optional.
         */
        from?: TweenTargets;

        /**
         * A mapping of paths to fields to their target values. Optional.
         */
        to?: TweenTargets;

        /**
         * How long the tween should take to complete.
         */
        duration: number;

        /**
         * Available options which a tween can be configured with.
         */
        options?: ITweenOptions;
    }
}