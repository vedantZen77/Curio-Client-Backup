/// <reference path="../../../interfaces/fonts/ITextField.ts" />
/// <reference path="../baseBehavior.ts" />
module Zen {

    /**
     * Represents behavior which occurs during an input event.
     */
    export class LocalizeTextBehavior extends BaseBehavior {

        /**
         * The value "stringId". Used as a property name or key.
         */
        public static readonly STRING_ID: string = "stringId";

        /**
         * A list of string property names to run localize on
         */
        private _stringPropertyNames: string[] = [];
        private _immediate: boolean;

        /**
         * A list of all strings that have been translated
         * Key: The property name the string was stored in
         * Value: The string Id the property used to set itself
         */
        public stringIds: Dictionary<string> = {};

        /**
         * Creates a new instance of an input event behavior.
         * @param config The configuration to use for this behavior.
         */
        public constructor( config: LocalizeTextBehaviorConfig ) {
            super( config );
            this._immediate = config.immediate;
            if ( config.stringPropertyNames !== undefined ) {
                this._stringPropertyNames = config.stringPropertyNames.slice();
            } else {
                this._stringPropertyNames.push( "text" );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            this._stringPropertyNames.length = 0;
            this.stringIds = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary ): void {
            super.initialize( owner, components, behaviors );

            if ( this._immediate ) {
                this.localize();
            }
        }

        /**
         * Triggers this behavior.
         * @param userData Optional user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );
            this.localize();
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new LocalizeTextBehavior( this._config as LocalizeTextBehaviorConfig );
        }

        private localize(): void {
            for ( const stringProperty of this._stringPropertyNames ) {

                // Ensure a configured property exists
                if ( !( stringProperty in this.owner ) ) {
                    throw new Error( "Cannot link LocalizeTextBehavior to component " +
                        this.owner.name + " because this owner lacks a text property " +
                        stringProperty );
                }

                // Save string id
                let stringId: string = this.owner[stringProperty];

                // Store the string value of each property
                this.stringIds[stringProperty] = stringId;

                // Store the string id on the owning property
                if ( LocalizeTextBehavior.STRING_ID in this.owner ) {
                    this.owner[LocalizeTextBehavior.STRING_ID] = this.owner[stringProperty];
                }

                // Update the original property with the localized product
                this.owner[stringProperty] = LocalizationManager.localizeString( stringId );
            }
        }
    }
}