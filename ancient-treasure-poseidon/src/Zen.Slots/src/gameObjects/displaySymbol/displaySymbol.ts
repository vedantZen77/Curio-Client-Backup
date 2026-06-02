module Zen.Slots {

    /**
     * Represents the displayable object which contains a slot symbol.
     */
    export class DisplaySymbol extends Zen.GameObject implements IDisplaySymbol {

        private static readonly OBJECT_POOL_NAME_SUFFIX = "Pool";

        private _currentPooledObject: DisplaySymbolContent;
        private _currentAnimationStateName: string = SymbolAnimationStates.STATIC;

        /**
         * Represents meta data which can be set by an object which interacts with this symbol.
         */
        public symbolMetaData: any;

        /**
         * The name of this symbol.
         */
        public symbolName: string;

        /**
         * Creates a new slot symbol game object.
         * @param config The configuration of this game object.
         * @param controller The controller for this object.
         * @param tag
         */
        public constructor( config: DisplaySymbolConfig ) {
            super( config );
        }

        /**
         * Releases resources held by this object.
         */
        public destroy(): void {
            this.symbolMetaData = undefined;
            this._currentPooledObject = undefined;

            super.destroy();
        }

        /**
         * Gets the symbol content currently contained within this symbol.
         */
        public get symbolContent(): DisplaySymbolContent {
            return this._currentPooledObject;
        }

        /**
         * Add onto this symbols meta data. Will soft copy all elements over to symbolMetaData
         */
        public addSymbolMetaData( data: any ): void {
            if ( !Utilities.exists( this.symbolMetaData ) ) {
                this.symbolMetaData = {};
            }

            if ( Utilities.exists( data ) ) {
                for ( const key in data ) {
                    if ( data.hasOwnProperty( key ) ) {
                        this.symbolMetaData[key] = data[key];
                    }
                }
            }
        }

        /**
         * Places the currently contained symbol back in its pool and pulls an object from a pool with the provided symbol's name. 
         * Note that the name provided should match up to the symbol pool name, minus "Pool". For example, for a symbol named
         * "WildSym", a game object pool named "WildSymPool" should exist in the level.
         * @param newSymbolName The new symbol's name. Note that this should match up to the symbol pool name, minus "Pool".
         */
        public swap( newSymbolName: string ): void {
            if ( this.symbolName === newSymbolName ) {
                return;
            }

            Zen.Message.postPriority( Messages.Symbols.Notifications.ON_SYMBOL_SWAP_STARTED, this );

            if ( this.children.length > 0 ) {

                // Reset animation state
                this.setAnimationState( SymbolAnimationStates.STATIC );

                // Return any to the pool.
                while ( this.children.length > 0 ) {
                    let oldPool = this.level.gameObjectPools[this.symbolName + DisplaySymbol.OBJECT_POOL_NAME_SUFFIX];
                    oldPool.returnObject( this.children[0] );
                }
            }

            // Rename this symbol and get a reference to the appropriate object pool.
            this.symbolName = newSymbolName;

            let pool = this.level.gameObjectPools[this.symbolName + DisplaySymbol.OBJECT_POOL_NAME_SUFFIX];
            if ( pool === undefined ) {
                throw new Error( `Could not find symbol pool for symbol "${this.symbolName}"` );
            }

            // Get and attach a new symbol.
            this._currentPooledObject = pool.getObject() as DisplaySymbolContent;
            this.addChild( this._currentPooledObject );

            Zen.Message.postPriority( Messages.Symbols.Notifications.ON_SYMBOL_SWAP_COMPLETED, this );
        }

        /**
         * Steals the symbol content from this symbol.
         */
        public stealSymbolContent(): DisplaySymbolContent {
            let obj = this._currentPooledObject;
            this._currentPooledObject = undefined;
            this.removeChild( obj );
            return obj;
        }

        /**
         * Returns previously stolen symbol content to this symbol. Should be the same object which was removed initially.
         * @param content The content to be returned.
         */
        public returnStolenSymbolContent( content: DisplaySymbolContent ): void {
            this._currentPooledObject = content;
            this.addChild( content );
        }

        /**
         * Returns the last set animation state name. Defaults to static if one was not yet set.
         */
        public getAnimationState(): string {
            return this._currentAnimationStateName;
        }

        /**
         * Sets the animation id of any child spine components attached to this symbol.
         * @param animationStateName The name of the animation state
         * @param animationKey (Optional) The animation key
         */
        public setAnimationState( animationStateName: string, animationKey?: string ): void {
            if ( this._currentPooledObject ) {

                // Get configured state
                const componentStates: Zen.Dictionary<string> = this._currentPooledObject.animationStates[animationStateName];

                // Handle animation state if it is configured
                if ( Utilities.exists( componentStates ) ) {

                    // Resolve conditional turbo-spin override key (configured as a dictionary key in JSON).
                    // Example in config:
                    // "win": { "Sym0": "StaticAlias", "${Zen.Slots.SystemSettingData.TURBO_SPIN}": "Turbo_WinAlias" }
                    //
                    // If turbo spin is enabled, apply the turbo alias to all real component entries (e.g. Sym0/Sym1...)
                    // and remove the conditional key so it isn't treated as a component name.
                    let resolvedComponentStates: Zen.Dictionary<string> = componentStates;
                    // Support both raw data key ("System.TurboSpin") and older template key ("${Zen.Slots.SystemSettingData.TURBO_SPIN}")
                    const turboDataKey: string = Zen.Slots.SystemSettingData.TURBO_SPIN; // "System.TurboSpin"
                    const turboTemplateKey: string = "${Zen.Slots.SystemSettingData.TURBO_SPIN}";
                    let turboSpinConditionalKey: string = undefined;
                    if ( resolvedComponentStates.hasOwnProperty( turboDataKey ) ) {
                        turboSpinConditionalKey = turboDataKey;
                    } else if ( resolvedComponentStates.hasOwnProperty( turboTemplateKey ) ) {
                        turboSpinConditionalKey = turboTemplateKey;
                    }

                    if ( Utilities.exists( turboSpinConditionalKey ) ) {
                        const quickSpinAllowed: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.ClientData.QUICK_SPIN_AVAILABLE );
                        const turboSpinEnabled: boolean = Zen.DataManager.getValue<boolean>( Zen.Slots.SystemSettingData.TURBO_SPIN );
                        const isTurboSpin: boolean = quickSpinAllowed && turboSpinEnabled;

                        // Shallow-clone so we don't mutate shared config.
                        const clonedStates: Zen.Dictionary<string> = {};
                        for ( let k in resolvedComponentStates ) {
                            if ( resolvedComponentStates.hasOwnProperty( k ) ) {
                                clonedStates[k] = resolvedComponentStates[k];
                            }
                        }
                        resolvedComponentStates = clonedStates;
                        const turboAlias: string = resolvedComponentStates[turboSpinConditionalKey];
                        delete resolvedComponentStates[turboSpinConditionalKey];

                        if ( isTurboSpin && Utilities.exists( turboAlias ) ) {
                            for ( let componentName in resolvedComponentStates ) {
                                if ( resolvedComponentStates.hasOwnProperty( componentName ) ) {
                                    resolvedComponentStates[componentName] = turboAlias;
                                }
                            }
                        }
                    }

                    // Loop through each configured component name defined for this animation state
                    for ( let componentName in resolvedComponentStates ) {
                        if ( resolvedComponentStates.hasOwnProperty( componentName ) ) {

                            // Get component by name
                            let component = this._currentPooledObject.getComponentByName( componentName );

                            // Ensure component with name exists
                            if ( !Utilities.exists( component ) ) {
                                throw new Error( "DisplaySymbol : Configured animation state `" + animationStateName +
                                    "` specified a component which could not be found: " + componentName
                                );
                            }

                            // Play animation clip
                            if ( component instanceof SpineAnimationComponent ) {
                                component.findAndPlay( resolvedComponentStates[componentName], undefined, undefined, undefined, undefined, animationKey );
                                component.update( 0 );
                            }
                        }
                    }

                    // Track this for debugging purposes.
                    this._currentAnimationStateName = animationStateName;
                    this._currentPooledObject.emitAnimationStateChange( animationStateName );

                } else {
                    // If the state was not configured for this symbol, simply display the static state
                    this.setAnimationState( SymbolAnimationStates.STATIC );
                }
            }
        }
    }
}