module Zen {

    /**
     * A factory used to create PixiSpineEventHandlers.
     */
    export class PixiSpineEventHandlerFactory implements IAdapterFactory {

        /**
         * The type name for this factory.
         */
        public get typeName(): string {
            return AdapterObjectType.SPINE_EVENT_HANDLER;
        }

        /**
         * Constructs an adapter object using the provided parameters.
         * @param params The parameters to be used in construction.
         */
        public construct( ...params: any[] ): ISpineEventHandler {

            // Confirm params are correct.
            if ( Utilities.exists( params ) && params.length >= 1 ) {
                let component = params[0] as Zen.SpineAnimationComponent;
                return new PixiSpineEventHandler( component );
            } else {
                throw new Error( "PixiSpineEventHandlerFactory::Construct Expects [animation:SpineAnimationComponent] in parameters." );
            }
        }
    }
}