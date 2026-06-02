module Zen {

    /**
     * An animated display object (formerly animated sprite).
     */
    export class PixiAnimatedSprite extends Zen.BaseDisplayObject implements IAnimatedSprite {

        private _internalAnimatedSprite: PIXI.extras.AnimatedSprite;
        private _frameIds: string[];

        /**
         * Creates a new instance of a animated sprite.
         * @param frameIds Frame identifiers for this animated sprite.
         */
        public constructor( frameIds: string[] ) {
            let pixiMovie = PIXI.extras.AnimatedSprite.fromFrames( frameIds );
            super( pixiMovie );

            this._frameIds = frameIds;
            this._internalAnimatedSprite = pixiMovie;
        }

        /**
         * Destroys this animated sprite.
         * This subclass is derived from DisplayObject and generates the PIXI.container object passed to constructor, so it
         * calls this.unloadInternalFilters(); before calling destroy on the PIXI.container object or calling super.destroy()
         */
        public destroy(): void {
            try {
                if ( this._internalAnimatedSprite !== undefined ) {
                    // Reaching into PIXI object to clean it out fully
                    this.unloadInternalFilters();
                    this._internalAnimatedSprite.onComplete = undefined;
                    if ( this._internalAnimatedSprite.playing ) {
                        this._internalAnimatedSprite.stop();
                    }
                    this._internalAnimatedSprite.destroy();
                    this._internalAnimatedSprite.textures = [];
                    this._internalAnimatedSprite = undefined;
                }
                this._frameIds = undefined;
                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "AnimatedSprite.destroy : " + e );
            }
        }

        /**
         *  Returns the animation speed.
         */
        public get animationSpeed(): number {
            return this._internalAnimatedSprite.animationSpeed;
        }

        /**
         * Sets the animation speed of the animated sprite.
         * @param value The animation speed of the animated sprite.
         */
        public set animationSpeed( value: number ) {
            this._internalAnimatedSprite.animationSpeed = value;
        }

        /**
         * Returns whether or not the animated sprite loops
         */
        public get loop(): boolean {
            return this._internalAnimatedSprite.loop;
        }

        /**
         * Sets whether or not the animated sprite loops.
         * @param value Whether the animated sprite loops.
         */
        public set loop( value: boolean ) {
            this._internalAnimatedSprite.loop = value;
        }

        /**
         * Sets a function to call when the animated sprite finishes playing
         * @param value Function to call when the animated sprite finishes playing.
         */
        public set onComplete( value: ( mc: IAnimatedSpriteComponent ) => void ) {
            // this._pixiMovie.onComplete = value;
            // TODO: Set underlying component to use this.
        }

        /**
         * Returns the current frame of the animated sprite.
         */
        public get currentFrame(): number {
            return this._internalAnimatedSprite.currentFrame;
        }

        /**
         * Sets the current frame of the animated sprite.
         * @param value The current frame of the animated sprite.
         */
        public set currentFrame( value: number ) {
            if ( this._internalAnimatedSprite.playing ) {
                this._internalAnimatedSprite.gotoAndPlay( value );
            } else {
                this._internalAnimatedSprite.gotoAndStop( value );
            }
        }

        /**
         * Returns whether or not the animated sprite is playing.
         */
        public get playing(): boolean {
            return this._internalAnimatedSprite.playing;
        }

        /**
         * Sets whether or not the animated sprite is playing.
         * @param value Whether the animated sprite is playing.
         */
        public set playing( value: boolean ) {
            this._internalAnimatedSprite.playing = value;
        }

        /**
         * Returns the frame ids of the animated sprite.
         */
        public get frameIds(): string[] {
            return this._frameIds;
        }

        /**
         * Sets the frame ids of the animated sprite.
         * NOTE: This was done because some sections of code were setting at the interface level.
         * The interface level was removed, but was throwing an error because of the lack of a setter.
         */
        public set frameIds( ids: string[] ) {
            this._frameIds = ids;
        }

        /**
         * Returns the transparency of the animated sprite.
         */
        public get alpha(): number {
            return this._internalAnimatedSprite.alpha;
        }

        /**
         * Sets the transparency of the animated sprite.
         * @param value The transparency at which the animated sprite should be.
         */
        public set alpha( value: number ) {
            this._internalAnimatedSprite.alpha = value;
        }

        /**
         * Returns the blend mode being used.
         */
        public get blendMode(): number {
            return this._internalAnimatedSprite.blendMode;
        }

        /**
         * Sets the blend mode for this animated sprite.
         * @param value The blend mode to set to.
         */
        public set blendMode( value: number ) {
            this._internalAnimatedSprite.blendMode = value;
        }

        /**
         * Plays this animated sprite.
         */
        public play(): void {
            this._internalAnimatedSprite.play();
        }

        /**
         * Stops the animated sprite.
         */
        public stop(): void {
            this._internalAnimatedSprite.stop();
        }

        /**
         * Stops the MovieClip and goes to a specific frame.
         * @param frame Frame at which the animated sprite should stop.
         */
        public gotoAndStop( frame: number ): void {
            this._internalAnimatedSprite.gotoAndStop( frame );
        }

        /**
         * Goes to a specific frame and begins playing the AnimatedSprite.
         * @param frame Frame index to start at.
         */
        public gotoAndPlay( frame: number ): void {
            this._internalAnimatedSprite.gotoAndPlay( frame );
        }

        /**
         * Update loop for the animated sprite.
         */
        public update(): void {
            this._internalAnimatedSprite.texture.update();
        }

        /**
         *  Returns the anchor point for the animated sprite.
         */
        public get anchor(): Zen.Vector3 {
            return new Zen.Vector3( this._internalAnimatedSprite.anchor.x, this._internalAnimatedSprite.anchor.y, 0 );
        }

        /**
         * Sets the anchor point for the animated sprite.
         * @param value The value to set the anchor point to.
         */
        public set anchor( value: Zen.Vector3 ) {
            this._internalAnimatedSprite.anchor.x = value.x;
            this._internalAnimatedSprite.anchor.y = value.y;
        }

        /**
         *  Returns the internal adapter data.
         */
        public get internalData(): any {
            return this._internalAnimatedSprite;
        }
    }
}