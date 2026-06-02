module Zen {

    /**
     * Class that holds detail about a music layer tier
     */
    export class MusicLayerTier {

        /**
         * Name associated with the tier config that ends up populating this instance.
         */
        public readonly name: string;

        /**
         * The audio clips involved in this layer
         */
        public readonly clips: string[];

        /**
         * How long to hold this layer before fading when not dropping to it from a higher tier
         */
        public readonly fadeTime?: number;

        /**
         * How long to hold this layer before fading after dropping from a higher tier
         */
        public readonly fadeTimeAfterDroppingFromHigherTier?: number;

        /**
         * The evaluator for trigger conditions on this tier
         * In the future this will likely expand to chain multiple
         */
        public readonly triggerConditional: IConditional;

        /**
         * Holds all the audio actions needed to control this layers with the audio engine
         * This is done at the tier level to allow for future overrides at the cost of some duplication of audio actions
         */
        public readonly actions: MusicLayerActionContainer;

        /**
         * Parses and stores data about a music layer tier
         * @param name this tier's name
         * @param tierConfig specific configuration needed to stand up this tier
         * @param handlerConfig the music handler config
         */
        public constructor( name: string, tierConfig: IMusicLayerTierConfig, handlerConfig: MusicLayerHandlerConfig ) {

            this.name = name;
            this.clips = tierConfig.clips.slice();
            this.fadeTime = tierConfig.fadeTime;
            this.fadeTimeAfterDroppingFromHigherTier = tierConfig.fadeTimeAfterDroppingFromHigherTier;
            if ( Utilities.exists( tierConfig.triggerConditions ) ) {
                this.triggerConditional = new Conditional( tierConfig.triggerConditions );
            }
            this.actions = {};
            const fadeInDuration: number = tierConfig.clipFadeInDuration ?? handlerConfig.defaultTierFadeInDuration;
            const fadeOutDuration: number = tierConfig.clipFadeOutDuration ?? handlerConfig.defaultTierFadeOutDuration;

            for ( const clipName of this.clips ) {
                this.actions[clipName] = MusicLayerActionContainer.generateNewClipToContainer(
                    clipName, fadeInDuration, fadeOutDuration );
            }
        }
    }
}