module Game {

    /**
     * Cycles through sprite components by showing one at a time on a timer.
     * Attach to a GameObject with multiple sprite components.
     */
    export class IntroCarouselCyclerBehavior extends Zen.BaseBehavior implements Zen.IUpdateBehavior, Zen.IMessageHandler {

        public isListening: boolean = true;

        private _cycleInterval: number;
        private _currentIndex: number = 0;
        private _elapsedTime: number = 0;
        private _isActive: boolean = false;
        private _components: Zen.IComponent[];

        public constructor( config: IntroCarouselCyclerBehaviorConfig ) {
            super( config );
            this._cycleInterval = config.cycleInterval;

            // Listen for start/stop messages
            this.subscribe( "Config.IntroScreen.Operations.DO_START_CAROUSEL", this.onMessage.bind( this ) );
            this.subscribe( "Config.IntroScreen.Operations.DO_SHOW_INTRO_SCREEN", this.onMessage.bind( this ) );
            this.subscribe( "Config.IntroScreen.Operations.DO_CLOSE_INTRO_SCREEN", this.onMessage.bind( this ) );
        }

        public destroy(): void {
            super.destroy();
            this._components = undefined;
        }

        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            // Make this behavior self-driving (update gets called every frame)
            (this as any).update = this.triggerUpdate.bind( this );

            // Get all components from the owning GameObject
            const gameObject = this.owningGameObject;
            if ( gameObject && (gameObject as any).components ) {
                this._components = (gameObject as any).components;
                // console.log( "[IntroCarousel] Found", this._components.length, "components" );

                // Hide all components initially
                for ( let i = 0; i < this._components.length; i++ ) {
                    this._components[i].isVisible = false;
                }
            } else {
                // console.error( "[IntroCarousel] No components found on owner" );
            }
        }

        public onMessage( msg: Zen.IMessage ): boolean {
            if ( msg.code === "Config.IntroScreen.Operations.DO_START_CAROUSEL" ||
                 msg.code === "Config.IntroScreen.Operations.DO_SHOW_INTRO_SCREEN" ) {
                // console.log( "[IntroCarousel] Starting carousel" );
                this._isActive = true;
                this._elapsedTime = 0;
                this._currentIndex = 0;

                // Fade in first component
                if ( this._components && this._components.length > 0 ) {
                    this._components[0].isVisible = true;
                    this._components[0].displayObject.alpha = 0;
                    Zen.Tween.to( this._components[0].displayObject, 0.5, {
                        alpha: 1
                    }, {
                        ease: Zen.Interpolate.easeIn
                    } );
                    // console.log( "[IntroCarousel] Fading in first component" );
                }
                return true;
            }

            if ( msg.code === "Config.IntroScreen.Operations.DO_CLOSE_INTRO_SCREEN" ) {
                // console.log( "[IntroCarousel] Stopping carousel" );
                this._isActive = false;
                return true;
            }

            return false;
        }

        public triggerUpdate( dt: number, parcel?: any ): void {
            if ( !this._isActive || !this._components || this._components.length === 0 ) {
                return;
            }

            this._elapsedTime += dt;

            if ( this._elapsedTime >= this._cycleInterval ) {
                this._elapsedTime = 0;

                const currentComponent = this._components[this._currentIndex];
                const nextIndex = ( this._currentIndex + 1 ) % this._components.length;
                const nextComponent = this._components[nextIndex];

                // Fade out current component with ease-out
                Zen.Tween.to( currentComponent.displayObject, 0.5, {
                    alpha: 0
                }, {
                    ease: Zen.Interpolate.easeOut,
                    onComplete: () => {
                        currentComponent.isVisible = false;
                    }
                } );

                // Fade in next component with ease-in
                nextComponent.isVisible = true;
                nextComponent.displayObject.alpha = 0;
                Zen.Tween.to( nextComponent.displayObject, 0.5, {
                    alpha: 1
                }, {
                    ease: Zen.Interpolate.easeIn
                } );

                this._currentIndex = nextIndex;
                // console.log( "[IntroCarousel] Fading to component", this._currentIndex );
            }
        }

        public clone(): Zen.IBehavior {
            return new IntroCarouselCyclerBehavior( this._config as IntroCarouselCyclerBehaviorConfig );
        }
    }
}

