import * as http from "node:http";

const httpServer = http.createServer((_req, res) => {
    res.end("Hello World!");
})