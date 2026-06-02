/// <reference path="../triggerOnMessage/triggerOnMessageBehavior.ts" />

module Zen {

    /**
     * Performs text replacement on the entity this behavior is attached when the message(s) specified in
     * its config are received.
     */
    export class ReplaceTextOnMessageBehavior extends TriggerOnMessageBehavior {

        private _behaviorNames: string[] = [];
        private _triggeredBehaviors: IBehavior[] = [];
        private _stringPropertyNames: string[] = [];
        private _originalValues: Zen.Dictionary<string> = {};

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: ReplaceTextOnMessageBehaviorConfig ) {
            super( config );

            this._behaviorNames = config.triggeredBehaviors.slice();
            this._stringPropertyNames = config.stringPropertyNames.slice();
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            super.destroy();

            for ( let b of this._triggeredBehaviors ) {
                b.destroy();
            }
            this._triggeredBehaviors.length = 0;
            this._behaviorNames.length = 0;
            this._stringPropertyNames.length = 0;
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // Save off the original value of each property. This is what will be replaced against in the future.
            for ( let s of this._stringPropertyNames ) {
                this._originalValues[s] = this.owner[s];
            }

            for ( let b of this._behaviorNames ) {
                let behavior = behaviors[b].clone();
                behavior.initialize( owner, components, behaviors );
                this._triggeredBehaviors.push( behavior );
            }
        }

        /**
         * Triggers the behavior of this component. (sets the visibility of this object's owner). Called by super.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {

            let replaceCodes = userData as Zen.Dictionary<string>;

            // Replace using the original value.
            this.doReplacement( replaceCodes, true );

            // Trigger linked behaviors.
            for ( let b of this._triggeredBehaviors ) {
                b.trigger( userData );
            }

            // Replace once more using the localized value.
            this.doReplacement( replaceCodes, false );
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new ReplaceTextOnMessageBehavior( this._config as ReplaceTextOnMessageBehaviorConfig );
        }

        private doReplacement( replaceCodes: Zen.Dictionary<string>, useOriginal: boolean ): void {
            for ( let stringPropertyName of this._stringPropertyNames ) {

                // Ensure a configured property exists
                if ( !( stringPropertyName in this.owner ) ) {
                    throw new Error( "Cannot link ReplaceTextOnMessageBehavior to component " + 
                                     this.owner.name + " because this owner lacks a text property " + stringPropertyName );
                }

                let stringValue = useOriginal ? this._originalValues[stringPropertyName] : this.owner[stringPropertyName];

                // NOTE: The userData will be the message parcel. In this case, it is expected to be a dictionary of replaceCode:value.
                // It then triggers linked behaviours afterward.

                for ( let code in replaceCodes ) {
                    if ( replaceCodes.hasOwnProperty( code ) ) {
                        let value = replaceCodes[code];
                        stringValue = stringValue.replace( "${" + code + "}", value );
                    }
                }

                this.owner[stringPropertyName] = stringValue;
            }
        }
    }
}