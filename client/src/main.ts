import {loadAssets, TextureMap} from "./TextureMap.ts";
import {initBackground} from "./backgroundManager.ts";
import {CanvasManager} from "./CanvasManager.ts";
import {ClientSocketManager} from "./ClientSocketManager.ts";
import {SessionStorage} from "./SessionStorage.ts";
import Router from "./Router.ts";
import {InputManager} from "./InputManager.ts";

export const DEBUG = true;

let canvasManager: CanvasManager = new CanvasManager();

const socketManager: ClientSocketManager = new ClientSocketManager();
socketManager.listen(stopGame, updateRoomCode);

const inputManager = new InputManager(socketManager);

const storage: SessionStorage = new SessionStorage();

const router: Router = new Router(
    startGame,
    storage,
    socketManager.sendUsername.bind(socketManager),
    restartGame
);

loadAssets().then(() => {
    router.init();
});

function startGame() {
    canvasManager.refreshContexts();

    try {
        if (!canvasManager.gameCanvas) {
            throw new Error("not found");
        }
    } catch (e) {
        setTimeout(startGame, 50);
        return;
    }

    socketManager.canvasManager = canvasManager;
    initBackground(canvasManager.gameContext, TextureMap);
    inputManager.listen(canvasManager);

    const code = storage.getRoomCode();
    if (code) {
        socketManager.sendJoinRoom(code); // 1. Rejoindre
        socketManager.sendResetGame();    // 2. Reset une fois dans la salle
        router.loadRoomCode(code);
    } else {
        console.warn("Aucun code de salle trouvé dans le SessionStorage");
        router.navigate("login"); // Redirection si perdu
    }
}

function restartGame() {
    startGame();
}

function stopGame() {
    router.gameOver(socketManager.kills);
}

function updateRoomCode(code: string) {
    storage.setRoomCode(code);
    router.loadRoomCode(code);
}