module Zen {

    /**
     * A factory used to create PixiGraphicsObjects.
     */
    export class PixiGraphicsObjectFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.GRAPHICS_OBJECT;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): IGraphicsObject {

            // No params required.
            return new PixiGraphicsObject();
        }
    }
}