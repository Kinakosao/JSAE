import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Router from "./router.ts"
import PlayerData from "../../server/src/domain/PlayerData.ts";
import {canvasDimensions, serverHost, serverPort} from "../../common/constant.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import type Enemy from "../../server/src/domain/Enemy.ts";
import {Coordinates2D, GameEntities} from "../../common/types.ts";
import {initBackground} from "./background.ts";
import {renderBackground} from "./background.ts";

// region Global variables
// server connection
const socket = io(`${serverHost}:${serverPort}`);
let playerId: number;
let roomCode: string;

// player
const player = new Player("Player");

// mouse
let mouseEnabled = false;
let isMousePressed = false;


// New variables for canvas
let canvas: HTMLCanvasElement;
let context: CanvasRenderingContext2D;

// endregion

// region Websocket
socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event.status}`);
    console.log(`Player ID : ${event.playerId}`);
    console.log(`Room code : ${event.roomCode}`);
    playerId = event.playerId;
    roomCode = event.roomCode;
    drawRoomCode();
});

socket.on("game_update", (gameEntities: GameEntities) => {
    if (!context) return;

    const entities = new GameEntities(gameEntities);
    draw(entities);
    updatePlayerPosition(entities.getPlayers());
});

socket.on("GameOver", () => {
    stopGame();
});
// endregion

// region keyboard listeners / handlers
const handleKeyPress = (event: KeyboardEvent) => {
    if (event.key === " ") {
        socket.emit("shoot_update", true);
    } else {
        socket.emit("key_update", {key: event.key, value: true});
    }
}

const handleKeyUnpress = (event: KeyboardEvent) => {
    if (event.key === " ") {
        socket.emit("shoot_update", false);
    } else {
        socket.emit("key_update", {key: event.key, value: false});
    }
}

window.addEventListener("keydown", handleKeyPress);
window.addEventListener("keyup", handleKeyUnpress);
// endregion

// region Mouse listeners / handlers
const enableMouse = () => {
    mouseEnabled = true;
}

const disableMouse = () => {
    mouseEnabled = false;
}

const moveMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (isMousePressed) {
        emitMouseUpdate(event);
    }
}

const clickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.button === 0 && !isMousePressed) {
        isMousePressed = true;
        emitMouseUpdate(event);
    }
    if (event.button === 2) {
        socket.emit("shoot_update", true);
    }
}

const unclickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.button === 0 && isMousePressed) {
        isMousePressed = false;
        socket.emit("mouse_update");
    }

    if (event.button === 2) {
        socket.emit("shoot_update", false);
    }
}

function initMouseListeners() {
    canvas.addEventListener("mouseenter", enableMouse);
    canvas.addEventListener("mouseleave", disableMouse);
    canvas.addEventListener("mousemove", moveMouse);
    canvas.addEventListener("mousedown", clickMouse);
    canvas.addEventListener("mouseup", unclickMouse);
    canvas.addEventListener("contextmenu", (event) => {  // prevent the opening of a menu when right-clicking
        event.preventDefault();
    });
}

// endregion

// region Helper functions


function emitMouseUpdate(event: MouseEvent) {
    const target = getMousePositionInCanvas(event)
    socket.emit("mouse_update", target);
}

function getMousePositionInCanvas(event: MouseEvent): Coordinates2D {
    const rect = canvas.getBoundingClientRect();
    return new Coordinates2D(
        event.clientX - rect.left,
        event.clientY - rect.top
    );
}

function updatePlayerPosition(players: PlayerData[]) {
    if (!players.some((p) => p.id == playerId)) return;
    const playerData = players.find((p) => p.id == playerId)!;
    player.position = new Coordinates2D(playerData.position.x, playerData.position.y);
}

function draw(gameEntities: GameEntities) {
    renderBackground(context, canvas);
    drawPlayers(gameEntities.getPlayers());
    drawEnnemies(gameEntities.getEnemies());
    drawBullets(gameEntities.getBullets());
    drawLife(gameEntities);
}

function drawPlayers(players: PlayerData[]) {
    players.forEach((p: PlayerData) => {
        const texture = TextureMap.get("player")!;
        context.drawImage(texture, p.position.x, p.position.y);
    });
}

function drawEnnemies(enemies: Enemy[]) {
    enemies.forEach((e: Enemy) => {
        const texture = TextureMap.get(e.texture)!;
        context.drawImage(texture, e.position.x, e.position.y)
    });
}

function drawBullets(bullets: Projectile[]) {
    bullets.forEach((b: Projectile) => {
        const texture = TextureMap.get("bullet")!;
        context.drawImage(texture, b.position.x, b.position.y);
    });
}

function drawRoomCode() {
    const code = document.querySelector("#code")!;
    code.innerHTML = `<p>Salle : ${roomCode}</p>`
}

function drawLife(gameEntities: GameEntities) {
    const lifeFullTexture = TextureMap.get("lifeFull")!;
    const lifeEmptyTexture = TextureMap.get("lifeEmpty")!;
    let j = 0;
    gameEntities.getPlayers().forEach((p: PlayerData) => {
        for (let i = 0; i < PlayerData.BASE_HEALTH; i++) {

            if(i < p.health) {
                context.drawImage(lifeFullTexture, 200*(j+1)  - (PlayerData.BASE_HEALTH - i) * 50, 10);  
            } else {
                context.drawImage(lifeEmptyTexture, 200*(j+1) - (PlayerData.BASE_HEALTH - i) * 50, 10);
            }
        }
            j++;
    });

}


// endregion

// region Test display
function startGame() {
    Router.mainElement.innerHTML = `<canvas class="gameCanvas" 
        width=${canvasDimensions.width} 
        height=${canvasDimensions.height}></canvas>`
    canvas = document.querySelector(".gameCanvas")!
    context = canvas.getContext("2d")!
    initMouseListeners()
    context = canvas.getContext("2d")!
    initBackground(context, TextureMap);
    const code = Router.getRoomCode();
    if(code){
        socket.emit("join_room", code);
    }else{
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

document.querySelector("#game")!
    .addEventListener("click", () => Router.navigate("game"))

document.querySelector("#login")!
    .addEventListener("click", () => Router.navigate("login"))

document.querySelector("#highscore")!
    .addEventListener("click", () => Router.navigate("highscore"))

document.querySelector("#credits")!
    .addEventListener("click", () => Router.navigate("credits"))

document.querySelector("#logout")!
    .addEventListener("click", () => Router.logout())

loadAssets().then(() => {
    Router.init();
});

function stopGame() {
    Router.mainElement.innerHTML = `
        <div class="game-over-container">
        <h1>PARTIE TERMINÉE</h1>
        <p>Veux-tu recommencer ?</p>
        <button id="restart-btn" class="restart-button">RECOMMENCER</button>
        </div>
        `;
    const restartBtn = document.querySelector("#restart-btn");
    if (restartBtn) {
        restartBtn.addEventListener("click", () => {
            socket.emit("restart");
            startGame();
        });
    }
}

// endregion