//=============================================================================
// NPC_DefaultOptions.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc 設定遊戲第一次啟動時的選項預設值（奔跑、觸控UI、音量）。
 * @author 陳威宇
 *
 * @param alwaysDash
 * @text 始終奔跑
 * @type boolean
 * @on ON
 * @off OFF
 * @default true
 *
 * @param commandRemember
 * @text 記憶命令
 * @type boolean
 * @on ON
 * @off OFF
 * @default false
 *
 * @param touchUI
 * @text 觸控UI
 * @type boolean
 * @on ON
 * @off OFF
 * @default true
 *
 * @param bgmVolume
 * @text BGM 音量
 * @type number
 * @min 0
 * @max 100
 * @default 20
 *
 * @param bgsVolume
 * @text BGS 音量
 * @type number
 * @min 0
 * @max 100
 * @default 20
 *
 * @param meVolume
 * @text ME 音量
 * @type number
 * @min 0
 * @max 100
 * @default 20
 *
 * @param seVolume
 * @text SE 音量
 * @type number
 * @min 0
 * @max 100
 * @default 40
 *
 * @help
 * 只在玩家還沒有存過選項設定時套用這裡的預設值
 * （也就是 save/config.rmmzsave 不存在、或缺少該欄位時）。
 * 玩家在遊戲中調整過的選項會照常保存，不會被這個插件覆蓋。
 *
 * 測試時若已經有 save/config.rmmzsave，預設值不會生效，
 * 請先刪除該檔案再測試。
 *
 * 另外會把「記憶命令」從選項選單中移除（本遊戲沒有戰鬥，該選項無作用）。
 *
 * 音量建議填 20、40 這類 20 的倍數，
 * 遊戲內選項每次調整是 ±20%。
 */

(() => {
    "use strict";
    const pluginName = "NPC_DefaultOptions";
    const p = PluginManager.parameters(pluginName);

    const flag = (v, def) => (v === undefined || v === "" ? def : v === "true");
    const vol = (v, def) => {
        const n = Number(v);
        return v === undefined || v === "" || isNaN(n) ? def : Math.min(Math.max(n, 0), 100);
    };

    const defaults = {
        alwaysDash: flag(p.alwaysDash, true),
        commandRemember: flag(p.commandRemember, false),
        touchUI: flag(p.touchUI, true),
        bgmVolume: vol(p.bgmVolume, 20),
        bgsVolume: vol(p.bgsVolume, 20),
        meVolume: vol(p.meVolume, 20),
        seVolume: vol(p.seVolume, 40)
    };

    const _ConfigManager_applyData = ConfigManager.applyData;
    ConfigManager.applyData = function(config) {
        _ConfigManager_applyData.call(this, config);
        const data = config || {};
        for (const key of Object.keys(defaults)) {
            if (!(key in data)) {
                this[key] = defaults[key];
            }
        }
    };

    // 電腦版第一次啟動時 config.rmmzsave 不存在，核心的 load 會直接跳過
    // applyData，導致預設值沒有套用。這裡讀檔失敗時改用空設定套用預設值。
    ConfigManager.load = function() {
        StorageManager.loadObject("config")
            .then(config => this.applyData(config || {}))
            .catch(() => this.applyData({}))
            .catch(() => 0)
            .then(() => {
                this._isLoaded = true;
                return 0;
            })
            .catch(() => 0);
    };

    // 從選項選單移除「記憶命令」（本遊戲沒有戰鬥，此選項無作用）
    const _Window_Options_makeCommandList = Window_Options.prototype.makeCommandList;
    Window_Options.prototype.makeCommandList = function() {
        _Window_Options_makeCommandList.call(this);
        this._list = this._list.filter(cmd => cmd.symbol !== "commandRemember");
    };

    // 選項少了一行，視窗高度跟著縮一行
    const _Scene_Options_maxCommands = Scene_Options.prototype.maxCommands;
    Scene_Options.prototype.maxCommands = function() {
        return Math.max(1, _Scene_Options_maxCommands.call(this) - 1);
    };
})();
