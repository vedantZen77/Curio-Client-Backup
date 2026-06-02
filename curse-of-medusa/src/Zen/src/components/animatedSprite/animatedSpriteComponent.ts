module Zen {

    /**
     * Spritesheet animation component class implementation.
     */
    export class AnimatedSpriteComponent extends BaseComponent {

        private _internalAnimatedSprite: IAnimatedSprite;
        private _frameIds: string[];
        private _animationSpeed: number;
        private _loop: boolean;
        private _autoPlay: boolean;
        private _currentFrame: number;
        private _assetName: string;

        /**
         * Constructs a new instance of a animated sprite component
         * @param config The configuration for this component.
         */
        public constructor( config: AnimatedSpriteComponentConfig ) {
            super( config );

            if ( config.assetName !== undefined ) {
                this._assetName = config.assetName;
            }

            if ( config.autoPlay !== undefined ) {
                this._autoPlay = config.autoPlay;
            }

            if ( config.animationSpeed !== undefined ) {
                this._animationSpeed = config.animationSpeed;
            }

            if ( config.loop !== undefined ) {
                this._loop = config.loop;
            }

            if ( config.startFrame !== undefined ) {
                this._currentFrame = config.startFrame;
            }

            if ( ( config.framePrefix === undefined ) && ( config.assetName !== undefined ) ) {
                config.framePrefix = config.assetName.replace( ".json", "" );
            }
        }

        /**
         * Cleans up references and owned objects
         */
        public destroy(): void {
            // _movieClip destroyed by super class displayComponent
            this._internalAnimatedSprite = undefined;
            super.destroy();
        }

        /**
         * Gets the asset name.
         */
        public get assetName(): string {
            return this._assetName;
        }

        /**
         * Gets a list of frame names
         */
        public get frameIds(): string[] {
            if ( this._internalAnimatedSprite !== undefined ) {
                return this._internalAnimatedSprite.frameIds;
            } else {
                return this._frameIds;
            }
        }

        /**
         * Gets the animation speed.
         */
        public get animationSpeed(): number {
            if ( this._internalAnimatedSprite !== undefined ) {
                return this._internalAnimatedSprite.animationSpeed;
            } else {
                return this._animationSpeed;
            }
        }

        /**
         * Sets the animation speed.
         */
        public set animationSpeed( value: number ) {
            if ( this._internalAnimatedSprite !== undefined ) {
                this._internalAnimatedSprite.animationSpeed = value;
            } else {
                this._animationSpeed = value;
            }
        }

        /**
         * Gets the animation speed in frames per second.
         */
        public get animationFps(): number {
            let rfps: number = Engine.actualRenderFps ? Engine.actualRenderFps : 60;

            if ( this._internalAnimatedSprite !== undefined ) {
                return this._internalAnimatedSprite.animationSpeed * rfps;
            } else {
                return this._animationSpeed * rfps;
            }
        }

        /**
         * Sets the animation speed in fps.  animationSpeed = value / render fps
         */
        public set animationFps( value: number ) {
            let rfps: number = Engine.actualRenderFps ? Engine.actualRenderFps : 60;

            if ( Utilities.exists( this._internalAnimatedSprite ) ) {
                this._internalAnimatedSprite.animationSpeed = value / rfps;
            } else {
                this._animationSpeed = value / rfps;
            }
        }

        /**
         * Gets flag value that indicates if the animated sprite automatically loops.
         */
        public get loop(): boolean {
            if ( Utilities.exists( this._internalAnimatedSprite ) ) {
                return this._internalAnimatedSprite.loop;
            } else {
                return this._loop;
            }
        }

        /**
         * Sets flag value that indicates if the animated sprite automatically loops.
         */
        public set loop( value: boolean ) {
            if ( Utilities.exists( this._internalAnimatedSprite ) ) {
                this._internalAnimatedSprite.loop = value;
            } else {
                this._loop = value;
            }
        }

        /**
         * Get flag value that indicates if auto play is on.
         */
        public get autoPlay(): boolean {
            return this._autoPlay;
        }

        /**
         * Sets flag value that indicates if auto play is on. Used only before the animated sprite is loaded.
         */
        public set autoPlay( value: boolean ) {
            this._autoPlay = value;
        }

        /**
         * Gets the current animated sprite frame
         */
        public get currentFrame(): number {
            if ( Utilities.exists( this._internalAnimatedSprite ) ) {
                return this._internalAnimatedSprite.currentFrame;
            } else {
                return this._currentFrame;
            }
        }

        /**
         * Sets the current animated sprite frame
         */
        public set currentFrame( value: number ) {
            if ( Utilities.exists( this._internalAnimatedSprite ) ) {
                this._internalAnimatedSprite.currentFrame = value;
            } else {
                this._currentFrame = value;
            }
        }

        /**
         * Sets the animated sprite play complete callback handler
         */
        public set onComplete( value: ( mc: IAnimatedSpriteComponent ) => void ) {
            if ( this._internalAnimatedSprite ) {
                if ( value !== undefined ) {
                    this._internalAnimatedSprite.onComplete = value.bind( this );
                } else {
                    this._internalAnimatedSprite.onComplete = undefined;
                }
            }
        }

        /**
         * Stop animated sprite play.
         */
        public stop(): void {
            if ( this._internalAnimatedSprite !== undefined ) {
                this._internalAnimatedSprite.stop();
            }
        }

        /**
         * Start playing animated sprite.
         */
        public play(): void {
            if ( this._internalAnimatedSprite !== undefined ) {
                this._internalAnimatedSprite.play();
            }
        }

        /**
         * Go to a specific frame and stop playing.
         * @param frame The frame to go to.
         */
        public gotoAndStop( frame: number ): void {
            if ( this._internalAnimatedSprite !== undefined ) {
                this._internalAnimatedSprite.gotoAndStop( frame );
            } else {
                this._currentFrame = frame;
            }
        }

        /**
         * Go to a specific frame and start playing.
         * @param frame The frame to go to.
         */
        public gotoAndPlay( frame: number ): void {
            if ( this._internalAnimatedSprite !== undefined ) {
                this._internalAnimatedSprite.gotoAndPlay( frame );
            } else {
                this._currentFrame = frame;
            }
        }

        /**
         * Advance to the last frame.
         */
        public gotoLastFrame(): void {
            let frame: number = this.frameIds.length - 1;

            if ( this._internalAnimatedSprite !== undefined ) {
                this._internalAnimatedSprite.gotoAndStop( frame );
            } else {
                this._currentFrame = frame;
            }
        }

        /**
         * Sets visibility for this animated sprite. This also sets isVisible, but optionally plays at the same time.
         * @param visible Indicates if this animated sprite should be visible.
         * @param play Indicates if this clip should play unpon becoming visible.
         */
        public setVisibility( visible: boolean, play: boolean ): void {
            this.isVisible = visible;
            if ( play && visible ) {
                this.play();
            }
        }

        /**
         * Performs load operations on this component.
         */
        public load(): void {
            if ( !this._isLoaded ) {

                let config = this._config as AnimatedSpriteComponentConfig;

                if ( ( config.frameIds === undefined ) && ( config.framePrefix !== undefined ) ) {
                    config.frameIds = AssetManager.getTextureList( config.framePrefix + "_" );
                }

                this._frameIds = config.frameIds;
                if ( this.frameIds === undefined || this.frameIds.length < 1 ) {
                    throw new Error( "AnimatedSpriteComponent must have at least one frame." );
                }

                this._internalAnimatedSprite = RenderManager.createAdapterObject<IAnimatedSprite>( AdapterObjectType.ANIMATED_SPRITE, this._frameIds );

                if ( config.animationFps !== undefined ) {
                    this._animationSpeed = ( config.animationFps / this.frameIds.length );
                } else if ( this._animationSpeed === undefined ) {
                    let frameRate = Engine.game.gameConfig.frameRate;
                    if ( frameRate === undefined ) {
                        frameRate = 60;
                    }

                    this._animationSpeed = ( Engine.game.gameConfig.frameRate / this.frameIds.length );
                }

                this._internalAnimatedSprite.animationSpeed = this._animationSpeed;
                this._internalAnimatedSprite.loop = this._loop;

                // Display object must be set before super.load() is called, since that is where the attachment happens.
                this.setDisplayObject( this._internalAnimatedSprite );

                super.load();

                if ( this._currentFrame !== undefined ) {
                    this._internalAnimatedSprite.currentFrame = this._currentFrame;
                } else {
                    this._internalAnimatedSprite.currentFrame = 0;
                }

                if ( this._autoPlay ) {
                    if ( this._currentFrame ) {
                        this.gotoAndPlay( this._currentFrame );
                    } else {
                        this.play();
                    }
                }
            }
        }

        /**
         * Performs unload operations on this component.
         */
        public unload(): void {
            if ( this._isLoaded ) {
                if ( this._internalAnimatedSprite !== undefined ) {
                    this.stop();
                    this.gameObject.container.removeChild( this._internalAnimatedSprite );
                    this._internalAnimatedSprite.destroy();
                    this._internalAnimatedSprite = undefined;
                    this._displayObject = undefined;
                }
                super.unload();
            }

        }

        /**
         * Performs update routines on this component.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): AnimatedSpriteComponent {
            let cloneObj = new AnimatedSpriteComponent( this._config as AnimatedSpriteComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }
    }
}