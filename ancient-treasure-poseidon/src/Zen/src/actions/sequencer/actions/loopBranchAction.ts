module Zen {

    /**
     * An action which causes a target action queue branch to be executed multiple times. The amount of execution can be a hard coded number
     * or reference to a numeric field in the sequencer's context (provided via loopCount). Alternatively, a loopedField can be provided
     * which references an array field and the branch will be executed for each element in the array. 
     * 
     * Regardless of loop type, the current loop element (the iteration number for numeric loops or the current element for array loops) will
     * be stored in the loopElementStorageField in the sequencer's context.
     */
    export class LoopBranchAction extends YieldingAction {

        private _currentLoopIndex: number = 0;
        private _maxIterations: number;
        private _sequencer: IActionSequencer;
        private _targetArray: any[];

        /**
         * The options object specifying how to handle the looping of the target branch.
         */
        private _loopOptions: {

            /**
             * The branch which should be looped.
             */
            branch: string;

            /**
             * The field within the linked sequencer's context where the looped element should be stored for each branch. Optional, and
             * if not specified no value will be stored on each branch iteration.
             */
            loopElementStorageField?: string;

            /**
             * The field within the linked sequencer's context which should be looped. Must be an array. This is optional if loopCount is
             * provided, but if both this and loopCount are provided this will take priority.
             */
            loopedField?: string;

            /**
             * The amount of times to loop the branch. Optional if loopedField is provided but if both are provided loopedField takes
             * priority. Will be used as a fallback if loopedField is undefined and this is set.
             */
            loopCount?: string | number;
        };

        /**
         * Stands up a new message branch action.
         * @param branch The branch which should be looped.
         * @param loopElementStorageField The field within the linked sequencer's context where the looped element should be stored for each branch.
         * @param loopedField The field within the linked sequencer's context which should be looped. Must be an array. Optional if loopCount is provided 
         * but if both are provided it takes priority.
         * @param loopCount 
         */
        public constructor( sequencer: IActionSequencer, branch: string, loopElementStorageField?: string, loopedField?: string, loopCount?: string | number ) {
            super();
            if ( sequencer === undefined ) {
                throw new Error( "LoopBranchAction for branch " + branch + " failed to instantiate because its sequencer reference is undefined. " +
                    "Action sequencers should insert references themselves into their action's configs." );
            }

            this._sequencer = sequencer;
            this._loopOptions = {
                branch,
                loopCount,
                loopElementStorageField,
                loopedField,
            };
        }

        /**
         * Generates an instance of this action type from an action configuration.
         * @param json The action config for this action type.
         * @param linkingObject The context from which linking should occur if this action requires it.
         * @returns The generated action.
         */
        public static fromJson( json: any, linkingObject?: IGameObject ): LoopBranchAction {
            return new LoopBranchAction( json.sequencer, json.branch, json.loopElementStorageField, json.loopedField, json.loopCount );
        }

        /**
         * Executes this action, posting the executeMessage. This action completes when receiving one of the branch message codes 
         * (the keys in our branches dictionary).
         */
        public execute(): void {

            // Update the options config to replace strings at execution time.
            ObjectUtilities.replaceComplexStrings( this._loopOptions, this._sequencer.contexts );

            // Determine if we're looping an array and if so, store a reference to it.
            if ( this._loopOptions.loopedField !== undefined ) {

                // If the looped field is already an array somehow, just use it as the reference.
                // This can happen if a replacement token was used to set it to an array via the above complex string replacement call.
                if ( Array.isArray( this._loopOptions.loopedField ) ) {
                    this._targetArray = ArrayUtilities.clone( this._loopOptions.loopedField );

                    // Otherwise, assume the field is a reference to a context field and dig for it.
                } else {
                    const targetArray = ObjectUtilities.getDeep( this._sequencer.contexts, this._loopOptions.loopedField );
                    if ( Array.isArray( targetArray ) ) {
                        this._targetArray = targetArray;
                    }
                }
            }

            // Set max iterations based on if a target array was determined.
            if ( this._targetArray !== undefined ) {
                this._maxIterations = this._targetArray.length;
            } else {
                this._maxIterations = this._loopOptions.loopCount as number;
            }

            // If a target array wasn't found, ensure the loop count properly parsed to a number, and otherwise fail out.
            if ( this._targetArray === undefined && typeof this._loopOptions.loopCount !== "number" ) {
                throw new Error( "LoopBranchAction with options " + this._loopOptions + " failed to find its target array and has an invalid " +
                    "fallback loopCount of " + this._loopOptions.loopCount );
            }

            this.proceed();
        }

        /**
         * Proceeds execution of this action. This will store the current loop-element in the sequencer's context and perform a single
         * branch call, or complete if all branch executions have been completed.
         */
        public proceed(): void {

            let valueToStore;

            // Determine the value to store based on if we're targeting an array.
            if ( this._targetArray !== undefined ) {
                valueToStore = this._targetArray[this._currentLoopIndex];
            } else {
                valueToStore = this._currentLoopIndex;
            }

            // If we haven't reached the max iteration count yet, store the value if a storage field was specified then iterate and branch.
            if ( this._currentLoopIndex < this._maxIterations ) {
                if ( this._loopOptions.loopElementStorageField !== undefined ) {
                    ObjectUtilities.setDeep( this._sequencer.contexts, this._loopOptions.loopElementStorageField, valueToStore );
                }
                ++this._currentLoopIndex;
                this._sequencer.onBranch( this._loopOptions.branch );
            } else {
                this.complete();
            }
        }
    }

    ActionManager.registerFactory( LoopBranchAction.fromJson, "loopBranch" );
}