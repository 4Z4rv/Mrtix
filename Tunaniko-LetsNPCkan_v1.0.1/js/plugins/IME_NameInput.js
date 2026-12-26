//=============================================================================
// IME_NameInput.js  (RPG Maker MZ)
// ---------------------------------------------------------------------------
// 讓玩家使用電腦（或手機）作業系統的輸入法（IME）自由輸入角色名稱。
// Let players type actor names with their own OS IME.
//
// Version 1.0.0
// Released under the MIT License.
//=============================================================================

/*:
 * @target MZ
 * @plugindesc 讓玩家用電腦輸入法(IME)自由輸入角色名稱，支援中日英韓多語系介面。
 * @author Claude
 * @url
 *
 * @help IME_NameInput.js
 *
 * ■ 這個插件做什麼
 * RPG Maker MZ 內建的「名稱輸入處理」只能用遊戲內的假名／英數字表格，
 * 沒辦法輸入中文。這個插件會在遊戲畫面上疊一個真正的 HTML 輸入框，
 * 玩家可以直接用自己電腦的注音／倉頡／拼音／日文／韓文輸入法打字，
 * 也支援複製貼上。手機瀏覽器會自動叫出系統鍵盤。
 *
 * ■ 使用方式（本插件只透過「插件指令」觸發）
 * 在事件中選擇「插件指令」→ 本插件 → 選擇下列指令之一：
 *
 *   ● 開啟名稱輸入（角色）  openNameInput
 *     開啟輸入框，確定後直接改寫該角色的名字。
 *     可另外把結果同時存進一個變數。
 *
 *   ● 開啟文字輸入（變數）  openTextInput
 *     只把玩家輸入的文字存進指定變數，不動角色名字。
 *     可用來讓玩家輸入隊伍名、稱號、留言等等。
 *
 *   ● 設定介面語言          setLanguage
 *     切換輸入視窗上「請輸入名稱／確定／取消」等文字的語言。
 *     此設定會存進存檔。
 *
 * ■ 介面語言的決定順序
 *   1. 插件指令參數裡指定的語言（非「依設定」時）
 *   2. 用 setLanguage 指令設定過的語言
 *   3. 「語言變數編號」指定的變數內容
 *      （可填字串 zh-TW / zh-CN / en / ja / ko，
 *        或填數字 1=繁中 2=簡中 3=英文 4=日文 5=韓文）
 *   4. 插件參數「預設介面語言」
 *   5. 自動偵測（依玩家瀏覽器／系統語言），偵測不到時用繁體中文
 *
 * ■ 操作
 *   Enter = 確定 ／ Esc = 取消（若允許取消）
 *   輸入法選字中按 Enter 不會誤送出，會正常選字。
 *
 * ■ 注意事項
 *   - 標題文字可使用 \V[n]（變數）、\N[n]（角色名）等控制字元，
 *     以及 %1（代表本次要命名的角色目前的名字）。
 *   - 「禁止字元（正規式）」留空表示不過濾。例如填入
 *       [\\\\<>|/:*?"]
 *     可以擋掉這些符號。
 *   - 本插件不覆寫預設的「名稱輸入處理」事件指令，
 *     原本的功能仍然可以正常使用。
 *   - 部分 Steam Overlay／Linux 環境的輸入法可能無法在遊戲視窗中運作，
 *     這是執行環境的限制，非插件問題。
 *
 * ■ 授權
 *   MIT License. 可自由使用於商業／非商業作品，不需標註。
 *
 * @param defaultLanguage
 * @text 預設介面語言
 * @desc 輸入視窗上文字的語言。auto = 自動偵測玩家的系統語言。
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
 * @param languageVariableId
 * @text 語言變數編號
 * @desc 用這個變數控制介面語言（0 = 不使用）。內容可為 zh-TW 等字串，或 1~5 的數字。
 * @type variable
 * @default 0
 *
 * @param maxLength
 * @text 預設最大字數
 * @desc 允許輸入的最大字數。插件指令中可個別覆寫。
 * @type number
 * @min 1
 * @max 100
 * @default 8
 *
 * @param countFullWidthAsTwo
 * @text 全形算兩個字
 * @desc ON 時中日韓等全形字算 2 個字，半形英數算 1 個字。
 * @type boolean
 * @on 是
 * @off 否
 * @default false
 *
 * @param allowEmpty
 * @text 允許空白名稱
 * @desc OFF 時名稱為空就不能按確定。
 * @type boolean
 * @on 允許
 * @off 不允許
 * @default false
 *
 * @param allowCancel
 * @text 允許取消
 * @desc ON 時顯示取消鈕，玩家可按 Esc 放棄輸入。
 * @type boolean
 * @on 允許
 * @off 不允許
 * @default true
 *
 * @param trimSpaces
 * @text 去除頭尾空白
 * @desc ON 時自動移除輸入前後的空白字元。
 * @type boolean
 * @on 是
 * @off 否
 * @default true
 *
 * @param bannedPattern
 * @text 禁止字元（正規式）
 * @desc 符合此正規式的字元會被自動移除。留空 = 不過濾。例：[\\\\<>|/:*?"]
 * @type string
 * @default
 *
 * @param showFace
 * @text 顯示角色臉圖
 * @desc ON 時在輸入框旁顯示該角色的臉圖。
 * @type boolean
 * @on 顯示
 * @off 不顯示
 * @default true
 *
 * @param blurBackground
 * @text 背景模糊
 * @desc ON 時把後方遊戲畫面做模糊處理。
 * @type boolean
 * @on 模糊
 * @off 不模糊
 * @default true
 *
 * @param backgroundOpacity
 * @text 背景不透明度
 * @desc 後方遊戲畫面的不透明度（0~255）。
 * @type number
 * @min 0
 * @max 255
 * @default 192
 *
 * @param panelColor
 * @text 視窗底色
 * @desc 輸入視窗的背景顏色（CSS 色碼）。
 * @type string
 * @default rgba(18,24,40,0.94)
 *
 * @param accentColor
 * @text 強調色
 * @desc 確定鈕與輸入框外框的顏色（CSS 色碼）。
 * @type string
 * @default #64a8ff
 *
 * @param textColor
 * @text 文字顏色
 * @desc 視窗內文字的顏色（CSS 色碼）。
 * @type string
 * @default #ffffff
 *
 * @param fontFamily
 * @text 字型
 * @desc 輸入框使用的字型（CSS font-family）。留空 = 使用系統預設字型。
 * @type string
 * @default
 *
 * @param showHint
 * @text 顯示操作提示
 * @desc ON 時在視窗下方顯示「Enter 確定 / Esc 取消」提示。
 * @type boolean
 * @on 顯示
 * @off 不顯示
 * @default true
 *
 * @command openNameInput
 * @text 開啟名稱輸入（角色）
 * @desc 開啟 IME 輸入視窗，確定後改寫指定角色的名字。
 *
 * @arg actorId
 * @text 角色
 * @desc 要命名的角色。
 * @type actor
 * @default 1
 *
 * @arg actorIdVariableId
 * @text 角色編號變數
 * @desc 若不為 0，改用此變數的值當作角色編號（優先於上面的設定）。
 * @type variable
 * @default 0
 *
 * @arg title
 * @text 標題文字
 * @desc 顯示在輸入框上方的文字。留空 = 使用該語言的預設文字。可用 \V[n]、%1（角色目前名字）。
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 最大字數
 * @desc 本次輸入的最大字數。0 = 使用插件參數的預設值。
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 預設帶入文字
 * @desc 開啟時輸入框內先放什麼。
 * @type select
 * @option 目前的角色名
 * @value current
 * @option 空白
 * @value empty
 * @option 自訂文字
 * @value custom
 * @default current
 *
 * @arg customInitialText
 * @text 自訂預設文字
 * @desc 上面選「自訂文字」時使用。可用 \V[n]。
 * @type string
 * @default
 *
 * @arg allowCancel
 * @text 允許取消
 * @desc 是否允許玩家取消。依設定 = 使用插件參數。
 * @type select
 * @option 依設定
 * @value default
 * @option 允許
 * @value yes
 * @option 不允許
 * @value no
 * @default default
 *
 * @arg resultVariableId
 * @text 結果存入變數
 * @desc 若不為 0，同時把輸入結果（文字）存進這個變數。
 * @type variable
 * @default 0
 *
 * @arg cancelSwitchId
 * @text 取消時開啟的開關
 * @desc 若不為 0：玩家取消時此開關 ON，確定時 OFF。
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 介面語言
 * @desc 本次視窗使用的語言。
 * @type select
 * @option 依設定
 * @value default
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
 * @default default
 *
 * @command openTextInput
 * @text 開啟文字輸入（變數）
 * @desc 開啟 IME 輸入視窗，把輸入的文字存進指定變數（不改角色名字）。
 *
 * @arg variableId
 * @text 存入變數
 * @desc 輸入結果要存進哪個變數。
 * @type variable
 * @default 1
 *
 * @arg title
 * @text 標題文字
 * @desc 顯示在輸入框上方的文字。留空 = 使用該語言的預設文字。可用 \V[n]。
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 最大字數
 * @desc 本次輸入的最大字數。0 = 使用插件參數的預設值。
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 預設帶入文字
 * @desc 開啟時輸入框內先放什麼。
 * @type select
 * @option 空白
 * @value empty
 * @option 該變數目前的值
 * @value variable
 * @option 自訂文字
 * @value custom
 * @default empty
 *
 * @arg customInitialText
 * @text 自訂預設文字
 * @desc 上面選「自訂文字」時使用。可用 \V[n]。
 * @type string
 * @default
 *
 * @arg allowEmpty
 * @text 允許空白
 * @desc 是否允許送出空字串。依設定 = 使用插件參數。
 * @type select
 * @option 依設定
 * @value default
 * @option 允許
 * @value yes
 * @option 不允許
 * @value no
 * @default default
 *
 * @arg allowCancel
 * @text 允許取消
 * @desc 是否允許玩家取消。依設定 = 使用插件參數。
 * @type select
 * @option 依設定
 * @value default
 * @option 允許
 * @value yes
 * @option 不允許
 * @value no
 * @default default
 *
 * @arg cancelSwitchId
 * @text 取消時開啟的開關
 * @desc 若不為 0：玩家取消時此開關 ON，確定時 OFF。
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 介面語言
 * @desc 本次視窗使用的語言。
 * @type select
 * @option 依設定
 * @value default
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
 * @default default
 *
 * @command setLanguage
 * @text 設定介面語言
 * @desc 變更輸入視窗的介面語言（會存進存檔）。
 *
 * @arg language
 * @text 語言
 * @desc 之後開啟輸入視窗時使用的語言。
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
 * @default zh-TW
 */

