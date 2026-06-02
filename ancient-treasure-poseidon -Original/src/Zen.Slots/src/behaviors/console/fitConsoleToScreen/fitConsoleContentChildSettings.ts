module Zen.Console {

    /**
     * Represents the available settings for an entry in a FitConsoleToScreenBehavior's contentChildren dictionary.
     * The key will be the name of a child and these settings determine how it should be fitted to the screen.
     */
    export interface IFitConsoleContentChildSettings {

        /**
         * The horizontal fitting mode for the child at this key.
         */
        horizontalFit: ConsoleFittingMode;

        /**
         * The vertical fitting mode for the child at this key.
         */
        verticalFit: ConsoleFittingMode;

        /** 
         * Whether this child is optional.
         * If the content child isn't found when fitting, an error is thrown unless this is set to true.
         */
        optional?: boolean;
    }
}