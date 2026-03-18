import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Router from "./router.ts"
import type PlayerData from "../../server/src/domain/PlayerData.ts";
import {canvasDimensions, gameSpeed, serverHost, serverPort} from "../../common/constant.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import {Vector} from "../../common/types.ts";
import type Ennemy from "../../server/src/domain/Ennemy.ts";

// region Global variables
// server connection
const socket = io(`${serverHost}:${serverPort}`);

// player
const player = new Player("Player");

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
let backgroundPatternS: CanvasPattern | null = null;
let backgroundPatternM: CanvasPattern | null = null;
let backgroundPatternC: CanvasPattern | null = null;
// endregion

// region Websocket
socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event.status}`);
});

socket.on("game_update", ({players, ennemies, bullets}: {players: PlayerData[], ennemies: Ennemy[], bullets: Projectile[]}) => {
    if (!context) return;
    draw(players, ennemies, bullets);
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

// region Helper functions
function draw(players: PlayerData[], ennemies:Ennemy[], bullets: Projectile[]) {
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

function drawEnnemies(ennemies: Ennemy[]) {
    // TODO: implement drawEnnemies
    return;
}

function drawBullets(bullets: Projectile[]) {
    bullets.forEach((b: Projectile) => {
        const texture = TextureMap.get("bullet")!;
        context.drawImage(texture, b.position.x, b.position.y);
    });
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
// endregion

// region Test display
function startGame() {
    Router.mainElement.innerHTML = `<canvas class="gameCanvas" 
        width=${canvasDimensions.width} 
        height=${canvasDimensions.height}></canvas>`

    canvas = document.querySelector(".gameCanvas")!
            context = canvas.getContext("2d")!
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