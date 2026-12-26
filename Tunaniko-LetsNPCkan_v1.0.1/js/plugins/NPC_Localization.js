//=============================================================================
// NPC_Localization.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc 多語系切換（繁中／簡中／日文／英文）。譯文以外掛 JSON 提供，不修改任何原始資料檔。
 * @author 陳威宇
 *
 * @param showInOptions
 * @text 在選項選單顯示
 * @desc ON 時會在選項選單最上方加入「語言」一列，可用左右鍵或確認鍵循環切換。
 * @type boolean
 * @on ON
 * @off OFF
 * @default true
 *
 * @param i18nFolder
 * @text 譯文資料夾
 * @desc 譯文 JSON 所在的資料夾，相對於遊戲根目錄，結尾要有斜線。
 * @type string
 * @default i18n/
 *
 * @param baseLanguage
 * @text 原文語言
 * @desc 專案資料檔原本就是用哪個語言寫的。找不到譯文時一律回落到這個語言。
 * @type string
 * @default zh-TW
 *
 * @param languages
 * @text 語言清單
 * @desc 要提供給玩家的語言。留空則使用內建的四語預設值（繁中／簡中／日文／英文）。
 * @type struct<Language>[]
 * @default []
 *
 * @param lockedSystemKeys
 * @text 鎖定不翻的系統欄位
 * @desc 這些 System.json 欄位任何語言都不會被改寫。遊戲標題屬於品牌名稱，預設鎖定。
 * @type string[]
 * @default ["gameTitle"]
 *
 * @command setLanguage
 * @text 切換語言
 * @desc 由事件切換語言，可用來做遊戲開頭的語言選擇畫面。
 *
 * @arg code
 * @text 語言代碼
 * @desc 要切換到的語言代碼，例如 zh-TW、zh-CN、ja、en。
 * @type string
 * @default zh-TW
 *
 * @help
 * ===========================================================================
 * 這個插件做什麼
 * ===========================================================================
 * 在「同一個遊戲版本」裡提供多語系，玩家可由選項選單即時切換。
 *
 * 設計上刻意不碰原始資料：
 *   - 不修改 data/*.json，繁體中文永遠是母版
 *   - 不插入或刪除任何事件指令，只替換字串內容
 *   - 找不到譯文的句子自動沿用原文，不會變成空白
 *   - 語言存在 save/config.rmmzsave，與遊戲存檔無關，換語言不影響既有存檔
 *
 * ===========================================================================
 * 譯文檔格式
 * ===========================================================================
 * 放在 i18n/<語言代碼>.json，例如 i18n/ja.json：
 *
 *   {
 *     "meta":    { "lang": "ja", "name": "日本語" },
 *     "system":  { "terms.commands.18": "ニューゲーム" },
 *     "db":      { "Items:2:name": "マンガ本" },
 *     "strings": { "搭話": "話しかける" },
 *     "overrides": { "Map012:ev7:pg0:c31": "……（この場面だけ別の訳）" }
 *   }
 *
 *   system    以路徑指定 System.json 的欄位，例如
 *             gameTitle、currencyUnit、terms.basic.0、terms.params.2、
 *             terms.commands.18、terms.messages.saveMessage
 *   db        以「資料表:ID:欄位」指定資料庫文字，例如 Skills:12:description
 *   strings   以「原文」為鍵的對照表，對話、選項、說話者名稱、地圖顯示名
 *             都走這一張表。同一句原文在全遊戲共用同一個譯文。
 *   overrides 以「出現位置」精準覆寫，優先於 strings。
 *             位置鍵格式為 Map003:ev12:pg0:c45，選項再加 :0 :1 :2
 *   normalize 只寫在原文語言的檔案（i18n/zh-TW.json），但對所有語言生效。
 *             用來收斂原文裡同一個東西的多種寫法（錯字、空格、全形半形）：
 *               "normalize": { "瑪格莉特": "瑪格麗特", "官家": "管家" }
 *             查表前會先把原文換成正規寫法，所以譯文只要為正規寫法寫一次，
 *             不必為每個變體、每種語言各寫一份。原文語言本身也會顯示收斂後
 *             的寫法，等於不改 data/*.json 就修掉了原文的不一致。
 *

 * 譯文值可以直接含換行字元（\n）。RPG Maker 的文字指令允許一個參數內多行，
 * 因此英文等較長的語言只要在譯文裡斷好行即可，不需要改事件結構。
 *
 * 控制碼（\N[1]、\V[8]、\C[5]、\G、\. 等）必須在譯文中原樣保留。
 *
 * ===========================================================================
 * 固定詞條
 * ===========================================================================
 * 「NPC姦」與「Let's NPC姦」是作品名稱的一部分，任何語言都要原樣出現，
 * 也不可以在繁簡轉換時變成「NPC奸」。只翻它周圍的字，例如
 *   關於NPC姦的事  ->  NPC姦のこと  /  About NPC姦
 *
 * 遊戲標題（gameTitle）由參數「鎖定不翻的系統欄位」擋住，
 * 任何語言的譯文檔即使填了也會被忽略並在主控台留下警告。
 *
 * 完整的固定詞條清單與涉及的原文句子記在 i18n/_protected.json，
 * 該檔只給翻譯與校驗工具使用，遊戲本身不會讀它。
 *
 * ===========================================================================
 * 對外介面
 * ===========================================================================
 *   NPCLang.current()        取得目前語言代碼
 *   NPCLang.set("ja")        切換語言
 *   NPCLang.codes()          取得啟用的語言代碼陣列
 *   NPCLang.displayName(c)   取得語言的顯示名稱
 *   NPCLang.t(text)          查詢單一字串的譯文（查不到回傳原文）
 *
 * 事件的腳本欄位可直接寫 NPCLang.set("en")。
 *
 * ===========================================================================
 * 內嵌字體
 * ===========================================================================
 * fonts/ 下的三個 woff2 是 Noto Sans 的子集，只含遊戲實際用到的字：
 *   NotoSansJP-NPC.woff2  → rmmz-jafont  （日文，排在字體清單第一）
 *   NotoSansTC-NPC.woff2  → rmmz-twfont  （繁中，排在最後當後備）
 *   NotoSansSC-NPC.woff2  → rmmz-cnfont  （簡中，排在最後當後備）
 *
 * 排序的理由不一樣：
 *   日文放第一，是因為中文系統上沒有日文字體時，漢字會被中文字體畫成中文字形，
 *   「有字可顯示」不等於「字形正確」。
 *   中文放最後，是因為玩家電腦上通常就有微軟正黑／雅黑，維持原本的外觀比較好，
 *   只有在沒有的機器（日文版或英文版 Windows、Linux、Steam Deck）才需要接手。
 *
 * 譯文改動後要重新裁切，否則新出現的字會變成豆腐：
 *   python3 translation/tools/build_font.py --lang ja
 *
 * 字體檔不見了也不會壞：載入失敗時會降級成系統字體，遊戲照常開。
 * 授權為 SIL OFL 1.1，fonts/OFL.txt 必須跟著一起發行。
 *
 * ===========================================================================
 * 與其他插件的關係
 * ===========================================================================
 * MessageBacklog 與 IME_NameInput 本身已內建多語 UI，原本是靠
 * navigator.language 判斷。本插件會在切換語言時同步改寫它們的參數，
 * 讓它們跟著一起變，不需要修改那兩個插件。
 *
 * 本插件請放在插件清單的最後面（至少要在 VisuMZ_0_CoreEngine、
 * MessageBacklog、IME_NameInput、NPC_DefaultOptions 之後）。
 */

