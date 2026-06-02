/// <reference path="../../math/tweens/tween.ts" />

module Zen {

    /**
     * The data shape of the messages field in the TweenOnMessageBehavior.
     */
    export interface ITweenOnMessageBehaviorMessages {

        /** Starts playing the tween from the beginning of its timeline. */
        start?: string[];

        /** Starts playing the tween from the end of its timeline */
        reverse?: string[];

        /** Skips the tween to its end. */
        skip?: string[];

        /** Hard stops the tween when triggered, destroying it. */
        destroy?: string[];

        /** Let's the tween finish its current loop and then stops it from continuing to loop. */
        stopLoop?: string[];

        /** Pauses the tween at its current position. */
        interrupt?: string[];

        /** Messages to post when any configured tweens have completed. */
        onTweenComplete: Zen.IMessagePackage[];

        /** Messages to post when all configured tweens have completed. */
        onAllTweensComplete: Zen.IMessagePackage[];
    }

    /**
     * Represents each possible entry in {@link TweenOnMessageBehaviorConfig.tweenEntries}. Each entry contains
     * an array of tween configs and a mapping of {@link TweenTriggerAction} to the messages that trigger that action.
     * 
     * If a {@link TweenOnMessageBehaviorConfig} doesn't have any tween entries configured, it will instead try
     * to parse the entirety of its config as a singular tween entry to maintain backwards compatibility.
     */
    export class TweenOnMessageBehaviorEntry extends BaseConfig implements IDestroyable {

        /**
         * The default options for a tween configured for a `TweenOnMessageBehaviorEntry`.
         */
        public static readonly DEFAULT_OPTIONS: ITweenOptions = {
            ...Tween.DEFAULT_OPTIONS,
            autoRun: false,
            persist: true
        };

        /**
         * The number of tweens still running from this entry.
         */
        private _numberRunningTweens: number;

        /**
         * The tween configs parsed from the configuration this entry was stood up with.
         * These are converted into actual tweens upon initialization.
         */
        protected _tweenConfigs: TweenConfig[] = [];

        /**
         * A mapping of tween triggers and their associated messages, which either trigger tweens or send output messages depending on the entry.
         */
        public messages: ITweenOnMessageBehaviorMessages = {
            start: [],
            reverse: [],
            skip: [],
            destroy: [],
            stopLoop: [],
            interrupt: [],
            onTweenComplete: undefined,
            onAllTweensComplete: []
        };

        /**
         * The tween configuration(s) this object will create and which will be triggered based on the above configured messages.
         */
        public tweens: Tween[] = [];

        /**
         * (Optional) Trigger conditions that must be met for any tweens to be triggered.
         */
        public triggerConditions: Zen.Conditional;

        /**
         * Stands up a new entry.
         * @param jsonConfiguration The configuration to initially populate from.
         */
        public constructor( jsonConfiguration: ITweenOnMessageBehaviorEntry ) {
            super();
            this.populateFromJson( jsonConfiguration );
        }

        /**
         * Unloads resoures held by this entry.
         */
        public destroy(): void {
            this.messages = undefined;

            if ( this.triggerConditions !== undefined ) {
                this.triggerConditions.destroy();
                this.triggerConditions = undefined;
            }

            // Instead of completely destroying running tweens, make them not persist so that they'll
            // clean themselves up once complete, as they are now orphaned.
            for ( const tween of this.tweens ) {
                if ( tween.isDestroyed ) {
                    continue;
                }

                if ( tween.options.paused ) {
                    tween.destroy();
                } else {
                    tween.options.persist = false;
                }
            }

            this._tweenConfigs = undefined;
            this.tweens = undefined;
        }

        /**
         * Initializes the entry, making it set up its tweens.
         * @param targetObject The object this entry's tweens should target. These entries are generally managed by a {@link TweenOnMessageBehavior},
         *  so this will generally be the owning game entity of an instance of that behavior.
         */
        public initialize( targetObject: any ): void {
            for ( const tweenConfig of this._tweenConfigs ) {

                // Register the tween from our parsed configuration.
                // Always give the tween a completion event, but only send a package if one is configured.
                this.tweens.push(
                    Tween.fromJson( targetObject, tweenConfig )
                        .onComplete( this.onTweenComplete.bind( this ), [this.messages.onTweenComplete] )
                );
            }
        }

