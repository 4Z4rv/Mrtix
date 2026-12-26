//=============================================================================
// CtrlMessageSpeed.js  (原 Phileas_SkippingMessages)
//=============================================================================
/*:
 * @target MZ
 * @plugindesc 使用指定按鍵跳過对话，提供更接近真正 skip 的快进手感
 * @author Phileas
 *
 * @param Default skip key
 * @text 默认跳过键
 * @type string
 * @desc 按键名
 * @default control
 *
 * @param Default skip speed
 * @text 默认跳过速度
 * @type select
 * @option 慢
 * @value Slow
 * @option 快
 * @value Fast
 * @default Fast
 *
 * @param Fast text burst
 * @text 快进文字突发量
 * @type number
 * @min 1
 * @max 10
 * @desc 按住跳过键时，每帧额外推进的字元数。数值越大越接近真正 skip。
 * @default 4
 *
 * @command setSkipKey
 * @text 设置跳过键
 * @desc 设置跳过对话按键。
 * @arg keyName
 * @text 按键名
 * @type string
 * @default control
 *
 * @command setSkipSpeed
 * @text 设置跳过速度
 * @desc 设置文章跳过的速度。
 * @arg skipSpeed
 * @text 跳过速度
 * @type combo
 * @option 慢
 * @value Slow
 * @option 快
 * @value Fast
 * @default Fast
 *
 * @command setTextBurst
 * @text 设置文字突发量
 * @desc 设置按住跳过键时每帧额外推进的字元数。
 * @arg textBurst
 * @text 突发量
 * @type number
 * @min 1
 * @max 10
 * @default 4
 *
 * @help
 * 按键名如下：
 *     9: "tab", // Tab
 *     13: "ok", // Enter
 *     16: "shift", // Shift
 *     17: "control", // Ctrl
 *     18: "control", // Alt
 *     27: "escape", // Esc
 *     32: "ok", // 空格
 *     33: "pageup", // PageUp
 *     34: "pagedown", // PageDown
 *     37: "left", // ← 方向键
 *     38: "up", // ↑ 方向键
 *     39: "right", // → 方向键
 *     40: "down", // ↓ 方向键
 *     45: "escape", // Insert
 *     81: "pageup", // Q
 *     87: "pagedown", // W
 *     88: "escape", // X
 *     90: "ok", // Z
 *     96: "escape", // 小键盘 0
 *     98: "down", // 小键盘 2
 *     100: "left", // 小键盘 4
 *     102: "right", // 小键盘 6
 *     104: "up", // 小键盘 8
 *     120: "debug" // F9
 *
 * Fast text burst 数值越大，按住快进键时越接近真正 skip。
 *
 * 本插件提供 3 个指令：
 * 0) 设置跳过键
 * 1) 设置跳过速度
 * 2) 设置文字突发量
 *
 * ---------------------------------------------------------------------------
 * ■ 修正说明（v1.1）
 *
 * 插件名称写死造成参数与插件指令失效：
 *   原版程式码里 pluginName 固定写成 "Phileas_SkippingMessages"，
 *   一旦档案被改名（例如 CtrlMessageSpeed.js），
 *   PluginManager.parameters() 会读不到任何参数（插件管理器里改的设定
 *   全部无效，只会跑程式内的预设值），三个插件指令也会呼叫不到。
 *   现在改成自动读取实际档名，档案叫什么名字都能正常运作。
 *
 * ■ 关于「按住 Ctrl 会穿墙」
 *   那是 RPG Maker 引擎内建的除错功能，不是本插件造成的：
 *
 *       Game_Player.prototype.isDebugThrough = function() {
 *           return Input.isPressed("control") && $gameTemp.isPlaytest();
 *       };
 *
 *   引擎把 Ctrl(17) 与 Alt(18) 都对应到 "control"，试玩（从编辑器启动）
 *   时按住它就能穿墙。此功能只在试玩模式下有效，正式发布（Deployment）
 *   的游戏不会发生，玩家端不受影响。
 *   本版本依需求保留此功能，未做任何更动。
 * ---------------------------------------------------------------------------
 */

