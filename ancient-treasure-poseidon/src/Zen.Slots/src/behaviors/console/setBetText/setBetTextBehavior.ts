module Zen.Console {

    /**
     * Increases the coin size on the data model.
     */
    export class SetBetTextBehavior extends TriggerOnMessageBehavior {

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor(config: SetBetTextBehaviorConfig) {
            super(config);
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner 
         * @param components 
         * @param behaviors 
         * @param other 
         */
        public initialize(owner: IComponent, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any): void {
            super.initialize(owner as any, components, behaviors, other);
            this.trigger({});
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger(userData: any): void {

            // let data: Zen.Slots.IBetData = Zen.DataManager.getValue(Zen.Slots.BetData.BET_SIZE);
            let data: Zen.Slots.IBetData = Zen.DataManager.getValue(Zen.Slots.BetData.CURRENT_BET);
            let label: UILabel = this.owner as UILabel;
            label.text = (data as any).naturalBetSize;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): IBehavior {
            return new SetBetTextBehavior(this._config as SetBetTextBehaviorConfig);
        }
    }
}