module Zen {

    /**
     * Fits the owning objet to the bounding area.  Can have different bounding areas for different orientations.
     */
    export class FitToBoundsBehavior extends TriggerOnMessageBehavior {

        private _boundingAreaWidth: number;
        private _boundingAreaHeight: number;
        private _maintainAspectRatio: boolean;
        private _scaleDownToFit: boolean;
        private _scaleUpToFit: boolean;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: FitToBoundsBehaviorConfig ) {
            super( config );

            this._boundingAreaWidth = config.boundingAreaWidth;
            this._boundingAreaHeight = config.boundingAreaHeight;
            this._maintainAspectRatio = config.maintainAspectRatio;
            this._scaleDownToFit = config.scaleDownToFit;
            this._scaleUpToFit = config.scaleUpToFit;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         * @param userData.boundingAreaWidth {number} - set custom bounding width to use
         * @param userData.boundingAreaHeight {number} - set custom bounding height to use
         * @param userData.maintainAspectRatio {boolean} - set if aspect ratio is maintained or not
         */
        public trigger( userData: any ): void {

            // Use custom data
            if ( Utilities.exists( userData ) ) {
                if ( Utilities.exists( userData.boundingAreaWidth ) ) {
                    this._boundingAreaWidth = userData.boundingAreaWidth;
                }
                if ( Utilities.exists( userData.boundingAreaHeight ) ) {
                    this._boundingAreaHeight = userData.boundingAreaHeight;
                }
                if ( Utilities.exists( userData.maintainAspectRatio ) ) {
                    this._maintainAspectRatio = userData.maintainAspectRatio;
                }
                if ( Utilities.exists( userData.scaleDownToFit ) ) {
                    this._scaleDownToFit = userData.scaleDownToFit;
                }
                if ( Utilities.exists( userData.scaleUpToFit ) ) {
                    this._scaleUpToFit = userData.scaleUpToFit;
                }
            } else {

                // Use config data
                let orientation = "desktop";
                if ( DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                    orientation = Zen.DeviceCapabilities.getDeviceInformation().orientation;
                }
                const orientationConfig = this.getDeviceOverrideConfig( orientation );
                if ( Utilities.exists( orientationConfig ) ) {
                    this.trigger( orientationConfig );
                    return;
                } else {
                    this.trigger( this._config as FitToBoundsBehaviorConfig );
                    return;
                }
            }

            // Gather data
            let xScale: number;
            let yScale: number;
            let width: number;
            let height: number;

            let isOnDisplayComponent = false;
            if ( this.owner instanceof BaseComponent ) {
                let ownerDisplayObject = this.owner.displayObject;
                isOnDisplayComponent = true;
                xScale = ownerDisplayObject.transform.scale.x;
                yScale = ownerDisplayObject.transform.scale.y;
                width = ownerDisplayObject.width;
                height = ownerDisplayObject.height;
            } else {
                const owner = this.owningGameObject;
                xScale = owner.transform.scale.x;
                yScale = owner.transform.scale.y;
                width = owner.container.width;
                height = owner.container.height;
            }

            // Find best fit width
            if ( this._boundingAreaWidth && ( width > 0 ) ) {

                // Scale down to fit width.
                if ( this._scaleDownToFit && width > this._boundingAreaWidth ) {
                    xScale *= this._boundingAreaWidth / width;
                }

                // Scale up to fit width.
                if ( this._scaleUpToFit && width < this._boundingAreaWidth ) {
                    xScale *= this._boundingAreaWidth / width;
                }
            }

            if ( this._boundingAreaHeight && ( height > 0 ) ) {

                // Scale down to fit height.
                if ( this._scaleDownToFit && height > this._boundingAreaHeight ) {
                    yScale *= this._boundingAreaHeight / height;
                }

                // Scale up to fit height.
                if ( this._scaleUpToFit && height < this._boundingAreaHeight ) {
                    yScale *= this._boundingAreaHeight / height;
                }
            }

            // Scale the owner to the new size
            let newScale = Math.min( xScale, yScale );
            if ( this._maintainAspectRatio ) {
                if ( isOnDisplayComponent ) {
                    ( this.owner as any as IComponent ).displayObject.transform.scale.setValues( newScale, newScale, newScale );
                } else {
                    this.owningGameObject.transform.scale.setValues( newScale, newScale, newScale );
                }
            } else {
                if ( isOnDisplayComponent ) {
                    ( this.owner as any as IComponent ).displayObject.transform.scale.setValues( xScale, yScale, newScale );
                } else {
                    this.owningGameObject.transform.scale.setValues( xScale, yScale, newScale );
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new FitToBoundsBehavior( this._config as FitToBoundsBehaviorConfig );
        }

        /**
         * Listener for device overrides.
         * @param deviceOverride The overrides for mobile.
         */
        protected handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );
            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );
            if ( Utilities.exists( orientationConfig ) ) {
                this.trigger( orientationConfig );
            }
        }
    }
}