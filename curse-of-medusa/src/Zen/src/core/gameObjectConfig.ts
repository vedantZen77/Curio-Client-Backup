module Zen {

    /**
     * Represents the configuration of a game object.
     */
    export class GameObjectConfig extends GameEntityConfig implements IGameObjectConfig {

        /**
         * Gets or sets the enabled state for this game object. A disabled UI game object does not publish
         * user interactivity events such as mouse clicks. Default: true
         */
        public isEnabled: boolean = true;

        /**
         * Represents the alpha transparency of this game object. Default: 1.
         */
        public alpha: number = 1;

        /**
         * Names of components to link to this game object.
         */
        public components: string[] = [];

        /**
         * List of asset dependencies necessary for the game object to load
         */
        public assetDependencies: string[];

        /** 
         * The name of a sprite mask component.
         */
        public spriteMaskComponent: string;

        /**
         * Optional conditions that must pass to create an instance.
         */
        public creationConditions: IConditionalDefinition;

        /**
         * Populates this game object configuration from the provided JSON configuration.
         * @param jsonConfiguration The JSON configuration from which this configuration will be built.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.isEnabled !== undefined ) {
                this.isEnabled = Boolean( jsonConfiguration.isEnabled );
            }

            if ( jsonConfiguration.alpha !== undefined ) {
                this.alpha = Number( jsonConfiguration.alpha );
            }

            // Using the clipAreaComponent is obsolete. Hard error if a ref is detected.
            if ( jsonConfiguration.clipAreaComponent ) {
                throw new Error( this.name + " contains a clipAreaComponent property which is obsolete. " +
                "Remove the property declaration and ensure the clipping area is added as part of the game object's component array." );
            }

            if ( jsonConfiguration.components !== undefined ) {
                this.components = jsonConfiguration.components;
            }

            if ( jsonConfiguration.assetDependencies !== undefined ) {
                this.assetDependencies = jsonConfiguration.assetDependencies;
            }

            if ( jsonConfiguration.spriteMaskComponent !== undefined ) {
                this.spriteMaskComponent = String( jsonConfiguration.spriteMaskComponent );
            }

            if ( jsonConfiguration.creationConditions ) {
                this.creationConditions = jsonConfiguration.creationConditions;
            }
        }
    }
}