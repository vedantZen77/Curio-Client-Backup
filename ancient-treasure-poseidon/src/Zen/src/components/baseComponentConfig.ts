/// <reference path="../core/gameEntityConfig.ts" />

module Zen {

    /**
     * Represents the base configuration for components.
     */
    export abstract class BaseComponentConfig extends GameEntityConfig implements IComponentConfig {

        /**
         * The width of this component. Optional.
         */
        public width: number;

        /**
         * The height of this component. Optional.
         */
        public height: number;

        /**
         * The alpha of this component. Optional.
         */
        public alpha: number;

        /**
         * The blend mode of this component. Optional.
         */
        public blendMode: string;

        /**
         * The name of a sprite mask component. Optional.
         */
        public spriteMaskComponent: string;

        /**
         * The name of a displacement map component. Optional.
         */
        public displacementMapComponent: string;

        /**
         * A list of filter components. Optional.
         */
        public filterComponents: string[] = [];

        /**
         * The pivot of this display component.
         */
        public pivot: Vector3 = Vector3.zero;

        /**
         * The transform of this display component.
         */
        public transform: Transform;

        /**
         * Anchor point used for rotation.
         */
        public anchor: Vector3;

        /**
         * The name of a hit area component. Optional.
         */
        public hitArea: string;

        /**
         * Indicates if this component is interactive.
         */
        public interactive: boolean = false;

        /**
         * Optional conditions that must pass to create an instance.
         */
        public creationConditions: IConditionalDefinition;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.width !== undefined ) {
                this.width = jsonConfiguration.width as number;
            }

            if ( jsonConfiguration.height !== undefined ) {
                this.height = jsonConfiguration.height as number;
            }

            if ( jsonConfiguration.alpha !== undefined ) {
                this.alpha = jsonConfiguration.alpha as number;
            }

            if ( jsonConfiguration.blendMode !== undefined ) {
                this.blendMode = jsonConfiguration.blendMode as string;
            }

            if ( jsonConfiguration.spriteMaskComponent !== undefined ) {
                this.spriteMaskComponent = jsonConfiguration.spriteMaskComponent as string;
            }

            // Using the clipAreaComponent is obsolete. Hard error if a ref is detected.
            if ( jsonConfiguration.clipAreaComponent !== undefined ) {
                throw new Error( "clipAreaComponent property is obsolete. " +
                "Remove the property declaration and ensure the clipping area is added as part of the game object's component array" );
            }

            if ( jsonConfiguration.displacementMapComponent !== undefined ) {
                this.displacementMapComponent = jsonConfiguration.displacementMapComponent as string;
            }

            if ( jsonConfiguration.filterComponents !== undefined ) {
                this.filterComponents = jsonConfiguration.filterComponents;
            }

            if ( jsonConfiguration.pivot !== undefined ) {
                this.pivot.populateFromJson( jsonConfiguration.pivot );
            }

            if ( jsonConfiguration.transform !== undefined ) {
                if ( jsonConfiguration.transform.skew !== undefined ) {
                    this.transform = new SkewTransform();
                } else {
                    this.transform = new Transform();
                }
                this.transform.configureFromJSON( jsonConfiguration.transform );
            }

            if ( jsonConfiguration.anchor === undefined ) {
                this.anchor = Vector3.zero;
            } else {
                this.anchor = Vector3.fromJson( jsonConfiguration.anchor );
            }

            if ( jsonConfiguration.hitArea !== undefined ) {
                this.hitArea = jsonConfiguration.hitArea as string;
            }

            if ( jsonConfiguration.interactive !== undefined ) {
                this.interactive = Boolean( jsonConfiguration.interactive );
            }

            if ( jsonConfiguration.creationConditions ) {
                this.creationConditions = jsonConfiguration.creationConditions;
            }
        }
    }
}
