module Zen.GameServiceAdapter {

  /**
   * Data Provider specific for bonus games
   */
  export class AnvilBonusGameProvider implements IDataProvider {

    private _config: ASFConfiguration;

    /**
     * The name of the data provider
     */
    public readonly name: string = "AnvilBonusGameProvider";

    /**
     * Create new instance of ASFTranslator
     */
    public constructor(config: ASFConfiguration) {

      this._config = config;
    }

    /**
     * Unregisters and destroys the provider
     */
    public destroy(): void {
      DataManager.unregisterProvider(this);
      this._config = undefined;
    }

    /**
     * Requests a value from the data provider
     * @param propertyName The property name of value to retrieve
     * @param param Optional parameter
     * @returns The value
     */
    public getValue<T>(propertyName: string, param?: any): T {
      let value: any;

      // console.log("AnvilBonusGameProvider getValue propertyName - ", propertyName);

      // console.log("AnvilBonusGameProvider getValue Zen.Slots.BonusGameData.CURRENT_GAME - ",Zen.Slots.BonusGameData.CURRENT_GAME);
      /*  if (Zen.Slots.BonusGameData.CURRENT_GAME === "BonusGame.Current") {
           let bonusGames =
             AnvilClient.getContainer<AnvilBonusGameCollection>(
               ASFCollection.BONUS_GAMES
             );
           console.log(
             "AnvilBonusGameProvider getValue bonusGames - ",
             bonusGames
           );
           if (bonusGames !== undefined) {
             value = bonusGames.activeGame;
           }
       } */

      switch (propertyName) {
        case Zen.Slots.BonusGameData.CURRENT_GAME: {
          let bonusGames =
            AnvilClient.getContainer<AnvilBonusGameCollection>(
              ASFCollection.BONUS_GAMES
            );
          // console.log("AnvilBonusGameProvider getValue bonusGames - ",bonusGames);
          if (bonusGames !== undefined) {
            value = bonusGames.activeGame;
          }
          break;
        }
        case Zen.Slots.BonusGameData.ALL_GAMES: {
          let bonusGames =
            AnvilClient.getContainer<AnvilBonusGameCollection>(
              ASFCollection.BONUS_GAMES
            );
          // console.log("AnvilBonusGameProvider getValue bonusGames - ",bonusGames);
          if (bonusGames !== undefined) {
            value = bonusGames.bonusGameList;
          }
          break;
        }
      }

      return (value as T);
    }
  }
}