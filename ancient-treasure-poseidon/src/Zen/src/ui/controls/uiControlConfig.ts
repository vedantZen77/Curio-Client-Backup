module Zen {

    /**
     * Represents the configuration for a ui control object.
     */
    export class UIControlConfig extends GameObjectConfig {

        /**
         * Returns true if this control is alive (active and visible).
         */
        public isAlive: boolean = true;

        /**
         * (Optional) The user-defined size of this control. Vector2.zero if not defined.
         */
        public size: Vector2 = Vector2.zero;

        /**
         * (Optional) The user-defined margin of this control. UIMargin.zero if not defined.
         */
        public margin: UIMargin = UIMargin.zero;

        /**
         * (Optional) The user-defined set of display components (by name) that will be inserted
         * into the UIControl's display container. These display components make up the
         * components of our "visual state(s)" for our UIControl. Default: empty collection.
         */
        public displayComponents: Dictionary<string> = {};

        /**
         * (Optional) The name of the source display component to use as the dimensions of the
         * control's hit area.
         */
        public hitSourceDisplayComponent: string;

        /**
         * (Optional) The rounding radius to use on the edges of a generated hit area, changes
         * the hit area from a rectangle hit area to a rounded rectangle hit area.  
         * Set the radius to half the width/height to create a circle hit area (width and height must be equal)
         */
        public hitAreaCornerRadius: number;

        /**
         * (Optional) Specifies if this control should be interactive. Default: false
         */
        public interactive: boolean;

        /**
         * (Optional) The action property allows us to set a generic string that will be sent as a message
         * parcel when this UIControl is clicked. This way, outside observers can listen for generic
         * action strings, instead of having explicit knowledge of a control (like its name). For example,
         * we could listen for "UIControlAction::spin" instead of "BTN_SPIN_CLICKED". Likewise, multiple controls
         * can dispatch the same action, for cases where we might have two of the same buttons (basic console,
         * advanced console, etc)
         */
        public action: string;

        /**
         * Message code to post when this control has been clicked while enabled.
         */
        public postMessages: string[] = [];

        /**
         * Message code to post when this control receives an up event.
         */
        public postMessagesUp: string[] = [];

        /**
         * Message code to post when this control receives a down event.
         */
        public postMessagesDown: string[] = [];

        /**
         * Message code to post when this control has been rolled over while enabled.
         */
        public postMessagesOver: string[] = [];

        /**
         * Message code to post when this control has been rolled out while enabled.
         */
        public postMessagesOut: string[] = [];

        /**
         * Message code to post when this control has been pressed for a specific amount of time.
         */
        public postLongPressMessages: string[] = [];

        /**
         * (Optional) If long press enabled, time in seconds before posting long press messages.
         */
        public longPressThreshold: number = 0;

        /**
         * (Optional) True to enable long press messages
         */
        public longPressEnabled: boolean = false;

        /**
         * (Optional) Id of the localized string key.
         */
        public stringId: string;

        /**
         * (Optional) If set to true, control will still be accounted for during flow operations,
         * even when its isVisible property is set to false.
         * default: false
         */
        public flowWhenNotVisible: boolean = false;

        /**
         * (Optional) If set to true, the control's parent will also invalidate when this control
         * is invalidated.
         */
        public invalidateParent: boolean = true;

        /**
         * (Optional) If set to true, the control will have its pivot added to its transform after flowing.
         * This is useful for scaling it from the center, e.g. for buttons.
         */
        public autoCenterPivot: boolean = false;

        /**
         * (Optional) Indicates whether this UI control should track its over state while it's disabled.
         * Default true.
         */
        public trackOverWhileDisabled: boolean = true;

        /**
         * (Optional) Stops propagation of mouse up and down messages to the parent.
         * Default false.
         */
        public stopPropagation: boolean = false;

        /**
         * (Optional) Hit area bounding rectangle
         */
        public hitAreaBounds: Rectangle;

        /**
         * Populates this component's values with those provided in the JSON configuration.
         * @param jsonConfiguration The JSON configuration.
         */
        public populateFromJson( jsonConfiguration: any ): void {
            super.populateFromJson( jsonConfiguration );

            // Size
            if ( Utilities.exists( jsonConfiguration.size ) ) {

                // Width
                if ( Utilities.exists( jsonConfiguration.size.width ) ) {
                    if ( isNaN( jsonConfiguration.size.width ) ) {
                        throw new Error( "Expecting numeric value for UIControl's size width property for: " + jsonConfiguration.name );
                    }
                    this.size.width = jsonConfiguration.size.width;
                }

                // Height
                if ( Utilities.exists( jsonConfiguration.size.height ) ) {
                    if ( isNaN( jsonConfiguration.size.height ) ) {
                        throw new Error( "Expecting numeric value for UIControl's size width property: " + jsonConfiguration.name );
                    }
                    this.size.height = jsonConfiguration.size.height;
                }
            }

            // Margin
            if ( Utilities.exists( jsonConfiguration.margin ) ) {

                // Top
                if ( Utilities.exists( jsonConfiguration.margin.top ) ) {
                    this.margin.top = jsonConfiguration.margin.top;
                }

                // Right
                if ( Utilities.exists( jsonConfiguration.margin.right ) ) {
                    this.margin.right = jsonConfiguration.margin.right;
                }

                // Bottom
                if ( Utilities.exists( jsonConfiguration.margin.bottom ) ) {
                    this.margin.bottom = jsonConfiguration.margin.bottom;
                }

                // Left
                if ( Utilities.exists( jsonConfiguration.margin.left ) ) {
                    this.margin.left = jsonConfiguration.margin.left;
                }
            }

            // Display components
            if ( Utilities.exists( jsonConfiguration.displayComponents ) ) {
                this.displayComponents = jsonConfiguration.displayComponents;
            }

            // Hit source display component
            if ( Utilities.exists( jsonConfiguration.hitSourceDisplayComponent ) ) {
                this.hitSourceDisplayComponent = jsonConfiguration.hitSourceDisplayComponent;
            }

            // Rounding for rounded rectangle hit areas
            if ( Utilities.exists( jsonConfiguration.hitAreaCornerRadius ) ) {
                this.hitAreaCornerRadius = Number( jsonConfiguration.hitAreaCornerRadius );
            }

            // Interactive
            if ( Utilities.exists( jsonConfiguration.interactive ) ) {
                this.interactive = Boolean( jsonConfiguration.interactive );
            }

            // Action
            if ( Utilities.exists( jsonConfiguration.action ) ) {
                this.action = jsonConfiguration.action;
            }

            // Post message
            if ( Utilities.exists( jsonConfiguration.postMessages ) ) {
                this.postMessages = jsonConfiguration.postMessages;
            }

            // Post message up
            if ( Utilities.exists( jsonConfiguration.postMessagesUp ) ) {
                this.postMessagesUp = jsonConfiguration.postMessagesUp;
            }

            // Post message down
            if ( Utilities.exists( jsonConfiguration.postMessagesDown ) ) {
                this.postMessagesDown = jsonConfiguration.postMessagesDown;
            }

            // Post message over
            if ( Utilities.exists( jsonConfiguration.postMessagesOver ) ) {
                this.postMessagesOver = jsonConfiguration.postMessagesOver;
            }

            // Post message out
            if ( Utilities.exists( jsonConfiguration.postMessagesOut ) ) {
                this.postMessagesOut = jsonConfiguration.postMessagesOut;
            }

            // Post long press message
            if ( Utilities.exists( jsonConfiguration.postLongPressMessages ) ) {
                this.postLongPressMessages = jsonConfiguration.postLongPressMessages;
            }

            // Long press time enabled
            if ( Utilities.exists( jsonConfiguration.longPressEnabled ) ) {
                this.longPressEnabled = Boolean( jsonConfiguration.longPressEnabled );
            }

            // Long press time threshold
            if ( Utilities.exists( jsonConfiguration.longPressThreshold ) ) {
                this.longPressThreshold = Number( jsonConfiguration.longPressThreshold );

                if ( this.longPressThreshold <= 0 ) {
                    throw new Error( "longPressThreshold must be greater than 0 when longPressEnabled is true" );
                }

            } else if ( this.longPressEnabled ) {
                throw new Error( "longPressThreshold must be defined and greater than 0 when longPressEnabled is true" );
            }

            // Localized string key
            if ( Utilities.exists( jsonConfiguration.stringId ) ) {
                this.stringId = jsonConfiguration.stringId;
            }

            // Flow when not visible
            if ( Utilities.exists( jsonConfiguration.flowWhenNotVisible ) ) {
                this.flowWhenNotVisible = jsonConfiguration.flowWhenNotVisible;
            }

            // Invalidate parent
            if ( Utilities.exists( jsonConfiguration.invalidateParent ) ) {
                this.invalidateParent = jsonConfiguration.invalidateParent;
            }

            // Adjust for pivot
            if ( Utilities.exists( jsonConfiguration.autoCenterPivot ) ) {
                this.autoCenterPivot = Boolean( jsonConfiguration.autoCenterPivot );
            }

            if ( Utilities.exists( jsonConfiguration.trackOverWhileDisabled ) ) {
                this.trackOverWhileDisabled = Boolean( jsonConfiguration.trackOverWhileDisabled );
            }

            // Propagation of mouse up and down events to the parent
            if ( Utilities.exists( jsonConfiguration.stopPropagation ) ) {
                this.stopPropagation = jsonConfiguration.stopPropagation;
            }

            if ( Utilities.exists( jsonConfiguration.hitAreaBounds ) ) {
                let position: Vector3 = Vector3.fromJson( jsonConfiguration.hitAreaBounds.position );
                let size: Vector3 = Vector3.fromJson( jsonConfiguration.hitAreaBounds.size );
                this.hitAreaBounds = new Rectangle( position, size );
            }
        }
    }
}