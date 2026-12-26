//=============================================================================
// MessageBacklog.js  (RPG Maker MZ)
// ---------------------------------------------------------------------------
// 按 Tab 或 Q 叫出對話回顧視窗（galgame 常見的 backlog / 履歷功能）。
//
// Version 1.0.1
// Released under the MIT License.
//=============================================================================

/*:
 * @target MZ
 * @plugindesc 按 Tab 或 Q 叫出對話回顧（backlog），可捲動查看先前的文本、說話者與選項。
 * @author Claude
 * @url
 *
 * @help MessageBacklog.js
 *
 * ■ 這個插件做什麼
 * 像 galgame 一樣，遊戲中按下 Tab 或 Q 就會叫出「回顧」視窗，
 * 可以往上捲動查看之前跑過的對話、說話者名稱、臉圖，以及玩家選過的選項。
 * 紀錄會存進存檔，讀檔後仍然看得到。
 *
 * ■ 操作
 *   Tab 或 Q      開啟回顧（可在插件參數改鍵）
 *   ↑↓ / 滑鼠滾輪  捲動
 *   拖曳           捲動
 *   Esc / X / 右鍵 關閉
 *   再按一次開啟鍵  關閉
 *
 * ■ 按鍵名稱對照（「開啟按鍵」參數請填這裡的名稱，可用逗號分隔多個）
 *     tab      → Tab
 *     pageup   → Q 或 PageUp
 *     pagedown → W 或 PageDown
 *     shift    → Shift
 *     control  → Ctrl / Alt
 *     ok       → Enter / 空白 / Z
 *     escape   → Esc / X / 數字鍵盤 0
 *   預設值 tab,pageup 就是 Tab 鍵和 Q 鍵。
 *
 *   ※ 注意：Q 在引擎裡的名稱是 pageup，所以填 pageup 即可。
 *     若你的遊戲有用 Q/W 切換隊員或做技能捷徑，建議只留 tab。
 *
 * ■ 什麼時候會被記錄
 *   - 每一頁「顯示文章」都會記一筆（含說話者名稱與臉圖）
 *   - 玩家選擇的選項會記成一筆（可在參數關閉）
 *   - 文章裡的 \V[n] \N[n] 等控制字元會在記錄當下就換成當時的值，
 *     顏色 \C[n]、圖示 \I[n] 等則保留，回顧時一樣看得到
 *
 * ■ 插件指令
 *   - 開啟回顧視窗：從事件中直接叫出（例如放進選單）
 *   - 清空回顧紀錄：例如新章節開始時清乾淨
 *
 * ■ 給插件開發者
 *   對外開放 window.Scene_MessageBacklog，可自行加進選單：
 *     SceneManager.push(Scene_MessageBacklog);
 *   紀錄本體存在 $gameSystem.messageBacklog()（陣列）。
 *
 * ■ 授權
 *   MIT License，商用非商用皆可，不需標註。
 *
 * @param openKeys
 * @text 開啟按鍵
 * @desc 用逗號分隔的按鍵名稱。預設 tab,pageup（= Tab 鍵與 Q 鍵）。詳見說明。
 * @type string
 * @default tab,pageup
 *
 * @param maxEntries
 * @text 最多保留筆數
 * @desc 超過就會自動丟掉最舊的。太大會讓存檔變肥。
 * @type number
 * @min 10
 * @max 1000
 * @default 100
 *
 * @param language
 * @text 介面語言
 * @desc 標題與操作提示的語言。auto = 依玩家系統語言自動判斷。
 * @type select
 * @option 自動偵測
 * @value auto
 * @option 繁體中文
 * @value zh-TW
 * @option 简体中文
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default auto
 *
 * @param allowDuringMessage
 * @text 對話進行中可開啟
 * @desc ON 時對話框顯示中也能按鍵叫出回顧（galgame 的標準行為）。
 * @type boolean
 * @on 可以
 * @off 不行
 * @default true
 *
 * @param allowDuringEvent
 * @text 事件執行中可開啟
 * @desc OFF 時事件跑到一半（過場動畫等）不能開啟回顧。
 * @type boolean
 * @on 可以
 * @off 不行
 * @default true
 *
 * @param disableSwitchId
 * @text 禁用開關
 * @desc 這個開關 ON 時完全無法用按鍵開啟回顧（0 = 不使用）。適合小遊戲場合。
 * @type switch
 * @default 0
 *
 * @param logChoices
 * @text 記錄選項
 * @desc ON 時把玩家選擇的選項也記進回顧。
 * @type boolean
 * @on 記錄
 * @off 不記錄
 * @default true
 *
 * @param choicePrefix
 * @text 選項前綴
 * @desc 選項紀錄前面加的符號。
 * @type string
 * @default ▶
 *
 * @param choiceColorIndex
 * @text 選項文字顏色
 * @desc 選項紀錄的文字顏色編號（同 \C[n] 的編號）。
 * @type number
 * @min 0
 * @max 31
 * @default 4
 *
 * @param showSpeakerName
 * @text 顯示說話者名稱
 * @desc ON 時在每段文字上方顯示說話者名稱。
 * @type boolean
 * @on 顯示
 * @off 不顯示
 * @default true
 *
 * @param nameColorIndex
 * @text 名稱文字顏色
 * @desc 說話者名稱的文字顏色編號（同 \C[n] 的編號）。
 * @type number
 * @min 0
 * @max 31
 * @default 6
 *
 * @param showFace
 * @text 顯示臉圖
 * @desc ON 時在每段文字左邊顯示該段對話的臉圖。
 * @type boolean
 * @on 顯示
 * @off 不顯示
 * @default true
 *
 * @param faceSize
 * @text 臉圖大小
 * @desc 回顧視窗中臉圖的邊長（像素）。
 * @type number
 * @min 32
 * @max 144
 * @default 96
 *
 * @param entrySpacing
 * @text 每筆間距
 * @desc 每段紀錄之間空幾個像素。
 * @type number
 * @min 0
 * @max 64
 * @default 14
 *
 * @param separatorLine
 * @text 顯示分隔線
 * @desc ON 時在每段紀錄之間畫一條淡淡的分隔線。
 * @type boolean
 * @on 顯示
 * @off 不顯示
 * @default true
 *
 * @param fontSize
 * @text 文字大小
 * @desc 回顧視窗的文字大小。0 = 使用遊戲預設。
 * @type number
 * @min 0
 * @max 72
 * @default 0
 *
 * @param scrollSpeed
 * @text 捲動速度
 * @desc 按方向鍵或滾動滾輪一次捲動的像素量。
 * @type number
 * @min 8
 * @max 200
 * @default 48
 *
 * @param windowBackOpacity
 * @text 視窗背景不透明度
 * @desc 回顧視窗底色的不透明度（0~255）。
 * @type number
 * @min 0
 * @max 255
 * @default 208
 *
 * @param showHint
 * @text 顯示操作提示
 * @desc ON 時在下方顯示標題與操作提示列。
 * @type boolean
 * @on 顯示
 * @off 不顯示
 * @default true
 *
 * @command openBacklog
 * @text 開啟回顧視窗
 * @desc 從事件直接叫出回顧視窗。
 *
 * @command clearBacklog
 * @text 清空回顧紀錄
 * @desc 把目前累積的對話紀錄全部清掉。
 */

