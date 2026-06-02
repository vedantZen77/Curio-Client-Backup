/// <reference path="../uiControl.ts" />

module Zen {

    /**
     * A UI Panel control, which primary purpose is to contain and layout other UIControl game objects. Most notably, the
     * flow layout mode may be set in the UILayoutInformation or the UIPanelConfiguration that will automatically layout
     * our containing UIControl game objects without having to set explicit positional values.
     */
    export class UIPanel extends UIControl {

        /**
         * Configuration parameters to define the layout of the panel and its children.
         */
        protected _layoutInformation: UILayoutInformation;

        /**
         * Constructs a new instance of a UI Panel control.
         * @param config The configuration for this panel.
         */
        public constructor( config: UIPanelConfig ) {
            super( config );

            // Grab layout information config if it exists, otherwise create from new. This is for cases when
            // a panel control might be created outside of configuration guaranteeing that the object always exists.
            this._layoutInformation = new UILayoutInformation();
            if ( config.layoutInformation !== undefined ) {
                this._layoutInformation.configureFromJson( config.layoutInformation );
            } else {
                this._layoutInformation = new UILayoutInformation();
            }
        }

        /**
         * Unloads resources held by this object.
         */
        public destroy(): void {
            super.destroy();
            this._layoutInformation = undefined;
        }

        /**
         * The layout information that describes how this panel lays out its children.
         */
        public get layoutInformation(): UILayoutInformation {
            return this._layoutInformation;
        }

        /**
         * Creates and returns a clone of this component.
         */
        public clone(): UIPanel {
            let clone = new UIPanel( this._config as UIPanelConfig );
            clone.cloneFrom( this );
            return clone;
        }

        /**
         * Handle orientation change. NOTE: This object must have deviceOverrides configured for this to be called.
         * @param deviceOverride
         */
        public handleDeviceOverride( deviceOverride: any ): void {
            super.handleDeviceOverride( deviceOverride );

            const orientationConfig = this.getDeviceOverrideConfig( deviceOverride );

            if ( orientationConfig !== undefined ) {

                if ( Utilities.exists( orientationConfig.layout ) ) {

                    if ( Utilities.exists( orientationConfig.layout.horizontalOrigin ) ) {
                        this._layoutInformation.horizontalOrigin = orientationConfig.layout.horizontalOrigin;
                        this.invalidate();
                    }

                    if ( Utilities.exists( orientationConfig.layout.verticalOrigin ) ) {
                        this._layoutInformation.verticalOrigin = orientationConfig.layout.verticalOrigin;
                        this.invalidate();
                    }
                }
            }
        }

        /**
         * Control layout functionality that only occurs when the control is visible in the display hierarchy.
         */
        protected layoutWhenVisible(): void {
            super.layoutWhenVisible();

            // Flow layout
            if ( this._layoutInformation.layoutMode === UILayoutMode.FLOW ) {
                this.flow();
            }

            // Layout children
            for ( let controlChild of this.content.children as UIControl[] ) {
                controlChild.layout();
            }

            // Calculate the extents of this control's content
            this.calculateContentExtents();
        }

        /**
         * Performs bounds checking on a child within the context of performing flow operations, ignoring
         * edges where children should be allowed to overflow particular edges based off the flow directions.
         * For example when flowing down and right, we don't want to allow overflow to the right but do allow
         * for overflow on the bottom edge.
         * @param child
         */
        protected isInFlowBounds( child: UIControl ): boolean {

            // If in horizontal flow, against our left and right edges (we will allow overflow vertically)
            if ( this._layoutInformation.flowPriority === UIFlowPriority.HORIZONTAL ) {
                if ( child.rightEdge > this.size.width - this.layoutInformation.padding.right ) {
                    return false;
                }
                if ( child.leftEdge < this.layoutInformation.padding.left ) {
                    return false;
                }
            }

            // If in horizontal flow, against our top and bottom edges (we will allow overflow horizontally)
            if ( this._layoutInformation.flowPriority === UIFlowPriority.VERTICAL ) {
                if ( child.topEdge < this.layoutInformation.padding.top ) {
                    return false;
                }
                if ( child.bottomEdge > this.size.height - this.layoutInformation.padding.bottom ) {
                    return false;
                }
            }

            return true;
        }

