module Zen {

    /**
     * Reacts to configured messages by triggering actions on configured tweens.
     */
    export class TweenOnMessageBehavior extends Zen.BaseBehavior {

        /**
         * Casted config reference.
         */
        protected _config: TweenOnMessageBehaviorConfig;

        /**
         * The global trigger conditions that must run for any tween entry to be triggered.
         */
        protected _triggerConditions: Zen.Conditional;

        /**
         * The tween entries as retrieved from the config.
         */
        protected _tweenEntries: TweenOnMessageBehaviorEntry[];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: TweenOnMessageBehaviorConfig ) {
            super( config );
            this._tweenEntries = [];
            for ( const tweenEntryConfig of config.tweenEntries ) {
                this._tweenEntries.push( new TweenOnMessageBehaviorEntry( tweenEntryConfig ) );
            }

            /** 
             * If the config is flattened, we don't want to doubly parse these conditionals such that they are treated
             * as both the behavior-wide global conditions as well as the conditions for our singlar entry.
             * 
             * Only parse top-level behavior-wide conditions if the config was in the flattened format, to avoid
             * parsing and evaluating these conditions twice.
             */
            if ( !this._config.isFlattenedConfig ) {
                this._triggerConditions = new Zen.Conditional( config.triggerConditions );
            }
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            if ( this._triggerConditions !== undefined ) {
                this._triggerConditions.destroy();
                this._triggerConditions = undefined;
            }

            for ( const tweenEntry of this._tweenEntries ) {
                tweenEntry.destroy();
            }

            this._tweenEntries = undefined;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner as any, components, behaviors, other );

            for ( const tweenEntry of this._tweenEntries ) {
                tweenEntry.initialize( owner );
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Register each action entry's messages.
            for ( const tweenEntry of this._tweenEntries ) {
                this.registerTweenEntrySubscriptions( tweenEntry );
            }
        }

        /**
         * Triggers the behavior of this component, running the trigger action on either all entries or the specified one.
         * @param triggerAction The user data which can be passed along with the trigger event.
         * @param tweenEntry (Optional) The tween entry to trigger. If not provided, all entries will have the trigger action applied.
         * @param message (Optional) The message which triggered this trigger. May not exist.
         */
        public trigger( triggerAction: TweenTriggerAction, tweenEntry?: TweenOnMessageBehaviorEntry, message?: IMessage ): boolean {
            if ( this._triggerConditions !== undefined && !this._triggerConditions.evaluate( message.parcel ) ) {
                return false;
            }

            if ( this._config.clearTweensOnTrigger ) {
                Zen.TweenManager.removeTweensForObject( this.owner );
            }

            // If the trigger was passed a specific entry to run, trigger only that one.
            if ( tweenEntry !== undefined ) {
                tweenEntry.trigger( triggerAction, message?.parcel );
            } else {

                // Otherwise, trigger all entries.
                for ( const entry of this._tweenEntries ) {
                    entry.trigger( triggerAction, message?.parcel );
                }
            }

            if ( this._config.destroyAfterTrigger ) {
                this.destroy();
            }

            return true;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new TweenOnMessageBehavior( this._config );
        }

        /**
         * Registers subscriptions for all messages within the given tween entry.
         * @param tweenEntry The entry whose subscriptions should be registered.
         */
        private registerTweenEntrySubscriptions( tweenEntry: TweenOnMessageBehaviorEntry ): void {

            for ( const triggerActionKey of Object.keys( TweenTriggerAction ) ) {
                const triggerAction = TweenTriggerAction[triggerActionKey];

                if ( !tweenEntry.messages.hasOwnProperty( triggerAction ) ) {
                    continue;
                }

                this.subscribeAll( tweenEntry.messages[triggerAction], this.trigger.bind( this, triggerAction, tweenEntry ) );
            }
        }
    }
}