/*~struct~Language:
 * @param code
 * @text 語言代碼
 * @desc 對應 i18n/<代碼>.json。建議使用 zh-TW、zh-CN、ja、en 這類 BCP-47 代碼。
 * @type string
 * @default en
 *
 * @param name
 * @text 顯示名稱
 * @desc 選項選單上顯示的名稱，習慣上用該語言自己的寫法，例如 日本語、English。
 * @type string
 * @default English
 *
 * @param font
 * @text 字體堆疊
 * @desc 這個語言使用的 CSS font-family。留空則沿用 System.json 的設定。
 * @type string
 * @default
 *
 * @param fontFamily
 * @text 內嵌字體名稱
 * @desc 若要為這個語言內嵌字體檔，在此填自訂的 family 名稱，例如 rmmz-jafont。留空代表不內嵌。
 * @type string
 * @default
 *
 * @param fontFile
 * @text 內嵌字體檔名
 * @desc fonts/ 資料夾下的字體檔名，例如 NotoSansJP-Regular.woff2。留空代表不內嵌。
 * @type string
 * @default
 */

var NPCLang = NPCLang || {};

(() => {
    "use strict";

    const PLUGIN_NAME = "NPC_Localization";
    const OPTION_SYMBOL = "npcLanguage";

    //-----------------------------------------------------------------------
    // 參數
    //-----------------------------------------------------------------------

    const raw = PluginManager.parameters(PLUGIN_NAME);

    const toBool = (v, def) => (v === undefined || v === "" ? def : v === "true");
    const toStr = (v, def) => (v === undefined || v === "" ? def : String(v));

    // 選項選單上的「語言」這個字本身也要跟著語言變，所以寫在程式裡。
    const OPTION_LABEL = {
        "zh-TW": "語言",
        "zh-CN": "语言",
        ja: "言語",
        en: "Language",
        ko: "언어"
    };

    const DEFAULT_LANGUAGES = [
        {
            // 中文兩個語系把內嵌字體排在最後：玩家電腦上有微軟正黑／雅黑時維持原本的樣子，
            // 沒有時（日文版 Windows、英文版 Windows、Linux、Steam Deck）才接手，
            // 不然整個遊戲的字體外觀會無聲無息地變掉。
            code: "zh-TW",
            name: "繁體中文",
            font: "Microsoft JhengHei, PingFang TC, Noto Sans TC, rmmz-twfont, sans-serif",
            fontFamily: "rmmz-twfont",
            fontFile: "NotoSansTC-NPC.woff2"
        },
        {
            code: "zh-CN",
            name: "简体中文",
            font: "Microsoft YaHei, PingFang SC, Noto Sans SC, rmmz-cnfont, sans-serif",
            fontFamily: "rmmz-cnfont",
            fontFile: "NotoSansSC-NPC.woff2"
        },
        {
            // 日文相反，內嵌字體排第一。中文系統上沒有日文字體時，漢字會被中文字體
            // 畫成中文字形（直、海、每 這類差異很明顯），光是「有字可顯示」不夠。
            code: "ja",
            name: "日本語",
            font: "rmmz-jafont, Yu Gothic, Hiragino Sans, Meiryo, sans-serif",
            fontFamily: "rmmz-jafont",
            fontFile: "NotoSansJP-NPC.woff2"
        },
        {
            code: "en",
            name: "English",
            // 英文也要留一個中日字體在後面，因為玩家自訂的 \N[1] 可能是中文字。
            font: "Segoe UI, Verdana, Microsoft JhengHei, rmmz-twfont, sans-serif"
        }
    ];

    function parseLanguages() {
        let list = [];
        try {
            const arr = JSON.parse(raw.languages || "[]");
            list = arr
                .map(s => {
                    const o = JSON.parse(s);
                    return {
                        code: toStr(o.code, ""),
                        name: toStr(o.name, ""),
                        font: toStr(o.font, ""),
                        fontFamily: toStr(o.fontFamily, ""),
                        fontFile: toStr(o.fontFile, "")
                    };
                })
                .filter(o => o.code);
        } catch (e) {
            console.error(`[${PLUGIN_NAME}] 語言清單參數解析失敗，改用內建預設值。`, e);
            list = [];
        }
        return list.length > 0 ? list : DEFAULT_LANGUAGES.map(o => Object.assign({}, o));
    }

    // 遊戲標題是品牌名稱，不隨語言改變。即使哪天譯文檔裡誤填了 gameTitle，
    // 這道鎖也會把它擋掉，不必靠譯文檔自己守規矩。
    function parseLockedKeys() {
        try {
            const arr = JSON.parse(raw.lockedSystemKeys || '["gameTitle"]');
            return Array.isArray(arr) ? arr.filter(s => typeof s === "string" && s) : ["gameTitle"];
        } catch (e) {
            console.error(`[${PLUGIN_NAME}] 鎖定欄位參數解析失敗，改用預設值 gameTitle。`, e);
            return ["gameTitle"];
        }
    }

    const SHOW_IN_OPTIONS = toBool(raw.showInOptions, true);
    const FOLDER = toStr(raw.i18nFolder, "i18n/");
    const BASE_LANG = toStr(raw.baseLanguage, "zh-TW");
    const LANGUAGES = parseLanguages();
    const CODES = LANGUAGES.map(l => l.code);
    const LOCKED_SYSTEM_KEYS = parseLockedKeys();

    function langInfo(code) {
        return LANGUAGES.find(l => l.code === code) || null;
    }
    function isValidCode(code) {
        return typeof code === "string" && CODES.includes(code);
    }

    //-----------------------------------------------------------------------
    // 讀取譯文檔
    //-----------------------------------------------------------------------

    const dicts = {};
    let pending = 0;
    let loadStarted = false;

    function emptyDict() {
        return { meta: {}, system: {}, db: {}, strings: {}, overrides: {}, normalize: {} };
    }

    function normalizeDict(obj) {
        const d = emptyDict();
        if (!obj || typeof obj !== "object") return d;
        for (const key of ["meta", "system", "db", "strings", "overrides", "normalize"]) {
            if (obj[key] && typeof obj[key] === "object") d[key] = obj[key];
        }
        return d;
    }

    // 原文裡同一個東西有多種寫法時（錯字、空格、全形半形），在這裡收斂成一種。
    // 只寫在原文語言的檔案裡，但對「所有」語言生效，所以每個變體只需要登錄一次，
    // 不必為每種語言各寫一份。原文語言本身也會顯示收斂後的寫法。
    function normalizeMap() {
        const base = dicts[BASE_LANG];
        return (base && base.normalize) || {};
    }

    function loadDict(lang) {
        const url = FOLDER + lang.code + ".json";
        pending++;
        const xhr = new XMLHttpRequest();
        xhr.open("GET", url);
        xhr.overrideMimeType("application/json");
        xhr.onload = () => {
            // file:// 下成功讀取時 status 可能是 0，照 MZ 本體的判斷方式處理。
            if (xhr.status < 400 && xhr.responseText) {
                try {
                    dicts[lang.code] = normalizeDict(JSON.parse(xhr.responseText));
                } catch (e) {
                    console.error(`[${PLUGIN_NAME}] ${url} 不是合法的 JSON，此語言將沿用原文。`, e);
                    dicts[lang.code] = emptyDict();
                }
            } else {
                dicts[lang.code] = emptyDict();
            }
            pending--;
        };
        xhr.onerror = () => {
            // 檔案不存在是允許的狀態（例如原文語言不需要譯文檔），沿用原文即可。
            dicts[lang.code] = emptyDict();
            pending--;
        };
        xhr.send();
    }

    function startLoading() {
        if (loadStarted) return;
        loadStarted = true;
        for (const lang of LANGUAGES) loadDict(lang);
    }

    function isReady() {
        return loadStarted && pending === 0;
    }

    //-----------------------------------------------------------------------
    // 還原記錄
    //
    // 每次寫入譯文前先把原值記下來。切換語言時倒著還原回原文，再套新語言，
    // 這樣任何語言都是從乾淨的原文出發，不會一層層疊上去。
    //-----------------------------------------------------------------------

    const staticLog = []; // System.json、資料庫、公共事件
    const mapLog = []; // 目前載入的地圖
    const runLog = []; // 讀檔後復活的直譯器（_list 是存檔裡的拷貝，與 $dataMap 無關）

    function put(log, holder, key, value) {
        if (typeof value !== "string" || value === "") return;
        if (holder[key] === value) return;
        log.push({ holder, key, value: holder[key] });
        holder[key] = value;
    }

    function undo(log) {
        for (let i = log.length - 1; i >= 0; i--) {
            const e = log[i];
            try {
                e.holder[e.key] = e.value;
            } catch (err) {
                /* 物件已被丟棄，忽略 */
            }
        }
        log.length = 0;
    }

    //-----------------------------------------------------------------------
    // 查表
    //-----------------------------------------------------------------------

    let current = BASE_LANG;

    function dict() {
        return dicts[current] || null;
    }

    // 查不到就回傳 null，由呼叫端決定「保留原文」，所以漏譯只會顯示原文，不會空白。
    function lookup(text, ctxKey) {
        const d = dict();
        if (!d || typeof text !== "string" || text === "") return null;
        if (ctxKey) {
            const o = d.overrides[ctxKey];
            if (typeof o === "string" && o !== "") return o;
        }
        // 先把原文收斂成正規寫法，再查表，所以譯文只需要為正規寫法登錄一次
        const canon = normalizeMap()[text] || text;
        const v = d.strings[canon];
        if (typeof v === "string" && v !== "") return v;
        // 沒有譯文但原文需要收斂時，至少把寫法統一（原文語言靠這條生效）
        return canon !== text ? canon : null;
    }

    //-----------------------------------------------------------------------
    // System.json
    //-----------------------------------------------------------------------

    function applySystem() {
        const d = dict();
        if (!d || typeof $dataSystem !== "object" || !$dataSystem) return;
        for (const path of Object.keys(d.system)) {
            const value = d.system[path];
            if (typeof value !== "string" || value === "") continue;
            if (LOCKED_SYSTEM_KEYS.includes(path)) {
                console.warn(`[${PLUGIN_NAME}] ${path} 已鎖定，忽略 ${current} 的譯文。`);
                continue;
            }
            const parts = path.split(".");
            let holder = $dataSystem;
            let ok = true;
            for (let i = 0; i < parts.length - 1; i++) {
                holder = holder ? holder[parts[i]] : null;
                if (!holder || typeof holder !== "object") {
                    ok = false;
                    break;
                }
            }
            if (!ok) {
                console.warn(`[${PLUGIN_NAME}] system 鍵找不到對應欄位：${path}`);
                continue;
            }
            put(staticLog, holder, parts[parts.length - 1], value);
        }
    }

    //-----------------------------------------------------------------------
    // 資料庫
    //
    // 刻意不動 note 欄位：meta 是從 note 解析出來的，改到它會影響其他插件。
    //-----------------------------------------------------------------------

    const DB_TABLES = [
        ["$dataActors", "Actors", ["name", "nickname", "profile"]],
        ["$dataClasses", "Classes", ["name"]],
        ["$dataSkills", "Skills", ["name", "description", "message1", "message2"]],
        ["$dataItems", "Items", ["name", "description"]],
        ["$dataWeapons", "Weapons", ["name", "description"]],
        ["$dataArmors", "Armors", ["name", "description"]],
        ["$dataEnemies", "Enemies", ["name"]],
        ["$dataStates", "States", ["name", "message1", "message2", "message3", "message4"]]
    ];

    function applyDatabase() {
        const d = dict();
        if (!d) return;
        for (const [globalName, tag, fields] of DB_TABLES) {
            const arr = window[globalName];
            if (!Array.isArray(arr)) continue;
            for (const entry of arr) {
                if (!entry) continue;
                for (const field of fields) {
                    const v = d.db[`${tag}:${entry.id}:${field}`];
                    put(staticLog, entry, field, v);
                }
            }
        }
    }

    //-----------------------------------------------------------------------
    // 事件指令
    //-----------------------------------------------------------------------

    function translateCommand(cmd, ctx, log) {
        if (!cmd || !Array.isArray(cmd.parameters)) return;
        const p = cmd.parameters;
        switch (cmd.code) {
            case 401: // 文字本文
            case 405: {
                // 捲動文字
                const v = lookup(p[0], ctx);
                if (v !== null) put(log, p, 0, v);
                break;
            }
            case 101: {
                // 顯示文字的設定，param[4] 是說話者名稱
                if (p.length > 4) {
                    const v = lookup(p[4], ctx);
                    if (v !== null) put(log, p, 4, v);
                }
                break;
            }
            case 102: {
                // 顯示選項
                const arr = p[0];
                if (Array.isArray(arr)) {
                    for (let i = 0; i < arr.length; i++) {
                        const v = lookup(arr[i], `${ctx}:${i}`);
                        if (v !== null) put(log, arr, i, v);
                    }
                }
                break;
            }
            case 402: {
                // 選項分支。執行期不顯示這份文字，但一起翻可以讓資料保持一致。
                const v = lookup(p[1], ctx);
                if (v !== null) put(log, p, 1, v);
                break;
            }
            default:
                break;
        }
    }

    function translateEventList(list, prefix, log) {
        if (!Array.isArray(list)) return;
        for (let ci = 0; ci < list.length; ci++) {
            translateCommand(list[ci], `${prefix}:c${ci}`, log);
        }
    }

    function applyCommonEvents() {
        const d = dict();
        if (!d || !Array.isArray($dataCommonEvents)) return;
        for (const ce of $dataCommonEvents) {
            if (!ce) continue;
            translateEventList(ce.list, `CE${ce.id}`, staticLog);
        }
    }

    function applyMap(mapData, mapId) {
        undo(mapLog);
        const d = dict();
        if (!d || !mapData || !Array.isArray(mapData.events)) return;
        const prefix = "Map" + String(mapId || 0).padZero(3);

        if (mapData.displayName) {
            const v = lookup(mapData.displayName, `${prefix}:displayName`);
            if (v !== null) put(mapLog, mapData, "displayName", v);
        }

        for (const ev of mapData.events) {
            if (!ev || !Array.isArray(ev.pages)) continue;
            for (let pi = 0; pi < ev.pages.length; pi++) {
                const page = ev.pages[pi];
                if (page) translateEventList(page.list, `${prefix}:ev${ev.id}:pg${pi}`, mapLog);
            }
        }
    }

    //-----------------------------------------------------------------------
    // 套用與切換
    //-----------------------------------------------------------------------

    let staticApplied = false;

    function applyStatic() {
        try {
            undo(staticLog);
            applySystem();
            applyDatabase();
            applyCommonEvents();
            staticApplied = true;
        } catch (e) {
            console.error(`[${PLUGIN_NAME}] 套用靜態文字時發生錯誤，已回復原文。`, e);
            undo(staticLog);
        }
    }

    function currentMapId() {
        if (typeof DataManager._npcLangMapId === "number" && DataManager._npcLangMapId > 0) {
            return DataManager._npcLangMapId;
        }
        if (typeof $gameMap !== "undefined" && $gameMap && $gameMap.mapId) return $gameMap.mapId();
        return 0;
    }

    // 讀檔之後、以及切語言的時候，都要連「正在執行的事件」一起翻。
    //
    // Game_Interpreter.setup() 收下的是 $dataMap 裡那串指令的「參考」，所以平常
    // 翻 $dataMap 就等於翻到了正在跑的事件。但存檔會把 _list 整個序列化下來，
    // 讀檔時 JsonEx 生出的是一組全新的物件——跟 $dataMap 再也沒有關係。
    //
    // 結果就是：在一場戲中途存檔，讀檔後那場戲的剩下部分會固定顯示存檔當下
    // 被寫進去的那個語言，而且之後怎麼切語言都沒用，因為 applyMap 只動
    // $dataMap，碰不到 $gameMap 裡的這份拷貝。
    function applyInterpreters() {
        undo(runLog);
        if (!dict() || typeof $gameMap === "undefined" || !$gameMap) return;
        // 這裡要的是「玩家現在站的那張圖」。DataManager._npcLangMapId 是載入器
        // 用的，讀檔當下可能還停在上一張圖，所以優先問 $gameMap。
        const mapId = ($gameMap.mapId && $gameMap.mapId()) || currentMapId() || 0;
        const prefix = "Map" + String(mapId).padZero(3);
        const seen = new Set();
        const translate = (interp, tag) => {
            if (!interp || !Array.isArray(interp._list) || seen.has(interp)) return;
            seen.add(interp);
            translateEventList(interp._list, tag, runLog);
            // 事件裡呼叫公共事件時會再開一層子直譯器
            if (interp._childInterpreter) translate(interp._childInterpreter, tag);
        };
        translate($gameMap._interpreter, `${prefix}:ev0:pg0`);
        for (const ev of $gameMap._events || []) {
            if (ev && ev._interpreter) translate(ev._interpreter, `${prefix}:ev${ev._eventId}:pg0`);
        }
        if (typeof $gameTroop !== "undefined" && $gameTroop && $gameTroop._interpreter) {
            translate($gameTroop._interpreter, "troop");
        }
    }

    function reapplyAll() {
        applyStatic();
        try {
            if (typeof $dataMap === "object" && $dataMap) applyMap($dataMap, currentMapId());
        } catch (e) {
            console.error(`[${PLUGIN_NAME}] 套用地圖文字時發生錯誤，已回復原文。`, e);
            undo(mapLog);
        }
        try {
            applyInterpreters();
        } catch (e) {
            console.error(`[${PLUGIN_NAME}] 套用進行中事件的文字時發生錯誤，已回復原文。`, e);
            undo(runLog);
        }
        if (typeof document !== "undefined" && $dataSystem && $dataSystem.gameTitle) {
            document.title = $dataSystem.gameTitle;
        }
    }

    // MessageBacklog 與 IME_NameInput 都是在呼叫時才讀自己的參數物件，
    // 所以直接改寫參數就能讓它們跟著切換，不必動那兩個檔案。
    function syncSubPlugins() {
        try {
            if (window.MessageBacklog && MessageBacklog.params) {
                MessageBacklog.params.language = current;
            }
        } catch (e) {
            /* 插件未啟用 */
        }
        try {
            if (window.IMENameInput && IMENameInput.params) {
                IMENameInput.params.defaultLanguage = current;
            }
        } catch (e) {
            /* 插件未啟用 */
        }
    }

    // 時區是 Chromium 直接向作業系統要的，在 NW.js 底下依然正確，
    // 所以可以用來補 navigator.language 的不足。
    const TIMEZONE_LANGUAGE = [
        [/^Asia\/(Taipei|Hong_Kong|Macau|Macao)$/i, "zh-TW"],
        [/^Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Kashgar)$/i, "zh-CN"],
        [/^Asia\/Tokyo$/i, "ja"],
        [/^Asia\/Seoul$/i, "ko"]
    ];

    function navigatorLanguage() {
        try {
            return String((navigator && (navigator.language || navigator.userLanguage)) || "");
        } catch (e) {
            return "";
        }
    }

    function systemTimeZone() {
        try {
            return String(Intl.DateTimeFormat().resolvedOptions().timeZone || "");
        } catch (e) {
            return "";
        }
    }

    function codeFromLocale(locale) {
        const lower = String(locale || "").trim().toLowerCase();
        if (!lower) return null;
        if (lower.startsWith("zh")) return /hant|tw|hk|mo/.test(lower) ? "zh-TW" : "zh-CN";
        if (lower.startsWith("ja")) return "ja";
        if (lower.startsWith("ko")) return "ko";
        if (lower.startsWith("en")) return "en";
        return null;
    }

    function codeFromTimeZone(tz) {
        if (!tz) return null;
        for (const [re, code] of TIMEZONE_LANGUAGE) {
            if (re.test(tz)) return code;
        }
        return null;
    }

    function detectSystemLanguage() {
        // RPG Maker 附的 NW.js 只內含 en-US 語言包，因此不管 Windows 顯示語言是什麼，
        // navigator.language 一律回 en-US。結論：
        //   回非英文 → 可信（真的是該語系的瀏覽器，或有人加了 --lang）
        //   回英文   → 不可信，改看時區
        const fromLocale = codeFromLocale(navigatorLanguage());
        if (fromLocale && fromLocale !== "en" && isValidCode(fromLocale)) return fromLocale;

        const fromTimeZone = codeFromTimeZone(systemTimeZone());
        if (fromTimeZone && isValidCode(fromTimeZone)) return fromTimeZone;

        if (fromLocale && isValidCode(fromLocale)) return fromLocale;
        return isValidCode(BASE_LANG) ? BASE_LANG : CODES[0];
    }

    function setLanguage(code) {
        if (!isValidCode(code) || code === current) return false;
        current = code;
        ConfigManager.language = code;
        syncSubPlugins();
        if (staticApplied) reapplyAll();
        return true;
    }

    //-----------------------------------------------------------------------
    // 對外介面
    //-----------------------------------------------------------------------

    NPCLang.current = () => current;
    NPCLang.codes = () => CODES.slice();
    NPCLang.languages = () => LANGUAGES.map(l => Object.assign({}, l));
    NPCLang.baseLanguage = () => BASE_LANG;
    NPCLang.isReady = isReady;
    NPCLang.set = setLanguage;
    NPCLang.displayName = code => {
        const l = langInfo(code);
        return l && l.name ? l.name : String(code || "");
    };
    NPCLang.optionLabel = () => OPTION_LABEL[current] || OPTION_LABEL.en || "Language";
    NPCLang.t = (text, ctxKey) => {
        const v = lookup(text, ctxKey);
        return v === null ? text : v;
    };
    NPCLang.fontFace = () => {
        const l = langInfo(current);
        return l && l.font ? l.font : null;
    };
    // 在主控台輸入 NPCLang.diagnose() 可以看到「現在這張圖」到底翻了沒。
    //
    // 判斷方式是反過來問：一句話如果還能在字典裡當鍵查到，就表示它還是原文。
    // 翻過的句子是譯文，不會是字典的鍵。這比比對字串可靠，也不必知道該翻成什麼。
    NPCLang.diagnose = () => {
        const d = dict();
        const isSource = s => typeof s === "string" && s.trim() !== "" &&
            Object.prototype.hasOwnProperty.call(d ? d.strings : {}, normalizeMap()[s] || s);
        const scan = list => {
            let src = 0, done = 0;
            for (const c of list || []) {
                if (!c || c.code !== 401 || !c.parameters) continue;
                if (isSource(c.parameters[0])) src++; else done++;
            }
            return { 未翻: src, 已翻: done };
        };
        const out = {
            語言: current,
            字典載入: !!d,
            字典條目: d ? Object.keys(d.strings).length : 0,
            地圖編號: (typeof $gameMap !== "undefined" && $gameMap && $gameMap.mapId)
                ? $gameMap.mapId() : null,
            載入器記錄的地圖: DataManager._npcLangMapId,
        };
        if (typeof $dataMap === "object" && $dataMap && Array.isArray($dataMap.events)) {
            let src = 0, done = 0;
            const bad = [];
            for (const ev of $dataMap.events) {
                if (!ev || !Array.isArray(ev.pages)) continue;
                for (const pg of ev.pages) {
                    const r = scan(pg && pg.list);
                    src += r.未翻; done += r.已翻;
                    if (r.未翻) bad.push(`ev${ev.id}(${r.未翻})`);
                }
            }
            out.$dataMap = { 未翻: src, 已翻: done };
            if (bad.length) out.還是原文的事件 = bad.slice(0, 20).join(" ");
        }
        if (typeof $gameMap !== "undefined" && $gameMap && $gameMap._interpreter) {
            out.進行中的事件 = scan($gameMap._interpreter._list);
        }
        return out;
    };

    // 在主控台輸入 NPCLang.debug() 可以看到語言是怎麼被判出來的
    NPCLang.debug = () => ({
        current,
        storedInConfig: ConfigManager.language,
        navigatorLanguage: navigatorLanguage(),
        systemTimeZone: systemTimeZone(),
        autoDetectResult: detectSystemLanguage(),
        availableLanguages: CODES,
        dictEntryCounts: CODES.map(
            c =>
                `${c}: system ${Object.keys((dicts[c] || emptyDict()).system).length}` +
                `, db ${Object.keys((dicts[c] || emptyDict()).db).length}` +
                `, strings ${Object.keys((dicts[c] || emptyDict()).strings).length}`
        )
    });

    PluginManager.registerCommand(PLUGIN_NAME, "setLanguage", args => {
        setLanguage(toStr(args.code, ""));
    });

    //-----------------------------------------------------------------------
    // 啟動流程
    //
    // ConfigManager.load() 是在資料庫載完之後才跑的，所以語言要等到那時才知道。
    // 因此靜態文字統一在 Scene_Boot.start 之前套用一次。
    //-----------------------------------------------------------------------

    startLoading();

    const _DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
    DataManager.isDatabaseLoaded = function () {
        return _DataManager_isDatabaseLoaded.call(this) && isReady();
    };

    // onLoad 只拿得到物件本身，拿不到地圖編號，所以在這裡先記下來。
    const _DataManager_loadMapData = DataManager.loadMapData;
    DataManager.loadMapData = function (mapId) {
        this._npcLangMapId = mapId;
        _DataManager_loadMapData.call(this, mapId);
    };

    const _DataManager_onLoad = DataManager.onLoad;
    DataManager.onLoad = function (object) {
        _DataManager_onLoad.call(this, object);
        if (this.isMapObject(object)) {
            try {
                applyMap(object, this._npcLangMapId);
                // 這裡非做不可：只要玩家從商店、選單、戰鬥回到地圖，或是事件裡
                // 做了一次移動（即使是移到同一張圖），引擎都會重建 Scene_Map 並
                // 重新抓一次地圖檔。上面的 applyMap 開頭會先 undo(mapLog)，把
                // 「舊的那份 $dataMap」還原成原文——而還在跑的事件，_list 指的
                // 正是舊那份裡的指令物件。不補這一刀，那場戲從此整段變回原文，
                // 而且切語言也救不回來（undo 還原的是原文，不是別的語言）。
                applyInterpreters();
            } catch (e) {
                console.error(`[${PLUGIN_NAME}] 套用地圖文字時發生錯誤，已回復原文。`, e);
                undo(mapLog);
                undo(runLog);
            }
        }
    };

    // 讀檔：存檔裡的直譯器帶著自己那份指令拷貝回來，必須重新翻一次，
    // 否則存檔當下那場戲的剩餘部分會卡在存檔時的語言，怎麼切都不會變。
    const _DataManager_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function (contents) {
        _DataManager_extractSaveContents.call(this, contents);
        try {
            applyInterpreters();
        } catch (e) {
            console.error(`[${PLUGIN_NAME}] 套用進行中事件的文字時發生錯誤，已回復原文。`, e);
            undo(runLog);
        }
    };

    const _Scene_Boot_start = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function () {
        applyStatic();
        _Scene_Boot_start.call(this);
    };

    // 若某個語言需要內嵌字體，在這裡一併註冊。
    // 字體檔放在 fonts/，由 translation/tools/build_font.py 依譯文實際用到的字裁出來。
    const OPTIONAL_FAMILIES = new Set();

    const _Scene_Boot_loadGameFonts = Scene_Boot.prototype.loadGameFonts;
    Scene_Boot.prototype.loadGameFonts = function () {
        _Scene_Boot_loadGameFonts.call(this);
        for (const l of LANGUAGES) {
            if (l.fontFamily && l.fontFile) {
                try {
                    OPTIONAL_FAMILIES.add(l.fontFamily);
                    FontManager.load(l.fontFamily, l.fontFile);
                } catch (e) {
                    console.warn(`[${PLUGIN_NAME}] 字體 ${l.fontFile} 載入失敗，改用系統字體。`, e);
                }
            }
        }
    };

    // FontManager.isReady() 碰到載入失敗會丟出 LoadError，整個遊戲停在錯誤畫面開不起來。
    // 但內嵌字體是「有更好、沒有也能跑」的東西——字體檔被防毒軟體吃掉、玩家解壓縮
    // 漏了 fonts/、或是哪天決定不發這個字體了，都不該讓遊戲開不起來。
    // 所以只要是我們自己註冊的 family，失敗時就降級成「載好了」：
    // CSS 找不到這個 family，自然會往 font 清單後面的系統字體找，和沒有內嵌時一樣。
    const _FontManager_isReady = FontManager.isReady;
    FontManager.isReady = function () {
        for (const family of OPTIONAL_FAMILIES) {
            if (this._states[family] === "error") {
                console.warn(
                    `[${PLUGIN_NAME}] 內嵌字體 ${family} 載入失敗，改用系統字體繼續執行。`
                );
                this._states[family] = "loaded";
            }
        }
        return _FontManager_isReady.call(this);
    };

    //-----------------------------------------------------------------------
    // ConfigManager：語言存在 config.rmmzsave，不進遊戲存檔
    //-----------------------------------------------------------------------

    ConfigManager.language = BASE_LANG;

    const _ConfigManager_makeData = ConfigManager.makeData;
    ConfigManager.makeData = function () {
        const config = _ConfigManager_makeData.call(this);
        config.language = this.language;
        return config;
    };

    const _ConfigManager_applyData = ConfigManager.applyData;
    ConfigManager.applyData = function (config) {
        _ConfigManager_applyData.call(this, config);
        const stored = config && config.language;
        // 玩家調過就照玩家的；還沒有這個欄位（第一次啟動）才依系統語言判斷。
        if (isValidCode(stored)) {
            this.language = stored;
        } else {
            this.language = detectSystemLanguage();
            console.log(
                `[${PLUGIN_NAME}] 首次啟動，自動判斷語言 → ${this.language}` +
                    `（navigator.language=${navigatorLanguage() || "(空)"}, ` +
                    `timeZone=${systemTimeZone() || "(空)"}）`
            );
        }
        current = this.language;
        syncSubPlugins();
    };

    //-----------------------------------------------------------------------
    // 字體
    //-----------------------------------------------------------------------

    const _Game_System_mainFontFace = Game_System.prototype.mainFontFace;
    Game_System.prototype.mainFontFace = function () {
        const face = NPCLang.fontFace();
        return face ? face : _Game_System_mainFontFace.call(this);
    };

    //-----------------------------------------------------------------------
    // 選項選單
    //-----------------------------------------------------------------------

    if (SHOW_IN_OPTIONS && CODES.length > 1) {
        // NPC_DefaultOptions 會把「記憶命令」濾掉並讓 maxCommands 減一，
        // 我們加一行就加回一，兩邊相加剛好，載入順序先後都不影響。
        const _Scene_Options_maxCommands = Scene_Options.prototype.maxCommands;
        Scene_Options.prototype.maxCommands = function () {
            return _Scene_Options_maxCommands.call(this) + 1;
        };

        const _Window_Options_makeCommandList = Window_Options.prototype.makeCommandList;
        Window_Options.prototype.makeCommandList = function () {
            _Window_Options_makeCommandList.call(this);
            this._list.unshift({
                name: NPCLang.optionLabel(),
                symbol: OPTION_SYMBOL,
                enabled: true,
                ext: null
            });
        };

        Window_Options.prototype.isNpcLanguageSymbol = function (symbol) {
            return symbol === OPTION_SYMBOL;
        };

        Window_Options.prototype.shiftNpcLanguage = function (direction) {
            const codes = NPCLang.codes();
            if (codes.length < 2) return;
            const i = codes.indexOf(NPCLang.current());
            const next = codes[(i + direction + codes.length) % codes.length];
            if (!NPCLang.set(next)) return;
            // 連「語言」這一列的標籤本身都會換語言，所以整個視窗重建。
            this.refresh();
            this.playCursorSound();
        };

        const _Window_Options_statusText = Window_Options.prototype.statusText;
        Window_Options.prototype.statusText = function (index) {
            if (this.isNpcLanguageSymbol(this.commandSymbol(index))) {
                return NPCLang.displayName(NPCLang.current());
            }
            return _Window_Options_statusText.call(this, index);
        };

        const _Window_Options_processOk = Window_Options.prototype.processOk;
        Window_Options.prototype.processOk = function () {
            if (this.isNpcLanguageSymbol(this.commandSymbol(this.index()))) {
                this.shiftNpcLanguage(1);
                return;
            }
            _Window_Options_processOk.call(this);
        };

        const _Window_Options_cursorRight = Window_Options.prototype.cursorRight;
        Window_Options.prototype.cursorRight = function () {
            if (this.isNpcLanguageSymbol(this.commandSymbol(this.index()))) {
                this.shiftNpcLanguage(1);
                return;
            }
            _Window_Options_cursorRight.call(this);
        };

        const _Window_Options_cursorLeft = Window_Options.prototype.cursorLeft;
        Window_Options.prototype.cursorLeft = function () {
            if (this.isNpcLanguageSymbol(this.commandSymbol(this.index()))) {
                this.shiftNpcLanguage(-1);
                return;
            }
            _Window_Options_cursorLeft.call(this);
        };
    }
})();
