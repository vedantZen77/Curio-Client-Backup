/// <reference path="../../sprite/spriteComponent.ts" />

module Zen {

    /**
     * Glow filter component.
     */
    export class GlowFilterComponent extends BaseFilterComponent {

        /**
         * Creates a new glow filter component.
         * @param config The configuration for this component.
         */
        public constructor( config: GlowFilterComponentConfig ) {
            super( config );

            this._filter = RenderManager.createAdapterObject<IFilter>( AdapterObjectType.FILTER_GLOW, config );
        }

        /**
         * Clones this component, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): GlowFilterComponent {
            let cloneObj = new GlowFilterComponent( this._config as GlowFilterComponentConfig );
            cloneObj.cloneFrom( this );
            return cloneObj;
        }
    }
}
