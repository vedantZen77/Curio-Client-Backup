module Zen {

    /**
     * Blur filter component
     */
    export class BlurFilterComponent extends BaseFilterComponent {

        /**
         * Creates a new Blur filter component.
         * @param config The configuration for this component.
         */
        public constructor( config: BlurFilterComponentConfig ) {
            super( config );

            this._filter = RenderManager.createAdapterObject<IFilter>( AdapterObjectType.FILTER_BLUR, config );
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): BlurFilterComponent {
            let cloneObj = new BlurFilterComponent( this._config as BlurFilterComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }
    }
}