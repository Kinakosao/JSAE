import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Router from "./router.ts"
import type PlayerData from "../../server/src/domain/PlayerData.ts";
import {canvasDimensions, gameSpeed, playerDimensions, serverHost, serverPort} from "../../common/constant.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import {type Coordinates} from "../../common/types.ts";

// region Global variables
// server connection
const socket = io(`${serverHost}:${serverPort}`);

// player
const player = new Player("Player");
let id: number;

// keyboard
let keyboardKeys = new Map<string, boolean>();
keyboardKeys.set("ArrowUp", false);
keyboardKeys.set("ArrowDown", false);
keyboardKeys.set("ArrowLeft", false);
keyboardKeys.set("ArrowRight", false);
keyboardKeys.set(" ", false);
const movementKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

// mouse
keyboardKeys.set("M1", false);
let lastCursorVector: Coordinates = {x: 0, y: 0};
let mouseClickedInsideCanvas = false;
let mouseEnabled = false;

// New variables for canvas
let canvas: HTMLCanvasElement
let context: CanvasRenderingContext2D
let backgroundPattern: CanvasPattern | null = null;
// endregion

// region Websocket
socket.on("connection_status", (event) => {
    id = event.id;
});

socket.on("game_update", ({players, bullets}: { players: PlayerData[], bullets: Projectile[] }) => {
    if (!context) return;
    draw(players, bullets);
    updateThisPlayerCoordinates(players);
})
// endregion

// region mouse listeners / handlers
const handleCursorPosition = (event: MouseEvent) => {
    const vector = getNormalizedCursorPosition(event);
    if (MouseIsOutsideCanvas(event, canvas.getBoundingClientRect())) {
        lastCursorVector = {x: 0, y: 0};
        socket.emit("disable_mouse", true);
        mouseEnabled = false;
        return;
    }
    socket.emit("mouse_position", {vector: vector, isMoving: keyboardKeys.get("M1"), lastVector: lastCursorVector});
    if (keyboardKeys.get("M1")) {
        lastCursorVector = vector;
    }
}

const handleMousePress = (event: MouseEvent) => {
    if (MouseIsOutsideCanvas(event, canvas.getBoundingClientRect())) {
        return;
    } else if (mouseEnabled) {
        const currentVector = getNormalizedCursorPosition(event);
        keyboardKeys.set("M1", true);
        socket.emit("mouse_press", currentVector);
        lastCursorVector = currentVector;
        mouseClickedInsideCanvas = true;
    } else
        mouseEnabled = true;
}

const handleMouseUnpress = (event: MouseEvent) => {
    keyboardKeys.set("M1", false);
    if (!mouseClickedInsideCanvas) return;
    socket.emit("mouse_unpress", getNormalizedCursorPosition(event));
}
// endregion

// region keyboard listeners / handlers
const handleKeyPress = (event: KeyboardEvent) => {
    if (!keyboardKeys.has(event.key)) return;
    if (isPressed(event.key)) return;
    if (movementKeys.includes(event.key)) {
        socket.emit("key_update", player.direction);
    } else if (event.key === " ") {
        socket.emit("shoot_update", player.shoots);
    }
}

const handleKeyUnpress = (event: KeyboardEvent) => {
    if (!keyboardKeys.has((event.key))) return;
    if (isNotPressed(event.key)) return;
    if (movementKeys.includes(event.key)) {
        socket.emit("key_update", player.direction);
    }else if (event.key === " ") {
        socket.emit("shoot_update", player.shoots);
    }
}

window.addEventListener("keydown", handleKeyPress);
window.addEventListener("keyup", handleKeyUnpress);
// endregion

// region Helper functions
function updateThisPlayerCoordinates(players: PlayerData[]) {
    const thisPlayer = players.find((p: PlayerData) => p.id == id)!;
    player.position.x = thisPlayer.position.x;
    player.position.y = thisPlayer.position.y;
}

function getNormalizedCursorPosition(event: MouseEvent) {
    const canvasRect = canvas.getBoundingClientRect();
    const playerCenter = {
        x: player.position.x + playerDimensions.width / 2,
        y: player.position.y + playerDimensions.height / 2
    };
    const xComponent = (event.clientX - canvasRect.left) - playerCenter.x;
    const yComponent = (event.clientY - canvasRect.top) - playerCenter.y;
    const norm = Math.sqrt(xComponent * xComponent + yComponent * yComponent);
    if (norm < gameSpeed) return {x: 0, y: 0};
    return {x: xComponent / norm, y: yComponent / norm};
}

function MouseIsOutsideCanvas(event: MouseEvent, canvasRect: DOMRect): boolean {
    return event.clientX < canvasRect.left ||
        event.clientX > canvasRect.right ||
        event.clientY < canvasRect.top ||
        event.clientY > canvasRect.bottom;
}

function draw(players: PlayerData[], bullets: Projectile[]) {
    renderBackground();

    players.forEach((p: PlayerData) => {
        const texture = TextureMap.get("player")!;
        context.drawImage(texture, p.position.x, p.position.y);
    });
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
    if (weight.h === 0 && weight.v === 0) {
        if (key === " ") {
            player.shoots = true;
            keyboardKeys.set(key, true);
            return false
        }
        return true;
    }

    player.direction.x += weight.h;
    player.direction.y += weight.v;
    keyboardKeys.set(key, true);
    return false;
}

function isNotPressed(key: string): boolean {
    if (keyboardKeys.get(key) === false) return true;
    const weight = computeWeight(key);

    if (weight.h === 0 && weight.v === 0) {
        if (key === " ") {
            player.shoots = false;
            keyboardKeys.set(key, false);
            return false
        }
        return true;
    }
    player.direction.x -= weight.h;
    player.direction.y -= weight.v;
    keyboardKeys.set(key, false);
    return false;
}

function computeWeight(key: string) {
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
    return {h: horizontal, v: vertical};
}

// endregion

// region Test display
function startGame() {
    Router.mainElement.innerHTML = `<canvas class="gameCanvas" 
        width=${canvasDimensions.width} 
        height=${canvasDimensions.height}></canvas>`

    canvas = document.querySelector(".gameCanvas")!
    context = canvas.getContext("2d")!

    canvas.addEventListener("mousemove", handleCursorPosition);
    canvas.addEventListener("mousedown", handleMousePress);
    canvas.addEventListener("mouseup", handleMouseUnpress);

    const background = TextureMap.get("background")!;
    if (background) {
        backgroundPattern = context.createPattern(background, "repeat-x");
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

loadAssets().then(() => {
    Router.navigate("game")
    console.log("Assets loaded");
})
// endregion