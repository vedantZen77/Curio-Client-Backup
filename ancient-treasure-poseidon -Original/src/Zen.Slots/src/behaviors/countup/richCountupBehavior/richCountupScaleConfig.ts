module Zen.Slots {

    /**
     * Optional. Contains properties which define how the text should scale over the course of the count-up.
     */
    export class RichCountupScaleConfig {

        /**
         * The component name
         */
        public componentName: string;

        /** The scale at which the text should always start at. */
        public startingScale: number;

        /** the scale that the text grows to aside from the multipliers, defaults to 1.0 */
        public endingScale: number;

        /** the scale that the text returns to after a bounce, defaults to 1.0 */
        public afterBounceScale: number;

        /** The multiple of the bet at which the text scale will hit 1.0. */
        public multipleForMaxScale: number;

        /** 
         * The configuration for a tween to control the scale. The scale properties and duration are controlled automatically
         * by the behavior so this can be used to control just the ease function, delays, etc. 
         */
        public tween: ITweenConfig;

        /** The amount to multiply the ending scale by for a little bounce upon count-up completion. */
        public endBounceScaleMultiplier: number;

        /**
         * End bounce duration
         */
        public endBounceDuration: number;

        /**
         * Number of bounces at the end of rich countup
         */
        public bounceCount: number;

        /**
         * Number of bounces if the count up is interrupted
         */
        public interruptBounceCount: number;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( name: string, jsonConfiguration: any ): void {

            this.componentName = name;

            if ( Utilities.exists( jsonConfiguration.startingScale ) ) {
                this.startingScale = Number( jsonConfiguration.startingScale );
            }

            if ( Utilities.exists( jsonConfiguration.endingScale ) ) {
                this.endingScale = Number( jsonConfiguration.endingScale );
            }

            if ( Utilities.exists( jsonConfiguration.afterBounceScale ) ) {
                this.afterBounceScale = Number( jsonConfiguration.afterBounceScale );
            }

            if ( Utilities.exists( jsonConfiguration.multipleForMaxScale ) ) {
                this.multipleForMaxScale = Number( jsonConfiguration.multipleForMaxScale );
            }

            if ( Utilities.exists( jsonConfiguration.endBounceScaleMultiplier ) ) {
                this.endBounceScaleMultiplier = Number( jsonConfiguration.endBounceScaleMultiplier );
            }

            if ( Utilities.exists( jsonConfiguration.endBounceDuration ) ) {
                this.endBounceDuration = Number( jsonConfiguration.endBounceDuration );
            }

            if ( Utilities.exists( jsonConfiguration.bounceCount ) ) {
                this.bounceCount = Number( jsonConfiguration.bounceCount );
            }

            if ( Utilities.exists( jsonConfiguration.interruptBounceCount ) ) {
                this.interruptBounceCount = Number( jsonConfiguration.interruptBounceCount );
            }

            // Get the tween config, but allow it to default to a plain linear tween.
            let rawTweenConfig: any = { ease: "linear" };
            if ( Utilities.exists( jsonConfiguration.textScale ) && Utilities.exists( jsonConfiguration.textScale.tween ) ) {
                rawTweenConfig = jsonConfiguration.textScale.tween;
            }
            rawTweenConfig.name = name + "_ScaleTween";
            this.tween = new Zen.TweenConfig( rawTweenConfig );
        }
    }
}