var Imported = Imported || {};
Imported.MessageBacklog = true;

var MessageBacklog = MessageBacklog || {};

(() => {
    "use strict";

    //-----------------------------------------------------------------------
    // Plugin name / parameters
    //-----------------------------------------------------------------------

    const PLUGIN_NAME = (() => {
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
        return "MessageBacklog";
    })();

    let rawParams = PluginManager.parameters(PLUGIN_NAME);
    if (!rawParams || Object.keys(rawParams).length === 0) {
        rawParams = PluginManager.parameters("MessageBacklog");
    }

    const toBool = (v, def) => {
        if (v === undefined || v === null || v === "") return def;
        return String(v) === "true" || String(v) === "1";
    };
    const toNum = (v, def) => {
        const n = Number(v);
        return isFinite(n) ? n : def;
    };
    const toStr = (v, def) => {
        if (v === undefined || v === null || String(v) === "") return def;
        return String(v);
    };

    const P = {
        openKeys: toStr(rawParams.openKeys, "tab,pageup")
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .filter((s) => s.length > 0),
        maxEntries: Math.max(10, toNum(rawParams.maxEntries, 100)),
        language: toStr(rawParams.language, "auto"),
        allowDuringMessage: toBool(rawParams.allowDuringMessage, true),
        allowDuringEvent: toBool(rawParams.allowDuringEvent, true),
        disableSwitchId: toNum(rawParams.disableSwitchId, 0),
        logChoices: toBool(rawParams.logChoices, true),
        choicePrefix: toStr(rawParams.choicePrefix, "▶"),
        choiceColorIndex: toNum(rawParams.choiceColorIndex, 4),
        showSpeakerName: toBool(rawParams.showSpeakerName, true),
        nameColorIndex: toNum(rawParams.nameColorIndex, 6),
        showFace: toBool(rawParams.showFace, true),
        faceSize: toNum(rawParams.faceSize, 96),
        entrySpacing: toNum(rawParams.entrySpacing, 14),
        separatorLine: toBool(rawParams.separatorLine, true),
        fontSize: toNum(rawParams.fontSize, 0),
        scrollSpeed: Math.max(8, toNum(rawParams.scrollSpeed, 48)),
        windowBackOpacity: toNum(rawParams.windowBackOpacity, 208),
        showHint: toBool(rawParams.showHint, true)
    };

    MessageBacklog.pluginName = PLUGIN_NAME;
    MessageBacklog.params = P;

    //-----------------------------------------------------------------------
    // Localized UI strings
    //-----------------------------------------------------------------------

    const TEXTS = {
        "zh-TW": {
            title: "對話回顧",
            hint: "↑↓ / 滾輪：捲動　　Esc：關閉",
            empty: "目前還沒有任何對話紀錄"
        },
        "zh-CN": {
            title: "对话回顾",
            hint: "↑↓ / 滚轮：滚动　　Esc：关闭",
            empty: "目前还没有任何对话记录"
        },
        en: {
            title: "Backlog",
            hint: "↑↓ / Wheel: Scroll    Esc: Close",
            empty: "No messages recorded yet"
        },
        ja: {
            title: "バックログ",
            hint: "↑↓ / ホイール：スクロール　Esc：閉じる",
            empty: "まだ会話履歴がありません"
        },
        ko: {
            title: "백로그",
            hint: "↑↓ / 휠: 스크롤    Esc: 닫기",
            empty: "대화 기록이 없습니다"
        }
    };

    function normalizeLangCode(value) {
        if (!value) return null;
        const lower = String(value).trim().toLowerCase();
        if (!lower) return null;
        for (const code of Object.keys(TEXTS)) {
            if (code.toLowerCase() === lower) return code;
        }
        if (lower.startsWith("zh")) return /hant|tw|hk|mo/.test(lower) ? "zh-TW" : "zh-CN";
        if (lower.startsWith("ja")) return "ja";
        if (lower.startsWith("ko")) return "ko";
        if (lower.startsWith("en")) return "en";
        return null;
    }

    function currentLanguage() {
        if (P.language !== "auto") {
            const fixed = normalizeLangCode(P.language);
            if (fixed) return fixed;
        }
        let loc = "";
        try {
            loc = String((navigator && (navigator.language || navigator.userLanguage)) || "");
        } catch (e) {
            loc = "";
        }
        return normalizeLangCode(loc) || "zh-TW";
    }

    function uiText(key) {
        const table = TEXTS[currentLanguage()] || TEXTS["zh-TW"];
        return table[key] !== undefined ? table[key] : TEXTS["zh-TW"][key];
    }

    MessageBacklog.uiText = uiText;

    //-----------------------------------------------------------------------
    // Game_System : the log lives in the save file
    //-----------------------------------------------------------------------

    Game_System.prototype.messageBacklog = function () {
        if (!Array.isArray(this._messageBacklog)) {
            this._messageBacklog = [];
        }
        return this._messageBacklog;
    };

    Game_System.prototype.addMessageBacklog = function (entry) {
        const log = this.messageBacklog();
        log.push(entry);
        while (log.length > P.maxEntries) {
            log.shift();
        }
    };

    Game_System.prototype.clearMessageBacklog = function () {
        this._messageBacklog = [];
    };

    //-----------------------------------------------------------------------
    // Recording
    //-----------------------------------------------------------------------

    // Converts \V[n] \N[n] \P[n] \G to their current values but keeps the rest
    // (\C[n], \I[n], ...) so the log renders exactly like the message did.
    function snapshotText(window_, text) {
        if (!text) return "";
        try {
            return window_.convertEscapeCharacters(String(text)).replace(/\x1b/g, "\\");
        } catch (e) {
            return String(text);
        }
    }

    function shouldSkipRecording() {
        if ($gameTemp && $gameTemp._backlogSkipNextRecord) {
            $gameTemp._backlogSkipNextRecord = false;
            return true;
        }
        return false;
    }

    const _Window_Message_startMessage = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function () {
        _Window_Message_startMessage.call(this);
        if (shouldSkipRecording()) return;
        const text = snapshotText(this, $gameMessage.allText());
        if (!text || !text.trim()) return;
        let name = "";
        if (P.showSpeakerName && typeof $gameMessage.speakerName === "function") {
            name = snapshotText(this, $gameMessage.speakerName() || "");
        }
        $gameSystem.addMessageBacklog({
            text: text,
            name: name,
            faceName: P.showFace ? $gameMessage.faceName() || "" : "",
            faceIndex: $gameMessage.faceIndex() || 0,
            choice: false
        });
    };

    if (P.logChoices && typeof Window_ChoiceList !== "undefined") {
        const _Window_ChoiceList_callOkHandler = Window_ChoiceList.prototype.callOkHandler;
        Window_ChoiceList.prototype.callOkHandler = function () {
            try {
                const name = this.commandName(this.index());
                if (name) {
                    $gameSystem.addMessageBacklog({
                        text: (P.choicePrefix ? P.choicePrefix + " " : "") + snapshotText(this, name),
                        name: "",
                        faceName: "",
                        faceIndex: 0,
                        choice: true
                    });
                }
            } catch (e) {
                console.warn(PLUGIN_NAME + ": failed to log the choice.", e);
            }
            _Window_ChoiceList_callOkHandler.call(this);
        };
    }

    //-----------------------------------------------------------------------
    // Window_MessageBacklog
    //-----------------------------------------------------------------------

    function Window_MessageBacklog() {
        this.initialize(...arguments);
    }

    Window_MessageBacklog.prototype = Object.create(Window_Base.prototype);
    Window_MessageBacklog.prototype.constructor = Window_MessageBacklog;

    Window_MessageBacklog.prototype.initialize = function (rect) {
        Window_Base.prototype.initialize.call(this, rect);
        this.backOpacity = P.windowBackOpacity;
        this._layout = [];
        this._contentHeight = 0;
        this._scrollY = 0;
        this._drawnScrollY = -1;
        this._dragging = false;
        this._dragStartY = 0;
        this._dragStartScroll = 0;
        this._closeRequested = false;
    };

    Window_MessageBacklog.prototype.resetFontSettings = function () {
        Window_Base.prototype.resetFontSettings.call(this);
        if (P.fontSize > 0) {
            this.contents.fontSize = P.fontSize;
        }
    };

    Window_MessageBacklog.prototype.scrollBarWidth = function () {
        return 10;
    };

    Window_MessageBacklog.prototype.faceWidth = function () {
        return P.showFace ? P.faceSize : 0;
    };

    Window_MessageBacklog.prototype.buildLayout = function () {
        this._layout = [];
        const entries = $gameSystem.messageBacklog();
        const usableWidth = this.innerWidth - this.scrollBarWidth() - 8;
        let y = 0;
        for (const entry of entries) {
            const hasFace = !!(P.showFace && entry.faceName);
            const textX = hasFace ? this.faceWidth() + 16 : 0;
            const textWidth = Math.max(48, usableWidth - textX);
            const nameHeight = P.showSpeakerName && entry.name ? this.lineHeight() : 0;
            let textHeight = this.lineHeight();
            try {
                textHeight = Math.max(this.lineHeight(), this.textSizeEx(entry.text).height);
            } catch (e) {
                // ignore, fall back to one line
            }
            const height = Math.max(nameHeight + textHeight, hasFace ? this.faceWidth() : 0);
            this._layout.push({
                entry: entry,
                y: y,
                height: height,
                textX: textX,
                textWidth: textWidth,
                nameHeight: nameHeight,
                hasFace: hasFace
            });
            y += height + P.entrySpacing;
        }
        this._contentHeight = Math.max(0, y - P.entrySpacing);
        this._drawnScrollY = -1;
    };

    Window_MessageBacklog.prototype.maxScroll = function () {
        return Math.max(0, this._contentHeight - this.innerHeight);
    };

    Window_MessageBacklog.prototype.setScroll = function (value) {
        const clamped = Math.max(0, Math.min(this.maxScroll(), Math.round(value)));
        if (clamped !== this._scrollY) {
            this._scrollY = clamped;
        }
    };

    Window_MessageBacklog.prototype.scrollBy = function (delta) {
        const before = this._scrollY;
        this.setScroll(this._scrollY + delta);
        return this._scrollY !== before;
    };

    Window_MessageBacklog.prototype.scrollToBottom = function () {
        this.setScroll(this.maxScroll());
    };

    Window_MessageBacklog.prototype.refreshAll = function () {
        this.buildLayout();
        this.scrollToBottom();
        this.refresh();
    };

    Window_MessageBacklog.prototype.refresh = function () {
        this.contents.clear();
        this.resetFontSettings();

        if (this._layout.length === 0) {
            this.drawText(uiText("empty"), 0, Math.floor((this.innerHeight - this.lineHeight()) / 2),
                this.innerWidth, "center");
            this._drawnScrollY = this._scrollY;
            return;
        }

        const top = this._scrollY;
        const bottom = this._scrollY + this.innerHeight;
        for (const item of this._layout) {
            if (item.y + item.height < top - 8) continue;
            if (item.y > bottom + 8) break;
            this.drawEntry(item, item.y - this._scrollY);
        }
        this.drawScrollBar();
        this._drawnScrollY = this._scrollY;
    };

    Window_MessageBacklog.prototype.drawEntry = function (item, y) {
        const entry = item.entry;
        if (item.hasFace) {
            this.drawFace(entry.faceName, entry.faceIndex, 0, y, this.faceWidth(), this.faceWidth());
        }
        if (item.nameHeight > 0) {
            this.resetFontSettings();
            this.changeTextColor(ColorManager.textColor(P.nameColorIndex));
            this.drawText(entry.name, item.textX, y, item.textWidth);
            this.resetTextColor();
        }
        const textY = y + item.nameHeight;
        if (entry.choice) {
            this.drawTextEx("\\C[" + P.choiceColorIndex + "]" + entry.text, item.textX, textY, item.textWidth);
        } else {
            this.drawTextEx(entry.text, item.textX, textY, item.textWidth);
        }
        if (P.separatorLine) {
            const lineY = y + item.height + Math.floor(P.entrySpacing / 2);
            if (lineY > 0 && lineY < this.innerHeight) {
                const width = this.innerWidth - this.scrollBarWidth() - 8;
                this.contents.fillRect(0, lineY, width, 1, "rgba(255,255,255,0.16)");
            }
        }
    };

    Window_MessageBacklog.prototype.drawScrollBar = function () {
        const maxScroll = this.maxScroll();
        if (maxScroll <= 0) return;
        const barWidth = this.scrollBarWidth() - 4;
        const barX = this.innerWidth - barWidth;
        const trackHeight = this.innerHeight;
        this.contents.fillRect(barX, 0, barWidth, trackHeight, "rgba(255,255,255,0.10)");
        const ratio = this.innerHeight / this._contentHeight;
        const thumbHeight = Math.max(24, Math.floor(trackHeight * ratio));
        const thumbY = Math.floor((trackHeight - thumbHeight) * (this._scrollY / maxScroll));
        this.contents.fillRect(barX, thumbY, barWidth, thumbHeight, "rgba(255,255,255,0.55)");
    };

    Window_MessageBacklog.prototype.isCloseRequested = function () {
        return this._closeRequested;
    };

    Window_MessageBacklog.prototype.update = function () {
        Window_Base.prototype.update.call(this);
        this.processScrollInput();
        this.processWheel();
        this.processTouchScroll();
        if (this._scrollY !== this._drawnScrollY) {
            this.refresh();
        }
    };

    Window_MessageBacklog.prototype.processScrollInput = function () {
        const step = P.scrollSpeed;
        if (Input.isRepeated("up")) {
            if (this.scrollBy(-step)) SoundManager.playCursor();
        } else if (Input.isRepeated("down")) {
            if (this.scrollBy(step)) SoundManager.playCursor();
        } else if (!isOpenKey("pageup") && Input.isRepeated("pageup")) {
            if (this.scrollBy(-this.innerHeight)) SoundManager.playCursor();
        } else if (!isOpenKey("pagedown") && Input.isRepeated("pagedown")) {
            if (this.scrollBy(this.innerHeight)) SoundManager.playCursor();
        }
    };

    Window_MessageBacklog.prototype.processWheel = function () {
        const threshold = 20;
        if (TouchInput.wheelY >= threshold) {
            this.scrollBy(P.scrollSpeed);
        } else if (TouchInput.wheelY <= -threshold) {
            this.scrollBy(-P.scrollSpeed);
        }
    };

    Window_MessageBacklog.prototype.localY = function (y) {
        let node = this;
        let value = y;
        while (node) {
            value -= node.y;
            node = node.parent;
        }
        return value;
    };

    Window_MessageBacklog.prototype.localX = function (x) {
        let node = this;
        let value = x;
        while (node) {
            value -= node.x;
            node = node.parent;
        }
        return value;
    };

    Window_MessageBacklog.prototype.isTouchedInside = function () {
        const x = this.localX(TouchInput.x);
        const y = this.localY(TouchInput.y);
        return x >= 0 && y >= 0 && x < this.width && y < this.height;
    };

    Window_MessageBacklog.prototype.processTouchScroll = function () {
        if (TouchInput.isTriggered() && this.isTouchedInside()) {
            this._dragging = true;
            this._dragStartY = TouchInput.y;
            this._dragStartScroll = this._scrollY;
        }
        if (this._dragging) {
            if (TouchInput.isPressed()) {
                this.setScroll(this._dragStartScroll + (this._dragStartY - TouchInput.y));
            } else {
                this._dragging = false;
            }
        }
    };

    MessageBacklog.Window = Window_MessageBacklog;
    window.Window_MessageBacklog = Window_MessageBacklog;

    //-----------------------------------------------------------------------
    // Scene_MessageBacklog
    //-----------------------------------------------------------------------

    function Scene_MessageBacklog() {
        this.initialize(...arguments);
    }

    Scene_MessageBacklog.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_MessageBacklog.prototype.constructor = Scene_MessageBacklog;

    Scene_MessageBacklog.prototype.initialize = function () {
        Scene_MenuBase.prototype.initialize.call(this);
    };

    // The backlog is not tied to a party member; skip the actor lookup.
    Scene_MessageBacklog.prototype.updateActor = function () {
        this._actor = null;
    };

    Scene_MessageBacklog.prototype.create = function () {
        Scene_MenuBase.prototype.create.call(this);
        this.preloadFaces();
        this.createLogWindow();
        this.createHintWindow();
    };

    Scene_MessageBacklog.prototype.preloadFaces = function () {
        if (!P.showFace) return;
        const seen = {};
        for (const entry of $gameSystem.messageBacklog()) {
            if (entry.faceName && !seen[entry.faceName]) {
                seen[entry.faceName] = true;
                ImageManager.loadFace(entry.faceName);
            }
        }
    };

    Scene_MessageBacklog.prototype.hintHeight = function () {
        return P.showHint ? this.calcWindowHeight(1, false) : 0;
    };

    Scene_MessageBacklog.prototype.logWindowRect = function () {
        const wx = 0;
        const wy = 0;
        const ww = Graphics.boxWidth;
        const wh = Graphics.boxHeight - this.hintHeight();
        return new Rectangle(wx, wy, ww, wh);
    };

    Scene_MessageBacklog.prototype.hintWindowRect = function () {
        const wh = this.hintHeight();
        return new Rectangle(0, Graphics.boxHeight - wh, Graphics.boxWidth, wh);
    };

    Scene_MessageBacklog.prototype.createLogWindow = function () {
        this._logWindow = new Window_MessageBacklog(this.logWindowRect());
        this.addWindow(this._logWindow);
    };

    Scene_MessageBacklog.prototype.createHintWindow = function () {
        if (!P.showHint) return;
        this._hintWindow = new Window_Base(this.hintWindowRect());
        this._hintWindow.backOpacity = P.windowBackOpacity;
        this.addWindow(this._hintWindow);
    };

    Scene_MessageBacklog.prototype.start = function () {
        Scene_MenuBase.prototype.start.call(this);
        this._logWindow.refreshAll();
        this.drawHint();
        // NOTE: Input.clear() must NOT be called here. It wipes the "previous
        // state" the engine uses to ignore OS key auto-repeat, so the still-held
        // open key would immediately re-trigger and close the window again.
        // Instead the open key has to be released once before it can close.
        this._openKeyReleased = false;
        TouchInput.clear();
    };

    Scene_MessageBacklog.prototype.drawHint = function () {
        if (!this._hintWindow) return;
        const w = this._hintWindow;
        w.contents.clear();
        w.resetFontSettings();
        w.changeTextColor(ColorManager.systemColor());
        w.drawText(uiText("title"), 0, 0, Math.floor(w.innerWidth / 2));
        w.resetTextColor();
        w.contents.fontSize = Math.max(16, w.contents.fontSize - 6);
        w.drawText(uiText("hint"), Math.floor(w.innerWidth / 2), 0,
            Math.ceil(w.innerWidth / 2), "right");
        w.resetFontSettings();
    };

    Scene_MessageBacklog.prototype.update = function () {
        Scene_MenuBase.prototype.update.call(this);
        if (SceneManager.isSceneChanging()) return;
        if (this.isCancelRequested()) {
            SoundManager.playCancel();
            this.popScene();
        }
    };

    Scene_MessageBacklog.prototype.isCancelRequested = function () {
        if (Input.isTriggered("cancel") || TouchInput.isCancelled()) return true;
        // Pressing the open key again closes the backlog (galgame convention),
        // but only after it has been released once.
        if (!this._openKeyReleased) {
            if (!P.openKeys.some((key) => Input.isPressed(key))) {
                this._openKeyReleased = true;
            }
            return false;
        }
        return P.openKeys.some((key) => Input.isTriggered(key));
    };

    MessageBacklog.Scene = Scene_MessageBacklog;
    window.Scene_MessageBacklog = Scene_MessageBacklog;

    //-----------------------------------------------------------------------
    // Opening the backlog
    //-----------------------------------------------------------------------

    function isOpenKey(name) {
        return P.openKeys.indexOf(name) >= 0;
    }

    function isOpenKeyTriggered() {
        return P.openKeys.some((key) => Input.isTriggered(key));
    }

    function canOpenBacklog() {
        if (!$gameSystem || $gameSystem.messageBacklog().length === 0) return false;
        if (P.disableSwitchId > 0 && $gameSwitches.value(P.disableSwitchId)) return false;
        if ($gameMessage.isChoice() || $gameMessage.isNumberInput() || $gameMessage.isItemChoice()) {
            return false;
        }
        if ($gameMessage.isBusy() && !P.allowDuringMessage) return false;
        if (!$gameMessage.isBusy() && $gameMap.isEventRunning() && !P.allowDuringEvent) return false;
        if ($gamePlayer.isTransferring()) return false;
        return true;
    }

    MessageBacklog.open = function () {
        // Returning from the scene rebuilds Scene_Map, which restarts the current
        // message page - do not record that repeat.
        if ($gameMessage && $gameMessage.isBusy() && $gameTemp) {
            $gameTemp._backlogSkipNextRecord = true;
        }
        SceneManager.push(Scene_MessageBacklog);
    };

    // NOTE: the key check must hang off Scene_Map.update, NOT updateScene.
    // The engine only runs updateScene() while isSceneChangeOk() is true, and
    // that returns false whenever $gameMessage.isBusy() - i.e. exactly while a
    // message is on screen, which is when a backlog is most wanted.
    const _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function () {
        _Scene_Map_update.call(this);
        if (SceneManager.isSceneChanging()) return;
        if (!this.isActive()) return;
        if (isOpenKeyTriggered() && canOpenBacklog()) {
            SoundManager.playOk();
            MessageBacklog.open();
        }
    };

    // The browser would move focus away from the canvas on Tab; stop that.
    if (isOpenKey("tab")) {
        document.addEventListener(
            "keydown",
            (event) => {
                if (event.keyCode === 9) {
                    event.preventDefault();
                }
            },
            false
        );
    }

    //-----------------------------------------------------------------------
    // Plugin commands
    //-----------------------------------------------------------------------

    PluginManager.registerCommand(PLUGIN_NAME, "openBacklog", function () {
        MessageBacklog.open();
    });

    PluginManager.registerCommand(PLUGIN_NAME, "clearBacklog", function () {
        $gameSystem.clearMessageBacklog();
    });
})();