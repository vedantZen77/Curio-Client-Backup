module Game {

    /**
     * Skips the feature summary countup when Space or Enter is pressed.
     */
    export class FeatureSummaryCountupSkipBehaviorConfig extends Zen.BaseBehaviorConfig {
    }

    export class FeatureSummaryCountupSkipBehavior extends Zen.BaseBehavior {

        private static readonly SPACE_KEY: number = 32;
        private static readonly ENTER_KEY: number = 13;

        public constructor( config: FeatureSummaryCountupSkipBehaviorConfig ) {
            super( config );
        }

        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );
            this.subscribe( Zen.SystemMessage.KEY_DOWN, this.onKeyDown.bind( this ) );
        }

        public destroy(): void {
            super.destroy();
        }

        public clone(): Zen.IBehavior {
            return new FeatureSummaryCountupSkipBehavior( this._config as FeatureSummaryCountupSkipBehaviorConfig );
        }

        private onKeyDown( message: Zen.IMessage ): boolean {
            const event = message.parcel as KeyboardEvent;
            if ( !event ) {
                return false;
            }

            const keyCode = event.keyCode;
            if ( keyCode !== FeatureSummaryCountupSkipBehavior.SPACE_KEY &&
                keyCode !== FeatureSummaryCountupSkipBehavior.ENTER_KEY ) {
                return false;
            }

            const countupActive = Zen.DataManager.getValue<boolean>( Zen.Slots.WinPresentationData.COUNT_UP_ACTIVE );
            if ( !countupActive ) {
                return false;
            }

            event.preventDefault?.();
            event.stopPropagation?.();

            // Mirror mouse/tap behavior: only post WIN_PRESENTATION_USER_INTERRUPT.
            // BaseWinPresentationContainer listens for this and posts COUNT_UP_INTERRUPTED
            // when a countup is active, so both keyboard and mouse paths behave identically.
            Zen.Message.postPriority( Zen.Slots.WinPresentationMessage.WIN_PRESENTATION_USER_INTERRUPT );
            return true;
        }
    }

    Zen.BehaviorManager.registerFactory(
        new Zen.BehaviorFactory( FeatureSummaryCountupSkipBehaviorConfig, FeatureSummaryCountupSkipBehavior, "featureSummaryCountupSkip" )
    );
}

