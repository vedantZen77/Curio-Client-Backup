/// <reference path="audioEnums.ts" />

module Zen {

    /**
     * Represents a single executable action that performs audio operations. These are tied to certain message codes within the configuration of audio
     * sources, such that the tied actions are executed when that message is received. Actions can cause sounds to play, fade, pause, resume, stop, etc.
     */
    export class AudioAction {

        private static readonly DEFAULT_OPTIONS: IAudioActionOptions = {
            autoPlayOnLoad: false,
            chance: 1,
            delay: 0,
            duration: 0,
            loop: false,
            requiredPlayStatus: AudioPlayCondition.ALWAYS,
            stopOnEnd: false,
            toVolume: 0,
            volume: 1
        };

        /**
         * The name that this action can be referenced by
         */
        public readonly name: string;

        /**
         * The performable action that this action represents (play, fade, stop, etc.)
         */
        public readonly action: AudioActionType;

        /**
         * The name of the clip this action should execute on (what to play, fade, stop, etc.)
         */
        public readonly clip: string;

        /**
         * The name of the grab bag this action's clips should randomly be grabbed from
         */
        public readonly grabBag: string;

        /**
         * The category within which this action should take place.
         */
        public readonly category: string;

        /**
         * Any other params which are not required for all action types. This includes things like volume for play 
         * requests and the to and from volumes for fade requests.
         */
        public readonly options: IAudioActionOptions;

        /**
         * Actions that should be executed along with this action. Execution only goes one level deep to prevent 
         * recursion (i.e. if an action is executed, its child actions will be executed but not their child actions)
         */
        public readonly childActions: string[];

        /**
         * The conditions that need to pass for this action to be executed. Anything handling an action should call action.conditions.evaluate(context)
         * (if there is a context for that sound event) before playing the sound
         */
        public readonly conditions: Conditional;

        /**
         * Creates a new audio action with the given name and config parameters
         * @param name The name that the new action can be referenced by
         * @param actionParams Any extra params that define the action
         */
        public constructor( actionName: string, actionParams: any = {} ) {
            this.name = actionName;

            // Ensure the category for the action was valid.
            if ( Utilities.exists( actionParams.category ) && AudioSystem.categories[actionParams.category] === undefined ) {
                throw new Error( "Action '" + actionName + "' was configured with invalid category '" +
                    actionParams.category + "'. Available categories are " + Object.keys( AudioSystem.categories ) + "." );
            }

            // Set required properities, this will be null/undefined checked after
            const { action, clip, grabBag, category, childEvents, conditions, ...optional } = actionParams;
            this.action = action;
            this.category = category ?? AudioSystem.defaultCategory.name;
            this.clip = clip;
            this.grabBag = grabBag;
            this.childActions = childEvents;
            this.options = {
                ...AudioAction.DEFAULT_OPTIONS,
                ...optional,
            };

            if ( conditions !== undefined ) {
                this.conditions = new Conditional( conditions );
            }
            
            if ( this.action === AudioActionType.FADE ) {
                // If fromVolume and toVolume are not present, assume the volume property is the toVolume target for the fade, if present.
                if ( ( !Utilities.exists( actionParams.fromVolume ) && !Utilities.exists( actionParams.toVolume ) ) 
                    && Utilities.exists( actionParams.volume ) ) {
                    actionParams.toVolume = actionParams.volume;
                    this.options.toVolume = actionParams.volume;
                }

                // If this is a fade action without stopOnEnd specifically configured, set it to true if we're fading to 0 volume.
                if ( !Utilities.exists( optional.stopOnEnd ) && Utilities.exists( optional.toVolume ) && optional.toVolume === 0 ) {
                    this.options.stopOnEnd = true;
                }
            }

            // Print out an error if any of the required action config values weren't provided.
            if ( !Utilities.exists( this.name ) || !Utilities.exists( this.action ) || !Utilities.exists( this.category ) ||
                ( !Utilities.exists( this.clip ) && !Utilities.exists( this.grabBag ) ) ) {
                throw new Error( `Invalid audio action created: ${this.name}. Requires 'name', 'action' type, 'category', and either 'clip' or 'grabBag'.` );
            } else if ( Utilities.exists( this.clip ) && Utilities.exists( this.grabBag ) ) {
                    zenDiagnostics.warn( `Audio action ${this.name} was given both a 'clip' and 'grabBag'. The grab bag will take priority.` );
            }
        }

        /**
         * Creates a duplicate of this audio action configured as if it came from the same raw config as this one
         * @param configOverrides Overrides to apply to the cloned config
         * @returns A clone of this action with the optional overrides applied to the configuration
         */
        public clone( configOverrides: any = {} ): AudioAction {
            return new AudioAction( this.name, {
                ...this.options,
                action: this.action,
                category: this.category,
                childEvents: this.childActions,
                clip: this.clip,
                grabBag: this.grabBag,
                conditions: this.conditions,
                ...configOverrides
            } );
        }
    }
}