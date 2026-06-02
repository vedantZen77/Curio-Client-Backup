module Zen {

    /**
     * Represents a particle emitter component.
     */
    export class ParticleEmitterComponent extends BaseComponent {

        private _delayTimerName: string;
        private _durationTimerName: string;
        private _minimumDurationTimerName: string;
        private _canStopEmission: boolean = true;
        private _stopRequested: boolean = false;
        private _emitter: IParticleEmitter;
        private _assetDependencies: string[];
        private _isEmitting: boolean = false;
        private _isLoadDeferred: boolean = false;

        /**
         * Casted config reference.
         */
        protected _config: ParticleEmitterComponentConfig;

        /**
         * Creates a new instance of a particle emitter component.
         * @param config The configuration for this component.
         */
        public constructor( config: ParticleEmitterComponentConfig ) {
            super( config );
            this._config = config;

            if ( Utilities.exists( config.assetDependencies ) ) {
                this._assetDependencies = config.assetDependencies.slice();
            }
            this._isEmitting = config.autoEmit;

            // Note that this is a specialized override for this component specifically due to the way 
            // the underlying emitter behaves (it requires its parent to be passed during its creation,
            // therefore there are steps performed in the BaseComponent which should not be performed).
            this._shouldAddDisplayComponent = false;
            this._shouldResetTransformOnLoad = false;

            // Subscribe to emit start messages. ArrayUtilities.wrapAsArray() ensures the value is an array before iterating it.
            for ( const startCode of ArrayUtilities.wrapAsArray( config.emitStartMessages ) ) {
                this.subscribe( startCode, this.startEmitting.bind( this ) );
            }

            // Subscribe to emit stop messages. ArrayUtilities.wrapAsArray() ensures the value is an array before iterating it.
            for ( const stopCode of ArrayUtilities.wrapAsArray( config.emitStopMessages ) ) {
                this.subscribe( stopCode, this.stopEmitting.bind( this ) );
            }
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            if ( this._emitter !== undefined ) {
                this._emitter.destroy();
                this._emitter = undefined;
            }

            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this entity.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( components, behaviors );

            this.scanPendingDependencies();
            if ( this._assetDependencies !== undefined ) {
                for ( let asset of this._assetDependencies ) {
                    this.subscribe( Zen.AssetManager.Messages.AssetLoaded + ":" + asset, this.onAssetLoaded.bind( this ) );
                    this.subscribe( Zen.AssetManager.Messages.AssetSetLoaded + ":" + asset, this.onAssetLoaded.bind( this ) );
                }
            }
        }

        /**
         * Loads the emitter.
         */
        public load(): void {
            this.createEmitter();
            if ( this._emitter ) {
                this._isLoadDeferred = false;
                super.load();
            } else {
                this._isLoadDeferred = true;
            }
        }

        /**
         * Gets the internal emitter owned by this component.
         */
        public get emitter(): IParticleEmitter {
            return this._emitter;
        }

        /**
         * Gets flag value that indicates if particles are emitting or not.
         */
        public get isEmitting(): boolean {
            return this._isEmitting;
        }

        /**
         * Start/stop emitting particles.
         */
        public set isEmitting( value: boolean ) {
            this._isEmitting = value;
            if ( this._emitter ) {
                this._emitter.emit = value;
            }
        }

        /**
         * Indicates whether particles are using their own autoUpdate loop.
         */
        public get autoUpdate(): boolean {
            if ( this._emitter ) {
                return this._emitter.autoUpdate;
            }
            return false;
        }

        /**
         * Set whether the emitter is using its own autoUpdate loop.
         * @param value Indicates whether particles are using their own autoUpdate loop.
         */
        public set autoUpdate( value: boolean ) {
            if ( this._emitter ) {
                this._emitter.autoUpdate = value;
            }
        }

        /**
         * Sets flag to have the component automatically emit particles once it is loaded.
         */
        public get autoEmit(): boolean {
            return this._config.autoEmit;
        }

        /**
         * Rotate particles
         * @param newRot - New rotation degrees
         */
        public rotate( newRot: number ): void {
            if ( this._emitter ) {
                this._emitter.rotate( newRot );
            }
        }

        /**
         * Changes this particle component's spawn location.
         * @param x The x coordinate.
         * @param y The y coordinate.
         */
        public updateSpawnPosition( x: number, y: number ): void {
            if ( this._emitter ) {
                this._emitter.updateSpawnPos( x, y );
            }
        }

        /**
         * Changes the spawn rectangular area.
         * @param x The x location.
         * @param y The y location.
         * @param width The rectangle with.
         * @param height The rectangle height.
         */
        public updateSpawnRect( x: number, y: number, width: number, height: number ): void {
            if ( this._emitter ) {
                this._emitter.updateSpawnRect( x, y, width, height );
            }
        }

        /**
         * Updates the parent position.
         * @param x The x location.
         * @param y The y location.
         */
        public updateOwnerPos( x: number, y: number ): void {
            if ( this._emitter ) {
                this._emitter.updateOwnerPos( x, y );
            }
        }

        /**
         * Resets position tracking for the emitter.
         */
        public resetPositionTracking(): void {
            if ( this._emitter ) {
                this._emitter.resetPositionTracking();
            }
        }

        /**
         * Gets the instance of the emitter resource.
         */
        public get displayObject(): IDisplayObject {
            return this._emitter;
        }

        /**
         * Advances the particle engine through its update call, irrespective of autoUpdate or whether it's active or not.
         * @param dt The amount of time in milliseconds to advance the time.
         */
        public advance( dt: number ): void {
            if ( this.isLoaded && this._emitter ) {
                this._emitter.update( dt );
            }
        }

        /**
         * Cleans up existing particles on the particle emitter.
         * @param message The message which triggered this cleanup. May not be set.
         */
        public cleanup( message?: Zen.IMessage ): boolean {
            if ( this._emitter ) {
                this._emitter.cleanup();
            }
            return true;
        }

        /**
         * Performs operations required before the first update on this component.
         */
        public preupdate(): void {
            super.preupdate();
        }

        /**
         * Performs update routines on this component.
         * @param dt The delta time in milliseconds since the last frame.
         */
        public update( dt: number ): void {
            if ( this._isLoaded && this.isActive && this._emitter && !this._emitter.autoUpdate ) {
                this._emitter.update( dt );
            }

            super.update( dt );
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): ParticleEmitterComponent {
            let cloneObj = new ParticleEmitterComponent( this._config as ParticleEmitterComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }

        /**
         * Listens for visibility changes to cleanup existing particles if configured to do so.
         */
        protected onVisibilityChanged(): void {
            super.onVisibilityChanged();
            if ( !this.isVisible && this._config.cleanupOnHide ) {
                this.cleanup();
            }
        }

        /**
         * Creates the emitter. This shouldn't be called until the asset dependencies for this emitter are loaded.
         * If an assetDependency was configured on this component's config, it will ensure that dependency is loaded before creation.
         */
        protected createEmitter(): void {

            this.scanPendingDependencies();

            if ( this._assetDependencies === undefined ) {

                if ( this._emitter ) {
                    this._emitter.destroy();
                    this._emitter = undefined;
                }

                // Particles *replace* the passed-in container, not attach to it. Therefore, a new
                // "sub-container" must be createed and attached to the real container. This new
                // "sub-container" must then be passed to the particle emitter to ultimately be replaced.
                let subContainer = RenderManager.getRenderer().getContainer();
                this.gameObject.container.addChild( subContainer );

                // Create and initialize the emitter object from the renderer.
                this._emitter = RenderManager.getRenderer().getParticleEmitter( subContainer, this._config );

                this.isEmitting = this._isEmitting;
                if ( this._isEmitting ) {
                    this.startEmitting();
                }

                // Subscribe to particle kill messages.
                if ( this._config.killMessages !== undefined ) {
                    this.subscribeAll( this._config.killMessages, this.cleanup.bind( this ) );
                }

                this._displayObject = this._emitter;
                this._displayObject.name = this._config.name;
            }
        }

        /**
         * Scans pending dependency array, removing entries that have been fulfilled.
         * If no entries remain, clears out the entire array so that emitter can be created.
         */
        private scanPendingDependencies(): void {
            if ( this._assetDependencies !== undefined ) {
                let pos: number = 0;
                while ( pos < this._assetDependencies.length ) {
                    if (
                        Zen.AssetManager.isAssetLoaded( this._assetDependencies[pos] ) ||
                        Zen.AssetManager.isAssetSetLoaded( this._assetDependencies[pos] )
                    ) {
                        this._assetDependencies.splice( pos, 1 );
                    } else {
                        pos++;
                    }
                }

                if ( this._assetDependencies.length === 0 ) {
                    this._assetDependencies = undefined;
                }
            }
        }

        /**
         * Begins emitting from the owning particle emitter while respecting the configured timing settings.
         * @param message The message which triggered the emitter to start.
         * @returns True to indicate that the message was handled and the emitter was started.
         */
        private startEmitting( message?: IMessage ): boolean {
            let emitDuration = this._config.duration;
            let minimumEmitDuration = this._config.minimumDuration;

            let startDelay = 0;
            if ( Utilities.exists( this._config.startDelay ) ) {
                if ( typeof this._config.startDelay === "string" ) {
                    if ( message !== undefined ) {
                        startDelay = parseFloat( StringUtilities.parseComplexString( this._config.startDelay, message.parcel ) );
                    }
                } else {
                    startDelay = this._config.startDelay;
                }
            }

            // Start the emitter, respecting the delay setting if there was one.
            if ( startDelay > 0 ) {

                // Add the initial delays to the durations, if we have them.
                if ( Utilities.exists( emitDuration ) ) {
                    emitDuration += startDelay;
                }

                if ( Utilities.exists( minimumEmitDuration ) ) {
                    minimumEmitDuration += startDelay;
                }

                this._delayTimerName = Zen.TimerManager.startUniqueTimer( `${ this.name }:${ this.zenId }:EmitDelay`, startDelay, ( () => {
                    this.isEmitting = true;
                } ).bind( this ) );
            } else {
                this.isEmitting = true;
            }

            // If we were configured to only emit for a certain duration, set up a timer with a callback to toggle the state back.
            if ( Utilities.exists( emitDuration ) ) {

                this._durationTimerName = Zen.TimerManager.startUniqueTimer( `${ this.name }:${ this.zenId }:EmitDuration`, emitDuration,
                    this.stopEmitting.bind( this ) );
            }

            // If we were configured to emit for a minimum duration, start that timer and set the flag.
            if ( Utilities.exists( minimumEmitDuration ) ) {

                // Set the flag that we can't stop the particles yet.
                this._canStopEmission = false;

                this._minimumDurationTimerName = Zen.TimerManager.startUniqueTimer( `${ this.name }:${ this.zenId }:MinimumEmitDuration`, minimumEmitDuration,
                    this.onMinimumDurationElapsed.bind( this ) );
            }

            return true;
        }

        /**
         * Stops the owning particle emitter.
         * @param message The message which triggered the emitter to stop.
         * @returns True to indicate that the message was handled and the emitter was stopped.
         */
        private stopEmitting( message?: IMessage ): boolean {

            // Stop emitting if we're able to right now. Otherwise, flag the request.
            if ( this._canStopEmission ) {
                this.isEmitting = false;
                this._stopRequested = false;

                Zen.TimerManager.stopTimer( this._delayTimerName );
                Zen.TimerManager.stopTimer( this._durationTimerName );
                Zen.TimerManager.stopTimer( this._minimumDurationTimerName );
            } else {
                this._stopRequested = true;
            }

            return true;
        }

        private onAssetLoaded( message: IMessage ): boolean {
            if ( !this._emitter && ( this._assetDependencies !== undefined ) ) {
                this.scanPendingDependencies();
                if ( this._assetDependencies === undefined ) {
                    this.createEmitter();
                    if ( this._emitter && this._isLoadDeferred ) {
                        this._isLoadDeferred = false;
                        super.load();
                    }
                }
            }
            return true;
        }

        /**
         * Handles the minimum duration passing. Will stop the particles if that was requested before the minimum duration elapsed.
         * @param message The message sent with the timer elapsing.
         */
        private onMinimumDurationElapsed( message: IMessage ): boolean {

            // Set the flag that we can stop emitting
            this._canStopEmission = true;

            // If the stop was already requested, stop now.
            if ( this._stopRequested ) {
                this.stopEmitting( message );
            }

            return true;
        }
    }
}