import Player from "./domain/Player.ts";
import { io } from 'socket.io-client';
import Coordinates from "../common/types.ts";

const host = window.location.hostname || "http://localhost";
const socket = io(host + ":6767");
const player = new Player(10, 10, 100, new Coordinates(0, 0), "Player");

socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event}`);
});

socket.on("update", (event: Coordinates) => {
    player.setCoordinates(event);
});

const handleKeyPress = (event: KeyboardEvent) => {
    console.log(`Key pressed : ${event.key}`);
    socket.emit("update", {key: event.key, oldCoordinates: player.coordinates});
}

window.addEventListener("keydown", handleKeyPress);

const intervalTime = 1000;
setInterval(() => {
    console.log("coordinates : ", player.coordinates.toString());
}, intervalTime);
