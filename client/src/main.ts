import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Router from "./router.ts"
import type PlayerData from "../../server/src/domain/PlayerData.ts";
import {canvasDimensions, serverHost, serverPort} from "../../common/constant.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import {Coordinates2D} from "../../common/types.ts";
import type Enemy from "../../server/src/domain/Enemy.ts";

// region Global variables
// server connection
const socket = io(`${serverHost}:${serverPort}`);
let id: number;

// player
const player = new Player("Player");

// mouse
let mouseEnabled = false;
let isMousePressed = false;



// New variables for canvas
let canvas: HTMLCanvasElement
let context: CanvasRenderingContext2D
let backgroundPattern: CanvasPattern | null = null;
// endregion

// region Websocket
socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event.status}`);
    id = event.id;
});

socket.on("game_update", ({players, ennemies, bullets}: {
    players: PlayerData[],
    ennemies: Enemy[],
    bullets: Projectile[]
}) => {
    if (!context) return;
    draw(players, ennemies, bullets);
    updatePlayerPosition(players);
})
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
    if (event.buttons === 1 && !isMousePressed) {
        isMousePressed = true;
        emitMouseUpdate(event);
    }
}

const unclickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.buttons === 0 && isMousePressed) {
        isMousePressed = false;
        socket.emit("mouse_update");
    }
}

function initMouseListeners() {
    canvas.addEventListener("mouseenter", enableMouse);
    canvas.addEventListener("mouseleave", disableMouse);
    canvas.addEventListener("mousemove", moveMouse);
    canvas.addEventListener("mousedown", clickMouse);
    canvas.addEventListener("mouseup", unclickMouse);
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
    if (!players.some((p) => p.id == id)) return;
    const playerData = players.find((p) => p.id == id)!;
    player.position = new Coordinates2D(playerData.position.x, playerData.position.y);
}

function draw(players: PlayerData[], ennemies: Enemy[], bullets: Projectile[]) {
    renderBackground();
    drawPlayers(players);
    drawEnnemies(ennemies);
    drawBullets(bullets);
}

function drawPlayers(players: PlayerData[]) {
    players.forEach((p: PlayerData) => {
        const texture = TextureMap.get("player")!;
        context.drawImage(texture, p.position.x, p.position.y);
    });
}

function drawEnnemies(ennemies: Enemy[]) {
    // TODO: implement drawEnnemies
    return;
}

function drawBullets(bullets: Projectile[]) {
    bullets.forEach((b: Projectile) => {
        const texture = TextureMap.get("bullet")!;
        context.drawImage(texture, b.position.x, b.position.y);
    });
}

function renderBackground() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    if (backgroundPattern) {
        context.fillStyle = backgroundPattern;
        context.fillRect(0, 0, canvas.width, canvas.height);
    }
}

function initBackground() {
    const background = TextureMap.get("background")!;
    backgroundPattern = context.createPattern(background, "repeat-x");
}

// endregion

// region Test display
function startGame() {
    Router.mainElement.innerHTML = `<canvas class="gameCanvas" 
        width=${canvasDimensions.width} 
        height=${canvasDimensions.height}></canvas>`
    canvas = document.querySelector(".gameCanvas")!
    context = canvas.getContext("2d")!
    initBackground()
    initMouseListeners()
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

loadAssets().then(() => {
    Router.navigate("game")
    console.log("Assets loaded");
})
// endregion