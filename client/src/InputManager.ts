import type {ClientSocketManager} from "./ClientSocketManager.ts";
import type {CanvasManager} from "./CanvasManager.ts";

export class InputManager {

    mouseIsEnabled: boolean;
    mouseIsPressed: boolean;
    socketManager: ClientSocketManager;
    private isListening: boolean;

    constructor(socketManager: ClientSocketManager) {
        this.mouseIsEnabled = true;
        this.mouseIsPressed = false;
        this.socketManager = socketManager;
        this.isListening = false;
    }

    listen(canvasManager: CanvasManager) {
        this.iniKeyboardListeners();
        this.initMouseListeners(canvasManager);
    }

    private iniKeyboardListeners() {
        if (this.isListening) return;
        window.addEventListener("keydown", this.handleKeyPress.bind(this));
        window.addEventListener("keyup", this.handleKeyUnpress.bind(this));
        this.isListening = true;
    }

    // region keyboard listeners / handlers
    private handleKeyPress(event: KeyboardEvent) {
        if (event.key === " ") {
            this.socketManager.sendShootUpdate(true);
        } else {
            this.socketManager.sendKeyPressed(event.key);
        }
    }

    private handleKeyUnpress(event: KeyboardEvent) {
        if (event.key === " ") {
            this.socketManager.sendShootUpdate(false);
        } else {
            this.socketManager.sendKeyReleased(event.key);
        }
    }


// endregion

// region Mouse listeners / handlers
    private moveMouse(event: MouseEvent) {
        if (!this.mouseIsEnabled) return;
        this.socketManager.sendMouseUpdate(event);
    }

    private clickMouse (event: MouseEvent) {
        if (!this.mouseIsEnabled) return;
        if (event.button === 0 && !this.mouseIsPressed) {
            this.mouseIsPressed = true;
            this.socketManager.sendMouseUpdate(event, true);
        }
        if (event.button === 2) {
            this.socketManager.sendShootUpdate(true);
            this.socketManager.sendMouseUpdate(event);
        }
    }

    private unclickMouse (event: MouseEvent) {
        if (!this.mouseIsEnabled) return;
        if (event.button === 0 && this.mouseIsPressed) {
            this.mouseIsPressed = false;
            this.socketManager.sendMouseUpdate(event, false);
        }

        if (event.button === 2) {
            this.socketManager.sendShootUpdate(false);
        }
    }

    private initMouseListeners(canvasManager: CanvasManager) {
        const canvas = canvasManager.gameCanvas;
        canvas.addEventListener("mousemove", this.moveMouse.bind(this));
        canvas.addEventListener("mousedown", this.clickMouse.bind(this));
        canvas.addEventListener("mouseup", this.unclickMouse.bind(this));
        canvas.addEventListener("contextmenu", (event) => {  // prevent the opening of a menu when right-clicking
            event.preventDefault();
        });
    }

// endregion
}