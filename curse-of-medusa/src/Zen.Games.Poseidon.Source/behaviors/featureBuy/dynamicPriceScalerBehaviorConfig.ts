// File: d:\Curio\curse-of-medusa\src\Zen.Games.Poseidon.Source\behaviors\featureBuy\dynamicPriceScalerBehaviorConfig.ts

module Game {

    export interface IScaleTier {
        minDigits: number;
        maxDigits: number;
        scaleX?: number;
        scaleY?: number;
        scale: number;
    }

    export class DynamicPriceScalerBehaviorConfig extends Zen.BaseBehaviorConfig {

        public messages: string[] = [];
        public defaultScale: number = 1.0;
        public scaleTiers: IScaleTier[] = [];

        public populateFromJson(jsonConfiguration: any): void {
            super.populateFromJson(jsonConfiguration);

            this.retrieveOptionalFields(jsonConfiguration, ["messages", "defaultScale", "scaleTiers"]);
        }
    }

    // Register the behavior factory
    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory(
            DynamicPriceScalerBehaviorConfig,
            DynamicPriceScalerBehavior,
            "dynamicPriceScaler"
        )
    );
}
