/// <reference path="../../../interfaces/graphics/IMixedTextTokenDefinition.ts" />

module Zen {

    /**
     * The configuration for a mixed text object.  Mixed text objects mix together text with other game objects in a single line.
     * The config is very similar to that of text components.
     */
    export class MixedTextObjectConfig extends Zen.GameObjectConfig {

        /**
         * The text string to convert
         */
        public text: string;

        /**
         * When true, the text string will attempt to be localized when the object loads.
         * When false, the text string will be used as is.  Turn to false to improve performance when localization is not required.
         * Default: true
         */
        public localizeTextOnLoad: boolean = true;

        /** 
         * The name of the text component to clone for the raw text in the text string.
         * To mix texts, assign tokens to other text components with that part of the text built into it.
         */
        public textComponentName: string;

        /** 
         * Any padding to add/remove from the left/right of the generated text when sandwiching it between
         * other elements.
         * Include top padding to push the text up or down relative to other children in the line-up.
         * Defaults to
         * {
         *     left: 0,
         *     right: 0,
         *     top: 0
         * }
         */
        public textComponentPadding: UIPadding = UIPadding.zero;

        /**
         * An array of MixedTextTokenDefinitions in a config file is used to
         * create this MixedTextTokenDefinitions Dictionary listed by tokenString
         * Config format is an array:
         * [{
         *      tokenString: string - ^{tokenString} in 'text' will be replaced with an instance of 'entityName'.
         *      entityName: string - If you are using a game object, attach it as a child to this object in this config and place
         *                           the child's name in this field.
         *                           If you are using a component, put the name of the component in this field, do NOT attach it.
         *      padding: UIPadding - Any padding to add/remove from the left/right of the game object when sandwiching
         *                          it between the rest of the elements in the mixed text object.
         *                          Include top padding to push the object up or down relative to the other children
         *                          in the line-up.
         *          Defaults to
         *          {
         *              left: 0,
         *              right: 0,
         *              top: 0
         *          }
         * }]
         *  If 'tokenString' and 'entityName' match, then you may just define one.
         *  If no padding is needed, you can use a string instead of a token object." );
         */
        public tokenMap: Dictionary<IMixedTextTokenDefinition> = {};

        /**
         * The width of the bounding client area to scale the completed lineup to fit.
         */
        public clientAreaWidth: number;

        /**
         * The height of the bounding client area to scale the completed lineup to fit.
         */
        public clientAreaHeight: number;

        /**
         * The horizontal alignment. (LEFT, RIGHT, CENTER)
         * Default: undefined, do not process
         */
        public hAlign: HorizontalAlignment;

        /**
         * The vertical alignment. (TOP, BOTTOM, MIDDLE)
         * Default: undefined, do not process
         */
        public vAlign: VerticalAlignment;

        /** 
         * Any alignmentNudge to add or remove from the edges of the assembled
         * mixed message when calculating alignment and fitToBounds.
         * Use only if automated alignment needs a slight adjustment to account
         * for unusual child objects.
         * Defaults to if any field is set, stays undefined if nothing set
         * {
         *     left: 0,
         *     right: 0,
         *     top: 0,
         * }
         */
        public alignmentNudge: UIPadding;

        /**
         * Messages that are sent when this object has fully assembled, or reassembled
         * Optional
         */
        public sendWhenReadyMessages: MessagePackage[] = [];

        /**
         * List of messages to listen to that recalculate the child positions
         */
        public repositionChildrenMessages: string[] = [];

