module Game.SymbolLayer {

    /**
     * Win presentation symbol layering operations.
     */
    export enum Operations {

        /**
         * Message to move the symbols to the win presentation layer.
         */
        DO_MOVE_TO_WIN_PRESENTATION = "Game.SymbolLayer.Operations.DO_MOVE_TO_WIN_PRESENTATION",
    }

    /**
     * Win presentation symbol layering notifications.
     */
    export enum Notifications {

        /**
         * Message sent when symbols are returned to the symbol matrix from the win presentation layer.
         */
        ON_RETURNED_TO_MATRIX = "Game.SymbolLayer.Notifications.ON_RETURNED_TO_MATRIX",
    }
}