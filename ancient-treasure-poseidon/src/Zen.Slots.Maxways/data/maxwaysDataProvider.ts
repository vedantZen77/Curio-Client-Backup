/// <reference path="../interfaces/IMaxwaysInfo.ts" />

module Zen.Slots.Maxways {
  /**
   * Data provider for Maxways information.
   */
  export class MaxwaysDataProvider
    extends BaseSubscribable
    implements IDataProvider {
    /**
     * Game service feature information about the maxways feature in this game.
     */
    private _maxwaysFeatureInfo: Zen.GameServiceAdapter.IMaxwaysInfo;

    /**
     * The service response types supported by this data provider for updating the held data.
     */
    private _supportedResponseTypes: string[] = [
      Zen.Slots.Messages.REQUEST_REFRESH,
      Zen.Slots.Messages.REQUEST_SPIN,
      Zen.Slots.Messages.REQUEST_FREE_SPIN,
      Zen.Slots.Messages.REQUEST_RESPIN,
    ];

    /**
     * The height, in number of symbols, per each reel. Ordered in the same way the spin packet orders them.
     */
    private _reelHeights: number[];

    /**
     * The height, in number of symbols, per each reel including the extension caused by the bonus reel(s).
     * Ordered in the same way the spin packet orders them.
     */
    private _extendedReelHeights: number[];

    /**
     * The running ways count of each reel, based on the extended reel heights.
     */
    private _maxwaysCounts: number[];

    /**
     * The provider's name.
     */
    public readonly name: string = "MaxwaysDataProvider";

    /**
     * Construct an instance of this container.
     */
    public constructor() {
      super();

      // Listen for the service to be active. Required to initialize Maxways service info.
      this.subscribe(
        Zen.ServerMessage.ACTIVATED,
        this.onServiceActivated.bind(this)
      );

      // Listen for the server response.
      this.subscribe(
        Zen.ServerMessage.RECEIVED_RESPONSE,
        this.onServerReceivedResponse.bind(this)
      );
    }

    /**
     * Destroy the container
     */
    public destroy(): void {
      super.destroy();
    }

    /**
     * Get a property value from the data container
     * @param propertyName Property name
     * @param param Additional parameters
     */
    public getValue<T>(propertyName: string, param?: any): T {
      let value: any;

      switch (propertyName) {
        case Zen.Slots.Maxways.MaxwaysData.REEL_HEIGHTS:
          value = this._reelHeights;
          break;
        case Zen.Slots.Maxways.MaxwaysData.EXTENDED_REEL_HEIGHTS:
          value = this._extendedReelHeights;
          break;
        case Zen.Slots.Maxways.MaxwaysData.MAXWAYS_COUNTS:
          value = this._maxwaysCounts;
          break;
      }

      return value as T;
    }

    /**
     * Handles Zen.ServerMessage.SERVICE_READY.
     * @param message The message to be handled.
     */
    private onServiceActivated(message: IMessage): boolean {
      // Get the maxways feature info for this game. Required for deriving the data this manager provides.
      this._maxwaysFeatureInfo = Zen.DataManager.getValue(
        Zen.Slots.GameServiceData.FEATURE_INFO,
        "maxwaysInfo"
      );
      assertExists(this._maxwaysFeatureInfo, "featureInfo.maxwaysInfo");

      if (
        Zen.Utilities.exists(
          this._maxwaysFeatureInfo.overrideSupportedResponseTypes
        )
      ) {
        this._supportedResponseTypes =
          this._maxwaysFeatureInfo.overrideSupportedResponseTypes.slice();
      }
      return true;
    }

    /**
     * Handles Zen.Slots.SlotGameData.RESPONSE_RECEIVED.
     * @param message The message to be handled. Context must be a Zen.PacketRequestParcel.
     */
    private onServerReceivedResponse(message: IMessage): boolean {
      let request = message.parcel as Zen.PacketRequestParcel;

      // If the request type is not supported, boot out. We only want requests which affect the reels/ways.
      if (this._supportedResponseTypes.indexOf(request.requestType) < 0) {
        return true;
      }

      this.getReelHeights();
      this.getMaxwaysCounts();

      return true;
    }

    /**
     * Saves the presented height of each group based on the current spin result.
     */
    private getReelHeights(): void {
      // Get the latest spin result.
      const spinResult: Zen.Slots.ISpinResult =
        Zen.DataManager.getValue<Zen.Slots.ISpinResult>(
          Zen.Slots.SlotData.SPIN_RESULT
        );
      assertExists(spinResult, "spinResult");

      // Iterate through the resultant symbols to count the reel heights.
      const heights: number[] = [];
      const extendedHeights: number[] = [];
      let currentSequentialCount: number = 0;
      // console.log("Zen.Slots.BonusGameData.CURRENT_GAME inside maxwaysDataProvider - ", Zen.Slots.BonusGameData.CURRENT_GAME)

      // console.log("Spin results inside getReelHeights - ", spinResult)
      for (const symbol of spinResult.reelState.symbolList) {
        // If this index has a symbol, add it to the running count.
        if (Zen.Utilities.exists(symbol)) {
          ++currentSequentialCount;

          // If this reaches the max allowed height, save it and move to the next reel.
          if (
            currentSequentialCount >= this._maxwaysFeatureInfo.mainVisSize.y
          ) {
            heights.push(currentSequentialCount);
            extendedHeights.push(currentSequentialCount);
            currentSequentialCount = 0;
          }

          // If this index isn't defined but we had counted previous symbols, this it the end of that sequential reel.
        } else if (currentSequentialCount > 0) {
          heights.push(currentSequentialCount);
          extendedHeights.push(currentSequentialCount);
          currentSequentialCount = 0;
        }
      }

      this._reelHeights = heights;

      // Add the bonus reel extensions.
      for (let index = 0; index < extendedHeights.length; index++) {
        const height = extendedHeights[index];
        let heightExtension: number =
          this._maxwaysFeatureInfo.mainVisSize.bonusReelHeightExtentions[index];
        if (heightExtension === undefined) {
          continue;
        }
        extendedHeights[index] = height + heightExtension;
      }

      this._extendedReelHeights = extendedHeights;
    }

    /**
     * Saves the running ways count of each group based on the current reel sizes.
     */
    private getMaxwaysCounts(): void {
      // Calculate the ways count per each extended reel.
      const counts: number[] = [];
      let runningWays: number = 1;
      for (const height of this._extendedReelHeights) {
        runningWays = runningWays * height;
        counts.push(runningWays);
      }

      this._maxwaysCounts = counts;
    }
  }

  Zen.DataManager.registerProvider(new MaxwaysDataProvider());
}
