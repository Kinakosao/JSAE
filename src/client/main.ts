import Player from "./domain/Player.ts";
import { io } from 'socket.io-client';
import {Coordinates} from "../common/types.ts";

const host = window.location.hostname || "http://localhost";
const socket = io(host + ":6767");
const player = new Player(10, 10, 100, new Coordinates(0, 0), "Player");
let keys: string[] = [];


socket.on("connection_status", (event) => {
    console.log(`Connection status : ${event}`);
});

socket.on("update", (event) => {
    player.setCoordinates(event.coordinates);
    player.setVectors(event.vectors);
});

const handleKeyPress = (event: KeyboardEvent) => {
    console.log(`Key pressed : ${event.key}`);
    if (keys.includes(event.key)) return;
    keys.push(event.key);
}

const handleKeyUnpress = (event: KeyboardEvent) => {
    console.log(`Key unpressed : ${event.key}`);
    keys = keys.filter(key => key !== event.key);
}

const handleUpdate = () => {
    socket.emit("update", {coordinates: player.coordinates, vectors: player.vectors, keys: keys});
    console.clear();
    console.log("Coordinates : ", player.coordinates.toString());
    console.log("Vectors : ", player.vectors.toString());
    console.log("Keys : ", keys.toString());
}

window.addEventListener("keydown", handleKeyPress);
window.addEventListener("keyup", handleKeyUnpress);

const intervalTime = 50;
setInterval(handleUpdate, intervalTime);
