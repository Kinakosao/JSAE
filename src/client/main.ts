import Player from "./domain/Player.ts";
import { io } from 'socket.io-client';

const host = window.location.hostname || "http://localhost";
const socket = io(host + ":6767");
const player = new Player("player1", { x: 0, y: 0});

socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event}`);
});

socket.on("update", event => {
    console.log(`New coordinates : ${event.x}, ${event.y}`);
    player.setCoordinates(event.x, event.y);
});

const handleKeyPress = (event: KeyboardEvent) => {
    console.log(`Key pressed : ${event.key}`);
    socket.emit("update", {key: event.key, oldCoordinates: player.coordinates});
}

window.addEventListener("keydown", handleKeyPress);
