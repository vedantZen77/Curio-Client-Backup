module Zen {

    /**
     * An individual Spine bone.
     */
    export interface ISpineBone extends IAdapterObject, IDestroyable {

        /**
         * Gets the name of the bone
         */
        name: string;

        /**
         * The current position of this bone.
         */
        position: Vector3;

        /**
         * The current rotation of this bone in radians.
         */
        rotation: number;

        /**
         * The current scale of this bone.
         */
        scale: Vector3;
    }
}