/*:en
 * @target MZ
 * @plugindesc Lets players type actor names with their own OS IME (Chinese/Japanese/Korean input). Multilingual UI.
 * @author Claude
 * @url
 *
 * @help IME_NameInput.js
 *
 * ■ What it does
 * The built-in "Name Input Processing" command only offers an in-game
 * character table, so players cannot type Chinese, or paste text.
 * This plugin overlays a real HTML text field on the game canvas, so the
 * player can type with their own IME (Bopomofo, Pinyin, Kana, Hangul...),
 * use copy & paste, and get the on-screen keyboard on mobile.
 *
 * ■ Usage (this plugin is triggered by plugin commands only)
 * Event -> Plugin Command -> this plugin -> pick a command:
 *
 *   - openNameInput : opens the field and renames the chosen actor.
 *   - openTextInput : stores the typed text into a variable only.
 *   - setLanguage   : changes the UI language of the window (saved in the
 *                     save file).
 *
 * ■ UI language priority
 *   1. The plugin command's "language" argument (when not "default")
 *   2. Whatever was set with setLanguage
 *   3. The "Language Variable" contents
 *      (string "zh-TW"/"zh-CN"/"en"/"ja"/"ko", or number 1..5)
 *   4. The "Default Language" parameter
 *   5. Auto detection from the player's browser/system locale
 *
 * ■ Controls
 *   Enter = confirm, Esc = cancel (when cancelling is allowed).
 *   Pressing Enter while the IME is composing will NOT submit.
 *
 * ■ Notes
 *   - Title text supports control characters such as \V[n] and \N[n],
 *     plus %1 (the current name of the actor being renamed).
 *   - "Banned pattern" is a regular expression source; leave it empty to
 *     disable filtering.
 *   - The default "Name Input Processing" command is left untouched.
 *
 * ■ License
 *   MIT License.
 *
 * @param defaultLanguage
 * @text Default Language
 * @desc UI language of the input window. auto = detect from the player's system.
 * @type select
 * @option Auto detect
 * @value auto
 * @option Traditional Chinese
 * @value zh-TW
 * @option Simplified Chinese
 * @value zh-CN
 * @option English
 * @value en
 * @option Japanese
 * @value ja
 * @option Korean
 * @value ko
 * @default auto
 *
 * @param languageVariableId
 * @text Language Variable
 * @desc Variable controlling the UI language (0 = unused). Accepts "zh-TW" etc. or numbers 1..5.
 * @type variable
 * @default 0
 *
 * @param maxLength
 * @text Default Max Length
 * @desc Maximum number of characters. Can be overridden per command.
 * @type number
 * @min 1
 * @max 100
 * @default 8
 *
 * @param countFullWidthAsTwo
 * @text Full-width Counts As 2
 * @desc ON: CJK characters count as 2, halfwidth characters as 1.
 * @type boolean
 * @default false
 *
 * @param allowEmpty
 * @text Allow Empty Name
 * @desc OFF: the OK button stays disabled while the field is empty.
 * @type boolean
 * @default false
 *
 * @param allowCancel
 * @text Allow Cancel
 * @desc ON: shows a Cancel button and allows Esc.
 * @type boolean
 * @default true
 *
 * @param trimSpaces
 * @text Trim Spaces
 * @desc ON: removes leading/trailing whitespace from the result.
 * @type boolean
 * @default true
 *
 * @param bannedPattern
 * @text Banned Pattern (RegExp)
 * @desc Characters matching this regexp are stripped. Empty = no filtering.
 * @type string
 * @default
 *
 * @param showFace
 * @text Show Face
 * @desc ON: shows the actor's face graphic next to the field.
 * @type boolean
 * @default true
 *
 * @param blurBackground
 * @text Blur Background
 * @desc ON: blurs the game screen behind the window.
 * @type boolean
 * @default true
 *
 * @param backgroundOpacity
 * @text Background Opacity
 * @desc Opacity of the game screen behind the window (0-255).
 * @type number
 * @min 0
 * @max 255
 * @default 192
 *
 * @param panelColor
 * @text Panel Color
 * @desc CSS color of the window background.
 * @type string
 * @default rgba(18,24,40,0.94)
 *
 * @param accentColor
 * @text Accent Color
 * @desc CSS color of the OK button and the field outline.
 * @type string
 * @default #64a8ff
 *
 * @param textColor
 * @text Text Color
 * @desc CSS color of the text inside the window.
 * @type string
 * @default #ffffff
 *
 * @param fontFamily
 * @text Font Family
 * @desc CSS font-family for the input field. Empty = system default.
 * @type string
 * @default
 *
 * @param showHint
 * @text Show Hint
 * @desc ON: shows the "Enter = OK / Esc = Cancel" hint.
 * @type boolean
 * @default true
 *
 * @command openNameInput
 * @text Open Name Input (Actor)
 * @desc Opens the IME input window and renames the chosen actor.
 *
 * @arg actorId
 * @text Actor
 * @desc The actor to rename.
 * @type actor
 * @default 1
 *
 * @arg actorIdVariableId
 * @text Actor ID Variable
 * @desc If not 0, use this variable's value as the actor ID instead.
 * @type variable
 * @default 0
 *
 * @arg title
 * @text Title Text
 * @desc Text above the field. Empty = localized default. Supports \V[n] and %1.
 * @type string
 * @default
 *
 * @arg maxLength
 * @text Max Length
 * @desc Maximum characters for this call. 0 = use the plugin parameter.
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text Initial Text
 * @desc What the field contains when opened.
 * @type select
 * @option Current actor name
 * @value current
 * @option Empty
 * @value empty
 * @option Custom
 * @value custom
 * @default current
 *
 * @arg customInitialText
 * @text Custom Initial Text
 * @desc Used when "Custom" is selected. Supports \V[n].
 * @type string
 * @default
 *
 * @arg allowCancel
 * @text Allow Cancel
 * @desc Whether the player may cancel. default = use the plugin parameter.
 * @type select
 * @option Default
 * @value default
 * @option Yes
 * @value yes
 * @option No
 * @value no
 * @default default
 *
 * @arg resultVariableId
 * @text Result Variable
 * @desc If not 0, the entered text is also stored in this variable.
 * @type variable
 * @default 0
 *
 * @arg cancelSwitchId
 * @text Cancel Switch
 * @desc If not 0: turned ON when cancelled, OFF when confirmed.
 * @type switch
 * @default 0
 *
 * @arg language
 * @text Language
 * @desc UI language for this call.
 * @type select
 * @option Default
 * @value default
 * @option Traditional Chinese
 * @value zh-TW
 * @option Simplified Chinese
 * @value zh-CN
 * @option English
 * @value en
 * @option Japanese
 * @value ja
 * @option Korean
 * @value ko
 * @default default
 *
 * @command openTextInput
 * @text Open Text Input (Variable)
 * @desc Opens the IME input window and stores the text into a variable.
 *
 * @arg variableId
 * @text Result Variable
 * @desc Variable that receives the entered text.
 * @type variable
 * @default 1
 *
 * @arg title
 * @text Title Text
 * @desc Text above the field. Empty = localized default. Supports \V[n].
 * @type string
 * @default
 *
 * @arg maxLength
 * @text Max Length
 * @desc Maximum characters for this call. 0 = use the plugin parameter.
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text Initial Text
 * @desc What the field contains when opened.
 * @type select
 * @option Empty
 * @value empty
 * @option Current value of the variable
 * @value variable
 * @option Custom
 * @value custom
 * @default empty
 *
 * @arg customInitialText
 * @text Custom Initial Text
 * @desc Used when "Custom" is selected. Supports \V[n].
 * @type string
 * @default
 *
 * @arg allowEmpty
 * @text Allow Empty
 * @desc Whether an empty string may be submitted.
 * @type select
 * @option Default
 * @value default
 * @option Yes
 * @value yes
 * @option No
 * @value no
 * @default default
 *
 * @arg allowCancel
 * @text Allow Cancel
 * @desc Whether the player may cancel.
 * @type select
 * @option Default
 * @value default
 * @option Yes
 * @value yes
 * @option No
 * @value no
 * @default default
 *
 * @arg cancelSwitchId
 * @text Cancel Switch
 * @desc If not 0: turned ON when cancelled, OFF when confirmed.
 * @type switch
 * @default 0
 *
 * @arg language
 * @text Language
 * @desc UI language for this call.
 * @type select
 * @option Default
 * @value default
 * @option Traditional Chinese
 * @value zh-TW
 * @option Simplified Chinese
 * @value zh-CN
 * @option English
 * @value en
 * @option Japanese
 * @value ja
 * @option Korean
 * @value ko
 * @default default
 *
 * @command setLanguage
 * @text Set UI Language
 * @desc Changes the UI language of the input window (stored in the save file).
 *
 * @arg language
 * @text Language
 * @desc Language used from now on.
 * @type select
 * @option Auto detect
 * @value auto
 * @option Traditional Chinese
 * @value zh-TW
 * @option Simplified Chinese
 * @value zh-CN
 * @option English
 * @value en
 * @option Japanese
 * @value ja
 * @option Korean
 * @value ko
 * @default zh-TW
 */

