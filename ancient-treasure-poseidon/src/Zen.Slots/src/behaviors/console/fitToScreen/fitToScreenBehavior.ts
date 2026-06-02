module Zen.Console {

    /**
     * Fits a UIControl to its parent size.
     */
    export class FitToScreenBehavior extends TriggerOnMessageBehavior {

        /**
         * Casted config.
         */
        protected _config: FitToScreenBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: FitToScreenBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            const control = this.owningGameObject as UIControl;
            const orientation = Zen.DeviceCapabilities.getDeviceInformation().orientation;
            const inCorrectOrientation = this._config.fitOrientations.indexOf( orientation ) !== -1;
            let newScale = 1;

            // If set to use scale, we calculate the target scale to fill the screen optimally and DON'T change size.
            if ( this._config.useScale ) {
                if ( inCorrectOrientation || Zen.DeviceCapabilities.basicDeviceType === BasicDeviceType.DESKTOP ) {
                    const worldScale = control.getWorldTransform().scale;
                    const scaledWidth = control.size.width * worldScale.x;
                    const scaledHeight = control.size.height * worldScale.y;
                    newScale = Math.min( window.innerWidth / scaledWidth, window.innerHeight / scaledHeight );
                    control.transform.scale.setValues( newScale, newScale, 1 );
                } else {
                    control.transform.scale = Vector3.one;
                }

                // Otherwise, change just the size to match the window and not the scale.
            } else if ( inCorrectOrientation ) {
                control.size.width = window.innerWidth;
                control.size.height = window.innerHeight;
            }

            // Regardless of the above states, do centering as configured
            if ( inCorrectOrientation || Zen.DeviceCapabilities.basicDeviceType === BasicDeviceType.DESKTOP ) {
                const worldScale = control.getWorldTransform().scale.clone().multiplyScalar( newScale );
                if ( this._config.centerHorizontally ) {
                    const scaledWidth = control.size.width * worldScale.x;
                    control.transform.position.x = ( window.innerWidth - scaledWidth ) / 2;
                }

                if ( this._config.centerVertically ) {
                    const scaledHeight = control.size.height * worldScale.y;
                    control.transform.position.y = ( window.innerHeight - scaledHeight ) / 2;
                }
            }

            control.invalidate();
            control.updateHitArea();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new FitToScreenBehavior( this._config as FitToScreenBehaviorConfig );
        }
    }
}