module Zen.Console {

    /**
     * Fits a UIControl to its parent size.
     */
    export class FitToParentBehavior extends TriggerOnMessageBehavior {

        private _fitToParentWidth: boolean;
        private _fitToParentHeight: boolean;
        private _centerToParentHorizontally: boolean;
        private _centerToParentVertically: boolean;
        private _growToParentBottom: boolean;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: FitToParentBehaviorConfig ) {
            super( config );

            this._fitToParentWidth = config.fitToParentWidth;
            this._fitToParentHeight = config.fitToParentHeight;
            this._centerToParentHorizontally = config.centerToParentHorizontally;
            this._centerToParentVertically = config.centerToParentVertically;
            this._growToParentBottom = config.growToParentBottom;
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            let control = this.owningGameObject as UIControl;
            let parent = control.uiParent;

            if ( this._fitToParentWidth ) {
                control.size.width = parent.size.width;
            }

            if ( this._fitToParentHeight ) {
                control.size.height = parent.size.height;
            }

            if ( this._centerToParentHorizontally ) {
                const scaledWidth = control.size.width * control.transform.scale.x;
                control.transform.position.x = ( parent.size.width - scaledWidth ) / 2;
            }

            if ( this._centerToParentVertically ) {
                const scaledHeight = control.size.height * control.transform.scale.y;
                control.transform.position.y = Math.max( 0, ( parent.size.height - scaledHeight ) / 2 );
            }

            if ( this._growToParentBottom ) {
                control.size.height = parent.size.height - control.transform.position.y;
            }

            control.updateHitArea();
            control.invalidate();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new FitToParentBehavior( this._config as FitToParentBehaviorConfig );
        }
    }
}