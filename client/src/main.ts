import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Router from "./router.ts"
import type PlayerData from "../../server/src/domain/PlayerData.ts";
import {canvasDimensions, serverHost, serverPort} from "../../common/constant.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import type Enemy from "../../server/src/domain/Enemy.ts";
import {Coordinates2D, GameEntities} from "../../common/types.ts";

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
let backgroundPatternS: CanvasPattern | null = null;
let backgroundPatternM: CanvasPattern | null = null;
let backgroundPatternC: CanvasPattern | null = null;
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
    if(event.button === 2){
        socket.emit("shoot_update",true);
    }
}

const unclickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.button === 0 && isMousePressed) {
        isMousePressed = false;
        socket.emit("mouse_update");
    }

    if(event.button === 2){
        socket.emit("shoot_update",false);
    }
}

function initMouseListeners() {
    canvas.addEventListener("mouseenter", enableMouse);
    canvas.addEventListener("mouseleave", disableMouse);
    canvas.addEventListener("mousemove", moveMouse);
    canvas.addEventListener("mousedown", clickMouse);
    canvas.addEventListener("mouseup", unclickMouse);
    canvas.addEventListener("contextmenu", (event) =>{  // éviter d'ouvir un menu quand on click droit
        event.preventDefault();
    });
}

// endregion

// region Helper functions
function initBackground() {
    const backgroundS = TextureMap.get("backgroundS")!;
    const backgroundM = TextureMap.get("backgroundM")!;
    const backgroundC = TextureMap.get("backgroundC")!;
    if (backgroundS) {
        backgroundPatternS = context.createPattern(backgroundS, "repeat-x");
    }
    if (backgroundM) {
        backgroundPatternM = context.createPattern(backgroundM, "repeat-x");
    }
    if (backgroundC) {
        backgroundPatternC = context.createPattern(backgroundC, "repeat-x");
    }
}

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
    renderBackground();
    drawPlayers(gameEntities.getPlayers());
    drawEnnemies(gameEntities.getEnemies());
    drawBullets(gameEntities.getBullets());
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

let backgroundOffset = 0;
const scrollSpeed = 3;

function renderBackground() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (backgroundPatternS && backgroundPatternM && backgroundPatternC) {
        context.save();

        const offsetS = backgroundOffset % 1500;
        const offsetM = (backgroundOffset * 0.5) % 1500;
        const offsetC = (backgroundOffset * 0.2) % 1500;

        context.translate(-offsetC, 0);
        context.fillStyle = backgroundPatternC;
        context.fillRect(0, 0, 1500 + canvas.width, canvas.height);

        context.restore();
        context.save();

        context.translate(-offsetM, 0);
        context.fillStyle = backgroundPatternM;
        context.fillRect(0, 0, 1500 + canvas.width, canvas.height);

        context.restore();
        25
        context.save();

        context.translate(-offsetS, 0);
        context.fillStyle = backgroundPatternS;
        context.fillRect(0, 0, 1500 + canvas.width, canvas.height);

        context.restore();

        backgroundOffset += scrollSpeed;
    }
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
    initBackground();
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