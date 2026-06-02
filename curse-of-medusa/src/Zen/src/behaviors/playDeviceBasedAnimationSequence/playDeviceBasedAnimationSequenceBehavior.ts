module Zen {
    /**
     * A behavior that plays specific animations on the owning SpineAnimationComponent upon load based on the device type, and/or
     * plays specific animations based on the current orientation on-load and whenever the orientation changes.
     */
    export class PlayDeviceBasedAnimationSequenceBehavior extends BaseBehavior {
        /**
         * Represents whether or not this behavior has applied the initial orientation animation yet.
         */
        private _hasDoneInitialOrientation: boolean = false;

        /**
         * Casted config instance for local references.
         */
        protected _config: PlayDeviceBasedAnimationSequenceBehaviorConfig;

        /**
         * Casted instance of owner since this behavior must be attached to a Spine animation component.
         */
        protected _castedOwner: SpineAnimationComponent;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: PlayDeviceBasedAnimationSequenceBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._castedOwner = undefined;
            this._config = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( !( owner instanceof SpineAnimationComponent ) ) {
                throw new Error( "PlayDeviceBasedAnimationSequenceBehavior (" + this.name + ") must be attached to a SpineAnimationComponent." );
            } else {
                this._castedOwner = owner;
                if ( Zen.DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                    this.subscribe( Zen.BrowserManager.MESSAGE_ORIENTATION_CHANGED, this.trigger.bind( this ) );
                }
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();
            this.doInitialOrientation();
        }

        /**
         * In the first update, checks if the behavior has applied its initial orientation yet in case it missed its preupdate.
         * @param delta The time passed since the last update.
         */
        public update( delta: number ): void {
            if ( !this._hasDoneInitialOrientation ) {
                this.doInitialOrientation();
            }

            if ( this._hasDoneInitialOrientation ) {
                this.isActive = false;
            }
        }

        /**
         * Triggers this behavior, causing the owner
         */
        public trigger( message: IMessage ): boolean {
            if ( ( message !== undefined ) && ( Zen.DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) ) {
                if ( message.parcel === Orientation.LANDSCAPE ) {
                    this.playOwnerAnimations( this._config.mobile.landscape );
                } else if ( message.parcel === Orientation.PORTRAIT ) {
                    this.playOwnerAnimations( this._config.mobile.portrait );
                }
            }
            return true;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new PlayDeviceBasedAnimationSequenceBehavior( this._config );
        }

        /**
         * Plays the listed animations from the owning Spine animation if the list isn't undefined.
         * The array may be undefined because each animation entry in the config is optional.
         * @param animationNames The list of animations to play on the owner by name.
         */
        private playOwnerAnimations( animationNames: string[] ): void {
            if ( animationNames !== undefined ) {
                for ( const sequenceName of animationNames ) {
                    this._castedOwner.findAndPlay( sequenceName );
                }
            }
        }

        /**
         * Applies the configured animations to the owner based on the current orientation.
         */
        private doInitialOrientation(): void {
            if ( !this._hasDoneInitialOrientation ) {
                this._hasDoneInitialOrientation = true;

                if ( Zen.DeviceCapabilities.basicDeviceType === BasicDeviceType.MOBILE ) {
                    this.playOwnerAnimations( this._config.mobile.initial );

                    switch ( Zen.DeviceCapabilities.getDeviceInformation().orientation ) {
                        case Orientation.LANDSCAPE:
                            this.playOwnerAnimations( this._config.mobile.initialLandscape );
                            break;
                        case Orientation.PORTRAIT:
                            this.playOwnerAnimations( this._config.mobile.initialPortrait );
                            break;
                    }
                } else {
                    this.playOwnerAnimations( this._config.desktop );
                }
            }
        }
    }
}