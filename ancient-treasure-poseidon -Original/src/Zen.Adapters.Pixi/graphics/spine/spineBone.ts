/// <reference types="pixi-spine" />

module Zen {

    /**
     * Creates a spine bone
     */
    export class PixiSpineBone {

        private _spineBone: PIXI.spine.core.Bone;

        /**
         * Gets the name of the bone
         */
        public name: string;

        public constructor( name: string, internalAdapter: any ) {

            this.name = name;
            this._spineBone = internalAdapter as PIXI.spine.core.Bone;
        }

        /**
         * Gets the current bone position
         */
        public get position(): Vector3 {
            if ( this._spineBone ) {
                return new Zen.Vector3( this._spineBone.x, this._spineBone.y, 0 );
            }
            return undefined;
        }

        /**
         * Sets the current bone position
         */
        public set position( value: Vector3 ) {
            if ( this._spineBone ) {
                this._spineBone.x = Utilities.valueOrDefault( value.x, this._spineBone.x );
                this._spineBone.y = Utilities.valueOrDefault( value.y, this._spineBone.y );
            }
        }

        /**
         * Gets the current bone rotation
         */
        public get rotation(): number {
            if ( this._spineBone ) {
                return this._spineBone.rotation;
            }
            return 0;
        }

        /**
         * Sets the current bone rotation. Expects Spine counterclockwise degree rotations.
         */
        public set rotation( value: number ) {
            if ( this._spineBone ) {
                this._spineBone.rotation = value;
            }
        }

        /**
         * Gets the current bone scale
         */
        public get scale(): Vector3 {
            if ( this._spineBone ) {
                return new Zen.Vector3( this._spineBone.scaleX, this._spineBone.scaleY, 0 );
            }
            return undefined;
        }

        /**
         * Sets the current bone scale
         */
        public set scale( value: Vector3 ) {
            if ( this._spineBone ) {
                this._spineBone.scaleX = Utilities.valueOrDefault( value.x, this._spineBone.scaleX );
                this._spineBone.scaleY = Utilities.valueOrDefault( value.y, this._spineBone.scaleY );
            }
        }

        /**
         *  Returns the sprite object
         */
        public get internalData(): object {

            return this._spineBone;
        }

        /**
         * Destroys the animation
         */
        public destroy() {
            // $dbg=zenDiagnostics.log("TextElement.destroy()");
            try {
                this._spineBone = undefined;
            } catch ( e ) {
                zenDiagnostics.error( "Unhandled exception destroying Spine Bone " + e );
            }
        }
    }
}