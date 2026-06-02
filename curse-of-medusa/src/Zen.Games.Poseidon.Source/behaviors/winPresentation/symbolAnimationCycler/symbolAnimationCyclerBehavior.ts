module Game {

    /**
     * Cycles an animation on symbols in the vis area.
     */
    export class SymbolAnimationCyclerBehavior extends Zen.BaseBehavior {
        private _startCyclingMessages: string[];
        private _stopCyclingMessages: string[];
        private _minCycleTime: number;
        private _maxCycleTime: number;
        private _animationId: string;

        private _matrix: Zen.Slots.ISymbolMatrix;
        private _isRunning: boolean = false;
        private _timeouts: number[][];

        /**
         * Creates a new instance of this behavior using the provided configuration.
         * @param config The configuration to be used for this component.
         */
        public constructor( config: SymbolAnimationCyclerBehaviorConfig ) {
            super( config );

            this._startCyclingMessages = config.startCyclingMessages;
            this._stopCyclingMessages = config.stopCyclingMessages;
            this._minCycleTime = config.minCycleTime;
            this._maxCycleTime = config.maxCycleTime;
            this._animationId = config.animationId;
        }

        /**
         * Releases resources held by this behavior.
         */
        public destroy(): void {
            this._matrix = undefined;
            super.destroy();
        }

        /**
         * Performs initialization and linking routines on this behavior.
         * @param owner The entity this behavior is attached to.
         * @param components The collection of components to link from.
         * @param behaviors The collection of behaviors to link from.
         */
        public initialize( owner: Zen.IGameEntity, components: Zen.ComponentDictionary, behaviors: Zen.BehaviorDictionary, other?: any ): void {
            super.initialize( owner, components, behaviors, other );

            this._matrix = this.owningGameObject as Zen.Slots.ISymbolMatrix;

            for ( let startCyclingMessage of this._startCyclingMessages ) {
                this.subscribe( startCyclingMessage, this.onStartCycling.bind( this ) );
            }

            for ( let stopCyclingMessage of this._stopCyclingMessages ) {
                this.subscribe( stopCyclingMessage, this.onStopCycling.bind( this ) );
            }
        }

        /**
         * Performs update routines on this behavior.
         * @param delta The delta time in milliseconds since the last frame.
         */
        public update( delta: number ): void {
            super.update( delta );

            if ( !this._isRunning ) {
                return;
            }

            for ( let x = 0; x < this._matrix.size.x; x++ ) {
                for ( let y = 0; y < this._matrix.size.y; y++ ) {

                    // Decrement timeout for each cell
                    this._timeouts[x][y] = this._timeouts[x][y] - delta;

                    // If timeout reached, play configured symbol animation and reset timeout
                    if ( this._timeouts[x][y] <= 0 ) {
                        let symbol = this._matrix.getCellAt2d( x, y ).getSymbol();
                        symbol.setAnimationState( this._animationId );
                        this._timeouts[x][y] = Zen.NumberUtilities.getRandomNumber( this._minCycleTime, this._maxCycleTime );
                    }
                }
            }
        }

        /**
         * Clones this behavior, standing it up with a fresh instance of it using the same configuration.
         */
        public clone(): Zen.IBehavior {
            return new SymbolAnimationCyclerBehavior( this._config as SymbolAnimationCyclerBehaviorConfig );
        }

        /**
         * Generates initial timeouts for each cell.
         */
        private generateInitialTimeouts(): void {
            this._timeouts = [];

            for ( let x = 0; x < this._matrix.paddedSize.x; x++ ) {
                this._timeouts[x] = [];
                for ( let y = 0; y < this._matrix.paddedSize.y; y++ ) {
                    this._timeouts[x][y] = Zen.NumberUtilities.getRandomNumber( this._minCycleTime, this._maxCycleTime );
                }
            }
        }

        /**
         * Handler for a start cycling animations message.
         * @param msg The message received.
         */
        private onStartCycling( msg: Zen.IMessage ): boolean {
            this._isRunning = true;
            this.generateInitialTimeouts();
            return true;
        }

        /**
         * Handler for a stop cycling animations message.
         * @param msg The message received.
         */
        private onStopCycling( msg: Zen.IMessage ): boolean {
            this._isRunning = false;
            return true;
        }
    }
}