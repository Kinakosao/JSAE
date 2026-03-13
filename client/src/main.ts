import Player from "./domain/Player.ts";
import {io} from 'socket.io-client';
import Key from "./domain/Key.ts";
import {Coordinates} from "../../common/types.ts";

const host = window.location.hostname || "http://localhost";
const socket = io(host + ":6767");
const player = new Player("Player");
let keys = new Key();
const KEYS_TO_EVALUATE = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];


socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event}`);
});

socket.on("player_update", event => {
    const playerPosition = new Coordinates(event.position.x, event.position.y);
    console.log(`Player position : ${playerPosition}`);
});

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
            player.direction.y -= 1;
            keys.up = true;
            return false;
        }

        case "ArrowDown" : {
            if (keys.down)
                return true;
            player.direction.y += 1;
            keys.down = true;
            return false;
        }

        case "ArrowLeft" : {
            if (keys.left)
                return true;
            player.direction.x -= 1;
            keys.left = true;
            return false;
        }

        case "ArrowRight" : {
            if (keys.right)
                return true;
            player.direction.x += 1;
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
            player.direction.y += 1;
            return false;
        }

        case "ArrowDown" : {
            if (!keys.down)
                return true;
            keys.down = false;
            player.direction.y -= 1;
            return false;
        }

        case "ArrowLeft" : {
            if (!keys.left)
                return true;
            keys.left = false;
            player.direction.x += 1;
            return false;
        }

        case "ArrowRight" : {
            if (!keys.right)
                return true;
            keys.right = false;
            player.direction.x -= 1;
            return false;
        }
    }
    return true;
}