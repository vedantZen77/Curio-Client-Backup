module Zen {

    /**
     * The data shape and constructor of an object that can be used as a userData or message parcel
     * generally for the purpose of triggering the MusicLayerHandler.
     * This parcel is optional in non-cascading games and allows for overides
     */
    export interface IMusicLayerHandlerUserData {

        /** (Optional) Forces the music profile to update even if the profile or tier didn't change. */
        forceUpdate: boolean;

        /** (Optional) A custom tier profile over ride. Uses the index of the profile in the config collection */
        tierProfileOverideIndex: number;

        /** (Optional) A custom conditional to use as an override of the configured conditional. (I.E. using total win vs. win) */
        customTierTriggerConditional?: IConditional;

        /** (Optional) context to pass along for conditional eval. Generally not used */
        context?: any;
    }
}