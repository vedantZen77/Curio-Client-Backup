module Zen {

    /**
     * Represents configuration of a component.
     */
    export interface IComponentConfig extends IGameEntityConfig {
        
        /**
         * The width of this component. Optional.
         */
        width: number;

        /**
         * The height of this component. Optional.
         */
        height: number;

        /**
         * The alpha of this component. Optional.
         */
        alpha: number;

        /**
         * The blend mode of this component. Optional.
         */
        blendMode: string;

        /**
         * The pivot of this entity.
         */
        anchor: Vector3;

        /**
         * The name of a sprite mask component. Optional.
         */
        spriteMaskComponent: string;

        /**
         * The name of a displacement map component. Optional.
         */
        displacementMapComponent: string;

        /**
         * A list of filter components. Optional.
         */
        filterComponents: string[];

        /**
         * Optional conditions that must pass to create an instance.
         */
        creationConditions: IConditionalDefinition;
    }
}