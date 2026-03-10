import * as http from "node:http";
import { Server as IOServer } from "socket.io";
import express from "express";
import path from "path";
import {fileURLToPath} from "node:url";

const app = express();
const PORT = 6767;
const httpServer = http.createServer(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)


const publicPath = path.join(__dirname);
app.use(express.static(publicPath));


const io = new IOServer(httpServer, { cors: { origin: true} });

io.on("connection", socket => {
    console.log(`New client connected ${socket.id}`);
    socket.emit("update", { coordinates: { x: 0, y: 0 }});

    socket.on("update", (data: any) => {
        console.log(data);
        socket.broadcast.emit("update", { coordinates: data.coordinates});
    });

    socket.on("disconnect", () => {
        console.log(`Client disconnected ${socket.id}`);
    });
});

httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
