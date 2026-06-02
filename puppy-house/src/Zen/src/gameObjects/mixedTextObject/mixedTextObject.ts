module Zen {

    /**
     * Represents a string of objects placed end to end, many of which will be text
     */
    export class MixedTextObject extends Zen.GameObject {

        /**
         * A string to add as a suffix to this objects name when naming generated child container
         */
        private static _childContainerSuffix: string = "_childContainer";

        /**
         * A string to add as a suffix to this objects name when naming generated children
         */
        private static _elementSuffix: string = "_element";

        /**
         * A Regexp that is used to parse tokens out of the text string
         */
        private static _tokenRegExp = new RegExp( /\^\{([^}]+)\}/ );

        /**
         * The text component to clone when generated text element children
         */
        private _textComponent: Zen.ComponentDefinition;

        /**
         * Reference to the container that holds the generated childen
         */
        private _generatedChildrenContainer: GameObject;

        /**
         * When true the children will update their positions to form a line on the next update loop
         */
        private _updateChildPositions: boolean = false;

        /**
         * When true, custom alignment functions will run any time the children line themselves up
         */
        private _customAlignment: boolean;

        /**
         * When true, custom fit functions will run any time the children line themselves up
         */
        private _customFit: boolean;

        /**
         * An array holding the padding data of each generated child element in order.
         * Used to line the children up with adjusted spacing.
         */
        private _paddingArray: UIPadding[] = [];

        /**
         * When aligning and fitting the completed line of children, some trimming is required in the math
         * if system text is involved, this tracks that.
         */
        private _alignmentPaddingToTrim: UIPadding = UIPadding.zero;

        /**
         * Reference to the config for this mixed text object instance
         */
        protected _mixedTextConfig: MixedTextObjectConfig;

        /**
         * The original text string or text string code used by this instance before translation
         * Exposed for automation and debugging
         */
        public stringId: string;

        /**
         * Creates a new mixed text object.
         * @param config The configuration of this game object.
         */
        public constructor( config: MixedTextObjectConfig ) {
            super( config );
            this._mixedTextConfig = config;
            this.stringId = config.text;

            // Set flag to true if config includes values that require advanced alignment processing
            this._customAlignment = (
                Utilities.exists( this._mixedTextConfig.hAlign ) ||
                Utilities.exists( this._mixedTextConfig.vAlign ) ||
                Utilities.exists( this._mixedTextConfig.alignmentNudge ) );

            // Set flag to true if config includes values that require advanced fit to bounds processing
            this._customFit = (
                Utilities.exists( this._mixedTextConfig.clientAreaWidth ) ||
                Utilities.exists( this._mixedTextConfig.clientAreaHeight ) );
        }

        /**
         * Clean up any object references.
         */
        public destroy(): void {
            super.destroy();
            this._textComponent = undefined;
            this._generatedChildrenContainer = undefined;
            this._paddingArray.length = 0;
            this._alignmentPaddingToTrim = undefined;
            this._mixedTextConfig = undefined;
        }

        /**
         * Performs loading routines on this game object. A loaded game object has its components ready for rendering.
         * Children must be processed after they have been loaded.
         */
        public load(): void {
            super.load();

            const splitTextArray = this.processTextStringIntoArray( this._mixedTextConfig.text );
            this.processStringSegmentArrayIntoChildren( splitTextArray );
            this._updateChildPositions = true;

            for ( let message of this._mixedTextConfig.repositionChildrenMessages ) {
                this.subscribe( message, this.onRepositionChildrenMessage.bind( this ) );
            }
        }

        /**
         * Performs update procedures.
         * @param dt The delta time in seconds since the last frame.
         */
        public update( dt: number ): void {
            super.update( dt );

            // Let the generated children render so they can be measured before putting them in a line
            if ( this._updateChildPositions ) {
                this._updateChildPositions = false;
                this.positionDynamicChildren();
                this.fitToBounds();
                this.alignPivot();
                Zen.Message.postPackages( this._mixedTextConfig.sendWhenReadyMessages );
            }
        }

        /**
         * Call this to recalculate the position and alignment data for all children
         */
        public repositionChildren(): void {
            this._updateChildPositions = true;
        }

        /**
         * Localize and split into an array of string segments
         * that can be used to produce children by processStringSegmentArrayIntoChildren()
         */
        private processTextStringIntoArray( text: string ): string[] {

            // Localize text
            if ( this._mixedTextConfig.localizeTextOnLoad ) {
                text = LocalizationManager.localizeString( text );
            }

            // Break up string into chunks based on $!{}, leave the "{" at the front to indicate tokens
            // during processing step
            let mixedStringArray = text.split( MixedTextObject._tokenRegExp );

            return mixedStringArray;
        }

        /**
         * Uses an array of string segments to generate children 
         * and removes any original children that were used as clone sources.
         * Other children are left intact
         */
        private processStringSegmentArrayIntoChildren( splitTextArray: string[] ): void {

            // Create a container to hold the generated children so they can be aligned as a group without disrupting the main objects configs
            this._generatedChildrenContainer = new Zen.GameObject( new Zen.GameObjectConfig() );
            this._generatedChildrenContainer.initialize( this._componentDictionary, this._behaviorDictionary );
            this._generatedChildrenContainer.name = this.name + MixedTextObject._childContainerSuffix;
            this._generatedChildrenContainer.load();
            this.addChild( this._generatedChildrenContainer );

            // Generate new children from the split test array
            for ( const segment of splitTextArray ) {
                if ( segment !== "" ) {
                    let child: Zen.GameObject;
                    let tokenDefinition = this._mixedTextConfig.tokenMap[segment];
                    if ( Utilities.exists( tokenDefinition ) ) {

                        // Process as a game object or component to make
                        child = this.createGameObject( tokenDefinition.entityName );
                        this._paddingArray.push( tokenDefinition.padding );
                    } else {

                        // Process as a generated text component in an object instance
                        child = this.createTextObject( segment );
                        this._paddingArray.push( this._mixedTextConfig.textComponentPadding );
                    }

                    child.initialize( this._componentDictionary, this._behaviorDictionary );
                    child.name = this.name + MixedTextObject._elementSuffix + this._generatedChildrenContainer.children.length;
                    child.load();

                    // Add generated child to generated children container
                    this._generatedChildrenContainer.addChild( child );
                }
            }

            // Destroy the original children that were used to generate the clones, they will remove themselves
            if ( this._children ) {
                for ( const child of this._children ) {
                    for ( const tokenDefinitionKey in this._mixedTextConfig.tokenMap ) {
                        if ( Utilities.exists( this._mixedTextConfig.tokenMap[tokenDefinitionKey] ) ) {
                            const objectName = this._mixedTextConfig.tokenMap[tokenDefinitionKey].entityName;
                            if ( Zen.StringUtilities.startsWith( child.name, objectName ) ) {
                                child.destroy();
                            }
                        }
                    }
                }
            }

            // Remove reference to the text component template since we are done with it now
            this._textComponent = undefined;
        }

        /**
         * Creates and returns an instance of the object of the given type and attach as a child
         * @param entityName name of the child or component to clone
         */
        private createGameObject( entityName: string ): Zen.GameObject {

            // Clone the original reference child
            let object: Zen.GameObject;
            for ( let referenceChild of this.children ) {
                if ( referenceChild.name === entityName ) {
                    object = referenceChild.clone() as GameObject;
                    break;
                }
            }

            // If no child to use as a reference was found, look for a component with the provided name to wrap in an object
            if ( !Utilities.exists( object ) ) {
                let componentReference = this._componentDictionary[entityName];
                if ( componentReference ) {
                    let component = componentReference.clone();
                    component.initialize( this._componentDictionary, this._behaviorDictionary );
                    object = this.wrapComponentInObject( component );
                } else {
                    throw new Zen.FailedReferenceError( this, entityName, "Unable to find an attached child or component with the name " + entityName +
                        " to clone for mixed text object: " + this.name + ". Please attach the game object as a child named " + entityName +
                        "in the config, or ensure a component with that name is in the project." );
                }
            }
            return object;
        }

        /**
         * Creates and returns a new game object with an instance of the configured text component attached displaying the provided string
         * @param text - the text string to show in the generated object
         */
        private createTextObject( text: string ): Zen.GameObject {
            if ( !Utilities.exists( this._textComponent ) ) {
                this.validateAndStoreTextComponent();
            }

            // Generate new text component instance and wrap with a a game object
            let textComponent = this._textComponent.clone() as ITextComponent;
            textComponent.initialize( this._componentDictionary, this._behaviorDictionary );
            textComponent.text = text;
            let object = this.wrapComponentInObject( textComponent );

            return object;
        }

        /**
         * Validates the text component to clone from and stores it for use in generating text object children
         */
        private validateAndStoreTextComponent(): void {

            // Make sure the text component was provided since the mixed text object will be generating text
            if ( !Utilities.exists( this._mixedTextConfig.textComponentName ) ) {
                throw new Zen.MissingConfigFieldError( this, this._mixedTextConfig.name, "textComponentName",
                    "You must include a 'textComponentName' to use for generated text.\n" +
                    "You may also wish to include 'textComponentPadding'." );
            }

            // Keep a reference to the component
            this._textComponent = this._componentDictionary[this._mixedTextConfig.textComponentName];

            // Make sure the reference to the component is legit
            if ( !Utilities.exists( this._textComponent ) ) {
                throw new Zen.FailedReferenceError( this, this._mixedTextConfig.textComponentName,
                    "Unable to find a component with the 'textComponentName' " + this._mixedTextConfig.textComponentName +
                    " to clone from while generating a text object for the mixed text object " + this.name + "." );
            }

            // Make sure text is left justified (it would just add more normalizing math to support other alignments with no visual changes)
            const textComponentConfig = this._textComponent.config as ITextComponentConfig;
            if ( Utilities.exists( textComponentConfig.hAlign ) && textComponentConfig.hAlign !== HorizontalAlignment.LEFT ) {
                throw new Error( this._textComponent.config.name + " is used by mixed text object: " + this.name +
                    ". Text components used in mixed text objects must have a hAlign of 'left'." );
            }
        }

        /**
         * Creates a game object and attaches the provided component instance to it.
         * Returns the created game object.
         * @param component - the component to wrap in a game object
         */
        private wrapComponentInObject( component: IComponent ): GameObject {
            let object = new GameObject( new GameObjectConfig() );
            object.addComponent( component );

            return object;
        }

        /**
         * Listens for messages that trigger children to reposition
         * @param message {IMessage} - The received message.
         */
        private onRepositionChildrenMessage( message: IMessage ): boolean {
            this.repositionChildren();
            return true;
        }

        /**
         * Measure and position all generated children to form a line
         */
        private positionDynamicChildren(): void {

            // Reset scale for calculations
            this._generatedChildrenContainer.transform.scale.setValues( 1, 1, 1 );

            // Place children end to end
            let x = 0;
            let index = 0;
            for ( const child of this._generatedChildrenContainer.children ) {
                let padding = this._paddingArray[index];
                x += padding.left;

                // Do not account for pivot because pivot may used to correct spine assets being reused in different ways, leaving this in for clarity.
                // x += child.container.pivot.x;

                // Trim special character render overflow safety padding from system text object bounds
                let renderSafetyPadding = 0;
                let systemTextComponent = this.findSystemTextComponent( child );
                if ( Utilities.exists( systemTextComponent ) ) {
                    renderSafetyPadding = systemTextComponent.style.padding;

                    // Save how much extra padding to the left and above true content was generated by system text so it can be removed when adjusting alignment
                    if ( this._customAlignment ) {
                        const extraLeftPadding = renderSafetyPadding - x;
                        if ( extraLeftPadding > 0 && extraLeftPadding > this._alignmentPaddingToTrim.left ) {
                            this._alignmentPaddingToTrim.left = extraLeftPadding;
                        }
                        const extraTopPadding = renderSafetyPadding - padding.top;
                        if ( extraTopPadding > 0 && extraTopPadding > this._alignmentPaddingToTrim.top ) {
                            this._alignmentPaddingToTrim.top = extraTopPadding;
                        }
                    }
                }

                // Something already accounts for the safety on the left and the top, so the line below is not needed. Leaving in commented out for clairty.
                // x -= renderSafetyPadding;

                child.transform.position.x = x;
                child.transform.position.y = padding.top;

                // We still need to account for the added width on both sides even though the origin was updated elseware to account for the left position.
                x += padding.right - ( 2 * renderSafetyPadding );
                x += child.container.width;

                index++;
            }

            if ( this._customAlignment ) {

                // Save how much extra padding to the right of true content was generated by system text so it can be removed when adjusting alignment
                index = this._generatedChildrenContainer.children.length - 1;
                const thisObjectsRightEdge = x;
                while ( index >= 0 ) {
                    const child = this._generatedChildrenContainer.children[index];

                    let systemTextComponent = this.findSystemTextComponent( child );
                    if ( Utilities.exists( systemTextComponent ) ) {
                        const renderSafetyPadding = systemTextComponent.style.padding;
                        const childsRightEdge = child.transform.position.x + child.container.width - renderSafetyPadding;
                        const extraRightPadding = childsRightEdge - thisObjectsRightEdge;
                        if ( extraRightPadding > 0 && extraRightPadding > this._alignmentPaddingToTrim.right ) {
                            this._alignmentPaddingToTrim.right = extraRightPadding;
                        }
                        if ( renderSafetyPadding > this._alignmentPaddingToTrim.top ) {
                            this._alignmentPaddingToTrim.top = renderSafetyPadding;
                        }
                        if ( renderSafetyPadding > this._alignmentPaddingToTrim.bottom ) {
                            this._alignmentPaddingToTrim.bottom = renderSafetyPadding;
                        }
                    }
                    index--;
                }

                // Add configured padding to calculated trimming to get final alignment adjustments
                if ( Utilities.exists( this._mixedTextConfig.alignmentNudge ) ) {
                    this._alignmentPaddingToTrim.right -= this._mixedTextConfig.alignmentNudge.right;
                    this._alignmentPaddingToTrim.left -= this._mixedTextConfig.alignmentNudge.left;
                    this._alignmentPaddingToTrim.top -= this._mixedTextConfig.alignmentNudge.top;
                    this._alignmentPaddingToTrim.bottom -= this._mixedTextConfig.alignmentNudge.bottom;
                }
            }
        }

        /**
         * Looks at all the components attached to the provided object and
         * returns a reference to the first system text component found.
         * If no system text components are found, returns undefined.
         * @param object {GameObject} - reference to a game object to check
         */
        private findSystemTextComponent( object: IGameObject ): ISystemTextComponent {
            let foundSystemTextComponent: ISystemTextComponent;
            for ( const component of object.components ) {
                if ( component instanceof SystemTextComponent ) {
                    foundSystemTextComponent = component as ISystemTextComponent;
                    break;
                }
            }
            return foundSystemTextComponent;
        }
        /**
         * Update the generatedChildrenContainer scale to fill the configured client area bounds as much as possible
         */
        private fitToBounds(): void {
            if ( this._customFit ) {

                // Gather data
                let xScale = this._generatedChildrenContainer.transform.scale.x;
                let yScale = this._generatedChildrenContainer.transform.scale.y;
                let width = this._generatedChildrenContainer.container.width;
                let height = this._generatedChildrenContainer.container.height;

                // Trim padding from width/height
                width -= ( this._alignmentPaddingToTrim.left + this._alignmentPaddingToTrim.right );
                height -= ( this._alignmentPaddingToTrim.top + this._alignmentPaddingToTrim.bottom );

                // Find best fit
                if ( this._mixedTextConfig.clientAreaWidth && ( width > 0 ) ) {
                    if ( width !== this._mixedTextConfig.clientAreaWidth ) {
                        xScale = this._mixedTextConfig.clientAreaWidth / width;
                    }
                }
                if ( this._mixedTextConfig.clientAreaHeight && ( height > 0 ) ) {
                    if ( height !== this._mixedTextConfig.clientAreaHeight ) {
                        yScale = this._mixedTextConfig.clientAreaHeight / height;
                    }
                }

                // Apply best scale
                const newScale = Math.min( xScale, yScale );
                this._generatedChildrenContainer.transform.scale.setValues( newScale, newScale, newScale );
                this._alignmentPaddingToTrim.right *= newScale;
                this._alignmentPaddingToTrim.left *= newScale;
                this._alignmentPaddingToTrim.top *= newScale;
                this._alignmentPaddingToTrim.bottom *= newScale;
            }
        }

        /**
         * Update this container's pivot to match the current content
         */
        private alignPivot(): void {
            if ( this._customAlignment ) {

                // horizontal
                const trimmedWidth = this.container.width - ( this._alignmentPaddingToTrim.left + this._alignmentPaddingToTrim.right );
                let pivotX = 0;
                switch ( this._mixedTextConfig.hAlign ) {
                    case HorizontalAlignment.CENTER:
                        pivotX = ( trimmedWidth / 2 );
                        break;
                    case HorizontalAlignment.RIGHT:
                        pivotX = trimmedWidth;
                        break;
                }

                // vertical
                let trimmedHeight = this.container.height - ( this._alignmentPaddingToTrim.top + this._alignmentPaddingToTrim.bottom );
                let pivotY = 0;
                switch ( this._mixedTextConfig.vAlign ) {
                    case VerticalAlignment.MIDDLE:
                        pivotY = trimmedHeight / 2;
                        break;
                    case VerticalAlignment.BOTTOM:
                        pivotY = trimmedHeight;
                        break;
                }

                // TODO: May need 3d pivot info.
                this.container.pivot = new Vector3( pivotX, pivotY, 0 );
            }
        }
    }
}