        /**
         * Performs the flow layout operation.
         */
        protected flow(): void {
            let uiChildren: UIControl[] = [];

            // Only track our controls which are alive
            for ( let controlChild of this.content.children as UIControl[] ) {
                if ( controlChild.isVisible || controlChild.flowWhenNotVisible ) {
                    uiChildren.push( controlChild );
                }
            }

            if ( uiChildren.length === 0 ) {
                return;
            }

            if ( !this.isVisible && !this.flowWhenNotVisible ) {
                return;
            }

            let layout: UILayoutInformation = this._layoutInformation;
            let hFlow: UIHorizontalFlow = layout.horizontalFlow;
            let vFlow: UIVerticalFlow = layout.verticalFlow;
            let firstChild: UIControl = uiChildren[0];
            let currentChild: UIControl;
            let previousChild: UIControl;
            let touchedChildren: UIControl[] = [firstChild];

            // Initialize position of first child
            firstChild.transform.position.x = layout.padding.left;
            firstChild.transform.position.y = layout.padding.top;

            // Derive values from our first child
            let maxWidth: number = firstChild.outerSize.width;
            let maxHeight: number = firstChild.outerSize.height;

            // Set our initial position based off our hFlow and vFlow directions. This serves as our initial position that
            // subsequent child elements will walk from, and also allow for alignment to naturally work.
            if ( hFlow === UIHorizontalFlow.LEFT_TO_RIGHT && vFlow === UIVerticalFlow.TOP_TO_BOTTOM ) {
                // Top left
                firstChild.transform.position.x = layout.padding.left;
                firstChild.transform.position.y = layout.padding.top;
            } else if ( hFlow === UIHorizontalFlow.LEFT_TO_RIGHT && vFlow === UIVerticalFlow.BOTTOM_TO_TOP ) {
                // Bottom left
                firstChild.transform.position.x = layout.padding.left;
                firstChild.transform.position.y = this.outerSize.height - firstChild.outerSize.height - layout.padding.bottom;
            } else if ( hFlow === UIHorizontalFlow.RIGHT_TO_LEFT && vFlow === UIVerticalFlow.TOP_TO_BOTTOM ) {
                // Top right
                firstChild.transform.position.x = this.outerSize.width - firstChild.outerSize.width - layout.padding.right;
                firstChild.transform.position.y = layout.padding.top;
            } else if ( hFlow === UIHorizontalFlow.RIGHT_TO_LEFT && vFlow === UIVerticalFlow.BOTTOM_TO_TOP ) {
                // Bottom right
                firstChild.transform.position.x = this.outerSize.width - firstChild.outerSize.width - layout.padding.right;
                firstChild.transform.position.y = this.outerSize.height - firstChild.outerSize.height - layout.padding.bottom;
            }

            // Loop through all subsequent child elements
            for ( let i = 1; i < uiChildren.length; i++ ) {

                currentChild = uiChildren[i];
                previousChild = uiChildren[i - 1];

                // Step
                this.flowStep( currentChild, previousChild );

                // Check if we exceeded our bounds when performing a step. If we did, we will "reset" and set our child element
                // to its new position based off our layout information parameters.
                if ( this.layoutInformation.wrapContent && !this.isInFlowBounds( currentChild ) ) {

                    // Handle flow priority
                    if ( layout.flowPriority === UIFlowPriority.HORIZONTAL ) {

                        // Position horizontally based off our horizontal flow direction
                        if ( hFlow === UIHorizontalFlow.LEFT_TO_RIGHT ) {
                            currentChild.transform.position.x = layout.padding.left;
                        } else {
                            currentChild.transform.position.x = this.outerSize.width - currentChild.outerSize.width - layout.padding.right;
                        }

                        // Position vertically based off our vertical flow direction
                        if ( vFlow === UIVerticalFlow.TOP_TO_BOTTOM ) {
                            currentChild.transform.position.y += maxHeight;
                        } else {
                            currentChild.transform.position.y -= maxHeight;
                        }

                    } else {

                        // Position horizontally based off our horizontal flow direction
                        if ( hFlow === UIHorizontalFlow.LEFT_TO_RIGHT ) {
                            currentChild.transform.position.x += maxWidth;
                        } else {
                            currentChild.transform.position.x -= maxWidth;
                        }

                        // Position vertically based off our vertical flow direction
                        if ( vFlow === UIVerticalFlow.TOP_TO_BOTTOM ) {
                            currentChild.transform.position.y = layout.padding.top;
                        } else {
                            currentChild.transform.position.y = this.outerSize.height - currentChild.outerSize.height - layout.padding.bottom;
                        }
                    }

                    // Save our max size dimensions
                    maxWidth = currentChild.outerSize.width;
                    maxHeight = currentChild.outerSize.height;

                    // Perform alignment
                    this.performAlignment( touchedChildren );
                    touchedChildren = [currentChild];
                } else {
                    touchedChildren.push( currentChild );
                }

                // Track max width and height
                maxWidth = Math.max( currentChild.outerSize.width, maxWidth );
                maxHeight = Math.max( currentChild.outerSize.height, maxHeight );
            }

            // Perform alignment on our final row/column
            this.performAlignment( touchedChildren );

            // Perform final alignment on our entire group of children. For example, in horizontal mode if
            // vAlign is set to "bottom", the group as a whole will be aligned to the bottom.
            this.performGroupAlignment( uiChildren );

            // Adjust children so they are offset by their pivot to allow for center scaling.
            this.adjustTransformForPivot( uiChildren );
        }

