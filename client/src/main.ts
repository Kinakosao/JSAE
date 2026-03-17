import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Router from "./router.ts"
import type PlayerData from "../../server/src/domain/PlayerData.ts";
import {canvasDimensions, gameSpeed, serverHost, serverPort} from "../../common/constant.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import {Coordinates2D, Vector} from "../../common/types.ts";
import type Enemy from "../../server/src/domain/Enemy.ts";

// region Global variables
// server connection
const socket = io(`${serverHost}:${serverPort}`);
let id: number;

// player
const player = new Player("Player");

// mouse
let mouseEnabled = false;
let lastMouseVector = new Vector(0, 0);
let isMousePressed = false;

// keyboard
let keyboardKeys = new Map<string, boolean>();
keyboardKeys.set("ArrowUp", false);
keyboardKeys.set("ArrowDown", false);
keyboardKeys.set("ArrowLeft", false);
keyboardKeys.set("ArrowRight", false);
keyboardKeys.set(" ", false);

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

socket.on("game_update", ({players, ennemies, bullets}: {players: PlayerData[], ennemies: Enemy[], bullets: Projectile[]}) => {
    if (!context) return;
    draw(players, ennemies, bullets);
    updatePlayerPosition(players);
})
// endregion

// region keyboard listeners / handlers
const handleKeyPress = (event: KeyboardEvent) => {
    if (!keyboardKeys.has(event.key)) return;
    if (isPressed(event.key)) return;
    if (event.key === " ") {
        socket.emit("shoot_update", true);
    } else {
        socket.emit("key_update", player.direction);
    }
}

const handleKeyUnpress = (event: KeyboardEvent) => {
    if (!keyboardKeys.has((event.key))) return;
    if (isNotPressed(event.key)) return;
    if (event.key === " ") {
        socket.emit("shoot_update", false);
    }else {
        socket.emit("key_update", player.direction);
    }
}

window.addEventListener("keydown", handleKeyPress);
window.addEventListener("keyup", handleKeyUnpress);
// endregion

// region Mouse listeners / handlers
const enableMouse = () => {
    mouseEnabled = true;
    lastMouseVector = new Vector(0, 0);
}

const disableMouse = () => {
    mouseEnabled = false;
    lastMouseVector = new Vector(0, 0);
}

const moveMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    const mouseVector = getMouseVector(event);
    console.log(mouseVector);
    if (isMousePressed) {
        player.direction.remove(lastMouseVector);
        player.direction.add(mouseVector);
        socket.emit("mouse_update", player.direction);
    }
    lastMouseVector = mouseVector;
}

const clickMouse = () => {
    if (!mouseEnabled) return;
    isMousePressed = true;
}

const unclickMouse = () => {
    if (!mouseEnabled) return;
    isMousePressed = false;
}

// region Helper functions
function updatePlayerPosition(players: PlayerData[]){
    if (!players.some((p) => p.id === id)) return;
    const playerData = players.find((p) => p.id === id)!;
    player.position = new Coordinates2D(playerData.position.x, playerData.position.y);
}

function getMouseVector(event: MouseEvent): Vector {
    const playerCenter = player.getCenter();
    const x = event.clientX - playerCenter.x;
    const y = event.clientY - playerCenter.y;
    return new Vector(x, y).normalize().multiply(gameSpeed);
}

function draw(players: PlayerData[], ennemies:Enemy[], bullets: Projectile[]) {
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

function isPressed(key: string): boolean {
    if (keyboardKeys.get(key) === true) return true;

    const weight = computeWeight(key);
    if (weight.getNorm() === 0) {
        if (key === " "){
            player.shoots = true;
            keyboardKeys.set(key, true);
            return false
        }
        return true;
    }

    player.direction.add(weight.multiply(gameSpeed));
    keyboardKeys.set(key, true);
    return false;
}

function isNotPressed(key: string): boolean {
    if (keyboardKeys.get(key) === false) return true;
    const weight = computeWeight(key);

    if (weight.getNorm() === 0) {
        if (key === " "){
            player.shoots = false;
            keyboardKeys.set(key, false);
            return false
        }
        return true;
    }
    player.direction.remove(weight.multiply(gameSpeed));
    keyboardKeys.set(key, false);
    return false;
}

function computeWeight(key: string){
    let horizontal = 0;
    let vertical = 0;

    if (key === "ArrowUp") {
        vertical = -1;
    } else if (key === "ArrowDown") {
        vertical = 1;
    } else if (key === "ArrowLeft") {
        horizontal = -1;
    } else if (key === "ArrowRight") {
        horizontal = 1;
    }
    return new Vector(horizontal, vertical);
}

function initBackground() {
    const background = TextureMap.get("background")!;
    backgroundPattern = context.createPattern(background, "repeat-x");
}

function initMouseListeners() {
    canvas.addEventListener("mouseenter", enableMouse);
    canvas.addEventListener("mouseleave", disableMouse);
    canvas.addEventListener("mousemove", moveMouse);
    canvas.addEventListener("mousedown", clickMouse);
    canvas.addEventListener("mouseup", unclickMouse);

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