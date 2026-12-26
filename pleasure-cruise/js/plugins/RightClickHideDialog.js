/*:
 * @target MZ
 * @plugindesc 右键点击隐藏对话框，再次点击鼠标显示对话框
 * @author doubao
 * @url https://doubao.com
 *
 * @help
 * 插件功能：右键点击隐藏对话框，再次点击鼠标显示对话框
 * 
 * 使用方法：
 * 1. 将本插件放入js/plugins文件夹中
 * 2. 在插件管理器中启用此插件
 * 
 * 插件参数：
 * 无
 * 
 * 注意事项：
 * - 仅影响游戏内的对话框，不影响系统菜单
 * - 隐藏对话框后，可通过鼠标点击重新显示
 */

(() => {
    // 存储对话框的原始可见性状态
    let _windowMessageVisible = true;
    // 标记对话框是否被手动隐藏
    let _isManuallyHidden = false;
    
    // 监听鼠标点击事件（左键和右键）
    document.addEventListener('click', handleMouseClick);
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault(); // 阻止默认右键菜单
        handleMouseClick(e);
    });
    
    // 处理鼠标点击事件
    function handleMouseClick(e) {
        const scene = SceneManager._scene;
        if (!(scene instanceof Scene_Message) || !scene._messageWindow) return;
        
        const messageWindow = scene._messageWindow;
        
        if (messageWindow.visible) {
            // 如果对话框可见，则右键点击隐藏
            if (e.button === 2) { // 右键
                _windowMessageVisible = messageWindow.visible;
                messageWindow.visible = false;
                _isManuallyHidden = true;
            }
        } else if (_isManuallyHidden) {
            // 如果对话框被手动隐藏，则任何点击都显示
            messageWindow.visible = true;
            _isManuallyHidden = false;
        }
    }
    
    // 扩展Window_Message，处理消息显示时的逻辑
    const _Window_Message_initialize = Window_Message.prototype.initialize;
    Window_Message.prototype.initialize = function(rect) {
        _Window_Message_initialize.call(this, rect);
        // 重置可见性状态
        this.visible = _windowMessageVisible;
        _isManuallyHidden = false;
    };
    
    // 扩展Scene_Message，处理消息窗口显示时的逻辑
    const _Scene_Message_startMessage = Scene_Message.prototype.startMessage;
    Scene_Message.prototype.startMessage = function() {
        _Scene_Message_startMessage.call(this);
        // 确保消息开始时窗口是可见的
        if (this._messageWindow) {
            this._messageWindow.visible = true;
            _windowMessageVisible = true;
            _isManuallyHidden = false;
        }
    };
})();    