        /**
         * Performs an individual flow step on a single child.
         * @param currentChild      The current child to operate on.
         * @param previousChild     The previous child operated on, which the current child will be relative to.
         */
        protected flowStep( currentChild: UIControl, previousChild: UIControl ) {
            let layout: UILayoutInformation = this._layoutInformation;
            let hFlow: UIHorizontalFlow = layout.horizontalFlow;
            let vFlow: UIVerticalFlow = layout.verticalFlow;

            if ( layout.flowPriority === UIFlowPriority.HORIZONTAL ) {
                if ( hFlow === UIHorizontalFlow.LEFT_TO_RIGHT ) {
                    this.alignToRightEdge( currentChild, previousChild );
                } else {
                    this.alignToLeftEdge( currentChild, previousChild );
                }
            } else {
                if ( vFlow === UIVerticalFlow.TOP_TO_BOTTOM ) {
                    this.alignToBottomEdge( currentChild, previousChild );
                } else {
                    this.alignToTopEdge( currentChild, previousChild );
                }
            }
        }

        /**
         * Performs alignment on a passed set of children. The passed children are assumed to be what either makes up
         * a "row" or a "column".
         * @param children
         */
        protected performAlignment( children: UIControl[] ): void {
            let layout = this._layoutInformation;

            let totalWidth = 0;
            let totalHeight = 0;
            let maxWidth = 0;
            let maxHeight = 0;
            let hPadding = layout.padding.left + layout.padding.right;
            let vPadding = layout.padding.top + layout.padding.bottom;
            let ratioH = 0;
            let ratioV = 0;
            let offsetX = 0;
            let offsetY = 0;

            // Derive horizontal alignment ratio
            switch ( layout.horizontalAlignment ) {
                case UIHorizontalAlignment.RIGHT:
                    ratioH = 1;
                    break;
                case UIHorizontalAlignment.CENTER:
                    ratioH = 0.5;
                    break;
                default:
                    ratioH = 0;
                    break;
            }

            // Derive vertical alignment ratio
            switch ( layout.verticalAlignment ) {
                case UIVerticalAlignment.BOTTOM:
                    ratioV = 1;
                    break;
                case UIVerticalAlignment.MIDDLE:
                    ratioV = 0.5;
                    break;
                default:
                    ratioV = 0;
                    break;
            }

            // Reverse based off flow
            if ( layout.horizontalFlow === UIHorizontalFlow.RIGHT_TO_LEFT ) {
                ratioH *= -1;
            }
            if ( layout.verticalFlow === UIVerticalFlow.BOTTOM_TO_TOP ) {
                ratioV *= -1;
            }

            // Calculate total width and height
            for ( const child of children ) {
                totalWidth += child.size.width;
                totalHeight += child.size.height;
                maxWidth = Math.max( maxWidth, child.size.width );
                maxHeight = Math.max( maxHeight, child.size.height );
            }

            // Perform alignments
            if ( layout.flowPriority === UIFlowPriority.HORIZONTAL ) {

                // Horizontal
                offsetX = ( this._size.width - totalWidth - hPadding ) * ratioH;
                children.forEach( ( c ) => { c.transform.position.x += offsetX; } );

                // Vertical
                children.forEach( ( c ) => { c.transform.position.y += ( maxHeight - c.size.height ) * ratioV; } );

            } else {

                // Vertical
                offsetY = ( this._size.height - totalHeight - vPadding ) * ratioV;
                children.forEach( ( c ) => { c.transform.position.y += offsetY; } );

                // Horizontal
                children.forEach( ( c ) => { c.transform.position.x += ( maxWidth - c.size.width ) * ratioH; } );
            }
        }

