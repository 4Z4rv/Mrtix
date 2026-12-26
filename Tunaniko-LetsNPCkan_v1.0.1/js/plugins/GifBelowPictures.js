//=============================================================================
// GifBelowPictures.js
//=============================================================================
/*:
 * @target MZ
 * @plugindesc (v1.0) 在「圖片顯示圖層」下方播放 GIF (轉成 .webm) 動畫
 * @author YourName
 *
 * @param defaultLoop
 * @text 預設循環播放
 * @desc 未指定時動畫是否循環播放
 * @type boolean
 * @on 循環
 * @off 播放一次
 * @default true
 *
 * @param defaultMuted
 * @text 預設靜音
 * @desc 由 GIF 轉出的 webm 通常無聲，建議保持靜音以符合瀏覽器自動播放限制
 * @type boolean
 * @on 靜音
 * @off 有聲
 * @default true
 *
 * @help
 * ============================================================================
 *  GifBelowPictures.js
 * ============================================================================
 *
 * 本插件可在「圖片(Picture)圖層的下方、地圖/角色的上方」播放動畫。
 * 動畫格式為 .webm，請放在專案的 movies/ 資料夾。
 *
 * 將 .gif 轉為 .webm 的免費線上工具： https://ezgif.com/gif-to-webm
 *
 * 圖層順序（由下到上）：
 *   地圖 / 角色 / 事件  ->  [本插件動畫圖層]  ->  圖片(Picture)  ->  視窗
 *
 * 在地圖與戰鬥場景皆可使用（兩者都經由 Spriteset_Base 建立）。
 * 座標為「畫面像素座標」，與圖片相同，不會隨地圖捲動。
 *
 * ----------------------------------------------------------------------------
 *  腳本呼叫 (Script Calls)
 * ----------------------------------------------------------------------------
 *
 * - ShowGifBelowPictures(ID, FILE, X, Y, IS_LOOP)
 *     在圖片下方加入動畫。
 *     ID    : 自訂唯一識別字 (字串或數字)，用於後續刪除、移動等操作
 *     FILE  : movies 內的檔名，不含副檔名，需加引號
 *     X, Y  : 畫面像素座標
 *     例： ShowGifBelowPictures(1, "fire", 100, 200, true)
 *
 * - DeleteGif(ID)                        移除指定動畫
 * - MoveGif(ID, X, Y, DURATION)          於 DURATION 幀內移動 (60 = 1 秒, 0 = 立即)
 * - ScaleGif(ID, SCALE_X, SCALE_Y, DUR)  縮放 (可填小數，1 = 100%)
 * - SetGifOpacity(ID, OPACITY, DUR)      改變不透明度 (0~255)
 * - SetGifAnchor(ID, X, Y)               設定錨點 (0~1，0.5 為中心)
 *
 * ----------------------------------------------------------------------------
 *  使用須知
 * ----------------------------------------------------------------------------
 * - 動畫圖層由場景的 Spriteset 建立，切換場景時會自動釋放影片資源。
 * - 非循環動畫播放結束後會自動移除。
 *
 * @command ShowGif
 * @text 顯示動畫(圖片下方)
 * @desc 在圖片圖層下方播放 .webm 動畫
 *
 * @arg id
 * @text 識別字 ID
 * @desc 此動畫的唯一識別字，用於刪除、移動等操作
 * @type text
 * @default 1
 *
 * @arg file
 * @text 檔名
 * @desc movies 資料夾內的 .webm 檔名 (不含副檔名)
 * @type text
 * @default
 *
 * @arg x
 * @text X
 * @desc 畫面 X 座標 (像素)
 * @type number
 * @default 0
 *
 * @arg y
 * @text Y
 * @desc 畫面 Y 座標 (像素)
 * @type number
 * @default 0
 *
 * @arg isLoop
 * @text 是否循環
 * @desc 循環播放或只播一次
 * @type boolean
 * @on 循環
 * @off 播放一次
 * @default true
 *
 * @command DeleteGif
 * @text 刪除動畫
 * @desc 移除已加入的動畫
 *
 * @arg id
 * @text 識別字 ID
 * @type text
 * @default 1
 *
 * @command MoveGif
 * @text 移動動畫
 * @desc 於指定時間內將動畫移動到新位置
 *
 * @arg id
 * @text 識別字 ID
 * @type text
 * @default 1
 *
 * @arg x
 * @text X
 * @type number
 * @default 0
 *
 * @arg y
 * @text Y
 * @type number
 * @default 0
 *
 * @arg duration
 * @text 時間(幀)
 * @desc 60 = 1 秒，0 = 立即
 * @type number
 * @min 0
 * @default 60
 *
 * @command ScaleGif
 * @text 縮放動畫
 * @desc 於指定時間內縮放動畫
 *
 * @arg id
 * @text 識別字 ID
 * @type text
 * @default 1
 *
 * @arg scaleX
 * @text 寬度比例
 * @desc 1 = 100%，0.5 = 50%
 * @type number
 * @decimals 2
 * @default 1.00
 *
 * @arg scaleY
 * @text 高度比例
 * @type number
 * @decimals 2
 * @default 1.00
 *
 * @arg duration
 * @text 時間(幀)
 * @type number
 * @min 0
 * @default 60
 *
 * @command OpacityGif
 * @text 改變不透明度
 * @desc 於指定時間內改變動畫的不透明度
 *
 * @arg id
 * @text 識別字 ID
 * @type text
 * @default 1
 *
 * @arg opacity
 * @text 不透明度
 * @desc 0 = 透明，255 = 不透明
 * @type number
 * @min 0
 * @max 255
 * @default 255
 *
 * @arg duration
 * @text 時間(幀)
 * @type number
 * @min 0
 * @default 60
 *
 * @command AnchorGif
 * @text 設定錨點
 * @desc 設定動畫的錨點
 *
 * @arg id
 * @text 識別字 ID
 * @type text
 * @default 1
 *
 * @arg x
 * @text 錨點 X
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 0
 *
 * @arg y
 * @text 錨點 Y
 * @type number
 * @decimals 2
 * @min 0
 * @max 1
 * @default 0
 */

