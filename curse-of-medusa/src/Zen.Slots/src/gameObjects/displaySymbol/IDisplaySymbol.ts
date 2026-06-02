module Zen.Slots {

    /**
     * Represents a single symbol object used by display areas. This is a specialized game object
     * which acts as a container for the symbol, and is responsible for swapping symbols using
     * the provided symbol pools.
     */
    export interface IDisplaySymbol extends Zen.IGameObject {

        /**
         * Represents user data which can be set by an object which interacts with this symbol.
         */
        symbolMetaData: any;

        /**
         * The name of this symbol.
         */
        symbolName: string;

        /**
         * Gets the content currently displayed within this symbol.
         */
        symbolContent: DisplaySymbolContent;

        /**
         * Add onto this symbols meta data. Will soft copy all elements over to symbolMetaData
         */
        addSymbolMetaData( data: any ): void;

        /**
         * Places the currently contained symbol back in its pool and pulls an object from the provided pool. Finally, sets this
         * symbol's pool to the provided pool.
         * @param newSymbolName The new symbol's name.
         */
        swap( newSymbolName: string ): void;

        /**
         * Steals the symbol content from this symbol.
         */
        stealSymbolContent(): DisplaySymbolContent;

        /**
         * Returns previously stolen symbol content to this symbol. Should be the same object which was removed initially.
         * @param content The content to be returned.
         */
        returnStolenSymbolContent( content: DisplaySymbolContent ): void;

        /**
         * Returns the last set animation state name. Defaults to static if one was not yet set.
         */
        getAnimationState(): string;

        /**
         * Sets the animation id of any child spine components attached to this symbol.
         * @param animationStateName The name of the animation state
         * @param animationKey (Optional) The animation key
         */
        setAnimationState( animationStateName: string, animationKey?: string ): void;
    }
}