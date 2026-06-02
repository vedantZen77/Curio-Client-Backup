/// <reference path="../core/IAdapterObject.ts" />

module Zen {

    /**
     * Interface describing the implementor of a particle emitter.
     */
    export interface IParticleEmitter extends IDisplayObject, IAdapterObject {
        /**
         * If true, the emitter will cause particles to be emitted according to its
         * configuration. If false, no particles will be emitted.
         */
        emit: boolean;

        /**
         * Indicates if emitter will automatically be updated.
         */
        autoUpdate: boolean;

        /**
         * The frequency at which this emitter is emitting.
         */
        frequency: number;

        /**
         * The maximum number of particles which this emitter can have active at once.
         */
        maxParticles: number;

        /**
         * The minimum lifetime of particles emitted by this emitter.
         */
        minLifetime: number;

        /**
         * The maximum lifetime of particles emitted by this emitter.
         */
        maxLifetime: number;

        /**
         * Resets the parenting of this object to that of the container passed.
         * @param particleParent IContainerObject
         */
        resetParent( particleParent: IContainerObject ): void;

        /**
         * The objects update method, called from the framework.
         * @param dt number the delta time since the last update
         */
        update( dt: number ): void;

        /**
         * Rotation (local) of the particle emitter.
         * @param newRot number the rotation of the particle emitter
         */
        rotate( newRot: number ): void;

        /**
         * Sets the position where new emitted particles will be spawned from.
         * @param x number x axis coordinate
         * @param y number x axis coordinate
         */
        updateSpawnPos( x: number, y: number ): void;

        /**
         * Sets the spawn rectangle.
         * @param x number left coordinate
         * @param y number top coordinate
         * @param width width of the rectangle
         * @param height height of the rectangle
         */
        updateSpawnRect( x: number, y: number, width: number, height: number ): void;

        /**
         * updates the owner position of the particle emitter.
         * @param x number x coordinate
         * @param y number y coordinate
         */
        updateOwnerPos( x: number, y: number ): void;

        /**
         * Causes the position tracking for the emitter to be reset.
         */
        resetPositionTracking(): void;

        /**
         * Initializes the particle emitter with the provided properties.
         * @param properties object describing the properties of the particle emitter.
         */
        init( properties: any ): void;

        /**
         * Cleans up existing particles on the particle emitter if possible.
         */
        cleanup(): void;
    }
}