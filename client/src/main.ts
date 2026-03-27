import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Router from "./router.ts"
import PlayerData from "../../server/src/domain/PlayerData.ts";
import {gameViewDimensions, serverHost, serverPort, uiDimensions} from "../../common/constant.ts";
import type Projectile from "../../server/src/domain/Projectile.ts";
import {loadAssets, TextureMap} from "./TextureMap.ts";
import type Enemy from "../../server/src/domain/Enemy.ts";
import {Coordinates2D, GameEntities} from "../../common/types.ts";
import {initBackground, renderBackground} from "./background.ts";
import type Hitbox from "../../server/src/domain/Hitbox.ts";
import type Bonus from "../../server/src/domain/bonus/Bonus.ts";
import type {Cursor} from "../../server/src/domain/Cursor.ts";

const DEBUG = true;

// region Global variables
// server connection
const socket = io(`${serverHost}:${serverPort}`);
let playerId: number;
let roomCode: string;

// player
const player = new Player("Player");

// mouse
let mouseEnabled = true;
let isMousePressed = false;


// New variables for canvas
let canvas: HTMLCanvasElement;
let context: CanvasRenderingContext2D;

let ui: HTMLCanvasElement;
let contextUI: CanvasRenderingContext2D;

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

socket.on("game_update", ({gameEntities, score}: { gameEntities: GameEntities, score: number }) => {
    if (!context) return;

    const entities = new GameEntities(gameEntities);
    draw(entities, score);
    updatePlayerPosition(entities.getPlayers());
});

socket.on("GameOver", () => {
    stopGame();
});

function sendUsername(username: string) {
    socket.emit("username", username);
}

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
const moveMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    emitMouseUpdate(event);
}

const clickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.button === 0 && !isMousePressed) {
        isMousePressed = true;
        emitMouseUpdate(event, true);
    }
    if (event.button === 2) {
        socket.emit("shoot_update", true);
        emitMouseUpdate(event);
    }
}

const unclickMouse = (event: MouseEvent) => {
    if (!mouseEnabled) return;
    if (event.button === 0 && isMousePressed) {
        isMousePressed = false;
        emitMouseUpdate(event, false);
    }

    if (event.button === 2) {
        socket.emit("shoot_update", false);
    }
}

function initMouseListeners() {
    canvas.addEventListener("mousemove", moveMouse);
    canvas.addEventListener("mousedown", clickMouse);
    canvas.addEventListener("mouseup", unclickMouse);
    canvas.addEventListener("contextmenu", (event) => {  // prevent the opening of a menu when right-clicking
        event.preventDefault();
    });
}

// endregion

// region Helper functions
function emitMouseUpdate(event: MouseEvent, follow?: boolean) {
    const target = getMousePositionInCanvas(event);
    if (follow !== undefined) {
        socket.emit("mouse_update", {target: target, follow: follow});
    } else
        socket.emit("mouse_update", {target: target});
}

function getMousePositionInCanvas(event: MouseEvent): Coordinates2D {
    const rect = canvas.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const x = mouseX * (canvas.width / rect.width);
    const y = mouseY * (canvas.height / rect.height);

    return new Coordinates2D(x, y);
}

function updatePlayerPosition(players: PlayerData[]) {
    if (!players.some((p) => p.id == playerId)) return;
    const playerData = players.find((p) => p.id == playerId)!;
    player.position = new Coordinates2D(playerData.position.x, playerData.position.y);
}

// region Drawing functions
function draw(gameEntities: GameEntities, score: number) {
    renderBackground(context, canvas);
    drawPlayers(gameEntities.getPlayers());
    drawEnnemies(gameEntities.getEnemies());
    drawBullets(gameEntities.getBullets());
    drawUI(gameEntities, score);
    drawBonus(gameEntities.getBonus());
    if (DEBUG) {
        drawHitBox(gameEntities)
        drawCursor(gameEntities.getCursor());
    }
}

function drawBonus(bonusList: Bonus[]) {
    context.fillStyle = "rgba(255, 255, 0, 0.5)";
    bonusList.forEach(b => {
        context.fillRect(b.position.x, b.position.y, b.dimensions.width, b.dimensions.height);
    });
}

