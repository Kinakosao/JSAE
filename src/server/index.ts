import * as http from "node:http";
import { Server as IOServer } from "socket.io";
import Player from "./Player.ts";
import {Vector} from "../common/types.ts";

const httpServer = http.createServer((_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Server is running');
});

const PORT = process.env.PORT || 6767;
const io = new IOServer(httpServer, { cors: { origin: true } });


io.on('connection', socket => {
    console.log(`Nouvelle connexion du client ${socket.id}`);
    // sends the whole message history to keep them updated
    socket.emit('connection_status', 'connected');

    const player: Player = new Player();
    let playerDirection: Vector = new Vector(0,0);

    // disconnection
    socket.on('disconnect', () => {
        console.log(`Déconnexion du client ${socket.id}`);
        socket.emit('connection_status', 'disconnected')
    });

    // player key updates
    socket.on('key_update', (event) => {
        playerDirection = new Vector(event.x, event.y);
        console.log(`Key update received : ${playerDirection}`);
    });

    function updatePlayerPosition(): void{
        player.position.applyVector(playerDirection);
        console.log(`Player position updated : ${player.position}`);
        socket.emit('player_update', player);
    }

    const intervalTime = 1000 / 60;
    setInterval(updatePlayerPosition, intervalTime);
});
httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});




