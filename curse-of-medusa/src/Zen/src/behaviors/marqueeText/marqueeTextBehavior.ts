module Zen {

    /**
     * Scrolls text across its container.
     */
    export class MarqueeTextBehavior extends TriggerOnMessageBehavior {

        /**
         * Casted owner entity. Verified in initialize.
         */
        private _ownerCasted: BaseTextComponent;

        /**
         * The name of the timer run before scrolling.
         */
        private _beforeTimerName: string;

        /**
         * The name of the timer run after the text has finished scrolling.
         */
        private _afterTimerName: string;

        /**
         * Whether the animation is currently running in reverse.
         * Will only become true if bounce is configured true.
         */
        private _inReverse: boolean;

        /**
         * The target location to scroll to.
         */
        private _scrollTarget: number;

        /**
         * Whether this text needs to scroll at all.
         * If the text fits completely within its container and alwaysScroll is false, we will center the text and not scroll it.
         */
        private _needsToScroll: boolean;

        /**
         * If this loop has been triggered to break on the completion of the current animation.
         */
        private _loopBroken: boolean;

        /**
         * The instance of the Tween handling the current scrolling.
         */
        private _scrollTween: Tween;

        /**
         * Casted config.
         */
        protected _config: MarqueeTextBehaviorConfig;

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: MarqueeTextBehaviorConfig ) {
            super( config );
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: IGameEntity, components: ComponentDictionary, behaviors: BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            // This must be attached to text.
            if ( !( this.owner instanceof BaseTextComponent ) && !( this.owner instanceof UILabel ) ) {
                throw new Error( `MarqueeTextBehavior::initialize (${ this.name }) must be attached to a text component.` );
            }

            // Save the casted owner now that it's verified.
            this._ownerCasted = ( this.owner as BaseTextComponent );

            // If no scroll width was configured, use the bounds of the attached text.
            if ( this._config.scrollAreaWidth === undefined ) {
                this._config.scrollAreaWidth = this._ownerCasted.clientAreaWidth;
                if ( this._config.scrollAreaWidth === undefined ) {
                    throw new MissingConfigFieldError( this, this.name, "scrollAreaWidth", "Must have either scrollAreaWidth in this config, " +
                        "or clientAreaWidth in the config for the text component." );
                }
            }
        }

        /**
         * Performs operations required before the first update on this behavior.
         */
        public preupdate(): void {
            super.preupdate();

            // Sub to messages.
            this.subscribeAll( this._config.doLoopBreakMessages, this.doLoopBreak.bind( this ) );
            this.subscribeAll( this._config.doScrollStopMessages, this.doScrollStop.bind( this ) );
        }

        /**
         * Triggers the behavior of this component.
         * @param userData The user data which can be passed along with the trigger event.
         */
        public trigger( userData: any ): void {
            super.trigger( userData );

            // Trigger the scrolling behavior.
            this.setupScrolling();

            // Initialize the flags.
            this._loopBroken = false;
            this._inReverse = false;
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): MarqueeTextBehavior {
            return new MarqueeTextBehavior( this._config );
        }

        /**
         * Sets this behavior up to perform the scrolling.
         */
        private setupScrolling(): void {

            // Kill any lingering timers
            TimerManager.stopTimer( this._beforeTimerName );
            TimerManager.stopTimer( this._afterTimerName );

            // Snap the text to its starting location.
            this.setInitialTextPosition();

            // Calculate the scrolling target.
            this.getScrollTarget();

            // If we don't need to scroll ( the text fits in bounds ), do nothing more.
            if ( !this._needsToScroll ) {
                return;
            }

            // Start the timer, if configured, before scrolling.
            if ( this._config.delayBeforeScrolling ) {
                this._beforeTimerName = TimerManager.startUniqueTimer( `${ this.name }:${ this._ownerCasted.uniqueName }:DelayBeforeScrollingTimer`,
                    this._config.delayBeforeScrolling,
                    this.scrollText.bind( this ) );
            } else {
                this.scrollText();
            }
        }

        /**
         * Sets the text to its initial position for scrolling.
         */
        private setInitialTextPosition(): void {

            const startFromRight: boolean = !this._inReverse;
            this._ownerCasted.transform.position.x = this.getScrollOffset( startFromRight );
        }

        /**
         * Gets the scrolling target location and sets it to this._scrollTarget.
         * Also sets this._needsToScroll based on whether the current and target are different.
         */
        private getScrollTarget(): void {

            const scrollingRight: boolean = this._inReverse;
            this._scrollTarget = this.getScrollOffset( scrollingRight );

            this._needsToScroll = ( this._config.alwaysScroll || this._scrollTarget !== this._ownerCasted.transform.position.x );
        }

        /**
         * Calculate the position offset at one end of the scrolling bounds.
         * @param targetRightExtreme Whether to get the right position or the left.
         */
        private getScrollOffset( targetRightExtreme: boolean ): number {

            let scrollOffset: number;
            let textWidth: number = this._ownerCasted.dimensions.width;

            // Normalize all text to center alignment for consistent calculation.
            switch ( this._ownerCasted.hAlign ) {
                case HorizontalAlignment.LEFT:
                    scrollOffset = textWidth * -0.5;
                    break;
                case HorizontalAlignment.RIGHT:
                    scrollOffset = textWidth * 0.5;
                    break;
                default:
                    scrollOffset = 0;
                    break;
            }

            // If the text is smaller than the bounds (it fits already), just stick the text in the middle of the scroll area.
            if ( !this._config.alwaysScroll && textWidth < this._config.scrollAreaWidth ) {
                return scrollOffset;
            }

            // Calculate the offset to align appropriately.
            let scrollingBoundOffset: number;
            scrollingBoundOffset = ( textWidth - this._config.scrollAreaWidth ) * 0.5;
            if ( this._config.scrollOutOfBounds ) {
                scrollingBoundOffset += this._config.scrollAreaWidth;
            }
            scrollOffset += ( targetRightExtreme ? scrollingBoundOffset : -scrollingBoundOffset );

            return scrollOffset;
        }

        /**
         * Performs the tween to scroll the text.
         */
        private scrollText(): void {

            // Calculate the duration based on the configured rate and the calculated distance.
            let scrollDuration: number = Math.abs( ( this._scrollTarget - this._ownerCasted.transform.position.x ) / this._config.scrollRate );
            this._scrollTween = Tween.to( this._ownerCasted, scrollDuration, { "transform.position.x": this._scrollTarget },
                { onComplete: this.onScrollFinished.bind( this ) } );
        }

        /**
         * Triggered when the scroll tween has completed.
         * Initiates the next loop iteration, if configured.
         */
        private onScrollFinished(): void {

            // Clear the tween reference.
            this._scrollTween = undefined;

            // If we're not looping, we're all done here.
            if ( !this._config.loop || this._loopBroken ) {
                return;
            }

            // Switch direction if we're bouncing.
            if ( this._config.bounce ) {
                this._inReverse = !this._inReverse;
            }

            // Start the timer, if configured, before moving to the next iteration.
            if ( this._config.delayAfterScrolling ) {
                this._afterTimerName = TimerManager.startUniqueTimer( `${ this.name }:${ this._ownerCasted.uniqueName }:DelayAfterScrollingTimer`,
                    this._config.delayBeforeScrolling,
                    this.setupScrolling.bind( this ) );
            } else {
                this.setupScrolling();
            }
        }

        /**
         * Sets this loop to break on next completion.
         * @param message The message which triggered this.
         */
        private doLoopBreak( message: IMessagePackage ): boolean {
            this._loopBroken = true;
            return true;
        }

        /**
         * Stops the text scrolling immediately.
         * @param message The message which triggered this.
         */
        private doScrollStop( message: IMessagePackage ): boolean {

            if ( this._scrollTween === undefined ) {
                return false;
            }

            this._loopBroken = true;
            this._scrollTween.destroy();
            this._scrollTween = undefined;
            return true;
        }
    }
}