/// <reference path="../core/orientableObjectConfig.ts" />

module Zen {

    /**
     * The base configuration class definition for behaviors. Can not be instantiated directly.
     * Behaviors should extend this class or an heir of this class.
     */
    export abstract class BaseBehaviorConfig extends OrientableObjectConfig implements IBehaviorConfig {

        /**
         * The name of this behavior. Required.
         */
        public name: string;

        /**
         * Indicates if this behavior should be active upon creation. Optional.
         */
        public isActive: boolean = true;

        /**
         * True if this behavior should be destroyed after triggered
         */
        public destroyAfterTrigger: boolean = false;

        /**
         * The default post type that should be used when message packages that don't
         * explicitly configure the post type are parsed.  It is each derived class's
         * responsibility to use this value when parsing its message packages.
         */
        public defaultPostType: MessagePostType = MessagePostType.POST;

        /**
         * Optional conditions that must pass to create an instance.
         */
        public creationConditions: IConditionalDefinition;

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            if ( jsonConfiguration.name === undefined ) {
                throw new Error( "Behavior requires name to be present." );
            } else {
                this.name = jsonConfiguration.name as string;
            }

            if ( jsonConfiguration.isActive !== undefined ) {
                this.isActive = jsonConfiguration.isActive as boolean;
            }

            if ( Utilities.exists( jsonConfiguration.destroyAfterTrigger ) ) {
                this.destroyAfterTrigger = jsonConfiguration.destroyAfterTrigger as boolean;
            }

            if ( jsonConfiguration.defaultPostType !== undefined ) {
                this.defaultPostType = jsonConfiguration.defaultPostType as MessagePostType;
            }

            if ( jsonConfiguration.creationConditions ) {
                this.creationConditions = jsonConfiguration.creationConditions;
            }
        }
    }
}