/*:zh
 * @target MZ
 * @plugindesc 让玩家用电脑输入法(IME)自由输入角色名称，支持中日英韩多语言界面。
 * @author Claude
 * @url
 *
 * @help IME_NameInput.js
 *
 * ■ 这个插件做什么
 * RPG Maker MZ 内置的“名称输入处理”只能用游戏内的假名／英数字表格，
 * 无法输入中文。本插件会在游戏画面上叠加一个真正的 HTML 输入框，
 * 玩家可以直接用自己电脑的拼音／五笔／日文／韩文输入法打字，
 * 也支持复制粘贴。手机浏览器会自动弹出系统键盘。
 *
 * ■ 使用方式（本插件只通过“插件指令”触发）
 * 在事件中选择“插件指令”→ 本插件 → 选择下列指令之一：
 *
 *   ● 打开名称输入（角色）openNameInput
 *   ● 打开文本输入（变量）openTextInput
 *   ● 设置界面语言        setLanguage
 *
 * ■ 界面语言的决定顺序
 *   1. 插件指令参数中指定的语言（非“按设置”时）
 *   2. 用 setLanguage 指令设置过的语言
 *   3. “语言变量编号”指定的变量内容
 *      （字符串 zh-TW / zh-CN / en / ja / ko，或数字 1=繁中 2=简中 3=英文
 *        4=日文 5=韩文）
 *   4. 插件参数“默认界面语言”
 *   5. 自动检测（依玩家系统语言）
 *
 * ■ 操作
 *   Enter = 确定 ／ Esc = 取消（若允许取消）
 *   输入法选字过程中按 Enter 不会误提交。
 *
 * ■ 注意事项
 *   - 标题文字可使用 \V[n]、\N[n] 等控制字符，以及 %1（角色当前名字）。
 *   - “禁止字符（正则）”留空表示不过滤。
 *   - 本插件不覆写默认的“名称输入处理”事件指令。
 *
 * ■ 授权
 *   MIT License。
 *
 * @param defaultLanguage
 * @text 默认界面语言
 * @desc 输入窗口文字的语言。auto = 自动检测玩家的系统语言。
 * @type select
 * @option 自动检测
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
 * @param languageVariableId
 * @text 语言变量编号
 * @desc 用该变量控制界面语言（0 = 不使用）。内容可为 zh-TW 等字符串，或 1~5 的数字。
 * @type variable
 * @default 0
 *
 * @param maxLength
 * @text 默认最大字数
 * @desc 允许输入的最大字数。插件指令中可单独覆盖。
 * @type number
 * @min 1
 * @max 100
 * @default 8
 *
 * @param countFullWidthAsTwo
 * @text 全角算两个字
 * @desc ON 时中日韩等全角字算 2 个字，半角英数算 1 个字。
 * @type boolean
 * @default false
 *
 * @param allowEmpty
 * @text 允许空白名称
 * @desc OFF 时名称为空则无法确定。
 * @type boolean
 * @default false
 *
 * @param allowCancel
 * @text 允许取消
 * @desc ON 时显示取消按钮，玩家可按 Esc 放弃输入。
 * @type boolean
 * @default true
 *
 * @param trimSpaces
 * @text 去除首尾空白
 * @desc ON 时自动移除输入前后的空白字符。
 * @type boolean
 * @default true
 *
 * @param bannedPattern
 * @text 禁止字符（正则）
 * @desc 符合该正则的字符会被自动移除。留空 = 不过滤。
 * @type string
 * @default
 *
 * @param showFace
 * @text 显示角色头像
 * @desc ON 时在输入框旁显示该角色的脸图。
 * @type boolean
 * @default true
 *
 * @param blurBackground
 * @text 背景模糊
 * @desc ON 时把后方游戏画面做模糊处理。
 * @type boolean
 * @default true
 *
 * @param backgroundOpacity
 * @text 背景不透明度
 * @desc 后方游戏画面的不透明度（0~255）。
 * @type number
 * @min 0
 * @max 255
 * @default 192
 *
 * @param panelColor
 * @text 窗口底色
 * @desc 输入窗口的背景颜色（CSS 色值）。
 * @type string
 * @default rgba(18,24,40,0.94)
 *
 * @param accentColor
 * @text 强调色
 * @desc 确定按钮与输入框边框的颜色（CSS 色值）。
 * @type string
 * @default #64a8ff
 *
 * @param textColor
 * @text 文字颜色
 * @desc 窗口内文字的颜色（CSS 色值）。
 * @type string
 * @default #ffffff
 *
 * @param fontFamily
 * @text 字体
 * @desc 输入框使用的字体（CSS font-family）。留空 = 系统默认。
 * @type string
 * @default
 *
 * @param showHint
 * @text 显示操作提示
 * @desc ON 时在窗口下方显示“Enter 确定 / Esc 取消”提示。
 * @type boolean
 * @default true
 *
 * @command openNameInput
 * @text 打开名称输入（角色）
 * @desc 打开 IME 输入窗口，确定后改写指定角色的名字。
 *
 * @arg actorId
 * @text 角色
 * @desc 要命名的角色。
 * @type actor
 * @default 1
 *
 * @arg actorIdVariableId
 * @text 角色编号变量
 * @desc 若不为 0，改用该变量的值作为角色编号。
 * @type variable
 * @default 0
 *
 * @arg title
 * @text 标题文字
 * @desc 显示在输入框上方的文字。留空 = 使用该语言的默认文字。可用 \V[n]、%1。
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 最大字数
 * @desc 本次输入的最大字数。0 = 使用插件参数的默认值。
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 默认带入文字
 * @desc 打开时输入框内先放什么。
 * @type select
 * @option 当前的角色名
 * @value current
 * @option 空白
 * @value empty
 * @option 自定义文字
 * @value custom
 * @default current
 *
 * @arg customInitialText
 * @text 自定义默认文字
 * @desc 上面选“自定义文字”时使用。可用 \V[n]。
 * @type string
 * @default
 *
 * @arg allowCancel
 * @text 允许取消
 * @desc 是否允许玩家取消。按设置 = 使用插件参数。
 * @type select
 * @option 按设置
 * @value default
 * @option 允许
 * @value yes
 * @option 不允许
 * @value no
 * @default default
 *
 * @arg resultVariableId
 * @text 结果存入变量
 * @desc 若不为 0，同时把输入结果存进该变量。
 * @type variable
 * @default 0
 *
 * @arg cancelSwitchId
 * @text 取消时打开的开关
 * @desc 若不为 0：玩家取消时该开关 ON，确定时 OFF。
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 界面语言
 * @desc 本次窗口使用的语言。
 * @type select
 * @option 按设置
 * @value default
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
 * @default default
 *
 * @command openTextInput
 * @text 打开文本输入（变量）
 * @desc 打开 IME 输入窗口，把输入的文字存进指定变量。
 *
 * @arg variableId
 * @text 存入变量
 * @desc 输入结果要存进哪个变量。
 * @type variable
 * @default 1
 *
 * @arg title
 * @text 标题文字
 * @desc 显示在输入框上方的文字。留空 = 使用该语言的默认文字。可用 \V[n]。
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 最大字数
 * @desc 本次输入的最大字数。0 = 使用插件参数的默认值。
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 默认带入文字
 * @desc 打开时输入框内先放什么。
 * @type select
 * @option 空白
 * @value empty
 * @option 该变量当前的值
 * @value variable
 * @option 自定义文字
 * @value custom
 * @default empty
 *
 * @arg customInitialText
 * @text 自定义默认文字
 * @desc 上面选“自定义文字”时使用。可用 \V[n]。
 * @type string
 * @default
 *
 * @arg allowEmpty
 * @text 允许空白
 * @desc 是否允许提交空字符串。
 * @type select
 * @option 按设置
 * @value default
 * @option 允许
 * @value yes
 * @option 不允许
 * @value no
 * @default default
 *
 * @arg allowCancel
 * @text 允许取消
 * @desc 是否允许玩家取消。
 * @type select
 * @option 按设置
 * @value default
 * @option 允许
 * @value yes
 * @option 不允许
 * @value no
 * @default default
 *
 * @arg cancelSwitchId
 * @text 取消时打开的开关
 * @desc 若不为 0：玩家取消时该开关 ON，确定时 OFF。
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 界面语言
 * @desc 本次窗口使用的语言。
 * @type select
 * @option 按设置
 * @value default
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
 * @default default
 *
 * @command setLanguage
 * @text 设置界面语言
 * @desc 更改输入窗口的界面语言（会存进存档）。
 *
 * @arg language
 * @text 语言
 * @desc 之后打开输入窗口时使用的语言。
 * @type select
 * @option 自动检测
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
 * @default zh-TW
 */

