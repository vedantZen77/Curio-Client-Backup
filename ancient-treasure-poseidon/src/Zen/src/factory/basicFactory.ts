module Zen {

    /**
     * A basic factory to be used for the creation of most IFactoryProducts.
     */
    export class BasicFactory<T extends IFactoryProduct> implements IFactory {

        private _objType: new () => T;

        /**
         * Creates a new factory for the provided type.
         * @param objType The type of object to be created by this factory.
         */
        public constructor( objType: new () => T ) {
            this._objType = objType;
        }

        /**
         * Creates a new instance of the type associated with this factory.
         */
        public createInstance(): T {
            return new this._objType();
        }
    }
}