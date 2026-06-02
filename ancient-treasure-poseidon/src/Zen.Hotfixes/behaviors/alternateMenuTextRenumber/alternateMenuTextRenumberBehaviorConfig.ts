module AfricanFire {

    /**
     * Configuration object for SetTextByBetMultiplierBehavior.
     */
    export class AlternateMenuTextRenumberBehaviorConfig extends Zen.BaseBehaviorConfig {
    }

    // Register this factory.
    Zen.BehaviorManager.registerFactory( new Zen.BehaviorFactory(
        AlternateMenuTextRenumberBehaviorConfig,
        AlternateMenuTextRenumberBehavior,
        "alternateMenuTextRenumber"
    ) );
}