/*:ja
 * @target MZ
 * @plugindesc プレイヤーがOSのIMEで自由にアクター名を入力できるようにします。多言語UI対応。
 * @author Claude
 * @url
 *
 * @help IME_NameInput.js
 *
 * ■ 概要
 * デフォルトの「名前入力の処理」はゲーム内の文字テーブルしか使えないため、
 * 漢字や貼り付けができません。本プラグインはゲーム画面の上に本物の
 * HTML入力欄を重ね、プレイヤーが自分のIME（かな漢字変換、拼音、ハングル等）
 * でそのまま入力できるようにします。スマホではソフトキーボードが出ます。
 *
 * ■ 使い方（本プラグインはプラグインコマンドのみで起動します）
 *   ● openNameInput : 入力欄を開き、確定でアクター名を変更します。
 *   ● openTextInput : 入力された文字列を変数に格納するだけです。
 *   ● setLanguage   : ウィンドウのUI言語を変更します（セーブに保存）。
 *
 * ■ UI言語の決定順
 *   1. プラグインコマンドの「言語」引数（default 以外のとき）
 *   2. setLanguage で設定した言語
 *   3. 「言語変数」の内容（"zh-TW" 等の文字列、または 1〜5 の数値）
 *   4. パラメータ「既定の言語」
 *   5. 自動判定（プレイヤーのシステム言語）
 *
 * ■ 操作
 *   Enter = 決定／Esc = キャンセル（許可時）
 *   IME変換中のEnterでは決定されません。
 *
 * ■ 備考
 *   - タイトル文字列は \V[n]、\N[n] などの制御文字と %1（対象アクターの
 *     現在の名前）が使えます。
 *   - デフォルトの「名前入力の処理」は上書きしません。
 *
 * ■ ライセンス
 *   MIT License.
 *
 * @param defaultLanguage
 * @text 既定の言語
 * @desc 入力ウィンドウのUI言語。auto = プレイヤーのシステム言語から自動判定。
 * @type select
 * @option 自動判定
 * @value auto
 * @option 繁体字中国語
 * @value zh-TW
 * @option 簡体字中国語
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default auto
 *
 * @param languageVariableId
 * @text 言語変数
 * @desc UI言語を制御する変数（0 = 未使用）。"zh-TW" 等の文字列か 1〜5 の数値。
 * @type variable
 * @default 0
 *
 * @param maxLength
 * @text 既定の最大文字数
 * @desc 入力できる最大文字数。コマンドごとに上書きできます。
 * @type number
 * @min 1
 * @max 100
 * @default 8
 *
 * @param countFullWidthAsTwo
 * @text 全角を2文字と数える
 * @desc ONで全角を2文字、半角を1文字として数えます。
 * @type boolean
 * @default false
 *
 * @param allowEmpty
 * @text 空の名前を許可
 * @desc OFFのとき、空欄では決定できません。
 * @type boolean
 * @default false
 *
 * @param allowCancel
 * @text キャンセルを許可
 * @desc ONでキャンセルボタンを表示し、Escを受け付けます。
 * @type boolean
 * @default true
 *
 * @param trimSpaces
 * @text 前後の空白を除去
 * @desc ONで入力の前後の空白を自動的に取り除きます。
 * @type boolean
 * @default true
 *
 * @param bannedPattern
 * @text 禁止文字（正規表現）
 * @desc この正規表現に一致する文字を自動的に除去します。空欄 = 無効。
 * @type string
 * @default
 *
 * @param showFace
 * @text 顔グラフィックを表示
 * @desc ONで入力欄の横にアクターの顔グラフィックを表示します。
 * @type boolean
 * @default true
 *
 * @param blurBackground
 * @text 背景をぼかす
 * @desc ONで背後のゲーム画面をぼかします。
 * @type boolean
 * @default true
 *
 * @param backgroundOpacity
 * @text 背景の不透明度
 * @desc 背後のゲーム画面の不透明度（0〜255）。
 * @type number
 * @min 0
 * @max 255
 * @default 192
 *
 * @param panelColor
 * @text ウィンドウ背景色
 * @desc 入力ウィンドウの背景色（CSSカラー）。
 * @type string
 * @default rgba(18,24,40,0.94)
 *
 * @param accentColor
 * @text アクセントカラー
 * @desc 決定ボタンと入力欄の枠の色（CSSカラー）。
 * @type string
 * @default #64a8ff
 *
 * @param textColor
 * @text 文字色
 * @desc ウィンドウ内の文字色（CSSカラー）。
 * @type string
 * @default #ffffff
 *
 * @param fontFamily
 * @text フォント
 * @desc 入力欄のフォント（CSS font-family）。空欄 = システム既定。
 * @type string
 * @default
 *
 * @param showHint
 * @text 操作ヒントを表示
 * @desc ONでウィンドウ下部に「Enter 決定 / Esc キャンセル」を表示します。
 * @type boolean
 * @default true
 *
 * @command openNameInput
 * @text 名前入力を開く（アクター）
 * @desc IME入力ウィンドウを開き、決定でアクター名を変更します。
 *
 * @arg actorId
 * @text アクター
 * @desc 名前を変更するアクター。
 * @type actor
 * @default 1
 *
 * @arg actorIdVariableId
 * @text アクターID変数
 * @desc 0以外のとき、この変数の値をアクターIDとして使用します。
 * @type variable
 * @default 0
 *
 * @arg title
 * @text タイトル文字列
 * @desc 入力欄の上に表示する文字列。空欄 = 各言語の既定文。\V[n]、%1 が使えます。
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 最大文字数
 * @desc 今回の最大文字数。0 = パラメータの既定値。
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 初期文字列
 * @desc 開いたときに入力欄に入れる内容。
 * @type select
 * @option 現在のアクター名
 * @value current
 * @option 空欄
 * @value empty
 * @option 任意の文字列
 * @value custom
 * @default current
 *
 * @arg customInitialText
 * @text 任意の初期文字列
 * @desc 「任意の文字列」選択時に使用。\V[n] が使えます。
 * @type string
 * @default
 *
 * @arg allowCancel
 * @text キャンセルを許可
 * @desc default = パラメータに従う。
 * @type select
 * @option 既定
 * @value default
 * @option 許可する
 * @value yes
 * @option 許可しない
 * @value no
 * @default default
 *
 * @arg resultVariableId
 * @text 結果を格納する変数
 * @desc 0以外のとき、入力結果をこの変数にも格納します。
 * @type variable
 * @default 0
 *
 * @arg cancelSwitchId
 * @text キャンセル時のスイッチ
 * @desc 0以外のとき、キャンセルでON、決定でOFFになります。
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 言語
 * @desc 今回のウィンドウの言語。
 * @type select
 * @option 既定
 * @value default
 * @option 繁体字中国語
 * @value zh-TW
 * @option 簡体字中国語
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default default
 *
 * @command openTextInput
 * @text 文字入力を開く（変数）
 * @desc IME入力ウィンドウを開き、入力された文字列を変数に格納します。
 *
 * @arg variableId
 * @text 格納先の変数
 * @desc 入力結果を格納する変数。
 * @type variable
 * @default 1
 *
 * @arg title
 * @text タイトル文字列
 * @desc 入力欄の上に表示する文字列。空欄 = 各言語の既定文。
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 最大文字数
 * @desc 今回の最大文字数。0 = パラメータの既定値。
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 初期文字列
 * @desc 開いたときに入力欄に入れる内容。
 * @type select
 * @option 空欄
 * @value empty
 * @option 変数の現在値
 * @value variable
 * @option 任意の文字列
 * @value custom
 * @default empty
 *
 * @arg customInitialText
 * @text 任意の初期文字列
 * @desc 「任意の文字列」選択時に使用。\V[n] が使えます。
 * @type string
 * @default
 *
 * @arg allowEmpty
 * @text 空文字を許可
 * @desc default = パラメータに従う。
 * @type select
 * @option 既定
 * @value default
 * @option 許可する
 * @value yes
 * @option 許可しない
 * @value no
 * @default default
 *
 * @arg allowCancel
 * @text キャンセルを許可
 * @desc default = パラメータに従う。
 * @type select
 * @option 既定
 * @value default
 * @option 許可する
 * @value yes
 * @option 許可しない
 * @value no
 * @default default
 *
 * @arg cancelSwitchId
 * @text キャンセル時のスイッチ
 * @desc 0以外のとき、キャンセルでON、決定でOFFになります。
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 言語
 * @desc 今回のウィンドウの言語。
 * @type select
 * @option 既定
 * @value default
 * @option 繁体字中国語
 * @value zh-TW
 * @option 簡体字中国語
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default default
 *
 * @command setLanguage
 * @text UI言語を設定
 * @desc 入力ウィンドウのUI言語を変更します（セーブに保存されます）。
 *
 * @arg language
 * @text 言語
 * @desc 以降使用する言語。
 * @type select
 * @option 自動判定
 * @value auto
 * @option 繁体字中国語
 * @value zh-TW
 * @option 簡体字中国語
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default ja
 */

