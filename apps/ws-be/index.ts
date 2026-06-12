import { WebSocketServer, type WebSocket } from 'ws';
import jwt, { type JwtPayload } from "jsonwebtoken";
import { prisma } from "@repo/db/client";

const wss = new WebSocketServer({ port: 8080 });

function verify(token: string) {
  const decoded = jwt.verify(token, process.env.jwt_secret ?? "secret") as JwtPayload
  if(decoded) {
    return decoded.userId;
  }
  else { return null }
}
interface User {
  userId: string,
  ws: WebSocket,
  rooms: string[]
}
const user: User[] = []

wss.on('connection', function connection(ws, request) {
  const url = request.url;
  if(!url) {
    return;
  }
  const token =  new URLSearchParams(url.split('?')[1]).get('token');
  const userId = verify(token as string);

  if(userId == null) { 
    ws.close();
    return null;
  }
  user.push({ userId, ws, rooms: []});

  ws.on('message',  async function message(data) {
    let parsed_data;
    if(typeof data === "string") { parsed_data = JSON.parse(data) } 
    else { parsed_data = JSON.parse(data.toString()) }

    if(parsed_data.type === "join_room") {
     const usr = user.find(x => x.ws === ws)
     usr?.rooms.push(parsed_data.roomId)
    }

    if(parsed_data.type === "leave_room") {
      const usr = user.find(x => x.ws === ws)
      if(!usr) { return }
      else {
        usr.rooms = usr.rooms.filter(x => x === parsed_data.roomId)        
      } 
    }

    if(parsed_data ===  "chat") {
      const roomId = parsed_data.roomId;
      const message = parsed_data.message;

      await prisma.chat.create({ data: { messages: message, userId, roomId: Number(roomId)}});

      user.forEach(usr => {
        if(usr.rooms.includes(roomId)) {
          usr.ws.send(JSON.stringify( {
            type: 'chat',
            message: message,
            roomId: roomId
          }))
        }
      })
    }
  })
});