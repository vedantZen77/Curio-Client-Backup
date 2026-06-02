module Zen {

    /**
     * Represents the configuration for an instance of the MarqueeTextBehavior class.
     */
    export class MarqueeTextBehaviorConfig extends TriggerOnMessageBehaviorConfig {

        private _requiredFields: string[] = ["scrollRate"];
        private _optionalFields: string[] = ["scrollAreaWidth", "scrollOutOfBounds", "delayBeforeScrolling",
            "delayAfterScrolling", "loop", "bounce", "alwaysScroll", "doLoopBreakMessages", "doScrollStopMessages"];

        /**
         * The rate, in pixels/second, at which the text will scroll.
         */
        public scrollRate: number;

        /**
         * (Optional) The width of the area, in pixels, over which the text will scroll.
         * DEFAULT: Defaults to the clientAreaWidth of the attached text component.
         */
        public scrollAreaWidth: number;

        /**
         * (Optional) Whether to scroll from outside the scroll area bounds on the right to outside the bounds on the left.
         * Otherwise will scroll from aligned to one end of the bounds to aligned with the other end of the bounds.
         * DEFAULT: false
         */
        public scrollOutOfBounds: boolean = false;

        /**
         * (Optional) Whether or not to loop the effect once it has been triggered.
         * NOTE: Must be true if bounce is true, otherwise you'd never have another iteration to bounce back the other way.
         * DEFAULT: true
         */
        public loop: boolean = true;

        /**
         * (Optional) Messages which break the looping of this effect.
         * NOTE: The currect scrolling will complete.
         */
        public doLoopBreakMessages: string[];

        /**
         * (Optional) Messages which stop the scrolling of this text, leaving it where it is.
         */
        public doScrollStopMessages: string[];

        /**
         * (Optional) The delay, in seconds, before the text begins scrolling after trigger.
         */
        public delayBeforeScrolling: number;

        /**
         * (Optional) The delay, in seconds, after the text finishes scrolling before it resets.
         * NOTE: Does nothing if loop is false.
         */
        public delayAfterScrolling: number;

        /**
         * (Optional) Whether to bounce the scrolling effect, changing the direction on each iteration.
         * NOTE: Loop must be true if this is true, otherwise you'd never have another iteration to bounce back the other way.
         * DEFAULT: false
         */
        public bounce: boolean = false;

        /**
         * (Optional) Whether to always scroll the text, even if it already fits within its bounds.
         * DEFAULT: false
         */
        public alwaysScroll: boolean = false;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {

            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredFields( jsonConfiguration, this._requiredFields );
            this.retrieveOptionalFields( jsonConfiguration, this._optionalFields );
        }
    }

    // Register this factory.
    BehaviorManager.registerFactory(
        new BehaviorFactory( MarqueeTextBehaviorConfig, MarqueeTextBehavior, "marqueeText" ) );
}