(() => {
    "use strict";

    // * 取得本插件檔名作為註冊用名稱（避免改檔名後指令失效）
    const PLUGIN_NAME = (() => {
        try {
            const src = document.currentScript.src;
            return decodeURIComponent(src.match(/\/([^/]+)\.js$/)[1]);
        } catch (e) {
            return "GifBelowPictures";
        }
    })();

    const params = PluginManager.parameters(PLUGIN_NAME);
    const DEFAULT_LOOP = String(params.defaultLoop || "true") === "true";
    const DEFAULT_MUTED = String(params.defaultMuted || "true") === "true";

    //=========================================================================
    // GifSprite ：包裝一段 webm 影片的精靈
    //=========================================================================
    class GifSprite extends Sprite {
        constructor(id, filename, opts) {
            super();
            this._gifId = id;
            this._filename = filename;
            this._loop = !!opts.loop;
            this._muted = !!opts.muted;
            this._loaded = false;
            this._disposed = false;

            // * 補間 (tween) 狀態
            this._moveDuration = 0;
            this._targetX = 0;
            this._targetY = 0;
            this._scaleDuration = 0;
            this._targetScaleX = 1;
            this._targetScaleY = 1;
            this._opacity = 255;
            this._targetOpacity = 255;
            this._opacityDuration = 0;

            this._createVideo();
        }

        _createVideo() {
            // * 自建 video 元素：避免 PIXI 依 URL 快取，允許同檔多 ID 同時播放
            const video = document.createElement("video");
            video.src = "movies/" + this._filename + ".webm";
            video.loop = this._loop;
            video.muted = this._muted;
            video.playsInline = true;
            video.preload = "auto";
            video.crossOrigin = "anonymous";
            this._video = video;

            this._baseTexture = PIXI.BaseTexture.from(video);
            // * MZ 不跑 PIXI 共用 ticker，關閉自動更新，改為每幀手動 update
            if (this._baseTexture.resource) {
                this._baseTexture.resource.autoUpdate = false;
            }
            this._gifTexture = new PIXI.Texture(this._baseTexture);

            this._inner = new PIXI.Sprite(this._gifTexture);
            this.addChild(this._inner);

            if (this._baseTexture.valid) {
                this._onVideoReady();
            } else {
                this._baseTexture.once("loaded", this._onVideoReady.bind(this));
                this._baseTexture.once("error", () => {
                    console.warn(PLUGIN_NAME + ": 無法載入 movies/" + this._filename + ".webm");
                });
            }
        }

        _onVideoReady() {
            if (this._disposed) return;
            const video = this._video;
            this._inner.width = video.videoWidth;
            this._inner.height = video.videoHeight;

            const p = video.play();
            if (p && p.catch) p.then(() => {}).catch(() => {});

            video.addEventListener("ended", () => {
                if (!this._loop && !this._disposed) this.dispose();
            });

            this._loaded = true;
        }

        setAnchor(x, y) {
            this._inner.anchor.set(x, y);
        }

        startMove(x, y, duration) {
            if (duration && duration > 0) {
                this._targetX = x;
                this._targetY = y;
                this._moveDuration = duration;
            } else {
                this.x = x;
                this.y = y;
                this._moveDuration = 0;
            }
        }

        startScale(sx, sy, duration) {
            if (duration && duration > 0) {
                this._targetScaleX = sx;
                this._targetScaleY = sy;
                this._scaleDuration = duration;
            } else {
                this.scale.set(sx, sy);
                this._scaleDuration = 0;
            }
        }

        startOpacity(value, duration) {
            value = value.clamp(0, 255);
            if (duration && duration > 0) {
                this._targetOpacity = value;
                this._opacityDuration = duration;
            } else {
                this._opacity = value;
                this.alpha = value / 255;
                this._opacityDuration = 0;
            }
        }

        update() {
            super.update();
            if (this._disposed || !this._loaded) return;
            // * 手動推進影片影格
            this._baseTexture.update();
            this._updateMove();
            this._updateScale();
            this._updateOpacity();
        }

        _updateMove() {
            if (this._moveDuration <= 0) return;
            const d = this._moveDuration;
            this.x = (this.x * (d - 1) + this._targetX) / d;
            this.y = (this.y * (d - 1) + this._targetY) / d;
            this._moveDuration--;
        }

        _updateScale() {
            if (this._scaleDuration <= 0) return;
            const d = this._scaleDuration;
            this.scale.x = (this.scale.x * (d - 1) + this._targetScaleX) / d;
            this.scale.y = (this.scale.y * (d - 1) + this._targetScaleY) / d;
            this._scaleDuration--;
        }

        _updateOpacity() {
            if (this._opacityDuration <= 0) return;
            const d = this._opacityDuration;
            this._opacity = (this._opacity * (d - 1) + this._targetOpacity) / d;
            this.alpha = this._opacity / 255;
            this._opacityDuration--;
        }

        dispose() {
            if (this._disposed) return;
            this._disposed = true;
            try {
                if (this._video) {
                    this._video.pause();
                    this._video.removeAttribute("src");
                    this._video.load();
                }
            } catch (e) { /* ignore */ }
            if (this.parent) this.parent.removeChild(this);
            try {
                if (this._gifTexture) this._gifTexture.destroy(true); // 連同 baseTexture 一併釋放
            } catch (e) { /* ignore */ }
            this._video = null;
            this._baseTexture = null;
            this._gifTexture = null;
        }
    }

    //=========================================================================
    // 圖層注入：在 Picture 容器下方建立動畫圖層
    //=========================================================================
    const _Spriteset_Base_createPictures = Spriteset_Base.prototype.createPictures;
    Spriteset_Base.prototype.createPictures = function() {
        _Spriteset_Base_createPictures.call(this);
        this._gifBelowPicLayer = new Sprite();
        this._gifBelowPicLayer._gifMap = {};
        // * MZ 的 _pictureContainer 是加在 Spriteset 本身 (this)，不是 _baseSprite
        if (this._pictureContainer && this.children.includes(this._pictureContainer)) {
            const idx = this.getChildIndex(this._pictureContainer);
            this.addChildAt(this._gifBelowPicLayer, idx); // 插在圖片容器之前 = 圖片下方
        } else {
            this.addChild(this._gifBelowPicLayer);
        }
    };

    //=========================================================================
    // 場景結束時釋放影片資源
    //=========================================================================
    const _Scene_Base_terminate = Scene_Base.prototype.terminate;
    Scene_Base.prototype.terminate = function() {
        const layer = this._spriteset && this._spriteset._gifBelowPicLayer;
        if (layer && layer._gifMap) {
            for (const id in layer._gifMap) {
                const g = layer._gifMap[id];
                if (g) g.dispose();
            }
            layer._gifMap = {};
        }
        _Scene_Base_terminate.call(this);
    };

    //=========================================================================
    // 共用輔助
    //=========================================================================
    const GBP = {};
    GBP.layer = function() {
        const s = SceneManager._scene;
        return s && s._spriteset ? s._spriteset._gifBelowPicLayer : null;
    };
    GBP.find = function(id) {
        const layer = GBP.layer();
        return layer && layer._gifMap ? layer._gifMap[id] : null;
    };

    //=========================================================================
    // 全域腳本呼叫
    //=========================================================================
    window.ShowGifBelowPictures = function(id, file, x = 0, y = 0, isLoop = DEFAULT_LOOP, muted = DEFAULT_MUTED) {
        const layer = GBP.layer();
        if (!layer) return;
        if (layer._gifMap[id]) window.DeleteGif(id); // 同 ID 先移除舊的
        const gif = new GifSprite(id, file, { loop: isLoop, muted: muted });
        gif.x = x;
        gif.y = y;
        layer.addChild(gif);
        layer._gifMap[id] = gif;
        return gif;
    };

    window.DeleteGif = function(id) {
        const layer = GBP.layer();
        if (!layer || !layer._gifMap) return;
        const gif = layer._gifMap[id];
        if (gif) {
            gif.dispose();
            delete layer._gifMap[id];
        }
    };

    window.MoveGif = function(id, x, y, duration) {
        const gif = GBP.find(id);
        if (gif) gif.startMove(x, y, duration);
    };

    window.ScaleGif = function(id, sx, sy, duration) {
        const gif = GBP.find(id);
        if (gif) gif.startScale(sx, sy, duration);
    };

    window.SetGifOpacity = function(id, opacity, duration) {
        const gif = GBP.find(id);
        if (gif) gif.startOpacity(opacity, duration);
    };

    window.SetGifAnchor = function(id, x, y) {
        const gif = GBP.find(id);
        if (gif) gif.setAnchor(x, y);
    };

    //=========================================================================
    // 插件指令 (MZ Plugin Commands)
    //=========================================================================
    PluginManager.registerCommand(PLUGIN_NAME, "ShowGif", args => {
        const id = args.id;
        const file = args.file;
        const x = parseInt(args.x) || 0;
        const y = parseInt(args.y) || 0;
        const isLoop = String(args.isLoop) === "true";
        if (file && file !== "") {
            window.ShowGifBelowPictures(id, file, x, y, isLoop, DEFAULT_MUTED);
        }
    });

    PluginManager.registerCommand(PLUGIN_NAME, "DeleteGif", args => {
        window.DeleteGif(args.id);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "MoveGif", args => {
        const d = parseInt(args.duration);
        window.MoveGif(args.id, parseInt(args.x) || 0, parseInt(args.y) || 0, d > 0 ? d : 0);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "ScaleGif", args => {
        const d = parseInt(args.duration);
        window.ScaleGif(args.id, Number(args.scaleX), Number(args.scaleY), d > 0 ? d : 0);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "OpacityGif", args => {
        const d = parseInt(args.duration);
        window.SetGifOpacity(args.id, parseInt(args.opacity), d > 0 ? d : 0);
    });

    PluginManager.registerCommand(PLUGIN_NAME, "AnchorGif", args => {
        window.SetGifAnchor(args.id, Number(args.x), Number(args.y));
    });

})();