(function () {
    "use strict";

    // 自动取得实际档名，避免改档名后参数与插件指令失效
    const pluginName = (function () {
        try {
            const script = document.currentScript;
            if (script && script.src) {
                const file = decodeURIComponent(script.src.split("/").pop());
                const name = file.replace(/\.js$/i, "");
                if (name) return name;
            }
        } catch (e) {
            // ignore
        }
        return "Phileas_SkippingMessages";
    })();

    let parameters = PluginManager.parameters(pluginName);
    if (!parameters || Object.keys(parameters).length === 0) {
        parameters = PluginManager.parameters("Phileas_SkippingMessages");
    }

    let skipKeyName = String(parameters["Default skip key"] || "control");
    let isFastMode = String(parameters["Default skip speed"] || "Fast") === "Fast";
    let textBurst = Math.max(1, Number(parameters["Fast text burst"] || 4));
    let skipFlag = false;

    PluginManager.registerCommand(pluginName, "setSkipKey", setSkipKey);
    PluginManager.registerCommand(pluginName, "setSkipSpeed", setSkipSpeed);
    PluginManager.registerCommand(pluginName, "setTextBurst", setTextBurst);

    setSkipOnCancel();

    function setSkipKey(params) {
        skipKeyName = String(params["keyName"] || "control");
        setSkipOnCancel();
    }

    function setSkipSpeed(params) {
        isFastMode = String(params["skipSpeed"] || "Slow") === "Fast";
    }

    function setTextBurst(params) {
        textBurst = Math.max(1, Number(params["textBurst"] || textBurst));
    }

    function setSkipOnCancel() {
        document.removeEventListener("mousedown", skippingMouseDownHandler);
        document.removeEventListener("mouseup", skippingMouseUpHandler);

        if (skipKeyName !== "escape") {
            return;
        }

        document.addEventListener("mousedown", skippingMouseDownHandler);
        document.addEventListener("mouseup", skippingMouseUpHandler);
    }

    function skippingMouseDownHandler(event) {
        if (event.button === 2) {
            skipFlag = true;
        }
    }

    function skippingMouseUpHandler(event) {
        if (event.button === 2) {
            skipFlag = false;
        }
    }

    function isSkipKeyPressed() {
        return (
            Input.isPressed(skipKeyName) ||
            (skipKeyName === "ok" && TouchInput.isLongPressed()) ||
            skipFlag
        );
    }

    function isChoiceInputActive() {
        return (
            $gameMessage.isChoice() ||
            $gameMessage.isNumberInput() ||
            $gameMessage.isItemChoice()
        );
    }

    // -------------------------------------------------------------------------
    // CHANGED CORE
    // -------------------------------------------------------------------------

    const _Window_Message_isTriggered = Window_Message.prototype.isTriggered;
    Window_Message.prototype.isTriggered = function () {
        if (isChoiceInputActive()) {
            return _Window_Message_isTriggered.call(this);
        }

        if (isSkipKeyPressed()) {
            // 真正 skip 手感：只要按住按键，就允许快速结束 pause 并进入下一句
            this._pauseSkip = true;
            return true;
        }

        return _Window_Message_isTriggered.call(this);
    };

    // 按住跳过键时，额外推进文字，手感更接近真正 skip
    const _Window_Message_updateMessage = Window_Message.prototype.updateMessage;
    Window_Message.prototype.updateMessage = function () {
        const result = _Window_Message_updateMessage.call(this);

        if (!result) {
            return result;
        }

        if (!isFastMode || !isSkipKeyPressed()) {
            return result;
        }

        if (isChoiceInputActive()) {
            return result;
        }

        if (this.pause || this._waitCount > 0) {
            return result;
        }

        for (let i = 1; i < textBurst; i++) {
            if (!this._textState) break;
            if (this.pause || this._waitCount > 0) break;
            if (this.isEndOfText(this._textState)) break;

            _Window_Message_updateMessage.call(this);
        }

        return result;
    };
})();