/*:ko
 * @target MZ
 * @plugindesc 플레이어가 OS 입력기(IME)로 액터 이름을 자유롭게 입력할 수 있게 합니다. 다국어 UI 지원.
 * @author Claude
 * @url
 *
 * @help IME_NameInput.js
 *
 * ■ 개요
 * 기본 "이름 입력 처리"는 게임 내 문자표만 사용하므로 한자·붙여넣기가
 * 불가능합니다. 이 플러그인은 게임 화면 위에 실제 HTML 입력창을 띄워
 * 플레이어가 자신의 IME(한글, 병음, 가나 등)로 바로 입력할 수 있게 합니다.
 * 모바일에서는 시스템 키보드가 자동으로 나타납니다.
 *
 * ■ 사용법 (이 플러그인은 플러그인 명령으로만 실행됩니다)
 *   ● openNameInput : 입력창을 열고 확인 시 액터 이름을 변경합니다.
 *   ● openTextInput : 입력한 문자열을 변수에 저장만 합니다.
 *   ● setLanguage   : 창의 UI 언어를 변경합니다(세이브에 저장).
 *
 * ■ UI 언어 결정 순서
 *   1. 플러그인 명령의 "언어" 인수 (default 이외일 때)
 *   2. setLanguage 로 설정한 언어
 *   3. "언어 변수"의 내용 ("zh-TW" 등의 문자열 또는 1~5 숫자)
 *   4. 매개변수 "기본 언어"
 *   5. 자동 감지 (플레이어의 시스템 언어)
 *
 * ■ 조작
 *   Enter = 확인 / Esc = 취소(허용 시)
 *   IME 조합 중의 Enter 로는 확정되지 않습니다.
 *
 * ■ 라이선스
 *   MIT License.
 *
 * @param defaultLanguage
 * @text 기본 언어
 * @desc 입력창의 UI 언어. auto = 플레이어의 시스템 언어에서 자동 감지.
 * @type select
 * @option 자동 감지
 * @value auto
 * @option 번체 중국어
 * @value zh-TW
 * @option 간체 중국어
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default auto
 *
 * @param languageVariableId
 * @text 언어 변수
 * @desc UI 언어를 제어하는 변수(0 = 사용 안 함). "zh-TW" 등의 문자열 또는 1~5 숫자.
 * @type variable
 * @default 0
 *
 * @param maxLength
 * @text 기본 최대 글자 수
 * @desc 입력 가능한 최대 글자 수. 명령별로 덮어쓸 수 있습니다.
 * @type number
 * @min 1
 * @max 100
 * @default 8
 *
 * @param countFullWidthAsTwo
 * @text 전각을 2글자로 계산
 * @desc ON이면 전각 2글자, 반각 1글자로 셉니다.
 * @type boolean
 * @default false
 *
 * @param allowEmpty
 * @text 빈 이름 허용
 * @desc OFF면 비어 있을 때 확인할 수 없습니다.
 * @type boolean
 * @default false
 *
 * @param allowCancel
 * @text 취소 허용
 * @desc ON이면 취소 버튼을 표시하고 Esc를 받습니다.
 * @type boolean
 * @default true
 *
 * @param trimSpaces
 * @text 앞뒤 공백 제거
 * @desc ON이면 입력 앞뒤의 공백을 자동으로 제거합니다.
 * @type boolean
 * @default true
 *
 * @param bannedPattern
 * @text 금지 문자(정규식)
 * @desc 이 정규식과 일치하는 문자를 자동으로 제거합니다. 비우면 사용 안 함.
 * @type string
 * @default
 *
 * @param showFace
 * @text 얼굴 이미지 표시
 * @desc ON이면 입력창 옆에 액터의 얼굴 이미지를 표시합니다.
 * @type boolean
 * @default true
 *
 * @param blurBackground
 * @text 배경 흐림
 * @desc ON이면 뒤쪽 게임 화면을 흐리게 합니다.
 * @type boolean
 * @default true
 *
 * @param backgroundOpacity
 * @text 배경 불투명도
 * @desc 뒤쪽 게임 화면의 불투명도(0~255).
 * @type number
 * @min 0
 * @max 255
 * @default 192
 *
 * @param panelColor
 * @text 창 배경색
 * @desc 입력창의 배경색(CSS 색상).
 * @type string
 * @default rgba(18,24,40,0.94)
 *
 * @param accentColor
 * @text 강조색
 * @desc 확인 버튼과 입력창 테두리 색(CSS 색상).
 * @type string
 * @default #64a8ff
 *
 * @param textColor
 * @text 글자색
 * @desc 창 안의 글자색(CSS 색상).
 * @type string
 * @default #ffffff
 *
 * @param fontFamily
 * @text 글꼴
 * @desc 입력창의 글꼴(CSS font-family). 비우면 시스템 기본값.
 * @type string
 * @default
 *
 * @param showHint
 * @text 조작 힌트 표시
 * @desc ON이면 창 아래에 "Enter 확인 / Esc 취소"를 표시합니다.
 * @type boolean
 * @default true
 *
 * @command openNameInput
 * @text 이름 입력 열기(액터)
 * @desc IME 입력창을 열고 확인 시 액터 이름을 변경합니다.
 *
 * @arg actorId
 * @text 액터
 * @desc 이름을 바꿀 액터.
 * @type actor
 * @default 1
 *
 * @arg actorIdVariableId
 * @text 액터 ID 변수
 * @desc 0이 아니면 이 변수의 값을 액터 ID로 사용합니다.
 * @type variable
 * @default 0
 *
 * @arg title
 * @text 제목 문구
 * @desc 입력창 위에 표시할 문구. 비우면 언어별 기본 문구. \V[n], %1 사용 가능.
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 최대 글자 수
 * @desc 이번 입력의 최대 글자 수. 0 = 매개변수 기본값.
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 초기 문자열
 * @desc 열었을 때 입력창에 들어갈 내용.
 * @type select
 * @option 현재 액터 이름
 * @value current
 * @option 비움
 * @value empty
 * @option 사용자 지정
 * @value custom
 * @default current
 *
 * @arg customInitialText
 * @text 사용자 지정 초기 문자열
 * @desc "사용자 지정" 선택 시 사용. \V[n] 사용 가능.
 * @type string
 * @default
 *
 * @arg allowCancel
 * @text 취소 허용
 * @desc default = 매개변수를 따름.
 * @type select
 * @option 기본
 * @value default
 * @option 허용
 * @value yes
 * @option 허용 안 함
 * @value no
 * @default default
 *
 * @arg resultVariableId
 * @text 결과 저장 변수
 * @desc 0이 아니면 입력 결과를 이 변수에도 저장합니다.
 * @type variable
 * @default 0
 *
 * @arg cancelSwitchId
 * @text 취소 시 스위치
 * @desc 0이 아니면 취소 시 ON, 확인 시 OFF가 됩니다.
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 언어
 * @desc 이번 창의 언어.
 * @type select
 * @option 기본
 * @value default
 * @option 번체 중국어
 * @value zh-TW
 * @option 간체 중국어
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default default
 *
 * @command openTextInput
 * @text 문자 입력 열기(변수)
 * @desc IME 입력창을 열고 입력한 문자열을 변수에 저장합니다.
 *
 * @arg variableId
 * @text 저장할 변수
 * @desc 입력 결과를 저장할 변수.
 * @type variable
 * @default 1
 *
 * @arg title
 * @text 제목 문구
 * @desc 입력창 위에 표시할 문구. 비우면 언어별 기본 문구.
 * @type string
 * @default
 *
 * @arg maxLength
 * @text 최대 글자 수
 * @desc 이번 입력의 최대 글자 수. 0 = 매개변수 기본값.
 * @type number
 * @min 0
 * @max 100
 * @default 0
 *
 * @arg initialTextMode
 * @text 초기 문자열
 * @desc 열었을 때 입력창에 들어갈 내용.
 * @type select
 * @option 비움
 * @value empty
 * @option 변수의 현재 값
 * @value variable
 * @option 사용자 지정
 * @value custom
 * @default empty
 *
 * @arg customInitialText
 * @text 사용자 지정 초기 문자열
 * @desc "사용자 지정" 선택 시 사용. \V[n] 사용 가능.
 * @type string
 * @default
 *
 * @arg allowEmpty
 * @text 빈 문자열 허용
 * @desc default = 매개변수를 따름.
 * @type select
 * @option 기본
 * @value default
 * @option 허용
 * @value yes
 * @option 허용 안 함
 * @value no
 * @default default
 *
 * @arg allowCancel
 * @text 취소 허용
 * @desc default = 매개변수를 따름.
 * @type select
 * @option 기본
 * @value default
 * @option 허용
 * @value yes
 * @option 허용 안 함
 * @value no
 * @default default
 *
 * @arg cancelSwitchId
 * @text 취소 시 스위치
 * @desc 0이 아니면 취소 시 ON, 확인 시 OFF가 됩니다.
 * @type switch
 * @default 0
 *
 * @arg language
 * @text 언어
 * @desc 이번 창의 언어.
 * @type select
 * @option 기본
 * @value default
 * @option 번체 중국어
 * @value zh-TW
 * @option 간체 중국어
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default default
 *
 * @command setLanguage
 * @text UI 언어 설정
 * @desc 입력창의 UI 언어를 변경합니다(세이브에 저장됩니다).
 *
 * @arg language
 * @text 언어
 * @desc 이후 사용할 언어.
 * @type select
 * @option 자동 감지
 * @value auto
 * @option 번체 중국어
 * @value zh-TW
 * @option 간체 중국어
 * @value zh-CN
 * @option English
 * @value en
 * @option 日本語
 * @value ja
 * @option 한국어
 * @value ko
 * @default ko
 */

var Imported = Imported || {};
Imported.IME_NameInput = true;

