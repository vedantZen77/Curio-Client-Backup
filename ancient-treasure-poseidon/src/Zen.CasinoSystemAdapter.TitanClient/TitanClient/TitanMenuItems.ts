/// <reference path="../interfaces/IMenuItem.ts" />

module Zen.CasinoSystemAdapter {
    /**
     * Array of menu items that are available through the Titan API
     */
    // tslint:disable-next-line: naming-convention
    export const MENU_ITEMS_AVAILABLE: IMenuItem[] = [
        {
            id: "lobby",
            textLabel: "Console_ToolTips_BtnLbl_Lobby",
            apiQuery: "isLobbyAvailable",
            apiClick: "launchLobby"
        },
        {
            id: "banking",
            textLabel: "Console_ToolTips_BtnLbl_Banking",
            apiQuery: "isBankingAvailable",
            apiClick: "launchBanking"
        },
        {
            id: "responsibleGaming",
            textLabel: "Console_ToolTips_BtnLbl_ResponsibleGaming",
            apiQuery: "isResponsibleGamingAvailable",
            apiClick: "launchResponsibleGaming"
        },
        {
            id: "playerProtection",
            textLabel: "Console_ToolTips_BtnLbl_PlayerProtection",
            apiQuery: "isPlayerProtectionAvailable",
            apiClick: "launchPlayerProtection"
        },
        {
            id: "help",
            textLabel: "Console_ToolTips_BtnLbl_Help",
            apiQuery: "isHelpAvailable",
            apiClick: "launchHelp"
        }
    ];
}