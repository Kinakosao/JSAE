import {loadAssets, TextureMap} from "./TextureMap.ts";
import {initBackground} from "./backgroundManager.ts";
import {CanvasManager} from "./CanvasManager.ts";
import {ClientSocketManager} from "./ClientSocketManager.ts";
import {SessionStorage} from "./SessionStorage.ts";
import Router from "./Router.ts";
import {InputManager} from "./InputManager.ts";

export const DEBUG = false;

let canvasManager: CanvasManager = new CanvasManager();

const socketManager: ClientSocketManager = new ClientSocketManager();
socketManager.listen(gameOver, updateRoomCode);

const inputManager = new InputManager(socketManager);

const storage: SessionStorage = new SessionStorage();

const router: Router = new Router(
    startGame,
    stopGame,
    storage,
    socketManager
);

loadAssets().then(() => {
    router.init();
});

/**
 * Initializes and starts the game by setting up required components such as the canvas, input manager, and socket connections.
 * If the game canvas is not initialized, the method will retry after a short delay.
 */
function startGame(): void {
    initCanvas().then(() => {
        socketManager.canvasManager = canvasManager;
        initBackground(canvasManager.gameContext, TextureMap);
        inputManager.listen(canvasManager);

        initRoomCode();
    });
}

/**
 * Initializes the canvas and refreshes the contexts.
 * If the canvas is not found after a short delay, the method will retry.
 */
async function initCanvas(): Promise<void> {
    await sleep(50);    // initial delay to make sure the canvas is loaded
    canvasManager.refreshContexts();

    try {   // if the first delay is not enough, try again
        if (!canvasManager.gameCanvas) {
            throw new Error("not found");
        }
    } catch (e) {
        setTimeout(initCanvas, 50);
        return;
    }
}

/**
 * Initializes the room code and sends the player's username and start game messages to the server.
 * If no room code is found in the SessionStorage, the method will redirect to the login page.
 */
async function initRoomCode() {
    const code = storage.getRoomCode();
    const pseudo = storage.getPseudo();

    if (code && pseudo) {
        socketManager.sendJoinRoom(code);
        socketManager.sendUsername(pseudo);
        socketManager.sendResetGame();
        router.loadRoomCode(code);
    } else if (code) {
        console.warn("Username missing in session storage. Redirecting to login page.");
        router.navigate("login"); // Redirection si perdu
    } else {
        console.warn("No room code found in session storage, retrieving by call");
        await socketManager.getRoomCode().then((code: string) => {
            storage.setRoomCode(code);
            router.loadRoomCode(code);
        }).then(() => initRoomCode());
    }
}

/**
 * Stop the game without a game over screen.
 */
function stopGame() {
    socketManager.sendStopGame();
}

function gameOver() {
    router.gameOver(
        socketManager.kills,
        socketManager.totalTimeSec
    );
}

/**
 * Update the room code and load the new room.
 * @param code the new room code.
 */
function updateRoomCode(code: string) {
    storage.setRoomCode(code);
    router.loadRoomCode(code);
}

/**
 * Suspends the execution of the program for a specified duration.
 * @param {number} ms - The duration of the delay in milliseconds.
 * @returns {Promise<void>} A Promise that resolves after the specified duration.
 */
const sleep = (ms: number): Promise<void> => {
    return new Promise(resolve => setTimeout(resolve, ms));
};