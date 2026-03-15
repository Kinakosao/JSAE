import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Key from "./domain/Key.ts";
import {Coordinates2D} from "../../common/types.ts";
import Router from "./router.ts"
import type PlayerData from "../../server/src/domain/PlayerData.ts";

import {canvasDimensions, gameSpeed, serverHost, serverPort} from "../../common/constant.ts";

// server connection
const socket = io(`${serverHost}:${serverPort}`);

// player
const player = new Player("Player");

// keyboard
let keys = new Key();
const KEYS_TO_EVALUATE = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

// New variables for canvas
let canvas: HTMLCanvasElement
let context: CanvasRenderingContext2D
let image: HTMLImageElement

socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event}`);
});

socket.on("player_update", event => {
    // player update
    const playerPosition = new Coordinates2D(event.position.x, event.position.y);
    console.log(`Player position : ${playerPosition}`);
    player.setPosition(playerPosition);

    // canvas update
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, playerPosition.x, playerPosition.y)
});

socket.on("all_player_update", activePlayers => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);

    activePlayers.forEach((p: PlayerData) => {
        context.drawImage(image, p.position.x, p.position.y);
    });
})

const handleKeyPress = (event: KeyboardEvent) => {
    if (!KEYS_TO_EVALUATE.includes(event.key)) return;
    if (isPressed(event.key)) return;
    socket.emit("key_update", player.direction);
}

const handleKeyUnpress = (event: KeyboardEvent) => {
    if (!KEYS_TO_EVALUATE.includes(event.key)) return;
    if (isNotPressed(event.key)) return;
    socket.emit("key_update", player.direction);
}

window.addEventListener("keydown", handleKeyPress);
window.addEventListener("keyup", handleKeyUnpress);

function isPressed(key: string): boolean {
    switch (key) {

        case "ArrowUp": {
            if (keys.up)
                return true;
            player.direction.y -= gameSpeed;
            keys.up = true;
            return false;
        }

        case "ArrowDown" : {
            if (keys.down)
                return true;
            player.direction.y += gameSpeed;
            keys.down = true;
            return false;
        }

        case "ArrowLeft" : {
            if (keys.left)
                return true;
            player.direction.x -= gameSpeed;
            keys.left = true;
            return false;
        }

        case "ArrowRight" : {
            if (keys.right)
                return true;
            player.direction.x += gameSpeed;
            keys.right = true;
            return false;
        }
    }
    return true;
}

function isNotPressed(key: string): boolean {
    switch (key) {
        case "ArrowUp" : {
            if (!keys.up)
                return true;
            keys.up = false;
            player.direction.y += gameSpeed;
            return false;
        }

        case "ArrowDown" : {
            if (!keys.down)
                return true;
            keys.down = false;
            player.direction.y -= gameSpeed;
            return false;
        }

        case "ArrowLeft" : {
            if (!keys.left)
                return true;
            keys.left = false;
            player.direction.x += gameSpeed;
            return false;
        }

        case "ArrowRight" : {
            if (!keys.right)
                return true;
            keys.right = false;
            player.direction.x -= gameSpeed;
            return false;
        }
    }
    return true;
}


//test affichage
function startGame() {

    Router.mainElement.innerHTML = `<canvas class="gameCanvas" 
        width=${canvasDimensions.width} 
        height=${canvasDimensions.height}
></canvas>`
    canvas = document.querySelector(".gameCanvas")!
    context = canvas.getContext("2d")!
    image = new Image()
    image.src = "/sprite/png/HitboxTester.png"
    image.onload;
}

// Router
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

Router.navigate("game")