        /**
         * Populates this entry from the given configuration.
         * @param jsonConfiguration The configuration to populate from.
         */
        public populateFromJson( jsonConfiguration: ITweenOnMessageBehaviorEntry ): void {

            this.verifyRequiredFields( jsonConfiguration, ["messages", "tweens"] );

            if ( Zen.Utilities.exists( jsonConfiguration.messages ) ) {
                this.messages = jsonConfiguration.messages;
            } else {
                throw new Zen.MissingConfigFieldError( this, "TweenOnMessageBehaviorEntry", "'messages'", "options are: " +
                    JSON.stringify( TweenTriggerAction ) );
            }

            this.messages.onTweenComplete = Zen.MessagePackage.fromJsonArray( this.messages.onTweenComplete );
            this.messages.onAllTweensComplete = Zen.MessagePackage.fromJsonArray( this.messages.onAllTweensComplete );

            // If tweens are configured as an array, parse them normally.
            if ( Array.isArray( jsonConfiguration.tweens ) ) {
                for ( const rawTweenConfig of jsonConfiguration.tweens ) {
                    this._tweenConfigs.push( this.parseTweenConfig( rawTweenConfig ) );
                }
            } else {

                // Otherwise, assume they're configured as a dictionary indexed by name.
                // Tweens don't actually have names but we allow for this config structure for the sake of template behavior instances.
                for ( const tweenName of Object.keys( jsonConfiguration.tweens ) ) {
                    this._tweenConfigs.push( this.parseTweenConfig( jsonConfiguration.tweens[tweenName] ) );
                }
            }

            // Auto-register tweens to post the onTweenComplete messages.
            if ( this.messages.onTweenComplete.length > 0 ) {
                for ( const tween of this.tweens ) {
                    tween.options.onComplete = Zen.Message.postPackages.bind( Zen.Message, this.messages.onTweenComplete );
                }
            }

            if ( jsonConfiguration.triggerConditions !== undefined ) {
                this.triggerConditions = new Zen.Conditional( jsonConfiguration.triggerConditions );
            }
        }

        /**
         * Triggers the entry, causing all of its tweens to run with the specified trigger action.
         * @param triggerAction The action to trigger each tween with.
         * @param triggerContext The context that caused this trigger to occur.
         */
        public trigger( triggerAction: TweenTriggerAction, triggerContext?: any ): void {
            if ( this.triggerConditions !== undefined && !this.triggerConditions.evaluate( triggerContext ) ) {
                return;
            }

            for ( const tween of this.tweens ) {
                tween.applyTriggerAction( triggerAction );
            }

            // Save the count of tweens we just triggered.
            this._numberRunningTweens = this.tweens.length;
        }

        /**
         * Handles the completion of a tween.
         * @param messagePackages The packages to post on completion.
         */
        private onTweenComplete( messagePackages: IMessagePackage[] ): void {

            // Post any potentially passed completion messages.
            Zen.Message.postPackages( messagePackages, this );

            // Count down the running tweens and complete all if we're done.
            this._numberRunningTweens--;
            if ( this._numberRunningTweens <= 0 ) {
                Zen.Message.postPackages( this.messages?.onAllTweensComplete );
            }
        }

        /**
         * Parses the raw tween config into an actual one with some settings forcibly set based on the behavior's needs.
         * @param rawTweenConfig The raw config.
         * @returns The parsed config with some fields set or modified as needed (persist, autoRun, etc.)
         */
        private parseTweenConfig( rawTweenConfig: ITweenConfig ): TweenConfig {
            return new TweenConfig( rawTweenConfig, TweenOnMessageBehaviorEntry.DEFAULT_OPTIONS );
        }
    }
}