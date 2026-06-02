module Zen.Slots {

    /** Contains state data about a particular transit profile */
    interface ITransitProfileData {

        /** The time, in "time units", at which the next tranit symbol can be spawned */
        timeNextSymbolIsAllowed: number;

        /**
         * The sequence of symbols (may be an actual reel from the math, or configured in the behavior json),
         * from which the transiting symbols are drawn from
         */
        symbolSequence: string[];

        /** The index within the symbol sequence that the next spawned symbol will be drawn from */
        nextIndexWithinSymbolSequence: number;
    }

    /** Contains an index and a weight, used for randomly choosing among multiple weighted indices */
    export interface ISymbolSequenceIndexAndWeight extends IWeightedElement {

        /** The index */
        index: number;

        /** The weight */
        weight: number;
    }

    /** A behavior that periodically spawns symbol transit animators to transit random symbols within the symbol matrix. */
    export class TransitSymbolsBehavior extends BaseBehavior {

        /** Used to ensure each animator has a unique name */
        private _nextAnimatorIndex = 0;

        /** The time, in "time units" (configurable), since the behavior started, via one of the `messagesToStart` */
        private _timeUnitsSinceStart: number;

        /** The time, in "time units" (configurable), since the behavior started tapering, via one of the `messagesToTaper` */
        private _timeUnitsSinceTaper: number;

        /** Whether the behavior is currently active.  Turns on when started, turns off when stopped */
        private _active = false;

        /** Holds current state data about each of the transit profiles */
        private _transitProfileData: Dictionary<ITransitProfileData>;

        /** Current timings */
        private _timings: TransitSymbolsTimingConfig;

        /** Casted config. */
        protected _config: TransitSymbolsBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: TransitSymbolsBehaviorConfig ) {
            super( config );
            this._config = config;
        }

        /** Clones this behavior, standing it up with a fresh instance of it using the same configuration. */
        public clone(): TransitSymbolsBehavior {
            return new TransitSymbolsBehavior( this._config );
        }

        /** Performs operations required before the first update on this behavior. */
        public preupdate(): void {
            super.preupdate();

            this.subscribeAll( this._config.messagesToAcquireTimings, this.onAcquireTimings.bind( this ) );
            this.subscribeAll( this._config.messagesToStart, this.onStart.bind( this ) );
            this.subscribeAll( this._config.messagesToTaper, this.onTaper.bind( this ) );
            this.subscribeAll( this._config.messagesToStop, this.onStop.bind( this ) );
            this.subscribeAll( this._config.messagesToResetSymbolSequences, this.onResetSymbolSequences.bind( this ) );
        }

        /**
         * Performs update routines on this behavior.
         * @param deltaTime The delta time in milliseconds since the last frame.
         */
        public update( deltaTime: number ): void {

            if ( this._active ) {

                // Update the timers
                if ( Utilities.exists( this._timeUnitsSinceStart ) ) {
                    this._timeUnitsSinceStart += ( deltaTime / this._timings.timeUnitSize );
                }
                if ( Utilities.exists( this._timeUnitsSinceTaper ) ) {
                    this._timeUnitsSinceTaper += ( deltaTime / this._timings.timeUnitSize );
                }

                // For each transit profile...
                for ( let transitProfile of Object.keys( this._transitProfileData ) ) {

                    // Attempt to generate an array of symbol(s)
                    let symbolNames = this.getSymbolsReadyToSpawn( transitProfile );

                    // If symbol(s) are ready to spawn...
                    if ( symbolNames.length > 0 ) {

                        // Create the stack of transit animators
                        this.createTransitAnimatorStack( transitProfile, symbolNames );

                        // Calculate when the next transit symbol can spawn for this cell, based on the length of the stack just created
                        this._transitProfileData[transitProfile].timeNextSymbolIsAllowed =
                            this._timeUnitsSinceStart + this._timings.delayBetweenTransitsForStackSize[symbolNames.length].getRandomNumber();
                    }
                }
            }
        }

        /**
         * Returns a possibly-adjusted symbol sequence.
         * Default behavior is to return the symbol sequence unchanged.
         * Derived classes can override this for custom behavior.
         * @param transitProfile The transit profile.
         * @param symbolSequence The selected symbol sequence prior to custom adjustments.
         * @returns The symbol sequence after any custom adjustments.
         */
        protected getCustomAdjustedSymbolSequence( transitProfile: string, symbolSequence: string[] ): string[] {
            return symbolSequence;
        }

        /**
         * Returns possibly-adjusted symbol sequence index weights.
         * Default behavior is to return the symbol sequence index weights unchanged.
         * Derived classes can override this for custom behavior.
         * @param transitProfile The transit profile.
         * @param symbolSequence The selected symbol sequence prior to custom adjustments.
         * @param symbolSequenceIndexWeights The weights for choosing the starting index within the symbol sequence.
         * @returns The symbol sequence index weights after any custom adjustments.
         */
        protected getCustomAdjustedSymbolSequenceWeights(
            transitProfile: string, symbolSequence: string[], symbolSequenceIndexWeights: ISymbolSequenceIndexAndWeight[] ): ISymbolSequenceIndexAndWeight[] {
            return symbolSequenceIndexWeights;
        }

        /**
         * Returns a possibly-adjusted symbol sequence starting index.
         * Default behavior is to return the symbol sequence starting index unchanged.
         * Derived classes can override this for custom behavior.
         * @param transitProfile The transit profile.
         * @param symbolSequence The selected symbol sequence after any custom adjustments.
         * @param startingIndex The symbol sequence starting index prior to custom adjustments.
         * @returns The symbol sequence starting index after any custom adjustments.
         */
        protected getCustomAdjustedSymbolSequenceStartingIndex( transitProfile: string, symbolSequence: string[], startingIndex: number ): number {
            return startingIndex;
        }

        private onAcquireTimings( msg: Zen.IMessage ) {

            // TODO:Transit: Make this configurable so the code is decoupled from quick spin
            const quickSpin: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.QUICK_SPIN );
            this._timings = this._config.timings[quickSpin ? "quick" : "default"];
            return true;
        }

        private onStart( msg: Zen.IMessage ) {
            this._active = true;
            this._nextAnimatorIndex = 0;
            this._timeUnitsSinceStart = 0.0;
            this._timeUnitsSinceTaper = undefined;

            // Initialize the data for each transit profile
            this._transitProfileData = {};
            for ( let transitProfile of Object.keys( this._timings.initialDelayAfterStartForTransitProfile ) ) {
                this._transitProfileData[transitProfile] = {
                    timeNextSymbolIsAllowed: this._timings.initialDelayAfterStartForTransitProfile[transitProfile].getRandomNumber(),
                    symbolSequence: undefined,
                    nextIndexWithinSymbolSequence: undefined
                };
            }

            return true;
        }

        private onTaper( msg: Zen.IMessage ) {
            this._timeUnitsSinceTaper = 0.0;
            return true;
        }

        private onStop( msg: Zen.IMessage ) {
            this._active = false;
            return true;
        }

        private onResetSymbolSequences( msg: Zen.IMessage ) {

            // Clear out the selected symbol sequences so that they will be reacquired before selecting the next symbol
            for ( let transitProfile of Object.keys( this._transitProfileData ) ) {
                let transitProfileData = this._transitProfileData[transitProfile];
                transitProfileData.symbolSequence = undefined;
                transitProfileData.nextIndexWithinSymbolSequence = undefined;
            }
            return true;
        }

        // Gets a list of the symbols ready to spawn right now
        private getSymbolsReadyToSpawn( transitProfile: string ) {

            // Ensure that the symbol sequence has been acquired for this transit profile
            this.acquireSymbolSequence( transitProfile );

            // Get the number of symbols that should be spawned right now
            let numSymbolsReadyToSpawn = this.getNumSymbolsReadyToSpawn( transitProfile );

            // If no symbols can be spawned, return an empty array
            if ( numSymbolsReadyToSpawn === 0 ) {
                return [];
            }

            let transitProfileData = this._transitProfileData[transitProfile];

            // Get the start and end of the sequence, but don't modulo the end (which will be less, and
            // could be negative) yet, so the loop below works correctly
            let spawnIndexStart = transitProfileData.nextIndexWithinSymbolSequence;
            let spawnIndexEnd = ( spawnIndexStart - ( numSymbolsReadyToSpawn - 1 ) );

            let symbols: string[] = [];
            for ( let spawnIndex = spawnIndexStart; spawnIndex >= spawnIndexEnd; --spawnIndex ) {

                // Get the modulo'd index, wrapping back to the end of the array if negative
                let moduloSpawnIndex = NumberUtilities.mod( spawnIndex, transitProfileData.symbolSequence.length );

                // Add the symbol to the array
                symbols.push( transitProfileData.symbolSequence[moduloSpawnIndex] );
            }

            // Shift the next index by the number of symbols being returned
            transitProfileData.nextIndexWithinSymbolSequence -= numSymbolsReadyToSpawn;

            // Modulo the index in case it wrapped
            transitProfileData.nextIndexWithinSymbolSequence =
                NumberUtilities.mod( transitProfileData.nextIndexWithinSymbolSequence, transitProfileData.symbolSequence.length );

            return symbols;
        }

        private getNumSymbolsReadyToSpawn( transitProfile: string ) {

            // Get the max number of symbols allowed to spawn right now
            let maxSymbols = this.getMaxSymbolsAllowedToSpawn( transitProfile );

            // If none allowed, return 0
            if ( maxSymbols === 0 ) {
                return 0;
            }

            // Ready to spawn at least one symbol, but need to check if it's at the bottom of something that should be a stack

            let transitProfileData = this._transitProfileData[transitProfile];
            for ( let symbolStack of this._config.symbolStacks ) {
                let stackSizeOfSymbol = this.getStackSizeOfSymbol(
                    symbolStack.symbol,
                    transitProfileData.symbolSequence,
                    transitProfileData.nextIndexWithinSymbolSequence );

                // If the symbol matches the stack it's in...
                if ( stackSizeOfSymbol > 0 ) {

                    // If the entire symbol sequence is this symbol...
                    if ( stackSizeOfSymbol === Number.POSITIVE_INFINITY ) {

                        // Return the max stack size
                        return symbolStack.maxStackSize;
                    } else {

                        // Partition the stack into substacks that are within the allowed range, and return the size of the first substack
                        let partitions = NumberUtilities.partitionTotal( stackSizeOfSymbol, symbolStack.minStackSize, symbolStack.maxStackSize );
                        return partitions[0];
                    }
                }
            }

            // Didn't match any configured stacks, so indicate a single symbol should be spawned
            return 1;
        }

        private acquireSymbolSequence( transitProfile: string ) {

            let transitProfileData = this._transitProfileData[transitProfile];

            if ( !Utilities.exists( transitProfileData.symbolSequence ) ) {
                const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
                const reelSet = spinResult.reelState.reelSet;

                // Attempt to get the symbol sequence from a configured override
                for ( let overrideProfile of this._config.overrideSymbolSequenceProfiles ) {
                    if ( overrideProfile.spinResultReelSet === reelSet ) {
                        if ( overrideProfile.transitProfile === transitProfile ) {
                            let overrideProfileName = MathUtilities.selectWeightedElement( overrideProfile.symbolSequenceProfileWeights ).symbolSequenceProfile;
                            transitProfileData.symbolSequence = this._config.symbolSequenceProfiles[overrideProfileName];
                            break;
                        }
                    }
                }

                // If not configured...
                if ( transitProfileData.symbolSequence === undefined ) {

                    // If configured to use the actual reel strips...
                    if ( this._config.useActualReelStripsForSymbolSequencesIfNotOverridden ) {

                        // This format ( {reelSet}_{reelStripId} ) is the standard used by...
                        // ASF: (see ASFReelSetConfiguration.configureFromJSON)
                        // Quantum: (see QuantumSlotTranslator.getReelData)
                        let reelStripId = reelSet + "_" + this._config.transitProfiles[transitProfile].reelStripId;

                        // Attempt to get the symbol sequence from the reel strips
                        const reelStrips = Zen.DataManager.getValue<Zen.Dictionary<string[]>>( Zen.Slots.SlotData.REELS );
                        transitProfileData.symbolSequence = reelStrips[reelStripId];
                    }

                    // If still not acquired, get the default symbol sequence
                    if ( transitProfileData.symbolSequence === undefined ) {
                        transitProfileData.symbolSequence = this._config.symbolSequenceProfiles[this._config.defaultSymbolSequenceProfile];
                    }
                }

                // Make any custom adjustments to the symbol sequence
                transitProfileData.symbolSequence =
                    this.getCustomAdjustedSymbolSequence( transitProfile, transitProfileData.symbolSequence );

                // Get a random starting index for the acquired symbol sequence
                transitProfileData.nextIndexWithinSymbolSequence = this.getRandomStartingIndexWithinSymbolSequence( transitProfile );

                // Make any custom adjustments to the starting index
                transitProfileData.nextIndexWithinSymbolSequence =
                    this.getCustomAdjustedSymbolSequenceStartingIndex(
                        transitProfile,
                        transitProfileData.symbolSequence,
                        transitProfileData.nextIndexWithinSymbolSequence );
            }
        }

        private getRandomStartingIndexWithinSymbolSequence( transitProfile: string ) {
            let weightProfile = this.getWeightProfile( transitProfile );

            // Initialize the array of weights to the default weight for each index
            let symbolSequenceIndexWeights: ISymbolSequenceIndexAndWeight[] = [];
            let symbolSequence = this._transitProfileData[transitProfile].symbolSequence;
            for ( let symbolSequenceIndex = 0; symbolSequenceIndex < symbolSequence.length; ++symbolSequenceIndex ) {
                symbolSequenceIndexWeights.push( { index: symbolSequenceIndex, weight: weightProfile.defaultWeightForSymbolSequenceIndices } );
            }

            // For each subsequence to test...
            for ( let symbolSubsequence of weightProfile.symbolSubsequences ) {

                // For each position in the symbol sequence...
                for ( let sequenceSearchIndex = 0; sequenceSearchIndex < symbolSequence.length; ++sequenceSearchIndex ) {

                    // Determine if the subsequence matches this part of the sequence
                    let doesSubsequenceMatch = true;
                    for ( let subsequenceSearchIndex = 0; subsequenceSearchIndex < symbolSubsequence.symbolSubsequence.length; ++subsequenceSearchIndex ) {
                        let symbolInSequence = symbolSequence[( sequenceSearchIndex + subsequenceSearchIndex ) % symbolSequence.length];
                        let symbolInSubsequence = symbolSubsequence.symbolSubsequence[subsequenceSearchIndex];

                        // If symbol starts with a "!", it's not allowed to match
                        let shouldSymbolMatch = true;
                        if ( symbolInSubsequence.charAt( 0 ) === "!" ) {
                            shouldSymbolMatch = false;
                            symbolInSubsequence = symbolInSubsequence.substr( 1 );
                        }

                        let doesSymbolMatch = ( symbolInSequence === symbolInSubsequence );

                        if ( doesSymbolMatch !== shouldSymbolMatch ) {
                            doesSubsequenceMatch = false;
                            break;
                        }
                    }

                    // If the entire subsequence matches...
                    if ( doesSubsequenceMatch ) {
                        for ( let key of Object.keys( symbolSubsequence.weightDeltasForRelativeSymbolSequenceIndices ) ) {

                            // Adjust the weights of the relative indices as configured
                            let offset = Number( key );
                            let weightDelta = symbolSubsequence.weightDeltasForRelativeSymbolSequenceIndices[offset];
                            let sequenceIndex = NumberUtilities.mod( sequenceSearchIndex + offset, symbolSequence.length );
                            symbolSequenceIndexWeights[sequenceIndex].weight += weightDelta;
                        }
                    }
                }
            }

            // Ensure none of the weights are negative
            for ( let indexAndWeight of symbolSequenceIndexWeights ) {
                indexAndWeight.weight = Math.max( 0, indexAndWeight.weight );
            }

            // Adjust weights if necessary to avoid situations that violate symbol stacking constraints
            for ( let symbolStack of this._config.symbolStacks ) {
                if ( symbolStack.avoidStartingPositionsThatViolateStackSizeRange ) {
                    this.adjustWeightsToAvoidViolatingStackSizeRange( symbolSequenceIndexWeights, symbolSequence, symbolStack );
                }
            }

            symbolSequenceIndexWeights = this.getCustomAdjustedSymbolSequenceWeights( transitProfile, symbolSequence, symbolSequenceIndexWeights );

            // Ensure none of the weights are negative (after custom adjustments)
            // And, as a failsafe, if all of the weights are 0, set the weight of the first symbol to 1
            let hasNonZeroWeight = false;
            for ( let indexAndWeight of symbolSequenceIndexWeights ) {
                indexAndWeight.weight = Math.max( 0, indexAndWeight.weight );
                hasNonZeroWeight = hasNonZeroWeight || ( indexAndWeight.weight > 0 );
            }
            if ( !hasNonZeroWeight ) {
                symbolSequenceIndexWeights[0].weight = 1;
            }

            // Return a random index
            return MathUtilities.selectWeightedElement( symbolSequenceIndexWeights ).index;
        }

        private getStackSizeOfSymbol( symbol: string, symbolSequence: string[], startingIndex: number ) {
            for ( let offset = 0; offset < symbolSequence.length; ++offset ) {
                let index = NumberUtilities.mod( startingIndex - offset, symbolSequence.length );
                if ( symbolSequence[index] !== symbol ) {
                    return offset;
                }
            }

            return Number.POSITIVE_INFINITY;
        }

        private adjustWeightsToAvoidViolatingStackSizeRange(
            symbolSequenceIndexWeights: ISymbolSequenceIndexAndWeight[],
            symbolSequence: string[],
            symbolStack: TransitSymbolsSymbolStackConfig ) {

            let currentlyInStack = false;
            let startStackIndices: number[] = [];
            let stopStackIndices: number[] = [];

            // Get the start and stop indices for each occurrence of a stack of the particular symbol
            for ( let index = symbolSequence.length - 1; index >= 0; --index ) {
                let symbol = symbolSequence[index];

                if ( symbol === symbolStack.symbol ) {
                    if ( !currentlyInStack ) {
                        startStackIndices.push( index );
                        currentlyInStack = true;
                    }
                } else {
                    if ( currentlyInStack ) {
                        stopStackIndices.push( index + 1 );
                        currentlyInStack = false;
                    }
                }
            }

            // If the symbol is at the top and the bottom of the sequence, the first and last
            // stacks need to be treated as a single wrapping stack
            if ( currentlyInStack && startStackIndices[0] === symbolSequence.length - 1 ) {

                // If the sequence is entirely composed of just this symbol...
                if ( startStackIndices.length === 1 ) {

                    // No need to make any weight adjustments, because the sequence is an infinitely
                    // long stack, so any starting position is fine
                    return;
                }

                // Combine the last (top) stack into the first (bottom) stack
                startStackIndices[0] = startStackIndices[startStackIndices.length - 1];

                // This keeps the stop index less than the start index, but stop index could become negative here.
                // This is handled below with mod()
                stopStackIndices[0] -= symbolSequence.length;

                // Remove the last (top) stack since it's been combined into the first (bottom) stack
                startStackIndices.pop();
            }

            // For all the found stacks...
            for ( let stackIndex = 0; stackIndex < startStackIndices.length; ++stackIndex ) {
                let startIndex = startStackIndices[stackIndex];
                let stopIndex = stopStackIndices[stackIndex];

                for ( let sequenceIndex = startIndex; sequenceIndex >= stopIndex; --sequenceIndex ) {
                    let stackSizeIncludingAndAboveThisSequenceIndex = sequenceIndex - stopIndex + 1;

                    // Partition the stack of symbols above and including the potential start index
                    let partitions = NumberUtilities.partitionTotal(
                        stackSizeIncludingAndAboveThisSequenceIndex, symbolStack.minStackSize, symbolStack.maxStackSize );

                    // If the last partition is less than the max stack size, then the symbols could not be
                    // perfectly partitioned into stack sizes between the min and max allowable sizes.
                    if ( partitions[partitions.length - 1] < symbolStack.minStackSize ) {

                        // Set the weight to 0 to prevent starting at an index which forces a violation of the min/max stack size
                        let moduloSequenceIndex = NumberUtilities.mod( sequenceIndex, symbolSequence.length );
                        symbolSequenceIndexWeights[moduloSequenceIndex].weight = 0;
                    }
                }
            }
        }

        private getWeightProfile( transitProfile: string ) {

            const spinResult: Zen.Slots.ISpinResult = Zen.DataManager.getValue( Zen.Slots.SlotData.SPIN_RESULT );
            const reelSet = spinResult.reelState.reelSet;

            // Get the appropriate override weight profile, if one was configured for this reel set and transit profile
            let profileName: string;
            for ( let weightProfile of this._config.overrideWeightProfiles ) {
                if ( weightProfile.spinResultReelSet === reelSet ) {
                    if ( weightProfile.transitProfile === transitProfile ) {
                        profileName = MathUtilities.selectWeightedElement( weightProfile.weightProfileWeights ).weightProfile;
                        break;
                    }
                }
            }

            // Use the default if no override was configured
            profileName = profileName || this._config.defaultWeightProfile;

            // Return the weight profile
            return this._config.weightProfiles[profileName];
        }

        private getMaxSymbolsAllowedToSpawn( transitProfile: string ) {

            let maxSymbols = 0;
            for ( let stackSizeKey of Object.keys( this._timings.delayBetweenTransitsForStackSize ) ) {
                let stackSize = Number( stackSizeKey );
                if ( this.isStackSizeEligible( stackSize, transitProfile ) ) {
                    maxSymbols = Math.max( maxSymbols, stackSize );
                }
            }
            return maxSymbols;
        }

        private isStackSizeEligible( stackSize: number, transitProfile: string ): boolean {

            if ( this._transitProfileData[transitProfile].timeNextSymbolIsAllowed >= this._timeUnitsSinceStart ) {

                // It hasn't been long enough to allow a new transit symbol
                return false;
            }

            if ( !Utilities.exists( this._timeUnitsSinceTaper ) ) {

                // If the taper hasn't started yet, any stack size is eligible
                return true;
            }

            if ( this._timeUnitsSinceTaper + this._timings.delayBetweenTransitsForStackSize[stackSize].min <
                this._timings.endTimeAfterTaperForTransitProfile[transitProfile] ) {

                // If it's not close enough (based on the stack size) to the max delay (for this transitProfile), then the stack size is eligible
                return true;
            }

            return false;
        }

        private createTransitAnimatorStack( transitProfile: string, symbolNames: string[] ) {
            let count = symbolNames.length;
            for ( let symbolIndex = 0; symbolIndex < count; ++symbolIndex ) {
                this.createTransitAnimator( transitProfile, symbolNames[symbolIndex], symbolIndex );
            }
        }

        private createTransitAnimator( transitProfile: string, symbolName: string, stackPosition: number ) {

            let matrix = SymbolMatrix.getInstance( this._config.matrixName );

            let spinModes = matrix.getModel<SymbolMatrixSpinModesModel>( SymbolMatrixModelTypes.MODES );
            let timing = Zen.DataManager.getValue<SymbolMatrixModeTimingConfig>( SymbolsData.TIMINGS, spinModes.mode );
            let timingConfig = timing.getPhaseTimingConfig( DefaultSymbolMatrixPhases.TRANSIT ) as BaseCascadingTimingConfig;

            // Check if turboSpin is enabled - if so, set duration to 0
            const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>(
              Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE
            );
            const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>(
              Zen.Slots.SystemSettingData.TURBO_SPIN
            );
            const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;

            let duration: number;
            if (isTurboSpin) {
              duration = 0;
            } else {
              duration = timingConfig.getTimeConfig(
                SymbolMatrixTimeTypes.DURATION_OF_SYMBOL_ANIMATION
              ) as number;
            }
            let animatorConfig = Zen.DataManager.getValue<SymbolMatrixPhysicsTransitAnimatorConfig>(
                SymbolsData.ANIMATOR_CONFIG, DefaultSymbolMatrixPhases.TRANSIT );

            let transitAnimator = Zen.Factory.create<SymbolMatrixPhysicsTransitAnimator>( animatorConfig.animatorType,
                {
                    name: `TransitAnimator_${this._nextAnimatorIndex}`,
                    matrix,
                    config: animatorConfig,
                    transitCell: matrix.getCellAt( this._config.transitProfiles[transitProfile].transitCellIndex ),
                    startCellOffset: this._config.stackDirection.clone().multiplyScalar( stackPosition ),
                    symbolName
                } );

            ++this._nextAnimatorIndex;

            matrix.addAnimator( transitAnimator );

            transitAnimator.start( new SymbolMatrixCascadingAnimatorTimings( 0.0, duration ) );
        }
    }
}