        /**
         * Performs the final alignment step on all children as a whole. This is used for cases where,
         * for example, in a horizontal flow we want our vAlign propety to allow us to align all children
         * to the bottom edge.
         * @param children
         */
        protected performGroupAlignment( children: UIControl[] ): void {
            let layout: UILayoutInformation = this._layoutInformation;

            // Calculate the bounds of our children
            let top: number = this.bottomEdge;
            let right: number = 0;
            let bottom: number = 0;
            let left: number = this.rightEdge;
            for ( let child of children ) {
                top = Math.min( top, child.topEdge );
                right = Math.max( right, child.rightEdge + child.margin.left + child.margin.right );
                bottom = Math.max( bottom, child.bottomEdge + child.margin.top + child.margin.bottom );
                left = Math.min( left, child.leftEdge );
            }

            // Align all children to the horizontal origin
            switch ( layout.horizontalOrigin ) {
                case UIHorizontalAlignment.LEFT:
                    this.alignGroupToLeftEdge( children, top, right, bottom, left );
                    break;
                case UIHorizontalAlignment.CENTER:
                    this.alignGroupToCenter( children, top, right, bottom, left );
                    break;
                case UIHorizontalAlignment.RIGHT:
                    this.alignGroupToRightEdge( children, top, right, bottom, left );
                    break;
            }

            // Align all children to the vertical origin
            switch ( layout.verticalOrigin ) {
                case UIVerticalAlignment.TOP:
                    this.alignGroupToTopEdge( children, top, right, bottom, left );
                    break;
                case UIVerticalAlignment.MIDDLE:
                    this.alignGroupToMiddle( children, top, right, bottom, left );
                    break;
                case UIVerticalAlignment.BOTTOM:
                    this.alignGroupToBottomEdge( children, top, right, bottom, left );
                    break;
            }
        }

        /**
         * Given a group of controls, adds their pivots to their transforms to allow for center scaling.
         * @param children The children to adjust positions of.
         */
        protected adjustTransformForPivot( children: UIControl[] ): void {
            for ( const child of children ) {
                if ( child.autoCenterPivot ) {
                    child.transform.position.x += child.pivot.x;
                    child.transform.position.y += child.pivot.y;
                }
            }
        }

        /**
         * Aligns a child to the left edge of a sibling.
         * @param child     Target child to position.
         * @param sibling   Sibling child to align the target child to relatively.
         */
        protected alignToLeftEdge( child: UIControl, sibling: UIControl ): void {
            child.transform.position.x = sibling.transform.position.x - child.outerSize.width;

            if ( this._layoutInformation.verticalFlow === UIVerticalFlow.TOP_TO_BOTTOM ) {
                child.transform.position.y = sibling.transform.position.y;
            } else {
                child.transform.position.y = sibling.transform.position.y - ( child.outerSize.height - sibling.outerSize.height );
            }
        }

        /**
         * Aligns a child to the right edge of a sibling.
         * @param child     Target child to position.
         * @param sibling   Sibling child to attach the target child to relatively.
         */
        protected alignToRightEdge( child: UIControl, sibling: UIControl ): void {
            child.transform.position.x = sibling.transform.position.x + sibling.outerSize.width;

            if ( this._layoutInformation.verticalFlow === UIVerticalFlow.TOP_TO_BOTTOM ) {
                child.transform.position.y = sibling.transform.position.y;
            } else {
                child.transform.position.y = sibling.transform.position.y - ( child.outerSize.height - sibling.outerSize.height );
            }
        }

        /**
         * Aligns a child to the top edge of a sibling.
         * @param child     Target child to position.
         * @param sibling   Sibling child to attach the target child to relatively.
         */
        protected alignToTopEdge( child: UIControl, sibling: UIControl ): void {
            child.transform.position.y = sibling.transform.position.y - child.outerSize.height;

            if ( this._layoutInformation.horizontalFlow === UIHorizontalFlow.LEFT_TO_RIGHT ) {
                child.transform.position.x = sibling.transform.position.x;
            } else {
                child.transform.position.x = sibling.transform.position.x - ( child.outerSize.width - sibling.outerSize.width );
            }
        }

