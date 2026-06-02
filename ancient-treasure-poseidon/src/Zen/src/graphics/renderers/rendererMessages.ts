module Zen {

    /**
     * Enumeration of messages sent by the rendering manager or the renderers themselves
     */
    export enum RendererMessage {

        /**
         * Message sent when the renderer is about to be configured. Sent by the renderer itself. 
         * Allows the game to override renderer configuration settings.
         * @type {IRendererConfig} Parcel is the renderer configuration
         */
        ON_CONFIGURE_RENDERER = "Zen.RendererMessage.ON_CONFIGURE_RENDERER",
    }
}
