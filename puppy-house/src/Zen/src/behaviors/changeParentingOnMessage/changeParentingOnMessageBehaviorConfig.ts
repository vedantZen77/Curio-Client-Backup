/// <reference path="./changeParentingOnMessageBehavior.ts" />

module Zen {

    /**
     * Represents the configuration for an instance of the ChangeParentingOnMessageBehavior class.
     */
    export class ChangeParentingOnMessageBehaviorConfig extends BaseBehaviorConfig {

        /** The entries describing reparent scenarios associated with messages. */
        public entries: IChangeParentingOnMessageEntry[];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            this.retrieveRequiredField( jsonConfiguration, "entries" );

            for ( const entry of this.entries ) {
                if ( entry.index === undefined && entry.parent === undefined ) {
                    throw new Error( "ChangeParentingOnMessageBehaviorConfig has an invalid entry configured. All entries must " +
                        "contain a new 'index', 'parent', or both." );
                }
            }
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( ChangeParentingOnMessageBehaviorConfig, ChangeParentingOnMessageBehavior, "changeParentingOnMessage" )
    );
}