var IMENameInput = IMENameInput || {};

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
        return "IME_NameInput";
    })();

    let rawParams = PluginManager.parameters(PLUGIN_NAME);
    if (!rawParams || Object.keys(rawParams).length === 0) {
        rawParams = PluginManager.parameters("IME_NameInput");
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
        defaultLanguage: toStr(rawParams.defaultLanguage, "auto"),
        languageVariableId: toNum(rawParams.languageVariableId, 0),
        maxLength: Math.max(1, toNum(rawParams.maxLength, 8)),
        countFullWidthAsTwo: toBool(rawParams.countFullWidthAsTwo, false),
        allowEmpty: toBool(rawParams.allowEmpty, false),
        allowCancel: toBool(rawParams.allowCancel, true),
        trimSpaces: toBool(rawParams.trimSpaces, true),
        bannedPattern: toStr(rawParams.bannedPattern, ""),
        showFace: toBool(rawParams.showFace, true),
        blurBackground: toBool(rawParams.blurBackground, true),
        backgroundOpacity: toNum(rawParams.backgroundOpacity, 192),
        panelColor: toStr(rawParams.panelColor, "rgba(18,24,40,0.94)"),
        accentColor: toStr(rawParams.accentColor, "#64a8ff"),
        textColor: toStr(rawParams.textColor, "#ffffff"),
        fontFamily: toStr(rawParams.fontFamily, ""),
        showHint: toBool(rawParams.showHint, true)
    };

    IMENameInput.pluginName = PLUGIN_NAME;
    IMENameInput.params = P;

    //-----------------------------------------------------------------------
    // Localized UI strings
    //-----------------------------------------------------------------------

    const LANG_CODES = ["zh-TW", "zh-CN", "en", "ja", "ko"];

    const TEXTS = {
        "zh-TW": {
            nameTitle: "請輸入名稱",
            textTitle: "請輸入文字",
            ok: "確定",
            cancel: "取消",
            placeholder: "在此輸入…",
            emptyWarn: "請輸入至少一個字",
            hint: "Enter 確定　Esc 取消",
            hintNoCancel: "Enter 確定",
            counter: "%1 / %2"
        },
        "zh-CN": {
            nameTitle: "请输入名称",
            textTitle: "请输入文字",
            ok: "确定",
            cancel: "取消",
            placeholder: "在此输入…",
            emptyWarn: "请输入至少一个字",
            hint: "Enter 确定　Esc 取消",
            hintNoCancel: "Enter 确定",
            counter: "%1 / %2"
        },
        en: {
            nameTitle: "Enter a name",
            textTitle: "Enter text",
            ok: "OK",
            cancel: "Cancel",
            placeholder: "Type here…",
            emptyWarn: "Please enter at least one character",
            hint: "Enter = OK    Esc = Cancel",
            hintNoCancel: "Enter = OK",
            counter: "%1 / %2"
        },
        ja: {
            nameTitle: "名前を入力してください",
            textTitle: "文字を入力してください",
            ok: "決定",
            cancel: "キャンセル",
            placeholder: "ここに入力…",
            emptyWarn: "1文字以上入力してください",
            hint: "Enter 決定　Esc キャンセル",
            hintNoCancel: "Enter 決定",
            counter: "%1 / %2"
        },
        ko: {
            nameTitle: "이름을 입력하세요",
            textTitle: "문자를 입력하세요",
            ok: "확인",
            cancel: "취소",
            placeholder: "여기에 입력…",
            emptyWarn: "한 글자 이상 입력해 주세요",
            hint: "Enter 확인    Esc 취소",
            hintNoCancel: "Enter 확인",
            counter: "%1 / %2"
        }
    };

    IMENameInput.TEXTS = TEXTS;

    function normalizeLangCode(value) {
        if (value === undefined || value === null) return null;
        if (typeof value === "number") {
            const idx = Math.floor(value);
            if (idx >= 1 && idx <= LANG_CODES.length) return LANG_CODES[idx - 1];
            return null;
        }
        const s = String(value).trim();
        if (!s) return null;
        const lower = s.toLowerCase();
        for (const code of LANG_CODES) {
            if (code.toLowerCase() === lower) return code;
        }
        if (/^\d+$/.test(s)) return normalizeLangCode(Number(s));
        if (lower.startsWith("zh")) {
            return /hant|tw|hk|mo/.test(lower) ? "zh-TW" : "zh-CN";
        }
        if (lower.startsWith("ja")) return "ja";
        if (lower.startsWith("ko")) return "ko";
        if (lower.startsWith("en")) return "en";
        return null;
    }

    function detectSystemLanguage() {
        let loc = "";
        try {
            loc = String(
                (navigator && (navigator.language || navigator.userLanguage)) || ""
            );
        } catch (e) {
            loc = "";
        }
        if (!loc && typeof $dataSystem !== "undefined" && $dataSystem && $dataSystem.locale) {
            loc = String($dataSystem.locale).replace(/_/g, "-");
        }
        return normalizeLangCode(loc) || "zh-TW";
    }

    function resolveLanguage(explicit) {
        const fromArg = explicit && explicit !== "default" && explicit !== "auto"
            ? normalizeLangCode(explicit)
            : null;
        if (fromArg) return fromArg;

        if (typeof $gameSystem !== "undefined" && $gameSystem) {
            const stored = $gameSystem.imeNameInputLanguage
                ? $gameSystem.imeNameInputLanguage()
                : null;
            if (stored && stored !== "auto") {
                const code = normalizeLangCode(stored);
                if (code) return code;
            }
        }

        if (P.languageVariableId > 0 && typeof $gameVariables !== "undefined" && $gameVariables) {
            const code = normalizeLangCode($gameVariables.value(P.languageVariableId));
            if (code) return code;
        }

        if (P.defaultLanguage && P.defaultLanguage !== "auto") {
            const code = normalizeLangCode(P.defaultLanguage);
            if (code) return code;
        }

        return detectSystemLanguage();
    }

    function textOf(lang, key) {
        const table = TEXTS[lang] || TEXTS["zh-TW"];
        return table[key] !== undefined ? table[key] : TEXTS["zh-TW"][key];
    }

    IMENameInput.resolveLanguage = resolveLanguage;

    //-----------------------------------------------------------------------
    // Game_System : language stored in the save file
    //-----------------------------------------------------------------------

    const _Game_System_initialize = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function () {
        _Game_System_initialize.call(this);
        this._imeNameInputLanguage = null;
    };

    Game_System.prototype.imeNameInputLanguage = function () {
        return this._imeNameInputLanguage || null;
    };

    Game_System.prototype.setImeNameInputLanguage = function (code) {
        this._imeNameInputLanguage = code === "auto" ? null : normalizeLangCode(code);
    };

    //-----------------------------------------------------------------------
    // Text helpers
    //-----------------------------------------------------------------------

    const HALF_WIDTH_RE = /[\x20-\x7E\uFF61-\uFFDC\uFFE8-\uFFEE]/;

    function isHalfWidth(ch) {
        return HALF_WIDTH_RE.test(ch);
    }

    function measureLength(str, fullWidthAsTwo) {
        const chars = Array.from(String(str));
        if (!fullWidthAsTwo) return chars.length;
        let n = 0;
        for (const c of chars) n += isHalfWidth(c) ? 1 : 2;
        return n;
    }

    function truncateText(str, max, fullWidthAsTwo) {
        const chars = Array.from(String(str));
        let n = 0;
        let out = "";
        for (const c of chars) {
            const w = fullWidthAsTwo && !isHalfWidth(c) ? 2 : 1;
            if (n + w > max) break;
            n += w;
            out += c;
        }
        return out;
    }

    function stripBanned(str) {
        // Control characters and line breaks are always removed.
        let s = String(str).replace(/[\x00-\x1f\x7f]/g, "");
        if (P.bannedPattern) {
            try {
                s = s.replace(new RegExp(P.bannedPattern, "g"), "");
            } catch (e) {
                console.warn(PLUGIN_NAME + ": invalid banned pattern - " + P.bannedPattern);
            }
        }
        return s;
    }

    function actorNameById(id) {
        const actor = id >= 1 && typeof $gameActors !== "undefined" ? $gameActors.actor(id) : null;
        return actor ? actor.name() : "";
    }

    function partyMemberName(n) {
        const actor = n >= 1 && typeof $gameParty !== "undefined" ? $gameParty.members()[n - 1] : null;
        return actor ? actor.name() : "";
    }

    // Supports \V[n] \N[n] \P[n] \G  (subset of the standard control characters)
    function convertEscapeCharacters(text) {
        if (!text) return "";
        let s = String(text);
        s = s.replace(/\\/g, "\x1b");
        s = s.replace(/\x1b\x1b/g, "\\");
        for (let i = 0; i < 5; i++) {
            const before = s;
            s = s.replace(/\x1bV\[(\d+)\]/gi, (_, n) =>
                typeof $gameVariables !== "undefined" ? String($gameVariables.value(Number(n))) : ""
            );
            if (s === before) break;
        }
        s = s.replace(/\x1bN\[(\d+)\]/gi, (_, n) => actorNameById(Number(n)));
        s = s.replace(/\x1bP\[(\d+)\]/gi, (_, n) => partyMemberName(Number(n)));
        s = s.replace(/\x1bG/gi, () =>
            typeof TextManager !== "undefined" ? TextManager.currencyUnit : ""
        );
        return s.replace(/\x1b/g, "\\");
    }

    //-----------------------------------------------------------------------
    // Stylesheet (injected once)
    //-----------------------------------------------------------------------

    const STYLE_ID = "ime-name-input-style";

    function ensureStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = [
            "@keyframes imeNiFadeIn{from{opacity:0}to{opacity:1}}",
            "@keyframes imeNiPopIn{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}",
            "@keyframes imeNiShake{0%,100%{transform:translateX(0)}15%{transform:translateX(-7px)}30%{transform:translateX(7px)}45%{transform:translateX(-5px)}60%{transform:translateX(5px)}80%{transform:translateX(-2px)}}",
            ".ime-ni-root{position:fixed;display:flex;align-items:center;justify-content:center;",
            "box-sizing:border-box;z-index:1000;animation:imeNiFadeIn .15s ease-out;}",
            ".ime-ni-panel{box-sizing:border-box;animation:imeNiPopIn .2s cubic-bezier(.22,1,.36,1);}",
            ".ime-ni-panel *{box-sizing:border-box;}",
            ".ime-ni-shake{animation:imeNiShake .35s ease;}",
            ".ime-ni-input::placeholder{color:rgba(255,255,255,.32);}",
            ".ime-ni-input::-ms-clear{display:none;}",
            ".ime-ni-btn{transition:filter .12s ease,transform .06s ease,opacity .12s ease;}",
            ".ime-ni-btn:hover{filter:brightness(1.15);}",
            ".ime-ni-btn:active{transform:translateY(1px);}",
            ".ime-ni-btn[disabled]{opacity:.35;cursor:default;filter:none;transform:none;}"
        ].join("\n");
        document.body.appendChild(style);
    }

    //-----------------------------------------------------------------------
    // The DOM overlay
    //-----------------------------------------------------------------------

    function gameCanvas() {
        if (typeof Graphics !== "undefined") {
            if (Graphics._canvas) return Graphics._canvas;
            if (Graphics._app && Graphics._app.view) return Graphics._app.view;
        }
        return document.querySelector("canvas");
    }

    class IMEInputOverlay {
        constructor(config) {
            this._config = config;
            this._active = false;
            this._composing = false;
            this._lastLayout = "";
            this.onOk = null;
            this.onCancel = null;
        }

        create() {
            ensureStyle();
            const cfg = this._config;
            const lang = cfg.language;

            const root = document.createElement("div");
            root.className = "ime-ni-root";
            this._root = root;

            const panel = document.createElement("div");
            panel.className = "ime-ni-panel";
            this._panel = panel;
            root.appendChild(panel);

            // --- title ---------------------------------------------------
            const title = document.createElement("div");
            title.className = "ime-ni-title";
            title.textContent = cfg.title;
            this._title = title;
            panel.appendChild(title);

            // --- body (face + field) -------------------------------------
            const body = document.createElement("div");
            body.className = "ime-ni-body";
            this._body = body;
            panel.appendChild(body);

            if (cfg.faceUrl) {
                const face = document.createElement("div");
                face.className = "ime-ni-face";
                face.style.backgroundImage = "url(" + cfg.faceUrl + ")";
                this._face = face;
                body.appendChild(face);
            }

            const fieldWrap = document.createElement("div");
            fieldWrap.className = "ime-ni-field";
            this._fieldWrap = fieldWrap;
            body.appendChild(fieldWrap);

            const input = document.createElement("input");
            input.className = "ime-ni-input";
            input.type = "text";
            input.autocomplete = "off";
            input.autocapitalize = "off";
            input.spellcheck = false;
            input.setAttribute("autocorrect", "off");
            input.placeholder = textOf(lang, "placeholder");
            input.value = cfg.initialText || "";
            this._input = input;
            fieldWrap.appendChild(input);

            const meta = document.createElement("div");
            meta.className = "ime-ni-meta";
            this._meta = meta;
            fieldWrap.appendChild(meta);

            const warn = document.createElement("span");
            warn.className = "ime-ni-warn";
            warn.textContent = "";
            this._warn = warn;
            meta.appendChild(warn);

            const counter = document.createElement("span");
            counter.className = "ime-ni-counter";
            this._counter = counter;
            meta.appendChild(counter);

            // --- buttons -------------------------------------------------
            const buttons = document.createElement("div");
            buttons.className = "ime-ni-buttons";
            this._buttons = buttons;
            panel.appendChild(buttons);

            if (cfg.allowCancel) {
                const cancelBtn = document.createElement("button");
                cancelBtn.type = "button";
                cancelBtn.className = "ime-ni-btn ime-ni-cancel";
                cancelBtn.textContent = textOf(lang, "cancel");
                this._cancelBtn = cancelBtn;
                buttons.appendChild(cancelBtn);
            }

            const okBtn = document.createElement("button");
            okBtn.type = "button";
            okBtn.className = "ime-ni-btn ime-ni-ok";
            okBtn.textContent = textOf(lang, "ok");
            this._okBtn = okBtn;
            buttons.appendChild(okBtn);

            // --- hint ----------------------------------------------------
            if (P.showHint) {
                const hint = document.createElement("div");
                hint.className = "ime-ni-hint";
                hint.textContent = cfg.allowCancel
                    ? textOf(lang, "hint")
                    : textOf(lang, "hintNoCancel");
                this._hint = hint;
                panel.appendChild(hint);
            }

            document.body.appendChild(root);

            this._bindEvents();
            this.updateLayout(true);
            this.refreshState();

            this._active = true;
            this.focus();
        }

        _bindEvents() {
            const input = this._input;

            // Keep the game's own key handling out of the way while typing.
            const swallow = (e) => e.stopPropagation();
            ["keyup", "keypress", "contextmenu", "paste", "cut", "copy"].forEach((type) => {
                input.addEventListener(type, swallow);
            });

            this._onKeyDown = (e) => {
                e.stopPropagation();
                // 229 / isComposing => the IME is still composing: never submit.
                if (e.isComposing || e.keyCode === 229 || this._composing) return;
                if (e.key === "Enter") {
                    e.preventDefault();
                    this.commit();
                } else if (e.key === "Escape" || e.key === "Esc") {
                    e.preventDefault();
                    this.cancel();
                }
            };
            input.addEventListener("keydown", this._onKeyDown);

            input.addEventListener("compositionstart", () => {
                this._composing = true;
            });
            input.addEventListener("compositionupdate", () => {
                this._composing = true;
            });
            input.addEventListener("compositionend", () => {
                this._composing = false;
                this.handleInput();
            });
            input.addEventListener("input", () => {
                if (this._composing) {
                    this.refreshState();
                } else {
                    this.handleInput();
                }
            });
            input.addEventListener("blur", () => {
                if (!this._active) return;
                setTimeout(() => {
                    if (this._active && this._input && document.activeElement !== this._input) {
                        try {
                            this._input.focus();
                        } catch (e) {
                            // ignore
                        }
                    }
                }, 0);
            });

            // Do not let clicks reach the game underneath.
            ["mousedown", "mouseup", "click", "touchstart", "touchend", "touchmove",
                "pointerdown", "pointerup", "wheel"].forEach((type) => {
                this._root.addEventListener(type, (e) => e.stopPropagation());
            });

            const keepFocus = (e) => e.preventDefault();
            if (this._okBtn) {
                this._okBtn.addEventListener("mousedown", keepFocus);
                this._okBtn.addEventListener("click", () => this.commit());
            }
            if (this._cancelBtn) {
                this._cancelBtn.addEventListener("mousedown", keepFocus);
                this._cancelBtn.addEventListener("click", () => this.cancel());
            }
        }

        focus() {
            if (!this._input) return;
            try {
                this._input.focus();
                const len = this._input.value.length;
                this._input.setSelectionRange(len, len);
            } catch (e) {
                // ignore
            }
        }

        handleInput() {
            const cfg = this._config;
            const input = this._input;
            const before = input.value;
            let after = stripBanned(before);
            after = truncateText(after, cfg.maxLength, P.countFullWidthAsTwo);
            if (after !== before) {
                const pos = input.selectionStart === null ? after.length : input.selectionStart;
                input.value = after;
                try {
                    const p = Math.min(pos, after.length);
                    input.setSelectionRange(p, p);
                } catch (e) {
                    // ignore
                }
            }
            this.refreshState();
        }

        currentText() {
            let s = this._input ? this._input.value : "";
            s = stripBanned(s);
            s = truncateText(s, this._config.maxLength, P.countFullWidthAsTwo);
            if (P.trimSpaces) s = s.replace(/^[\s　]+|[\s　]+$/g, "");
            return s;
        }

        isValid() {
            if (this._config.allowEmpty) return true;
            return this.currentText().length > 0;
        }

        refreshState() {
            const cfg = this._config;
            const raw = this._input ? this._input.value : "";
            const len = measureLength(raw, P.countFullWidthAsTwo);
            if (this._counter) {
                this._counter.textContent = textOf(cfg.language, "counter")
                    .replace("%1", String(len))
                    .replace("%2", String(cfg.maxLength));
                this._counter.style.color =
                    len >= cfg.maxLength ? P.accentColor : "rgba(255,255,255,.45)";
            }
            if (this._okBtn) {
                const ok = this.isValid();
                this._okBtn.disabled = !ok;
            }
            if (this._warn && this.isValid()) {
                this._warn.textContent = "";
            }
        }

        warnEmpty() {
            if (this._warn) {
                this._warn.textContent = textOf(this._config.language, "emptyWarn");
            }
            if (this._panel) {
                this._panel.classList.remove("ime-ni-shake");
                // force reflow so the animation can restart
                void this._panel.offsetWidth;
                this._panel.classList.add("ime-ni-shake");
            }
        }

        commit() {
            if (!this._active) return;
            if (!this.isValid()) {
                this.warnEmpty();
                this.focus();
                return;
            }
            const text = this.currentText();
            this._active = false;
            if (this.onOk) this.onOk(text);
        }

        cancel() {
            if (!this._active) return;
            if (!this._config.allowCancel) return;
            this._active = false;
            if (this.onCancel) this.onCancel();
        }

        updateLayout(force) {
            if (!this._root) return;
            const canvas = gameCanvas();
            if (!canvas) return;
            const rect = canvas.getBoundingClientRect();
            const gw = (typeof Graphics !== "undefined" && Graphics.width) || rect.width || 816;
            const scale = rect.width > 0 ? rect.width / gw : 1;
            const key = [
                Math.round(rect.left), Math.round(rect.top),
                Math.round(rect.width), Math.round(rect.height)
            ].join(",");
            if (!force && key === this._lastLayout) return;
            this._lastLayout = key;
            this.applyStyles(rect, scale);
        }

        applyStyles(rect, scale) {
            const u = (n) => Math.max(1, Math.round(n * scale)) + "px";
            const uf = (n) => (n * scale).toFixed(2) + "px";
            const cfg = this._config;
            const font = P.fontFamily
                ? P.fontFamily
                : '"Segoe UI","Microsoft JhengHei","Microsoft YaHei","PingFang TC",' +
                  '"Hiragino Sans","Noto Sans CJK TC","Malgun Gothic",sans-serif';

            const root = this._root;
            root.style.left = rect.left + "px";
            root.style.top = rect.top + "px";
            root.style.width = rect.width + "px";
            root.style.height = rect.height + "px";
            root.style.padding = u(24);

            const panel = this._panel;
            panel.style.width = "100%";
            panel.style.maxWidth = u(560);
            panel.style.background = P.panelColor;
            panel.style.color = P.textColor;
            panel.style.fontFamily = font;
            panel.style.border = u(2) + " solid rgba(255,255,255,.16)";
            panel.style.borderRadius = u(14);
            panel.style.padding = u(22) + " " + u(24);
            panel.style.boxShadow = "0 " + u(10) + " " + u(36) + " rgba(0,0,0,.55)";

            const title = this._title;
            title.style.fontSize = uf(24);
            title.style.fontWeight = "bold";
            title.style.lineHeight = "1.35";
            title.style.marginBottom = u(16);
            title.style.textShadow = "0 " + u(2) + " " + u(3) + " rgba(0,0,0,.6)";
            title.style.wordBreak = "break-word";

            const body = this._body;
            body.style.display = "flex";
            body.style.alignItems = "center";
            body.style.gap = u(16);

            if (this._face) {
                const size = 96;
                this._face.style.flex = "0 0 auto";
                this._face.style.width = u(size);
                this._face.style.height = u(size);
                this._face.style.backgroundSize = "cover";
                this._face.style.backgroundPosition = "center";
                this._face.style.borderRadius = u(10);
                this._face.style.border = u(2) + " solid rgba(255,255,255,.2)";
            }

            const fieldWrap = this._fieldWrap;
            fieldWrap.style.flex = "1 1 auto";
            fieldWrap.style.minWidth = "0";

            const input = this._input;
            input.style.width = "100%";
            input.style.display = "block";
            input.style.fontFamily = font;
            input.style.fontSize = uf(28);
            input.style.lineHeight = "1.4";
            input.style.color = P.textColor;
            input.style.background = "rgba(0,0,0,.42)";
            input.style.border = u(2) + " solid " + cfg.accent;
            input.style.borderRadius = u(8);
            input.style.padding = u(8) + " " + u(12);
            input.style.outline = "none";
            input.style.caretColor = P.accentColor;
            input.style.userSelect = "text";
            input.style.webkitUserSelect = "text";
            input.style.touchAction = "manipulation";
            input.style.imeMode = "active";

            const meta = this._meta;
            meta.style.display = "flex";
            meta.style.justifyContent = "space-between";
            meta.style.alignItems = "center";
            meta.style.gap = u(8);
            meta.style.marginTop = u(6);
            meta.style.fontSize = uf(16);
            meta.style.minHeight = u(20);

            this._warn.style.color = "#ff8f8f";
            this._warn.style.flex = "1 1 auto";
            this._counter.style.flex = "0 0 auto";
            this._counter.style.fontVariantNumeric = "tabular-nums";

            const buttons = this._buttons;
            buttons.style.display = "flex";
            buttons.style.justifyContent = "flex-end";
            buttons.style.gap = u(12);
            buttons.style.marginTop = u(18);

            const styleButton = (btn, primary) => {
                if (!btn) return;
                btn.style.fontFamily = font;
                btn.style.fontSize = uf(20);
                btn.style.fontWeight = "bold";
                btn.style.minWidth = u(112);
                btn.style.padding = u(9) + " " + u(18);
                btn.style.borderRadius = u(8);
                btn.style.cursor = "pointer";
                btn.style.border = u(2) + " solid " +
                    (primary ? P.accentColor : "rgba(255,255,255,.28)");
                btn.style.background = primary ? P.accentColor : "rgba(255,255,255,.06)";
                btn.style.color = primary ? "#0b1220" : P.textColor;
            };
            styleButton(this._cancelBtn, false);
            styleButton(this._okBtn, true);

            if (this._hint) {
                this._hint.style.marginTop = u(12);
                this._hint.style.fontSize = uf(15);
                this._hint.style.textAlign = "right";
                this._hint.style.color = "rgba(255,255,255,.42)";
            }
        }

        destroy() {
            this._active = false;
            if (this._input) {
                try {
                    this._input.blur();
                } catch (e) {
                    // ignore
                }
            }
            if (this._root && this._root.parentNode) {
                this._root.parentNode.removeChild(this._root);
            }
            this._root = null;
            this._panel = null;
            this._input = null;
        }
    }

    IMENameInput.Overlay = IMEInputOverlay;

    //-----------------------------------------------------------------------
    // Scene_IMENameInput
    //-----------------------------------------------------------------------

    function Scene_IMENameInput() {
        this.initialize(...arguments);
    }

    Scene_IMENameInput.prototype = Object.create(Scene_Base.prototype);
    Scene_IMENameInput.prototype.constructor = Scene_IMENameInput;

    Scene_IMENameInput.prototype.initialize = function () {
        Scene_Base.prototype.initialize.call(this);
        this._request = null;
        this._pending = null;
        this._handled = false;
    };

    Scene_IMENameInput.prototype.prepare = function (request) {
        this._request = request;
    };

    Scene_IMENameInput.prototype.create = function () {
        Scene_Base.prototype.create.call(this);
        this.createBackground();
        this.prepareFaceBitmap();
    };

    Scene_IMENameInput.prototype.createBackground = function () {
        this._backgroundSprite = new Sprite();
        const bitmap = SceneManager.backgroundBitmap ? SceneManager.backgroundBitmap() : null;
        if (bitmap) this._backgroundSprite.bitmap = bitmap;
        if (P.blurBackground && typeof PIXI !== "undefined" &&
            PIXI.filters && PIXI.filters.BlurFilter) {
            try {
                this._backgroundSprite.filters = [new PIXI.filters.BlurFilter()];
            } catch (e) {
                // ignore
            }
        }
        this._backgroundSprite.opacity = P.backgroundOpacity;
        this.addChild(this._backgroundSprite);
    };

    Scene_IMENameInput.prototype.prepareFaceBitmap = function () {
        const req = this._request;
        this._faceBitmap = null;
        if (!P.showFace || !req || !req.actorId) return;
        const actor = $gameActors.actor(req.actorId);
        if (!actor || !actor.faceName()) return;
        this._faceActor = actor;
        this._faceBitmap = ImageManager.loadFace(actor.faceName());
    };

    Scene_IMENameInput.prototype.faceDataUrl = function () {
        const bitmap = this._faceBitmap;
        const actor = this._faceActor;
        if (!bitmap || !actor) return "";
        try {
            const fw = ImageManager.faceWidth;
            const fh = ImageManager.faceHeight;
            const index = actor.faceIndex();
            const sx = (index % 4) * fw;
            const sy = Math.floor(index / 4) * fh;
            const source = bitmap.canvas || bitmap._canvas || bitmap._image;
            if (!source) return "";
            const canvas = document.createElement("canvas");
            canvas.width = fw;
            canvas.height = fh;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(source, sx, sy, fw, fh, 0, 0, fw, fh);
            return canvas.toDataURL();
        } catch (e) {
            console.warn(PLUGIN_NAME + ": could not build the face image.", e);
            return "";
        }
    };

    Scene_IMENameInput.prototype.start = function () {
        Scene_Base.prototype.start.call(this);
        this.startFadeIn(this.fadeSpeed(), false);
        this.createOverlay();
    };

    Scene_IMENameInput.prototype.createOverlay = function () {
        const req = this._request || {};
        const config = {
            language: req.language,
            title: req.title,
            initialText: req.initialText,
            maxLength: req.maxLength,
            allowEmpty: req.allowEmpty,
            allowCancel: req.allowCancel,
            accent: P.accentColor,
            faceUrl: this.faceDataUrl()
        };
        const overlay = new IMEInputOverlay(config);
        overlay.onOk = (text) => {
            this._pending = { ok: true, text: text };
        };
        overlay.onCancel = () => {
            this._pending = { ok: false, text: "" };
        };
        overlay.create();
        this._overlay = overlay;
        if (typeof Input !== "undefined") Input.clear();
        if (typeof TouchInput !== "undefined") TouchInput.clear();
    };

    Scene_IMENameInput.prototype.update = function () {
        Scene_Base.prototype.update.call(this);
        if (this._overlay) this._overlay.updateLayout(false);
        if (typeof Input !== "undefined") Input.clear();
        if (this._pending && !this._handled) {
            this._handled = true;
            this.applyResult(this._pending);
            this.popScene();
        }
    };

    Scene_IMENameInput.prototype.applyResult = function (result) {
        const req = this._request || {};
        if (result.ok) {
            if (req.actorId) {
                const actor = $gameActors.actor(req.actorId);
                if (actor) actor.setName(result.text);
            }
            if (req.resultVariableId > 0) {
                $gameVariables.setValue(req.resultVariableId, result.text);
            }
            if (req.cancelSwitchId > 0) {
                $gameSwitches.setValue(req.cancelSwitchId, false);
            }
        } else {
            if (req.cancelSwitchId > 0) {
                $gameSwitches.setValue(req.cancelSwitchId, true);
            }
        }
    };

    Scene_IMENameInput.prototype.popScene = function () {
        SceneManager.pop();
    };

    Scene_IMENameInput.prototype.terminate = function () {
        Scene_Base.prototype.terminate.call(this);
        if (this._overlay) {
            this._overlay.destroy();
            this._overlay = null;
        }
        if (typeof Input !== "undefined") Input.clear();
        if (typeof TouchInput !== "undefined") TouchInput.clear();
    };

    window.Scene_IMENameInput = Scene_IMENameInput;
    IMENameInput.Scene = Scene_IMENameInput;

    //-----------------------------------------------------------------------
    // Public API
    //-----------------------------------------------------------------------

    IMENameInput.open = function (request) {
        const req = request || {};
        const lang = resolveLanguage(req.language);
        const maxLength = req.maxLength > 0 ? req.maxLength : P.maxLength;

        let title = req.title ? convertEscapeCharacters(req.title) : "";
        if (!title) {
            title = req.actorId
                ? textOf(lang, "nameTitle")
                : textOf(lang, "textTitle");
        }
        const currentName = req.actorId ? actorNameById(req.actorId) : "";
        title = title.replace(/%1/g, () => currentName);

        let initialText = req.initialText || "";
        initialText = truncateText(stripBanned(initialText), maxLength, P.countFullWidthAsTwo);

        const prepared = {
            language: lang,
            title: title,
            initialText: initialText,
            maxLength: maxLength,
            allowEmpty: req.allowEmpty === undefined ? P.allowEmpty : !!req.allowEmpty,
            allowCancel: req.allowCancel === undefined ? P.allowCancel : !!req.allowCancel,
            actorId: req.actorId || 0,
            resultVariableId: req.resultVariableId || 0,
            cancelSwitchId: req.cancelSwitchId || 0
        };

        SceneManager.push(Scene_IMENameInput);
        SceneManager.prepareNextScene(prepared);
    };

    //-----------------------------------------------------------------------
    // Plugin commands
    //-----------------------------------------------------------------------

    const argBool = (value, fallback) => {
        if (value === "yes" || value === "true") return true;
        if (value === "no" || value === "false") return false;
        return fallback;
    };

    PluginManager.registerCommand(PLUGIN_NAME, "openNameInput", function (args) {
        let actorId = Number(args.actorId || 0);
        const actorVarId = Number(args.actorIdVariableId || 0);
        if (actorVarId > 0) actorId = Number($gameVariables.value(actorVarId)) || 0;
        if (!(actorId >= 1) || !$dataActors[actorId]) {
            console.warn(PLUGIN_NAME + ": actor #" + actorId + " does not exist.");
            return;
        }
        const actor = $gameActors.actor(actorId);

        let initialText = "";
        switch (args.initialTextMode) {
            case "empty":
                initialText = "";
                break;
            case "custom":
                initialText = convertEscapeCharacters(args.customInitialText || "");
                break;
            case "current":
            default:
                initialText = actor ? actor.name() : "";
                break;
        }

        IMENameInput.open({
            actorId: actorId,
            title: args.title || "",
            maxLength: Number(args.maxLength || 0),
            initialText: initialText,
            allowCancel: argBool(args.allowCancel, P.allowCancel),
            resultVariableId: Number(args.resultVariableId || 0),
            cancelSwitchId: Number(args.cancelSwitchId || 0),
            language: args.language || "default"
        });
    });

    PluginManager.registerCommand(PLUGIN_NAME, "openTextInput", function (args) {
        const variableId = Number(args.variableId || 0);
        if (!(variableId >= 1)) {
            console.warn(PLUGIN_NAME + ": openTextInput needs a valid variable.");
            return;
        }

        let initialText = "";
        switch (args.initialTextMode) {
            case "variable":
                initialText = String($gameVariables.value(variableId) || "");
                break;
            case "custom":
                initialText = convertEscapeCharacters(args.customInitialText || "");
                break;
            case "empty":
            default:
                initialText = "";
                break;
        }

        IMENameInput.open({
            actorId: 0,
            title: args.title || "",
            maxLength: Number(args.maxLength || 0),
            initialText: initialText,
            allowEmpty: argBool(args.allowEmpty, P.allowEmpty),
            allowCancel: argBool(args.allowCancel, P.allowCancel),
            resultVariableId: variableId,
            cancelSwitchId: Number(args.cancelSwitchId || 0),
            language: args.language || "default"
        });
    });

    PluginManager.registerCommand(PLUGIN_NAME, "setLanguage", function (args) {
        $gameSystem.setImeNameInputLanguage(args.language || "auto");
    });
})();
