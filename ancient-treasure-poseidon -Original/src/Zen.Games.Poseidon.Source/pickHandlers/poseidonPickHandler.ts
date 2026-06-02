module Game {

    /**
     * A pick bonus handler which plays animations on the target object.
     */
    export class PoseidonPickHandler extends Zen.BaseSubscribable implements Zen.PickBonus.IPickBonusPickHandler {

        /**
         * Data related to pip meters.
         */
        private _pipComponentNamesById: Zen.Dictionary<string[]> = {};
        private _pipComponentsById: Zen.Dictionary<Zen.SpineAnimationComponent> = {};
        private _pipBones: string[];
        private _pipFillAnimations: string[];
        private _pipsCollectedById: Zen.Dictionary<number> = {};

        /**
         * Fields to control the comet construction and execution.
         */
        private _cometTrailComponentName: string;
        private _cometTrailTweenConfig: Zen.TweenConfig;
        private _activeTweens: Zen.Tween[] = [];

        /**
         * The color the collect comet trail should be tinted to based on the result ID.
         */
        private _cometTrailColorByResultId: Zen.Dictionary<Zen.Color> = {};

        /**
         * List of the valid pick result ids for processing by this handler.
         */
        private _filterResultIds: string[] = [];

        /**
         * The skin to use initially when all items are instantiated or when the pick bonus resets.
         */
        private _initialSkinByComponent: Zen.Dictionary<string>;

        /**
         * The messages to send when winning money in a bonus mapped by result ID (e.g. "Mini").
         * These are only sent if the winnings are >1x the bet.
         */
        private _messagesOnWinByResultId: Zen.Dictionary<Zen.MessagePackage[]> = {};

        /**
         * The messages to send when the bonus completes mapped by result ID (e.g. "Mini").
         * These are sent regardless of how much is won relative to the bet.
         */
        private _messagesOnCompleteByResultId: Zen.Dictionary<Zen.MessagePackage[]> = {};

        /**
         * Map of resulting pick items to a sub-map of skins to set for each component attached to the pick item.
         */
        private _postPickSkinByIdThenByComponent: Zen.Dictionary<Zen.Dictionary<string>> = {};

        /**
         * The string type used to denote via config that this pick handler type should be used.
         */
        public type: string = "poseidonPickHandler";

        /**
         * The signal that will be emitted from when this handler completes.
         */
        public onPickHandlingComplete: Zen.BaseSignal;

        /**
         * Constructs a new instance of this pick item handler. This is a factory product and as such configurable
         * properties must be passed via {@link applyParams}.
         */
        public constructor() {
            super();
            this.onPickHandlingComplete = new Zen.BaseSignal();
        }

        /**
         * Loads the settings from the provided config into this object.
         * @param params The config to populate from.
         */
        public applyParams( params: any ): void {
            this._initialSkinByComponent = params.initialSkinByComponent;

            for ( let id of Object.keys( params.resultIdMap ) ) {
                this._filterResultIds.push( id );

                const resultParams = params.resultIdMap[id];
                this._postPickSkinByIdThenByComponent[id] = resultParams.postPickSkinByComponent;
                this._pipComponentNamesById[id] = resultParams.pipComponentNames;
                this._messagesOnWinByResultId[id] = Zen.MessagePackage.fromJsonArray( resultParams.messagesOnWin, Zen.MessagePostType.POST_PRIORITY );
                this._messagesOnCompleteByResultId[id] = Zen.MessagePackage.fromJsonArray( resultParams.messagesOnComplete, Zen.MessagePostType.POST_PRIORITY );

                if ( resultParams.cometTrailColor ) {
                    this._cometTrailColorByResultId[id] = Zen.Color.fromString( resultParams.cometTrailColor );
                }
            }

            this._pipBones = params.pipBones;
            this._pipFillAnimations = params.pipFillAnimations;
            this._cometTrailComponentName = params.cometTrailComponentName;
            this._cometTrailTweenConfig = new Zen.TweenConfig( params.cometTrailTween );

            this.subscribe( Zen.BrowserManager.MESSAGE_ORIENTATION_CHANGED, this.onOrientationChanged.bind( this ) );
        }

        /**
         * Called by the pick manager when an item should be reset to its default, unselected state.
         * @param item The item whose state should be set.
         */
        public onReset( item: Zen.PickBonus.PickBonusItem ): void {

            // Reset the count of pips collected for each jackpot tier
            this._pipsCollectedById = {};

            this.applySkins( item, this._initialSkinByComponent );
        }

        /**
         * Called by the pick manager when an item is selected for pick, right before the pick request is sent.
         * @param item The game object representing the item that was selected to be picked.
         */
        public onPrePick( item: Zen.PickBonus.PickBonusItem ): void {
            Zen.Message.postPriority( Zen.Slots.FinancialMessage.SHOW_PACKET_BALANCE );
        }

        /**
         * Called by the pick manager when an item is successfully picked, after the server response comes in.
         * @param item The game object representing the item that was successfully picked.
         * @param pick The resulting pick data, parsed from the server response.
         * @param immediate (Optional) Whether the pick should run immediately.
         */
        public onPick( item: Zen.PickBonus.PickBonusItem, pick: Zen.Slots.IBonusPick, immediate?: boolean ): void {
            const resultId = this.getResultId( pick );
            this.getPipComponentReference( resultId );

            this.applySkins( item, this._postPickSkinByIdThenByComponent[resultId] );

            // Increment pips collected
            if ( !Zen.Utilities.exists( this._pipsCollectedById[resultId] ) ) {
                this._pipsCollectedById[resultId] = 1;
            } else {
                this._pipsCollectedById[resultId]++;
            }

            // For immediate picks (e.g. on refresh), just play the pip fill animation.
            if ( immediate ) {
                const pipComponent = this._pipComponentsById[resultId];
                const pipsCollected = this._pipsCollectedById[resultId];
                pipComponent.findAndPlay( this._pipFillAnimations[pipsCollected - 1] );
            } else {

                // For non-immediate picks play the comet collect animation.
                // The end of the collect tween will trigger the pip fill animation.
                this.playPickComet( item, pick );
            }

            this.onPickHandlingComplete.emit();
        }

        /**
         * Called by pick managers when their pick bonus is complete.
         * @param items The item which were a part of the completing pick bonus.
         */
        public onComplete( items: Zen.PickBonus.PickBonusItem[] ): void {
            const bonusGame: Zen.Slots.IBonusGame = Zen.DataManager.getValue( Zen.Slots.BonusGameData.CURRENT_GAME );
            const picksByResultId: Zen.Dictionary<number> = {};

            for ( const pickedItem of bonusGame.picks ) {
                const resultId = pickedItem.results[0].id;

                if ( picksByResultId[resultId] === undefined ) {
                    picksByResultId[resultId] = 1;
                } else {
                    ++picksByResultId[resultId];
                }
            }

            let resultIdWithMostPicks: string;
            for ( const resultId of Object.keys( picksByResultId ) ) {
                if ( resultIdWithMostPicks === undefined || picksByResultId[resultId] > picksByResultId[resultIdWithMostPicks] ) {
                    resultIdWithMostPicks = resultId;
                }
            }

            Zen.Message.postPackages( this._messagesOnCompleteByResultId[resultIdWithMostPicks] );

            const winMultiplier: number = ( bonusGame.winAmount / Zen.DataManager.getValue<number>( Zen.Slots.BetData.BET_SIZE ) );
            if ( winMultiplier > 1 ) {
                Zen.Message.postPackages( this._messagesOnWinByResultId[resultIdWithMostPicks] );
            }
        }

        /**
         * Sets the skin on the target pick item based on the provided dictionary.
         * @param item The item whose components should have skins set.
         * @param skin The name of the skin to apply to each component.
         */
        protected applySkins( item: Zen.PickBonus.PickBonusItem, skinMap: Zen.Dictionary<string> ): void {
            if ( !Zen.Utilities.exists( skinMap ) ) {
                return;
            }

            for ( const componentName of Object.keys( skinMap ) ) {

                // Get a reference to the component on the given item, skipping if it's not present
                const component = item.getComponentByName<Zen.SpineAnimationComponent>( componentName );
                if ( component === undefined ) {
                    continue;
                }

                component.skin = skinMap[componentName];
            }
        }

        /**
         * Dynamically creates a spine that animates as it trails from selected pick items over to their associated pip.
         * @param item The item which was picked.
         * @param pick The pick that was made whose result should be filled.
         */
        protected playPickComet( item: Zen.PickBonus.PickBonusItem, pick: Zen.Slots.IBonusPick ): void {
            const resultId = this.getResultId( pick );

            // Get a reference to the pip component if it hasn't be retrieved yet.
            // This will throw an error if it fails to retrieve the reference.
            this.getPipComponentReference( resultId );
            const pipComponent = this._pipComponentsById[resultId];
            const pipsCollected = this._pipsCollectedById[resultId];

            // Get a reference to the picked item's particle emitter and bail out if we failed
            // This is possible if the user clicks very quickly on refresh and the emitter isn't loaded yet
            const cometTrailEmitter: Zen.ParticleEmitterComponent = item.getComponentByName( this._cometTrailComponentName );
            if ( !Zen.Utilities.exists( cometTrailEmitter ) || !cometTrailEmitter.isLoaded ) {

                // When the emitter isn't loaded, just play the pip fill animation immediately instead of relying on the trail.
                pipComponent.findAndPlay( this._pipFillAnimations[pipsCollected - 1] );
                return;
            }

            // Reset the emitter's initial position before continuing
            cometTrailEmitter.updateSpawnPosition( 0, 0 );
            const targetPosition = Zen.Vector2.zero;

            // Get the root location for the emitter.
            const selectedPickLocation: Zen.Transform = item.getWorldTransform();

            // Calculate the location to tween the comet to.
            const pipComponentWorldTransform = pipComponent.getWorldTransform();
            const pipTransform = pipComponent.getAttachmentTransform( this._pipBones[pipsCollected - 1] );

            const boneOffset = pipComponentWorldTransform.position.add( Zen.Vector3.multiply( pipTransform.position, pipComponentWorldTransform.scale ) );
            boneOffset.subtract( selectedPickLocation.position ).divide( cometTrailEmitter.getWorldTransform().scale );

            // Bring the selected item to the front of its container to ensure its comet appear on top
            const parent = item.getParent();
            parent.setChildIndex( item, parent.children.length - 1 );

            // Tween the comet's location towards the pip's calculated location
            const tweenConfig = Zen.ObjectUtilities.clone( this._cometTrailTweenConfig );
            tweenConfig.to = { x: boneOffset.x, y: boneOffset.y };

            // Update the comet's color if we have a color configured for this result ID.
            const cometColor = this._cometTrailColorByResultId[resultId];
            if ( cometColor ) {
                const emitterColor = cometTrailEmitter.emitter?.internalData?.startColor?.value;

                if ( emitterColor ) {
                    emitterColor.r = cometColor.r;
                    emitterColor.g = cometColor.g;
                    emitterColor.b = cometColor.b;
                }
            }

            this._activeTweens.push( Zen.Tween.fromJson( targetPosition, tweenConfig )
                .onStart( () => {
                    cometTrailEmitter.isEmitting = cometTrailEmitter.isVisible = true;
                } ).onUpdate( () => {
                    cometTrailEmitter.updateSpawnPosition( targetPosition.x, targetPosition.y );
                } ).onComplete( () => {
                    cometTrailEmitter.updateSpawnPosition( 0, 0 );
                    cometTrailEmitter.isEmitting = cometTrailEmitter.isVisible = false;

                    pipComponent.findAndPlay( this._pipFillAnimations[pipsCollected - 1] );
                } )
            );
        }

        /**
         * Gets references to pip animators in the level. Will hard error if any are missing, so
         * this shouldn't be called until the containers are definitely loaded.
         * @param resultId The pick bonus result whose pip component reference will be retrieved.
         */
        private getPipComponentReference( resultId: string ): Zen.SpineAnimationComponent {

            // If the reference to this pip component has already been retrieved, return it immediately.
            if ( this._pipComponentsById[resultId] ) {
                return this._pipComponentsById[resultId];
            }

            // Search all levels for a valid component associated with this result ID.
            for ( const level of Zen.LevelManager.getActiveLevels() ) {
                for ( const componentName of this._pipComponentNamesById[resultId] ) {
                    const component = level.getComponentByName<Zen.SpineAnimationComponent>( componentName );
                    if ( Zen.Utilities.exists( component ) ) {
                        this._pipComponentsById[resultId] = component;
                        return component;
                    }
                }
            }

            throw new Error( `PoseidonPickHandler failed to get pip component reference for result ${ resultId }.` );
        }

        /**
         * Filters the potentially multiple results from a pick for the first valid one.
         * Uses the keys from the resultIdMap to determine valid result ids.
         * @param pick The pick from which to get a result id.
         */
        private getResultId( pick: Zen.Slots.IBonusPick ): string {
            for ( let result of pick.results ) {
                if ( this._filterResultIds.indexOf( result.id ) >= 0 ) {
                    return result.id;
                }
            }

            throw new Error( "PoseidonPickHandler: Latest pick does not contain any valid results." );
        }

        /**
         * Terminate the comet early if an orientation change occurs.
         */
        private onOrientationChanged(): void {
            for ( const tween of this._activeTweens ) {
                tween.destroy();
            }

            this._activeTweens = [];
        }
    }

    Zen.Factory.register( PoseidonPickHandler, "poseidonPickHandler" );
}
