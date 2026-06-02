/// <reference path="../../interfaces/core/INameable.ts" />
module Zen {

    /**
     * A variable used as an aggregator of the BaseEntity and BaseNameable static indices
     */
    // Note: This is used by automation scripts, so renaming this to avoid the linting error isn't safe.
    // tslint:disable-next-line: naming-convention variable-name
    export const Entities = {

        /**
         * Returns the dictionary that functions as a registry of instanced game entities
         */
        get zenIds(): NumericDictionary<IIdentifiable> {
            return Zen.BaseIdentifiable.zenIds;
        },

        /**
         * Returns the dictionary that functions as a registry of named object instances by name
         */
        get names(): Dictionary<INameable[]> {
            return Zen.BaseNameable.names;
        },
    };
}