function drawHitBox(gameEntities: GameEntities) {
    context.fillStyle = "rgba(0, 255, 0, 0.5)";
    gameEntities.getPlayers().forEach((p: PlayerData) => {
        const hitbox: Hitbox = p.hitbox;
        context.fillRect(hitbox.position.x, hitbox.position.y, hitbox.dimensions.width, hitbox.dimensions.height);
        context.fillStyle = "rgba(255, 255, 255, 0.3)";
        context.fillRect(p.position.x, p.position.y, 100, 100);
    })

    context.fillStyle = "rgba(255, 0, 0, 0.5)";
    gameEntities.getEnemies().forEach((e: Enemy) => {
        const hitbox: Hitbox = e.hitbox;
        context.fillRect(hitbox.position.x, hitbox.position.y, hitbox.dimensions.width, hitbox.dimensions.height);
    })

    context.fillStyle = "rgba(0, 0, 255, 0.5)";
    gameEntities.getBullets().forEach((b: Projectile) => {
        const hitbox: Hitbox = b.hitbox;
        context.fillRect(hitbox.position.x, hitbox.position.y, hitbox.dimensions.width, hitbox.dimensions.height);
    })
}

function drawPlayers(players: PlayerData[]) {
    players.forEach((p: PlayerData) => {
        const asset = TextureMap.get("player")!;

        const texture = asset.getTexture(p.look.direction) || asset.getDefault();

        if (texture) {
            context.drawImage(texture.image, p.position.x, p.position.y);
        } else {
            console.error(`No texture found for player direction: ${p.look.direction}`);
        }
    });
}

function drawEnnemies(enemies: Enemy[]) {
    enemies.forEach((e: Enemy) => {
        const asset = TextureMap.get(e.assetName);

        if (!asset) {
            console.error(`Missing Asset: "${e.assetName}"`);
            return;
        }

        const texture = asset.getTexture(e.texture) || asset.getDefault();

        if (texture) {
            context.drawImage(texture.image, e.position.x, e.position.y);
        } else {
            console.error(`Asset "${e.assetName}" has no textures at all.`);
        }
    });
}

function drawBullets(bullets: Projectile[]) {
    bullets.forEach((b: Projectile) => {
        const asset = TextureMap.get("bullet")!;
        context.drawImage(asset.getDefault().image, b.position.x, b.position.y);
    });
}

function drawRoomCode() {
    const code = document.querySelector("#code")!;
    code.innerHTML = `<p>Salle : ${roomCode}</p>`
}

function drawCursor(cursor: Cursor) {
    const x = cursor.position.x;
    const y = cursor.position.y;
    context.fillStyle = "green";
    context.fillRect(x, y, 10, 10);
}

function drawUI(gameEntities: GameEntities, score: number) {
    contextUI.clearRect(0, 0, ui.width, ui.height);

    drawPlayerUI(gameEntities);
    drawScore(score);
}

function drawPlayerUI(gameEntities: GameEntities) {
    contextUI.fillStyle = "white";
    contextUI.font = "24px 'starJedi'";
    const lifeFullImage = TextureMap.get("life_full")!.getDefault().image;
    const lifeEmptyImage = TextureMap.get("life_empty")!.getDefault().image;
    gameEntities.getPlayers().forEach((p: PlayerData, index: number) => {
        contextUI.fillText(`${p.username}`, 100 + index * 250, 20);
        for (let i = 0; i < PlayerData.BASE_HEALTH; i++) {
            if (i < p.health) {
                contextUI.drawImage(lifeFullImage, 250 * (index + 1) - (PlayerData.BASE_HEALTH - i) * 65, 30);
            } else {
                contextUI.drawImage(lifeEmptyImage, 250 * (index + 1) - (PlayerData.BASE_HEALTH - i) * 65, 30);
            }
        }
    });

}

function drawScore(score: number) {
    contextUI.fillStyle = "white";
    contextUI.font = "24px 'starJedi'";
    contextUI.fillText(`Score : ${score}`, 100, uiDimensions.height - 100);
}

// endregion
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

    canvas = document.querySelector("#game")!;
    context = canvas.getContext("2d")!;
    ui = document.querySelector("#ui")!;
    contextUI = ui.getContext("2d")!;

    canvas.tabIndex = 0;  // enable keyboard events
    canvas.focus();

    initMouseListeners();
    initBackground(context, TextureMap);

    const code = Router.getRoomCode();
    if (code) {
        socket.emit("join_room", code);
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
    .addEventListener("click", () => Router.navigate("login", sendUsername))

document.querySelector("#highscore")!
    .addEventListener("click", () => Router.navigate("highscore"))

document.querySelector("#credits")!
    .addEventListener("click", () => Router.navigate("credits"))

document.querySelector("#logout")!
    .addEventListener("click", () => Router.logout(sendUsername))

loadAssets().then(() => {
    Router.init(sendUsername);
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
            socket.emit("restart");
            startGame();
        });
    }
}

// endregion