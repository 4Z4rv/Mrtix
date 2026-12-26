Scene_Map.prototype.createDisplayObjects = function() {
    this.createSpriteset();
    this.createWindowLayer();
    this.createAllWindows();
//屏蔽地图右上角按钮
//this.createButtons();
};

Scene_Menu.prototype.start = function() {
    Scene_MenuBase.prototype.start.call(this);
    //this._statusWindow.refresh();
};

Scene_Menu.prototype.createStatusWindow = function() {
    const rect = this.statusWindowRect();
    //this._statusWindow = new Window_MenuStatus(rect);
    //this.addWindow(this._statusWindow);
};