        /**
         * Aligns a child to the bottom edge of a sibling.
         * @param child     Target child to position.
         * @param sibling   Sibling child to attach the target child to relatively.
         */
        protected alignToBottomEdge( child: UIControl, sibling: UIControl ): void {
            child.transform.position.y = sibling.transform.position.y + sibling.outerSize.height;

            if ( this._layoutInformation.horizontalFlow === UIHorizontalFlow.LEFT_TO_RIGHT ) {
                child.transform.position.x = sibling.transform.position.x;
            } else {
                child.transform.position.x = sibling.transform.position.x - ( child.outerSize.width - sibling.outerSize.width );
            }
        }

        /**
         * Aligns all children, as a group, to the left edge of this UIPanel.
         * @param children  Children to align.
         * @param top       Top edge of grouped children.
         * @param right     Right edge of grouped children.
         * @param bottom    Bottom edge of grouped children.
         * @param left      Left edge of grouped children.
         */
        protected alignGroupToLeftEdge( children: UIControl[], top: number, right: number, bottom: number, left: number ) {
            let layout: UILayoutInformation = this._layoutInformation;
            let dx = 0 - left + layout.padding.left;
            for ( let child of children ) {
                child.transform.position.x += dx;
            }
        }

        /**
         * Aligns all children, as a group, to the horizontal center of this UIPanel.
         * @param children  Children to align.
         * @param top       Top edge of grouped children.
         * @param right     Right edge of grouped children.
         * @param bottom    Bottom edge of grouped children.
         * @param left      Left edge of grouped children.
         */
        protected alignGroupToCenter( children: UIControl[], top: number, right: number, bottom: number, left: number ) {
            let layout: UILayoutInformation = this._layoutInformation;
            let dx = ( this.size.width - right - layout.padding.right ) * 0.5;
            for ( let child of children ) {
                child.transform.position.x += dx;
            }
        }

        /**
         * Aligns all children, as a group, to the right edge of this UIPanel.
         * @param children  Children to align.
         * @param top       Top edge of grouped children.
         * @param right     Right edge of grouped children.
         * @param bottom    Bottom edge of grouped children.
         * @param left      Left edge of grouped children.
         */
        protected alignGroupToRightEdge( children: UIControl[], top: number, right: number, bottom: number, left: number ) {
            let layout: UILayoutInformation = this._layoutInformation;
            let dx = this.size.width - right - layout.padding.right;
            for ( let child of children ) {
                child.transform.position.x += dx;
            }
        }

        /**
         * Aligns all children, as a group, to the top edge of this UIPanel.
         * @param children  Children to align.
         * @param top       Top edge of grouped children.
         * @param right     Right edge of grouped children.
         * @param bottom    Bottom edge of grouped children.
         * @param left      Left edge of grouped children.
         */
        protected alignGroupToTopEdge( children: UIControl[], top: number, right: number, bottom: number, left: number ) {
            let layout: UILayoutInformation = this._layoutInformation;
            let dy = 0 - top + layout.padding.top;
            for ( let child of children ) {
                child.transform.position.y += dy;
            }
        }

        /**
         * Aligns all children, as a group, to the vertical middle of this UIPanel.
         * @param children  Children to align.
         * @param top       Top edge of grouped children.
         * @param right     Right edge of grouped children.
         * @param bottom    Bottom edge of grouped children.
         * @param left      Left edge of grouped children.
         */
        protected alignGroupToMiddle( children: UIControl[], top: number, right: number, bottom: number, left: number ) {
            let layout: UILayoutInformation = this._layoutInformation;
            let dy = ( this.size.height - bottom - layout.padding.bottom ) * 0.5;
            for ( let child of children ) {
                child.transform.position.y += dy;
            }
        }

        /**
         * Aligns all children, as a group, to the right edge of this UIPanel.
         * @param children  Children to align.
         * @param top       Top edge of grouped children.
         * @param right     Right edge of grouped children.
         * @param bottom    Bottom edge of grouped children.
         * @param left      Left edge of grouped children.
         */
        protected alignGroupToBottomEdge( children: UIControl[], top: number, right: number, bottom: number, left: number ) {
            let layout: UILayoutInformation = this._layoutInformation;
            let dy = this.size.height - bottom - layout.padding.bottom;
            for ( let child of children ) {
                child.transform.position.y += dy;
            }
        }
    }
}