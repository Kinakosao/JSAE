import * as http from "node:http";
import { Server as IOServer } from "socket.io";
import Player from "./Player.ts";
import {Vector} from "../../common/types.ts";

const httpServer = http.createServer((_req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Server is running');
});

const PORT = process.env.PORT || 6767;
const io = new IOServer(httpServer, { cors: { origin: true } });
const allPlayer= new Map<string, { player:Player , direction:Vector}>();
const allWaitingPlayer=new Map<string, { player:Player , direction:Vector}>()
const NBmaxPlayer=2;
io.on('connection', socket => {
    console.log(`Nouvelle connexion du client ${socket.id}`);
    const player: Player = new Player();
    let playerDirection: Vector = new Vector(0,0);
    if(allPlayer.size>=NBmaxPlayer ){
        allWaitingPlayer.set(socket.id,{player,direction:playerDirection})
    }else{
        allPlayer.set(socket.id,{player,direction:playerDirection})    
    }
    // sends the whole message history to keep them updated
    socket.emit('connection_status', 'connected');

    

    // disconnection
    socket.on('disconnect', () => {
        console.log(`Déconnexion du client ${socket.id}`);
        //socket.emit('connection_status', 'disconnected')
        if(allPlayer.has(socket.id)){
            allPlayer.delete(socket.id);
        }if(allWaitingPlayer.has(socket.id)){
            allWaitingPlayer.delete(socket.id);
        }
        if(allWaitingPlayer.size>0){
            const nextPlayerKey=allWaitingPlayer.keys().next().value
            const nextPlayerValue=allWaitingPlayer.values().next().value
            allPlayer.set(nextPlayerKey!,nextPlayerValue!);
            allWaitingPlayer.delete(nextPlayerKey!)
        }
    });

    // player key updates
    socket.on('key_update', (event) => {
        const p = allPlayer.get(socket.id)
        if(p){
            p.direction = new Vector(event.x,event.y);
        }
        
    });

    function updatePlayerPosition(): void{
        player.position.applyVector(playerDirection);
        socket.emit('player_update', player);
    }

    function updateAllPlayerPositions(): void {
        allPlayer.forEach((p) => {
            p.player.position.applyVector(p.direction);
        });
        io.emit('allplayer_update', Array.from(allPlayer.values()).map(p => p.player));
    }  

    const intervalTime = 1000 / 60;
    setInterval(updateAllPlayerPositions, intervalTime);
});
httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});




