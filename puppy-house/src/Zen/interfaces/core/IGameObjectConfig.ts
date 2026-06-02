module Zen {

    /**
     * Represents the configuration of a game object.
     */
    export interface IGameObjectConfig extends IGameEntityConfig {

        /**
         * Gets or sets the enabled state for this game object. A disabled UI game object does not publish
         * user interactivity events such as mouse clicks.
         */
        isEnabled: boolean;

        /**
         * Represents the alpha transparency of this game object.
         */
        alpha: number;

        /**
         * The name of a sprite component. Optional.
         */
        spriteMaskComponent: string;

        /**
         * Names of components to link to this game object.
         */
        components: string[];

        /**
         * List of asset dependencies necessary for the game object to load
         */
        assetDependencies: string[];

        /**
         * Optional conditions that must pass to create an instance.
         */
        creationConditions: IConditionalDefinition;
    }
}