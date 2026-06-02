module Zen {

    /**
     * Upon receipt of certain messages, changes the child index and/or parent of the owning object.
     */
    export class ChangeParentingOnMessageBehavior extends BaseBehavior {

        /** Casted config reference. */
        protected _config: ChangeParentingOnMessageBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ChangeParentingOnMessageBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            if ( !( owner instanceof GameObject ) ) {
                throw new InvalidAttachmentError( this, Zen.GameObject );
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            for ( const entry of this._config.entries ) {
                this.subscribeAll( entry.triggerMessages, this.trigger.bind( this, entry ) );
            }
        }

        /**
         * Triggers the behavior of this component.
         * @param entry The entry from the config associated with this trigger.
         */
        public trigger( entry: IChangeParentingOnMessageEntry ): boolean {
            if ( Zen.Utilities.exists( entry.parent ) ) {
                const entities = Zen.Entities.names[entry.parent];

                Zen.assert( entities !== undefined, `ChangeParentingOnMessageBehavior: "${this.name}" unable to find parent: "${entry.parent}"` );

                // Attach to the first game object entity discovered with this name.
                for ( const entity of entities ) {
                  if (!(entity instanceof Zen.GameObject)) {
                    continue;
                  }

                  // Only reparent if the object is not already a child of the target parent
                  const currentParent = this.owningGameObject.getParent();
                  if (currentParent !== entity) {
                    entity.addChild(this.owningGameObject);
                  }
                //   entity.addChild(this.owningGameObject);
                  break;
                }
            }

            if ( Zen.Utilities.exists( entry.index ) ) {

                // Reassign the index within the bounds of the number of children on the resulting parent.
                const parent = this.owningGameObject.getParent();
                const newIndex: number = Zen.NumberUtilities.clamp( entry.index, 0, parent.children.length - 1 );
                parent.setChildIndex( this.owningGameObject, newIndex );
            }

            return true;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ChangeParentingOnMessageBehavior( this._config );
        }
    }
}