module Zen {

    /**
     * A central factory responsible for creating objects in a generic way.
     */
    export class Factory {

        private static _defaultCategoryName: string = "defaultCategory";
        private static _factories: Dictionary<Dictionary<IFactory>> = {};

        /**
         * Registers a default, basic factory for the given type of object. The object must implement IFactoryProduct.
         * @param objType The type of object to be registered.
         * @param type The string representation of the type.
         * @param category (Optional) The category under which the factory should be registered.
         *   Defaults to {@link Factory._defaultCategoryName} ("defaultCategory").
         * @param allowOverride (Optional) If true, an already registered type can be overridden with a new type.  If false,
         *   an error will be thrown.  Defaults to false.
         */
        public static register<T extends IFactoryProduct>(
            objType: new () => T,
            type: string,
            category: string = Factory._defaultCategoryName,
            allowOverride: boolean = false
        ): void {
            if ( Factory._factories[category] === undefined ) {
                Factory._factories[category] = {};
            }

            if ( !allowOverride && Utilities.exists( Factory._factories[category][type] ) ) {
                Diagnostics.error( `Factory already registered for type '${type}' in category '${category}'.` +
                    ` Use "allowOverride" option to enable overriding already registered types.` );
            }

            Factory._factories[category][type] = new BasicFactory<T>( objType );
        }

        /**
         * Registers a custom factory for the given type of object. The object must implement IFactoryProduct.
         * @param objType The type of object to be registered.
         * @param factoryType The custom factory type to be registered.
         * @param type The string representation of the type.
         * @param category (Optional) The category under which the custom factory should be registered.
         *  Defaults to {@link Factory._defaultCategoryName} ("defaultCategory").
         */
        public static registerCustom<T extends IFactoryProduct, U extends IFactory>(
            objType: new () => T,
            factoryType: new ( objTypeDef: new () => T ) => U,
            type: string,
            category: string = Factory._defaultCategoryName
        ): void {

            if ( Factory._factories[category] === undefined ) {
                Factory._factories[category] = {};
            }

            if ( Utilities.exists( Factory._factories[category][type] ) ) {
                Diagnostics.error( `Factory already registered for type '${type}' in category '${category}'.` );
            }

            Factory._factories[category][type] = new factoryType( objType ) as U;
        }

        /**
         * Creates an instance of the specified type using the provided parameters.
         * @param type The string representation of the type of object to be created.
         * @param params Optional parameters to be applied to the created object.
         * @param category (Optional) The category under which to search for the factory which will create the product.
         *  Defaults to {@link Factory._defaultCategoryName} ("defaultCategory").
         */
        public static create<T extends IFactoryProduct>(
            type: string,
            params?: any,
            category: string = Factory._defaultCategoryName
        ): T {
            if ( Factory._factories[category] === undefined ) {
                Factory._factories[category] = {};
            }

            const factory = this._factories[category][type];
            if ( Utilities.exists( factory ) ) {
                let inst = factory.createInstance();
                inst.applyParams( params );
                return inst as T;
            } else {
                Diagnostics.error( `Unable to find factory for type '${type}' in category '${category}'.` );
                return undefined;
            }
        }
    }
}