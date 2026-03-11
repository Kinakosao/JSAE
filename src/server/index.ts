import * as http from "node:http";
import { Server as IOServer } from "socket.io";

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
    socket.emit('connection_status', 'connected')

    // disconnection
    socket.on('disconnect', () => {
        console.log(`Déconnexion du client ${socket.id}`);
        socket.emit('connection_status', 'disconnected')
    })

    // new message
    socket.on('update', (event) => {
        if (event.key in {ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1}) {
            const newCoordinates = {x: event.oldCoordinates.x + 1, y: event.oldCoordinates.y + 1};
            io.emit('update', newCoordinates);
        }
    })
});
httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
