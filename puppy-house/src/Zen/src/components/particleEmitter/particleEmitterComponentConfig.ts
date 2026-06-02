module Zen {

    /**
     * Represents the configuration for a particle emitter component.
     */
    export class ParticleEmitterComponentConfig extends BaseComponentConfig {

        /**
         * The assets that the particle emitter is dependent on
         */
        public assetDependencies: string[];

        /**
         * The art asset JSON configuration. Leave undefined if assetName is set.
         */
        public artJson: any;

        /**
         * The emitter JSON configuration. Leave undefined if assetName is set.
         */
        public configJson: any;

        /**
         * Indicates if this component should begin particle emission automatically.
         */
        public autoEmit: boolean;

        /**
         * Whether to call cleanup() upon the component hiding, which cleans up existing particles.
         * Defaults to true.
         */
        public cleanupOnHide: boolean;

        /**
         * The messages which should trigger the owner to start emitting particles.
         */
        public emitStartMessages: string[];

        /**
         * The messages which should trigger the owner to stop emitting particles.
         */
        public emitStopMessages: string[];

        /**
         * The messages which should cause all existing particles to be killed.
         */
        public killMessages: string[];

        /**
         * The delay in seconds before particle emission should start.  If a string, complex replacement will
         * be done on the string using the start message's parcel as the context, and then the string will be
         * parsed to a number.
         */
        public startDelay: string | number;

        /**
         * The duration for the emitter to be set to the configured emit state, after which it will be toggled to the opposite state again.
         */
        public duration: number;

        /**
         * Optional. The minimum duration that this emitter will run, even after stopped.
         * Must be less than duration.
         */
        public minimumDuration: number;

        /**
         * Populates this configuration from the provided JSON object.
         * @param jsonConfiguration The JSON object to use when populating this object.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.assetDependency !== undefined ) {
                zenDiagnostics.warn( "ParticleConfig: 'assetDependency' is to be deprecated; use 'assetDependencies' array" );
                this.assetDependencies = [String( jsonConfiguration.assetDependency )];
            } else if ( jsonConfiguration.assetDependencies !== undefined ) {
                this.assetDependencies = jsonConfiguration.assetDependencies;
            }

            if ( jsonConfiguration.artJson !== undefined ) {
                this.artJson = jsonConfiguration.artJson;
            }

            if ( jsonConfiguration.configJson !== undefined ) {
                this.configJson = jsonConfiguration.configJson;
            }

            if ( jsonConfiguration.autoEmit !== undefined ) {
                this.autoEmit = jsonConfiguration.autoEmit as boolean;
            }

            if ( this.artJson === undefined && this.configJson === undefined ) {
                throw new Error( "ParticleEmitterComponentConfig requires at least one of the following to be defined: assetName, artJson, configJson." );
            }

            this.cleanupOnHide = Utilities.valueOrDefault( jsonConfiguration.cleanupOnHide, true );
            this.emitStartMessages = jsonConfiguration.emitStartMessages;
            this.emitStopMessages = jsonConfiguration.emitStopMessages;
            this.killMessages = jsonConfiguration.killMessages;

            if ( Utilities.exists( jsonConfiguration.startDelay ) ) {
                this.startDelay = jsonConfiguration.startDelay;
            }

            if ( Utilities.exists( jsonConfiguration.duration ) ) {
                this.duration = Number( jsonConfiguration.duration );
            }

            if ( Utilities.exists( jsonConfiguration.minimumDuration ) ) {
                this.minimumDuration = Number( jsonConfiguration.minimumDuration );

                if ( Utilities.exists( this.duration ) ) {
                    Zen.assert( this.minimumDuration < this.duration, "ParticleEmitterComponentConfig: minimumDuration must be less than duration." );
                }
            }
        }
    }

    // Register the factory
    Zen.ComponentManager.registerFactory( new ComponentFactory( ParticleEmitterComponentConfig, ParticleEmitterComponent, "particleEmitter" ) );
}