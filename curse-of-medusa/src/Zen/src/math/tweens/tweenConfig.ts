module Zen {

    /**
     * A concrete tween config instance which can be passed the raw config interface to properly parse it and
     * ensure fields are initialized to proper defaults if they didn't exist in the config.
     */
    export class TweenConfig extends OrientableObjectConfig implements ITweenConfig {

        /**
         * How long the tween should take to complete.
         */
        public duration: number;

        /**
         * A mapping of paths to fields to their starting values. Optional.
         */
        public from: TweenTargets;

        /**
         * A mapping of paths to fields to their target values. Optional.
         */
        public to: TweenTargets;

        /**
         * Available options which a tween can be configured with.
         */
        public options: ITweenOptions;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public constructor( jsonConfiguration: ITweenConfig, defaultOptions?: ITweenOptions ) {
            super();
            this.populateFromJsonImpl( jsonConfiguration, defaultOptions );
        }

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: ITweenConfig ): void {
            this.populateFromJsonImpl( jsonConfiguration );
        }

        private populateFromJsonImpl( jsonConfiguration: ITweenConfig, defaultOptions?: ITweenOptions ): void {
            super.populateFromJson( jsonConfiguration );

            // Separate out the main fields, and put everything else in "options".
            const { duration, from, to, ...options } = jsonConfiguration;

            // Copy fields from the config in and give them defaults.
            this.duration = duration ?? 1;
            this.from = from ?? {};
            this.to = to ?? {};

            // Configure the options.
            this.options = {

                // Start with the default options
                ...( defaultOptions ?? Tween.DEFAULT_OPTIONS ),

                // Overwrite with all the options inside the "options" field
                ...( jsonConfiguration.options ?? {} ),

                // Overwrite again with all the options next to the "duration", "from", and "to" fields
                ...options
            };

            // If the configured ease was a string, translate it to a function.
            if ( typeof this.options.ease === "string" ) {
                const configuredEaseName: string = this.options.ease;
                this.options.ease = Zen.Interpolate.InterpolateMap[configuredEaseName.toUpperCase()];

                // If the ease ended up undefined, the explicitly configured easing function was invalid.
                if ( this.options.ease === undefined ) {
                    throw new InvalidTweenConfigError( `Invalid easing function ${configuredEaseName} configured for tween.` );

                    // Add some extra error logging for bezier tweens since they're more complicated.
                } else if ( configuredEaseName === Zen.Interpolate.BEZIER ) {
                    if ( !Zen.Utilities.exists( this.options.bezierControls ) ) {
                        throw new InvalidTweenConfigError(
                            `Missing required item "bezierControls": [number, number, number, number] ` +
                            ` or "bezierControls": ("ease", "easeIn", "easeOut" or "easeInOut") for configured tween.` );
                    }
                    if ( typeof this.options.bezierControls === "string" ) {
                        if ( !Zen.Utilities.exists( Tween.BEZIER_EASING[this.options.bezierControls] ) ) {
                            throw new InvalidTweenConfigError(
                                `Invalid string value for item "bezierControls". Should be one of ` +
                                ` "ease", "easeIn", "easeOut" or "easeInOut" or of the array form ` +
                                `[number, number, number, number].` );
                        }
                    }
                }
            }
        }
    }
}