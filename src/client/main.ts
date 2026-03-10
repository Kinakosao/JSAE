import Player from "./Player";
import { io } from 'socket.io-client';

const socket = io(window.location.hostname + ":" + window.location.port);
const player = new Player("player1", { x: 0, y: 0});

socket.on("connect", event => {
    console.log(event);
    console.log("Connected to server");
});

socket.on("disconnect", event => {
    console.log(event);
    console.log("Disconnected from server");
});

socket.on("update", event => {
    console.log(event);
    console.log("Update received");
    player.coordinates = event.coordinates;
});

const handleKeyPress = (event: KeyboardEvent) => {
    console.log(event);
    console.log(`key ${event.key} pressed`);
    socket.emit("update", event.key);
}