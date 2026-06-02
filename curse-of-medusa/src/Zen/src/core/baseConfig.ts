module Zen {

    /**
     * The base configuration for an object.
     */
    export abstract class BaseConfig {

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void { }

        /**
         * Retrieves all required fields from the given config. Will throw an error if any are not present.
         * @param jsonConfiguration The configuration to retrieve the fields from.
         * @param fieldNames The names of the fields to retrieve. It is assumed the fields are named the same in this config.
         * @param callback (Optional) If specified, this will be called to set the field instead of using a direct assignment from the raw JSON
         */
        protected retrieveRequiredFields( jsonConfiguration: any, fieldNames: string[],
            callback?: ( fieldValue: any, fieldName: string ) => any ): void {

            for ( const fieldName of fieldNames ) {
                this.retrieveRequiredField( jsonConfiguration, fieldName, callback );
            }
        }

        /**
         * Retrieves all optional fields from the given config. Will ignore if any are not present.
         * @param jsonConfiguration The configuration to retrieve the fields from.
         * @param fieldNames The names of the fields to retrieve. It is assumed the fields are named the same in this config.
         * @param callback (Optional) If specified, this will be called to set the field instead of using a direct assignment from the raw JSON
         */
        protected retrieveOptionalFields( jsonConfiguration: any, fieldNames: string[],
            callback?: ( fieldValue: any, fieldName: string ) => any ): void {

            for ( const fieldName of fieldNames ) {
                this.retrieveOptionalField( jsonConfiguration, fieldName, callback );
            }
        }

        /**
         * Retrieves a required field from the given config. Will throw an error if it is not present.
         * @param jsonConfiguration The configuration to retrieve the field from.
         * @param fieldName The name of the field to retrieve. It is assumed the field is named the same in this config.
         * @param callback (Optional) If specified, this will be called to set the field instead of using a direct assignment from the raw JSON
         */
        protected retrieveRequiredField( jsonConfiguration: any, fieldName: string,
            callback?: ( fieldValue: any, fieldName: string ) => any ): void {

            const fieldValue = jsonConfiguration[fieldName];
            if ( Utilities.exists( fieldValue ) ) {
                if ( Utilities.exists( callback ) ) {
                    this[fieldName] = callback( fieldValue, fieldName );
                } else {
                    this[fieldName] = fieldValue;
                }
            } else {
                const name: string = ( Utilities.exists( jsonConfiguration.name ) ? jsonConfiguration.name : "BaseConfig" );
                throw new MissingConfigFieldError( this, name, fieldName );
            }
        }

        /**
         * Retrieves an optional field from the given config. Will ignore if it is not present.
         * @param jsonConfiguration The configuration to retrieve the field from.
         * @param fieldName The name of the field to retrieve. It is assumed the field is named the same in this config.
         * @param callback (Optional) If specified, this will be called to set the field instead of using a direct assignment from the raw JSON
         */
        protected retrieveOptionalField( jsonConfiguration: any, fieldName: string,
            callback?: ( fieldValue: any, fieldName: string ) => any ): void {

            const fieldValue = jsonConfiguration[fieldName];
            if ( Utilities.exists( fieldValue ) ) {
                if ( Utilities.exists( callback ) ) {
                    this[fieldName] = callback( fieldValue, fieldName );
                } else {
                    this[fieldName] = fieldValue;
                }
            }
        }

        /**
         * Verifies that the given fields are defined in the given config. Will throw an error if any are not present.
         * @param jsonConfiguration The configuration to verify the field against.
         * @param fieldNames The names of the fields to verify.
         */
        protected verifyRequiredFields( jsonConfiguration: any, fieldNames: string[] ): void {
            for ( const fieldName of fieldNames ) {
                this.verifyRequiredField( jsonConfiguration, fieldName );
            }
        }

        /**
         * Verifies that the given field is defined in the given config. Will throw an error if it is not present.
         * @param jsonConfiguration The configuration to verify the field against.
         * @param fieldName The name of the field to verify.
         */
        protected verifyRequiredField( jsonConfiguration: any, fieldName: string ): void {
            if ( !Utilities.exists( jsonConfiguration[fieldName] ) ) {
                const name: string = ( Utilities.exists( jsonConfiguration.name ) ? jsonConfiguration.name : "BaseConfig" );
                throw new MissingConfigFieldError( this, name, fieldName );
            }
        }

        /**
         * Iterates through the provided array of tier configs, checking the provided condition of each.  Can either
         * return the highest tier that passes the condition or a shallow/deep merged object of all tiers that pass the
         * condition.
         *
         * @param tierConfigs An array of tier configs.
         * @param condition The condition to check to see if the tier is valid (e.g., some threshold is met).
         * @param mergeType The merge type.
         *     "none": The configs are not merged, and the highest tier that passed the condition is returned
         *     "shallow": All passing configs are shallowly merged together
         *     "deep": All passing configs are deeply merged together
         * @returns The tier config.
         *
         * For "shallow" and "deep" merges, the specified properties of higher passing tiers will overwrite the specified
         * properties of lower passing tiers.
         */
        public static getTieredConfig<T extends object>(
            tierConfigs: T[], condition: ( object: T ) => boolean, mergeType: "none" | "shallow" | "deep" = "none"
        ): T {
            if ( mergeType === "none" ) {
                let tierConfig: T;
                for ( let eachTierConfig of tierConfigs ) {
                    if ( condition( eachTierConfig ) ) {
                        tierConfig = eachTierConfig;
                    }
                }
                return tierConfig;
            } else {
                return ObjectUtilities.mergeObjectsInArray( tierConfigs, condition, mergeType === "deep" );
            }
        }
    }
}