        /**
         * Populates this behavior's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // text
            if ( Utilities.exists( jsonConfiguration.text ) ) {
                this.text = jsonConfiguration.text;
            } else {
                throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "text", "You must include a string to convert into the mixed display" );
            }

            // localizeTextOnLoad
            if ( Utilities.exists( jsonConfiguration.localizeTextOnLoad ) ) {
                this.localizeTextOnLoad = jsonConfiguration.localizeTextOnLoad;
            }

            // textComponentName -NOTE: Validation is in the object itself as some mixed text objects could lack default text
            if ( Utilities.exists( jsonConfiguration.textComponentName ) ) {
                this.textComponentName = jsonConfiguration.textComponentName;
            }

            // textComponentPadding
            if ( Utilities.exists( jsonConfiguration.textComponentPadding ) ) {
                if ( Utilities.exists( jsonConfiguration.textComponentPadding.left ) ) {
                    this.textComponentPadding.left = jsonConfiguration.textComponentPadding.left;
                }
                if ( Utilities.exists( jsonConfiguration.textComponentPadding.right ) ) {
                    this.textComponentPadding.right = jsonConfiguration.textComponentPadding.right;
                }
                if ( Utilities.exists( jsonConfiguration.textComponentPadding.top ) ) {
                    this.textComponentPadding.top = jsonConfiguration.textComponentPadding.top;
                }
            }

            // tokenMap -NOTE: Additional validation is in the object itself
            if ( Utilities.exists( jsonConfiguration.tokenMap ) ) {
                for ( let token of jsonConfiguration.tokenMap ) {

                    // tokenDefinition
                    let tokenDefinition: IMixedTextTokenDefinition;
                    let defaultPadding = UIPadding.zero;
                    if ( typeof token === "string" ) {
                        tokenDefinition = {
                            entityName: token,
                            padding: defaultPadding,
                            tokenString: token
                        };
                    } else {
                        tokenDefinition = {
                            entityName: token.entityName,
                            padding: defaultPadding,
                            tokenString: token.tokenString
                        };
                    }

                    // token padding
                    if ( Utilities.exists( token.padding ) ) {
                        if ( Utilities.exists( token.padding.left ) ) {
                            tokenDefinition.padding.left = token.padding.left;
                        }
                        if ( Utilities.exists( token.padding.right ) ) {
                            tokenDefinition.padding.right = token.padding.right;
                        }
                        if ( Utilities.exists( token.padding.top ) ) {
                            tokenDefinition.padding.top = token.padding.top;
                        }
                    }

                    // tokenString and entityName
                    if ( !Utilities.exists( tokenDefinition.tokenString ) ) {
                        if ( !Utilities.exists( tokenDefinition.entityName ) ) {
                            throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "tokenMap[x].tokenString",
                                "'tokenString' (or 'entityName') is required in each token listed in the 'tokenMap'. \n" +
                                "'tokenMap' - is an array of token objects or strings: Please see formal documentation for detais." );
                        } else {
                            this.tokenMap[tokenDefinition.entityName] = tokenDefinition;
                        }
                    } else {
                        this.tokenMap[tokenDefinition.tokenString] = tokenDefinition;
                    }
                    if ( !Utilities.exists( tokenDefinition.entityName ) ) {
                        tokenDefinition.entityName = tokenDefinition.tokenString;
                    }
                }
            }

            // fit to client area bounds
            if ( Utilities.exists( jsonConfiguration.clientAreaWidth ) ) {
                this.clientAreaWidth = jsonConfiguration.clientAreaWidth;
            }
            if ( Utilities.exists( jsonConfiguration.clientAreaHeight ) ) {
                this.clientAreaHeight = jsonConfiguration.clientAreaHeight;
            }

            // alignment
            if ( Utilities.exists( jsonConfiguration.hAlign ) ) {
                this.hAlign = Zen.HorizontalAlignment[jsonConfiguration.hAlign.toUpperCase()] as Zen.HorizontalAlignment;
                if ( !Utilities.exists( this.hAlign ) ) {
                    throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "hAlign", jsonConfiguration.hAlign +
                        " is not a valid option for field 'hAlign'.  Please use 'LEFT', 'RIGHT' or 'CENTER'" );
                }
            }
            if ( Utilities.exists( jsonConfiguration.vAlign ) ) {
                this.vAlign = Zen.VerticalAlignment[jsonConfiguration.vAlign.toUpperCase()] as Zen.VerticalAlignment;
                if ( !Utilities.exists( this.vAlign ) ) {
                    throw new Zen.MissingConfigFieldError( this, jsonConfiguration.name, "vAlign", jsonConfiguration.vAlign +
                        " is not a valid option for field 'vAlign'.  Please use 'TOP', 'BOTTOM' or 'MIDDLE'" );
                }
            }
            if ( Utilities.exists( jsonConfiguration.alignmentNudge ) ) {
                this.alignmentNudge = UIPadding.zero;
                if ( Utilities.exists( jsonConfiguration.alignmentNudge.bottom ) ) {
                    this.alignmentNudge.bottom = jsonConfiguration.alignmentNudge.bottom;
                }
                if ( Utilities.exists( jsonConfiguration.alignmentNudge.left ) ) {
                    this.alignmentNudge.left = jsonConfiguration.alignmentNudge.left;
                }
                if ( Utilities.exists( jsonConfiguration.alignmentNudge.right ) ) {
                    this.alignmentNudge.right = jsonConfiguration.alignmentNudge.right;
                }
                if ( Utilities.exists( jsonConfiguration.alignmentNudge.top ) ) {
                    this.alignmentNudge.top = jsonConfiguration.alignmentNudge.top;
                }
            }

            // sendWhenReadyMessages
            if ( Utilities.exists( jsonConfiguration.sendWhenReadyMessages ) ) {
                this.sendWhenReadyMessages = Zen.MessagePackage.fromJsonArray( ArrayUtilities.wrapAsArray( jsonConfiguration.sendWhenReadyMessages ) );
            }

            // repositionChildrenMessages
            if ( Utilities.exists( jsonConfiguration.repositionChildrenMessages ) ) {
                this.repositionChildrenMessages = ArrayUtilities.wrapAsArray( jsonConfiguration.repositionChildrenMessages );
            }
        }
    }

    // Register the factory for this config/object class.
    Zen.GameObjectManager.registerFactory( new Zen.GameObjectFactory( MixedTextObjectConfig, MixedTextObject, "mixedText" ) );
}