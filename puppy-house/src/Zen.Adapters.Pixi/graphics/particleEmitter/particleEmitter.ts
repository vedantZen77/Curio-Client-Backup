/// <reference path="../../../../node_modules/pixi-particles/index.d.ts" />
/// <reference path="../../../../node_modules/pixi-particles/ambient.d.ts" />

module Zen {

    /**
     * Creates a particle emitter and provides standardized hooks to interact with it
     */
    export class PixiParticleEmitter extends BaseDisplayObject implements IParticleEmitter {

        private _pixiEmitter: PIXI.particles.Emitter;
        private readonly _initialEmitterScale: number;

        /**
         * @param particleParent The parent of particle emiter
         * @param artJson The JSON configuration for the art assets
         * @param configJson The JSON confgiuration file to use
         */
        public constructor( particleParent: IContainerObject, artJson: any[], configJson: any ) {

            if ( !Utilities.exists( artJson ) || artJson.length === 0 ) {
                throw new Error( "ParticleEmitter : Initial artJson is REQUIRED" );
            }
            if ( !Utilities.exists( configJson ) ) {
                throw new Error( "ParticleEmitter : Initial configJson is REQUIRED" );
            }

            let pixiEmitter = new PIXI.particles.Emitter(
                particleParent.internalData as PIXI.Container,
                artJson, configJson );

            super( pixiEmitter );

            this._pixiEmitter = pixiEmitter;

            this._initialEmitterScale = ( pixiEmitter.startScale.value as number ) ?? 1;

            if ( artJson[0].framerate || Utilities.exists( artJson[0].loop ) ) {
                this._pixiEmitter.particleConstructor = PIXI.particles.AnimatedParticle;
            }
        }

        /**
         * Destroys the particle emitter
         */
        public destroy(): void {
            try {
                // _pixiEmitter is made in constructor
                if ( this._pixiEmitter !== undefined ) {
                    this._pixiEmitter.cleanup();
                    this._pixiEmitter.destroy();
                    this._pixiEmitter = undefined;
                }

                super.destroy();
            } catch ( e ) {
                zenDiagnostics.error( "ParticleEmitter.destroy : " + e );
            }
        }

        //#region IParticleEmitter

        /**
         * Resets the parent of the particle
         * @param particleParent The parent to change to.
         */
        public resetParent( particleParent: IContainerObject ) {
            this._pixiEmitter.parent = particleParent.internalData as PIXI.Container;
        }

        /**
         * Returns whether or not the particle emitter emits
         */
        public get emit(): boolean {
            return this._pixiEmitter.emit;
        }

        /**
         * Sets whether the particle emitter emits or not
         * @param value The value at which the particle emitter works
         */
        public set emit( value: boolean ) {
            this._pixiEmitter.emit = value;
        }

        /**
         * Returns whether the emitter should auto-update
         */
        public get autoUpdate(): boolean {
            return this._pixiEmitter.autoUpdate;
        }

        /**
         * Sets whether emitter auto-updates or not
         * @param value Whether the emitter auto-updates
         */
        public set autoUpdate( value: boolean ) {
            this._pixiEmitter.autoUpdate = value;
        }

        /**
         * Update loop for particle emitter
         * @param dt Delta time (in milliseconds);
         */
        public update( dt: number ) {
            if ( !this._pixiEmitter.autoUpdate ) {
                this._pixiEmitter.update( dt );
            }
        }

        /**
         * Rotates the particles
         * @param newRot Rotation at which the particles are set
         */
        public rotate( newRot: number ): void {
            this._pixiEmitter.rotate( newRot );
        }

        /**
         * Updates the spawn position
         * @param x X value of where the spawn position is to be set
         * @param y Y value of where the spawn position is to be set
         */
        public updateSpawnPos( x: number, y: number ): void {
            this._pixiEmitter.updateSpawnPos( x, y );
        }

        /**
         * Updates the spawn rectangle
         * @param x X value of where the spawn rectangle is to be set
         * @param y Y value of where the spawn rectangle is to be set
         * @param width Width of the spawn rectangle to be set
         * @param height Height of the spawn rectangle to be set
         */
        public updateSpawnRect( x: number, y: number, width: number, height: number ): void {
            this._pixiEmitter.spawnRect = new PIXI.Rectangle( x, y, width, height );
        }

        /**
         * Updates the position of the emitter's owner. You should call this if you're adding particles to the world display
         * object that your emitter's owner is moving around in.
         * @param x  X value of emitter's owner
         * @param y Y value of emitter's owner
         */
        public updateOwnerPos( x: number, y: number ): void {
            this._pixiEmitter.updateOwnerPos( x, y );
        }

        /**
         * Prevents emitter position interpolation in the next update. This should be used if you made a major position
         * change of your emitter's owner that was not normal movement
         */
        public resetPositionTracking(): void {
            this._pixiEmitter.resetPositionTracking();
        }

        /**
         * Sets the properties of an already existing emitter. This clears all existing particles!
         * @param properties The configuration properties. For now, two objects: "art" and "config"
         */
        public init( properties: any ) {
            if ( this._pixiEmitter ) {
                this._pixiEmitter.init( properties.art, properties.config );
            }
        }

        /**
         * Returns a particle emitter
         */
        public get internalData(): PIXI.particles.Emitter {
            return this._pixiEmitter;
        }

        /**
         * The frequency at which this emitter is emitting.
         */
        public get frequency(): number {
            return this._pixiEmitter.frequency;
        }
        public set frequency( newValue: number ) {
            this._pixiEmitter.frequency = newValue;
        }

        /**
         * The maximum number of particles which this emitter can have active at once.
         */
        public get maxParticles(): number {
            return this._pixiEmitter.maxParticles;
        }
        public set maxParticles( newValue: number ) {
            this._pixiEmitter.maxParticles = newValue;
        }

        /**
         * The minimum lifetime of particles emitted by this emitter.
         */
        public get minLifetime(): number {
            return this._pixiEmitter.minLifetime;
        }
        public set minLifetime( newValue: number ) {
            this._pixiEmitter.minLifetime = newValue;
        }

        /**
         * The maximum lifetime of particles emitted by this emitter.
         */
        public get maxLifetime(): number {
            return this._pixiEmitter.maxLifetime;
        }
        public set maxLifetime( newValue: number ) {
            this._pixiEmitter.maxLifetime = newValue;
        }

        /**
         * Cleans up existing particles on the particle emitter.
         */
        public cleanup(): void {
            this._pixiEmitter.cleanup();
        }

        /**
         * A callback to be made when the position on this object's transform has changed.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onPositionChanged( vectorEventCode: number, oldValue: any, newValue: any ): void {
            this.updateOwnerPos( this.transform.position.x, this.transform.position.y );
        }

        /**
         * A callback to be made when the Euler rotation on this object's transform has changed.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onRotationChanged( vectorEventCode: number, oldValue: any, newValue: any ): void {
            this.rotate( this.transform.rotation.z );
        }

        /**
         * A callback to be made when the scale on this object's transform has changed.
         * @param vectorEventCode The code sent by the vector change listener.
         * @param oldValue The old value.
         * @param newValue The new value.
         */
        protected onScaleChanged( vectorEventCode: number, oldValue: any, newValue: any ): void {
            this._pixiEmitter.startScale.value = this._initialEmitterScale * Math.min( this.transform.scale.x, this.transform.scale.y );
        }
    }
}