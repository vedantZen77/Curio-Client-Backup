module Zen {

    /**
     * Handles the updating of all currently running tweens.
     */
    export class TweenManager {

        /**
         * If true, all tweens stop running.
         */
        public static isPaused: boolean;

        private static _currentTweens: Tween[];
        private static _currentUpdateIndex: number;
        private static _tweensToRemoveAfterUpdate: Tween[];

        /**
         * Private constructor to indicate static singleton pattern.
         */
        private constructor() {
        }

        /**
         * Performs subscriptions and stand-up operations.
         */
        public static initialize(): void {
            TweenManager.isPaused = false;
            TweenManager._currentTweens = [];
            TweenManager._currentUpdateIndex = undefined;
            TweenManager._tweensToRemoveAfterUpdate = [];
        }

        /**
         * Adds a new tween to the list of running tweens.
         * @param newTween A new tween object which should start running once added.
         */
        public static addTween( newTween: Tween ): void {

            // Always safe to add tween to end of array, even when in update loop.
            TweenManager._currentTweens.push( newTween );
        }

        /**
         * Removes a tween from the list of running tweens. If it's not safe to remove the tween during the update loop,
         * store it to be removed after the update loop
         * @param tween The tween to remove from the list of running tweens.
         */
        public static removeTween( tween: Tween ): void {
            const index = TweenManager._currentTweens.indexOf( tween );
            if ( index >= 0 ) {
                TweenManager.removeTweenAtIndex( tween, index );
            }
        }

        /**
         * Returns all tweens which are operating on the specified object.
         * @param object The object whose tweens should be retrieved.
         * @returns An array containing all tweens operating on @param object, or an empty array if there are none.
         */
        public static getTweensForObject( object: any ): Tween[] {
            const tweensForObject: Tween[] = [];
            for ( const tween of TweenManager._currentTweens ) {
                if ( tween.targetObject === object ) {
                    tweensForObject.push( tween );
                }
            }
            return tweensForObject;
        }

        /**
         * Removes all tweens which are operating on the specified object.
         * @param object The object whose tweens should be removed.
         */
        public static removeTweensForObject( object: any ): void {
            const lastIndex = TweenManager._currentTweens.length - 1;
            for ( let index = lastIndex; index >= 0; --index ) {
                let tween = TweenManager._currentTweens[index];
                if ( tween.targetObject === object && !tween.options?.persist ) {
                    tween.destroy();
                    TweenManager.removeTweenAtIndex( tween, index );
                }
            }
        }

        /**
         * Performs updates on all running tweens.
         * @param delta The delta time since the last engine update.
         */
        public static update( delta: number ): void {
            if ( TweenManager.isPaused ) {
                return;
            }

            for ( let index = 0; index < TweenManager._currentTweens.length; ++index ) {
                TweenManager._currentUpdateIndex = index;

                let tween = TweenManager._currentTweens[index];
                if ( !tween.paused ) {
                    tween.update( delta );
                }
            }

            for ( const tween of TweenManager._tweensToRemoveAfterUpdate ) {
                const index = TweenManager._currentTweens.indexOf( tween );
                if ( index >= 0 ) {
                    TweenManager._currentTweens.splice( index, 1 );
                }
            }
            TweenManager._tweensToRemoveAfterUpdate = [];

            TweenManager._currentUpdateIndex = undefined;
        }

        private static removeTweenAtIndex( tween: Tween, index: number ) {
            if ( TweenManager._currentUpdateIndex !== undefined ) {
                if ( index > TweenManager._currentUpdateIndex ) {

                    // Not yet to this tween in the update loop, safe to remove.
                    TweenManager._currentTweens.splice( index, 1 );
                } else {

                    // At or past this tween in the update loop, not safe to remove, push to array.
                    TweenManager._tweensToRemoveAfterUpdate.push( tween );
                }
            } else {

                // Not currently in the update loop, safe to remove.
                TweenManager._currentTweens.splice( index, 1 );
            }
        }
    }
}