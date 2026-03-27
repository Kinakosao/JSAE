import Router from "./router.ts"
import {gameViewDimensions, uiDimensions} from "../../common/constant.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import {initBackground} from "./background.ts";
import {CanvasManager} from "./CanvasManager.ts";
import {ClientSocketManager} from "./ClientSocketManager.ts";

export const DEBUG = true;

// region Global variables
let canvasManager: CanvasManager | undefined;
const socketManager: ClientSocketManager = new ClientSocketManager();
socketManager.listen(stopGame);
let mouseEnabled = true;
let isMousePressed = false;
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
    const canvas = canvasManager.canvas;
    canvas.addEventListener("mousemove", moveMouse);
    canvas.addEventListener("mousedown", clickMouse);
    canvas.addEventListener("mouseup", unclickMouse);
    canvas.addEventListener("contextmenu", (event) => {  // prevent the opening of a menu when right-clicking
        event.preventDefault();
    });
}

// endregion

// region Test display
function startGame() {
    Router.mainElement.innerHTML = `
        <canvas id="game" 
            width=${gameViewDimensions.width} 
            height=${gameViewDimensions.height}></canvas>
        <canvas id="ui" 
            width=${uiDimensions.width} 
            height=${uiDimensions.height}></canvas>
    `;

    const canvas:HTMLCanvasElement = document.querySelector("#game")!;
    const context = canvas.getContext("2d")!;
    const ui: HTMLCanvasElement = document.querySelector("#ui")!;
    const contextUI = ui.getContext("2d")!;

    canvasManager = new CanvasManager(context, canvas, contextUI, ui);
    socketManager.canvasManager = canvasManager;
    canvasManager.drawRoomCode(socketManager.roomCode);

    initMouseListeners();
    initBackground(context, TextureMap);

    const code = Router.getRoomCode();
    if (code) {
        socketManager.sendJoinRoom(code);
    } else {
        Router.navigate("logout");
    }
}

// endregion

// region Router
Router.mainElement = document.querySelector("#main")!

Router.routes = {
    game: startGame,
    login: "/sub-html/login.html",
    highscore: "/sub-html/highscore.html",
    credits: "/sub-html/credits.html"
}

document.querySelector("#gameItem")!
    .addEventListener("click", () => Router.navigate("game"))

document.querySelector("#login")!
    .addEventListener("click", () => Router.navigate("login", socketManager.sendUsername.bind(socketManager)))

document.querySelector("#highscore")!
    .addEventListener("click", () => Router.navigate("highscore"))

document.querySelector("#credits")!
    .addEventListener("click", () => Router.navigate("credits"))

document.querySelector("#logout")!
    .addEventListener("click", () => Router.logout(socketManager.sendUsername.bind(socketManager)))

loadAssets().then(() => {
    Router.init(socketManager.sendUsername.bind(socketManager));
});

function stopGame() {
    Router.mainElement.innerHTML = `
        <div class="game-over-container">
        <h1>partie terminée</h1>
        <p>Veux-tu recommencer ?</p>
        <button id="restart-btn" class="restart-button">recommencer</button>
        </div>
        `;
    const restartBtn = document.querySelector("#restart-btn");
    if (restartBtn) {
        restartBtn.addEventListener("click", () => {
            socketManager.sendResetGame();
            startGame();
        });
    }
}

// endregion