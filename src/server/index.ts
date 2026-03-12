import * as http from "node:http";
import { Server as IOServer } from "socket.io";
import {Coordinates, Vector} from "../common/types.ts";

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

    // disconnection
    socket.on('disconnect', () => {
        console.log(`Déconnexion du client ${socket.id}`);
        socket.emit('connection_status', 'disconnected')
    });

    // regular update
    socket.on('update', (event) => {

        const newCoordinates = new Coordinates(event.coordinates.x, event.coordinates.y);
        createVector(event.keys, event.vectors);

        //applyGravity(event.vectors, newCoordinates, event.keys);

        const vectorInstances = clearNull(event.vectors).map(
            (v: { x: number; y: number }) => new Vector(v.x, v.y)
        );

        for (let vector of vectorInstances) {
            newCoordinates.applyVector(vector);
            vector.reduce();
        }

        clamp(newCoordinates, 0, 100);
        socket.emit('update', {
            coordinates: newCoordinates,
            vectors: vectorInstances
        });
    });
});
httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});

function createVector(keys: string[], vectors: Vector[]): void {
    let newVectors: Vector[] = [];
    for (let key of keys) {
        if (key === "ArrowUp") {
            newVectors.push(new Vector(0, -1));
        } else if (key === "ArrowDown") {
            newVectors.push(new Vector(0, 1));
        } else if (key === "ArrowLeft") {
            newVectors.push(new Vector(-1, 0));
        } else if (key === "ArrowRight") {
            newVectors.push(new Vector(1, 0));
        }
    }
    for (let vector of newVectors){
        let found = false;
        if (vectors.find(v => v.x === vector.x && v.y === vector.y)) {
            found = true;
        }
        if (!found) {
            vectors.push(vector);
        }
    }
}

function clearNull(vectors: {x: number, y: number}[]) {
    return vectors.filter(vector => vector.x !== 0 || vector.y !== 0);
}

function applyGravity(vectors: {x: number, y: number}[], coordinates: Coordinates, keys: string[]) {
    if (coordinates.y < 100 && !keys.includes("ArrowUp")) {
        vectors.push({x: 0, y: 2});
    }else if (coordinates.y > 100){
        vectors = vectors.filter(vector => vector.y > 0)
    }
}

function clamp(coordinates: Coordinates, min: number, max: number) {
    coordinates.x = Math.max(min, Math.min(coordinates.x, max));
    coordinates.y = Math.max(min, Math.min(coordinates.y, max));
}