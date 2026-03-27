import {loadAssets, TextureMap} from "./TextureMap.ts";
import {initBackground} from "./backgroundManager.ts";
import {CanvasManager} from "./CanvasManager.ts";
import {ClientSocketManager} from "./ClientSocketManager.ts";
import {SessionStorage} from "./SessionStorage.ts";
import Router from "./Router.ts";

export const DEBUG = true;

// region Global variables
let canvasManager: CanvasManager = new CanvasManager();
const socketManager: ClientSocketManager = new ClientSocketManager();
socketManager.listen(stopGame, updateRoomCode);
let mouseEnabled = true;
let isMousePressed = false;
const storage: SessionStorage = new SessionStorage();
const router: Router = new Router(
    startGame,
    storage,
    socketManager.sendUsername.bind(socketManager),
    socketManager.sendResetGame.bind(socketManager) // Pass the reset function
);
// endregion

// region keyboard listeners / handlers
const handleKeyPress = (event: KeyboardEvent) => {
    if (event.key === " ") {
        socketManager.sendShootUpdate(true);
    } else {
        socketManager.sendKeyPressed(event.key);
    }
}

const handleKeyUnpress = (event: KeyboardEvent) => {
    if (event.key === " ") {
        socketManager.sendShootUpdate(false);
    } else {
        socketManager.sendKeyReleased(event.key);
    }
}

window.addEventListener("keydown", handleKeyPress);
window.addEventListener("keyup", handleKeyUnpress);
// endregion

// region Mouse listeners / handlers
const moveMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    socketManager.sendMouseUpdate(event);
}

const clickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.button === 0 && !isMousePressed) {
        isMousePressed = true;
        socketManager.sendMouseUpdate(event, true);
    }
    if (event.button === 2) {
        socketManager.sendShootUpdate(true);
        socketManager.sendMouseUpdate(event);
    }
}

const unclickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.button === 0 && isMousePressed) {
        isMousePressed = false;
        socketManager.sendMouseUpdate(event, false);
    }

    if (event.button === 2) {
        socketManager.sendShootUpdate(false);
    }
}

function initMouseListeners() {
    if (!canvasManager) return;
    const canvas = canvasManager.gameCanvas;
    canvas.addEventListener("mousemove", moveMouse);
    canvas.addEventListener("mousedown", clickMouse);
    canvas.addEventListener("mouseup", unclickMouse);
    canvas.addEventListener("contextmenu", (event) => {  // prevent the opening of a menu when right-clicking
        event.preventDefault();
    });
}

// endregion

// region Game management
function startGame() {
    canvasManager.refreshContexts();

    if (!canvasManager.gameCanvas) {
        console.error("Canvas not found! Retrying...");
        setTimeout(startGame, 50);
        return;
    }

    socketManager.canvasManager = canvasManager;
    initMouseListeners();
    initBackground(canvasManager.gameContext, TextureMap);

    const code = storage.getRoomCode();
    if (code) {
        socketManager.sendJoinRoom(code);
        router.loadRoomCode(code);
    }
}

function restartGame() {
    router.navigate("game");
}

function stopGame() {
    router.gameOver(restartGame);
}

function updateRoomCode(code: string) {
    storage.setRoomCode(code);
    router.loadRoomCode(code);
}

// endregion

// region OldRouter

document.querySelector("#gameItem")!
    .addEventListener("click", () => router.navigate("game"));

document.querySelector("#login")!
    .addEventListener("click", () => router.navigate("login"));

document.querySelector("#highscore")!
    .addEventListener("click", () => router.navigate("highscore"));

document.querySelector("#credits")!
    .addEventListener("click", () => router.navigate("credits"));

document.querySelector("#logout")!
    .addEventListener("click", () => router.logout());

loadAssets().then(() => {
    router.init();
});
// endregion