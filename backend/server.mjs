import http from 'node:http';
import { port } from './config/env.mjs';
import { handleRequest } from './app.mjs';
const server = http.createServer({requestTimeout:60000,headersTimeout:15000,maxHeaderSize:16384}, (req,res)=>handleRequest(req,res));
server.listen(port,()=>console.log(`Hurricanes: http://localhost:${port}`));
