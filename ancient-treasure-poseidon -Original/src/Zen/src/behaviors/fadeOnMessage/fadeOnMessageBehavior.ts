module Zen {

    /**
     * Fade in/out an object using messages. 
     */
    export class FadeOnMessageBehavior extends BaseBehavior {

        /**
         * Casted config
         */
        protected _config: FadeOnMessageBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: FadeOnMessageBehaviorConfig ) {
            super( config );

            if ( config.fadeOutMessage !== undefined ) {
                this.subscribe( config.fadeOutMessage, this.onFadeOutMessage.bind( this ) );
            }

            if ( config.fadeInMessage !== undefined ) {
                this.subscribe( config.fadeInMessage, this.onFadeInMessage.bind( this ) );
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new FadeOnMessageBehavior( this._config );
        }

        private onFadeOutMessage( msg: Zen.IMessage ): boolean {
            if ( this.owner ) {
                const duration = ( !isNaN( msg.parcel ) ? Number( msg.parcel ) : this._config.duration );

                this.owner.isVisible = true;
                Zen.Tween.to( this.owner, duration, { alpha: 0.0 } ).onComplete( this.onFadeOutComplete.bind( this ) );
            }
            return true;
        }

        private onFadeInMessage( msg: Zen.IMessage ): boolean {
            if ( this.owner ) {
                const duration = ( !isNaN( msg.parcel ) ? Number( msg.parcel ) : this._config.duration );

                this.owner.isVisible = true;
                Zen.Tween.to( this.owner, duration, { alpha: 1.0 } );
            }
            return true;
        }

        private onFadeOutComplete(): void {
            if ( this.owner && this.owner.isVisible ) {
                this.owner.isVisible = false;
            }
        }
    }
}