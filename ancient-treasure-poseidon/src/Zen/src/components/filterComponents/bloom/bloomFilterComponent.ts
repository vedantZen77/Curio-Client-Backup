module Zen {

    /**
     * Bloom filter component.
     */
    export class BloomFilterComponent extends BaseFilterComponent {

        /**
         * Creates a new Bloom filter component.
         * @param config The configuration for this component.
         */
        public constructor( config: BloomFilterComponentConfig ) {
            super( config );
            this._filter = RenderManager.createAdapterObject<IFilter>( AdapterObjectType.FILTER_BLOOM, config );
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): BloomFilterComponent {
            let cloneObj = new BloomFilterComponent( this._config as BloomFilterComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }
    }
}