module Zen {

    /**
     * Encapsulates a configuration value, allowing it to either be specified as a constant, or as a data key and a data param,
     * so that when the value is queried, it forwards the query to the DataManager.
     */
    export class DynamicConfigValue<T> {

        // Format 1: A constant value is configured.
        private _constantValue: T;

        // Format 2: A data key is configured, with an optional data param.
        private _dataKey: string;
        private _dataParam: any;

        // Format 3: A conditional, a value, and a value on failure are configured.
        private _conditions: Conditional;
        private _value: DynamicConfigValue<T>;
        private _valueOnFailure: DynamicConfigValue<T>;

        public constructor( jsonConfiguration: IDynamicConfigValueDefinition<T> | T ) {
            this.populateFromJson( jsonConfiguration );
        }

        /**
         * Populates this value's fields with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            if ( ObjectUtilities.isObject( jsonConfiguration ) ) {
                if ( Utilities.exists( jsonConfiguration.constantValue ) ) {

                    // The constant value is configured explicitly...
                    this._constantValue = jsonConfiguration.constantValue;

                    // ...and there shouldn't be anything else in the object
                    this.assertNumberOfKeys( jsonConfiguration, 1 );
                } else if ( Utilities.exists( jsonConfiguration.dataKey ) ) {

                    // The data key is configured explicitly...
                    this._dataKey = jsonConfiguration.dataKey;

                    // The data param is optional...
                    this._dataParam = jsonConfiguration.dataParam;

                    // ...and there shouldn't be anything else in the object
                    this.assertNumberOfKeys( jsonConfiguration, Utilities.exists( this._dataParam ) ? 2 : 1 );
                } else if ( Utilities.exists( jsonConfiguration.conditions ) ) {

                    // Conditions are configured...
                    this._conditions = new Conditional( jsonConfiguration.conditions );

                    // A value may be configured (if not specified, `this._value.getValue()` will evaluate to `undefined`)...
                    this._value = new DynamicConfigValue( jsonConfiguration.value );

                    // A value on failure may be configured (if not specified, `this._valueOnFailure.getValue()` will evaluate to `undefined`)...
                    this._valueOnFailure = new DynamicConfigValue( jsonConfiguration.valueOnFailure );

                    // ...and there shouldn't be anything else in the object
                    const numKeys =
                        1 + // Conditions have already been determined to exist
                        ( Utilities.exists( jsonConfiguration.value ) ? 1 : 0 ) +
                        ( Utilities.exists( jsonConfiguration.valueOnFailure ) ? 1 : 0 );
                    this.assertNumberOfKeys( jsonConfiguration, numKeys );
                } else {

                    // The object itself is the constant value
                    this._constantValue = jsonConfiguration;
                }
            } else {

                // It isn't an object, so whatever it is (number, array, etc) is implicitly the constant value.  This allows the field in the config
                // to be streamlined just as if it didn't support a dynamic value
                this._constantValue = jsonConfiguration;
            }
        }

        /**
         * Gets the value, either as a constant, or via the DataManager using the configured data key and optional param
         * @param param (Optional) Parameter to pass to the DataManager.  If specified, overrides the one from the json
         *     configuration passed to the constructor.
         * @returns The value
         */
        public getValue( param?: any ): T {
            if ( Utilities.exists( this._constantValue ) ) {
                return this._constantValue;
            } else if ( Utilities.exists( this._dataKey ) ) {
                return DataManager.getValue<T>( this._dataKey, param ?? this._dataParam );
            } else if ( Utilities.exists( this._conditions ) ) {
                return this._conditions.evaluate( param ) ? this._value.getValue( param ) : this._valueOnFailure.getValue( param );
            } else {

                // Can get here if undefined was passed into the constructor
                return undefined;
            }
        }

        /**
         * Returns whether the value is constant
         * @returns Whether the value is constant
         */
        public isConstant(): boolean {
            return !Utilities.exists( this._dataKey ) && !Utilities.exists( this._conditions );
        }

        /**
         * Returns whether the value is dynamic
         * @returns Whether the value is dynamic
         */
        public isDynamic(): boolean {
            return !this.isConstant();
        }

        private assertNumberOfKeys( jsonConfiguration: any, numExpectedKeys: number ) {
            /* DEBUG_START */
            let numActualKeys = Object.keys( jsonConfiguration ).length;
            assert( numActualKeys === numExpectedKeys,
                `Expected ${numExpectedKeys} keys, but there are ${numActualKeys} keys: ${Object.keys( jsonConfiguration ).toString()}` );
            /* DEBUG_END */
        }
    }
}