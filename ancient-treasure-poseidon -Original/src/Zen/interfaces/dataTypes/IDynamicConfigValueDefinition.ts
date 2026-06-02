module Zen {

    /**
     * Represents the data structure that can be used to construct a DynamicConfigValue.
     */
    export interface IDynamicConfigValueDefinition<T> {

        // Three different formats are supported.

        // -----
        // Format 1: A constant value is configured.
        /**
         * The constant value.
         */
        constantValue?: T;
        // -----

        // -----
        // Format 2: A data key is configured, with an optional data param.
        /**
         * The data key to use to query the DataManager for the dynamic value.
         */
        dataKey?: string;

        /**
         * The data param to pass with the key when querying the DataManager.
         */
        dataParam?: any;
        // -----

        // -----
        // Format 3: A conditional, a value, and a value on failure are configured.
        /**
         * The conditions to test to determine if "value" or "valueOnFailure" is returned.
         */
        conditions?: IConditionalDefinition;

        /**
         * The value to return if the conditions pass.  This is itself a dynamic config value,
         * which can either be a constant, a data key/param, or another conditional with values.
         */
        value?: IDynamicConfigValueDefinition<T> | T;

        /**
         * The value to return if the conditions fail.  This is itself a dynamic config value,
         * which can either be a constant, a data key/param, or another conditional with values.
         */
        valueOnFailure?: IDynamicConfigValueDefinition<T> | T;
        // -----
    }
}