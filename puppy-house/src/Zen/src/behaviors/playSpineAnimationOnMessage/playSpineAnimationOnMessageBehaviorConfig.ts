module Zen {
    export class PlaySpineAnimationOnMessageBehaviorConfig extends BaseBehaviorConfig {
        public messages: string[] = [];
        public conditions: IConditionalDefinition;
        public animationName: string;
        public loop: boolean = false;

        public populateFromJson(jsonConfiguration: any): void {
            super.populateFromJson(jsonConfiguration);

            if (jsonConfiguration.messages) {
                this.messages = jsonConfiguration.messages;
            }

            if (jsonConfiguration.conditions) {
                this.conditions = jsonConfiguration.conditions;
            }

            if (jsonConfiguration.animationName) {
                this.animationName = jsonConfiguration.animationName;
            }

            if (jsonConfiguration.loop !== undefined) {
                this.loop = jsonConfiguration.loop;
            }
        }
    }
}
