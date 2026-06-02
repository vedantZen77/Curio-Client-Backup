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

                // Height-aware handling for static: if the symbol is already in a Height[2-8] state,
                // keep that state instead of forcing plain STATIC. This prevents a visible flash
                // when callers request "static" after a height-based state (Height4, Height5, etc.).
                let stateToApply = animationStateName;
                const currentState = this._currentAnimationStateName || "";
                const isStaticRequest =
                    animationStateName === SymbolAnimationStates.STATIC || animationStateName === "static";
                const isCurrentHeightState = /^Height([2-8])$/.test( currentState );

                // Generic behaviour: if we're already in a Height[2‑8] state and "static" is requested,
                // keep the height state to avoid a visual flash.
                if ( isStaticRequest && isCurrentHeightState ) {
                    stateToApply = currentState;
                }

                // Debug: trace STATIC calls only for LevelUpCoin so you can see when its animation is being set.
                // if ( isStaticRequest && this.symbolName === "LevelUpCoin" ) {
                //     console.log(
                //         "[StaticDebug][DisplaySymbol] APPLY_STATIC",
                //         "| Symbol:", this.symbolName,
                //         "| PrevState:", this._currentAnimationStateName,
                //         "| Requested:", animationStateName,
                //         "| Applied:", stateToApply,
                //         "| Key:", animationKey
                //     );
                // }

                // Get configured state
                const componentStates: Zen.Dictionary<string> = this._currentPooledObject.animationStates[stateToApply];

                // Handle animation state if it is configured
                if ( Utilities.exists( componentStates ) ) {

                    // Loop through each configured component name defined for this animation state
                    for ( let componentName in componentStates ) {
                        if ( componentStates.hasOwnProperty( componentName ) ) {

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
                                component.findAndPlay( componentStates[componentName], undefined, undefined, undefined, undefined, animationKey );
                                component.update( 0 );
                            }
                        }
                    }

                    // Track this for debugging purposes.
                    this._currentAnimationStateName = stateToApply;
                    this._currentPooledObject.emitAnimationStateChange( stateToApply );

                } else {
                    // If the state was not configured for this symbol, try to fall back to static state
                    // BUT only if we're not already trying to set STATIC (to prevent infinite recursion)
                    if ( animationStateName !== SymbolAnimationStates.STATIC && animationStateName !== "static" ) {
                        // Check if STATIC state exists before trying to set it
                        const staticStates = this._currentPooledObject.animationStates[SymbolAnimationStates.STATIC];
                        if ( Utilities.exists( staticStates ) ) {
                            this.setAnimationState( SymbolAnimationStates.STATIC );
                        } else {
                            // If STATIC doesn't exist either, try to preserve current height state or do nothing
                            if ( isCurrentHeightState ) {
                                // Already in a height state, keep it
                                return;
                            }
                            // No valid state found, log warning but don't recurse
                            console.warn( "DisplaySymbol: Animation state `" + animationStateName + 
                                "` not configured and STATIC fallback also not available for symbol: " + this.symbolName );
                        }
                    } else {
                        // We're already trying to set STATIC and it doesn't exist - prevent infinite recursion
                        console.warn( "DisplaySymbol: STATIC animation state not configured for symbol: " + this.symbolName );
                    }
                }
            }
        }
    }
}