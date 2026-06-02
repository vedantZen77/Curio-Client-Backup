module Zen.Console {

    /**
     * This behavior will strobe a button's visibility in and out slowly over time.  It accomplishes this by tweening the owner's `alpha`
     * between 1 and 0 and modifying the `isEnabled` and `interactive` flags at appropriate times so that while fully shown the button is
     * enabled and clickable, while fully hidden clicks pass through the button to whatever lies underneath, and during fading the button
     * captures clicks but does not act on them.  This is a pretty specialized behavior for the Win Real Money button displayed in
     * demo/practice mode.
     */
    export class ButtonFadeInOutBehavior extends Zen.BaseBehavior {
        private _visibleDuration: number;
        private _hiddenDuration: number;
        private _fadeInDuration: number;
        private _fadeOutDuration: number;
        private _tween: Zen.Tween;

        private _lastOwnerIsVisible: boolean = false;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ButtonFadeInOutBehaviorConfig ) {
            super( config );
            this._visibleDuration = config.visibleDuration;
            this._hiddenDuration = config.hiddenDuration;
            this._fadeInDuration = config.fadeInDuration;
            this._fadeOutDuration = config.fadeOutDuration;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();
            this.stopFades();
        }

        /**
         * Performs update routines on this behavior.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {

            // Poll the owner's visible state to determine if the fades should be playing or not
            const isVisible = this.owner.isVisible;
            if ( isVisible !== this._lastOwnerIsVisible ) {
                this._lastOwnerIsVisible = isVisible;

                if ( isVisible ) {
                    this.startFadeOut();
                } else {
                    this.stopFades();
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new ButtonFadeInOutBehavior( this._config as ButtonFadeInOutBehaviorConfig );
        }

        private startFadeOut(): void {
            let button = this.owner as Zen.UIButton;
            button.isEnabled = true;
            if ( button.hitAreaObject ) {
                button.hitAreaObject.interactive = true;
            }
            button.alpha = 1;

            this._tween = Zen.Tween.to( this.owner, this._fadeOutDuration, { alpha: 0 }, { delay: this._visibleDuration } )
                .onStart( () => {
                    button.isEnabled = false;
                    button.processInterruptClick();
                } ).onComplete( this.startFadeIn.bind( this ) );
        }

        private startFadeIn(): void {
            let button = this.owner as Zen.UIButton;
            button.isEnabled = false;
            if ( button.hitAreaObject ) {
                button.hitAreaObject.interactive = false;
            }
            button.alpha = 0;

            this._tween = Zen.Tween.to( this.owner, this._fadeInDuration, { alpha: 1 }, { delay: this._hiddenDuration } )
                .onStart( () => {
                    if ( button.hitAreaObject ) {
                        button.hitAreaObject.interactive = true;
                    }
                } ).onComplete( this.startFadeOut.bind( this ) );
        }

        private stopFades(): void {
            if ( this._tween ) {
                this._tween.options.onComplete = undefined;
                this._tween.destroy();
                this._tween = undefined;
            }
        }
    }
}