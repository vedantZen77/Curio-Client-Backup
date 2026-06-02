/// <reference path="ASFReelSlideStep.ts" />

module Zen.GameServiceAdapter {

    /**
     * A container of multiple reel slides
     */
    export class ASFReelSlideCollection {

        /**
         * Array of reel slide step data
         */
        public steps: ASFReelSlideStep[];

        /**
         * The maximum multiplier (not sure if its necessary)
         */
        public maxMultiplier: number;

        /**
         * The maximum number of reel slides (not sure if its necessary)
         */
        public maxReelSlides: number;

        /**
         * The multiplier increment array
         */
        public multiplierIncrement: number[];

        /**
         * Whether the sequence triggers a new feature
         */
        public isFeatureTrigger: boolean;

        /**
         * Parse the reel slide array provided
         * @param config The current ASF configuration
         * @param bet The current bet
         * @param packetData The packet data (root of the reel slide array)
         */
        public parse( config: ASFConfiguration, bet: ASFBet, packetData: any ): void {

            if ( packetData.attributes.maxMultiplier !== undefined ) {
                this.maxMultiplier = parseInt( packetData.attributes.maxMultiplier, 10 );
            }

            if ( packetData.attributes.maxReelSlides !== undefined ) {
                this.maxReelSlides = parseInt( packetData.attributes.maxReelSlides, 10 );
            }

            if ( packetData.attributes.multiplierIncrement !== undefined ) {
                this.multiplierIncrement =
                    StringUtilities.numberArray( packetData.attributes.multiplierIncrement, true );
            }
        }

        /**
         * Add a new step to the reel slide collection
         * @param step The step to add
         */
        public addStep( step: ASFReelSlideStep ): void {
            if ( this.steps === undefined ) {
                this.steps = [];
            }
            this.steps.push( step );

            if ( step.isFeatureTrigger ) {
                this.isFeatureTrigger = true;
            }
        }
    }
}