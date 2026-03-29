import {loadAssets, TextureMap} from "./TextureMap.ts";
import {initBackground} from "./backgroundManager.ts";
import {CanvasManager} from "./CanvasManager.ts";
import {ClientSocketManager} from "./ClientSocketManager.ts";
import {SessionStorage} from "./SessionStorage.ts";
import Router from "./Router.ts";
import {InputManager} from "./InputManager.ts";

export const DEBUG = true;

// region Initialization
let canvasManager: CanvasManager = new CanvasManager();

const socketManager: ClientSocketManager = new ClientSocketManager();
socketManager.listen(stopGame, updateRoomCode);

const inputManager = new InputManager(socketManager);

const storage: SessionStorage = new SessionStorage();

const router: Router = new Router(
    startGame,
    storage,
    socketManager.sendUsername.bind(socketManager),
    socketManager.sendResetGame.bind(socketManager) // Pass the reset function
);

loadAssets().then(() => {
    router.init();
});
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
    initBackground(canvasManager.gameContext, TextureMap);
    inputManager.listen(canvasManager);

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