import jwt from "jsonwebtoken"
import dotenv from "dotenv"
import { mongoConnect } from "./db/db.js"
import {app} from "./app.js"
import {
    //  createClass,
     signin, signup } from "./routes/auth.js"
import { checkJWT } from "./middleware/middleware.js"
import { createSession } from "../ws/ws.createRoom.js"

dotenv.config({
    path:"../.env"
})




export const generateAccessToken= async function(userId:string,role:string){
    
try {
        const data=   jwt.sign({
            userId,role
        },process.env.ACCESS_TOKEN_SECRET || "",{
            expiresIn:"1H"
        })
        return data
} catch (error) {
    console.log(error)
}
}




export const checkToken = async function (token:string) {
    if(!token) throw new Error("access token not found")
    return await jwt.verify(token,process.env.ACCESS_TOKEN_SECRET || "")
}


app.get("/",(req,res)=>res.json({"msg":"this is a health check"}))
app.post("/signup",signup)
app.post("/signin",signin)
app.post("/createRoom",checkJWT,createSession)

mongoConnect().then(()=>{
    console.log("db done")
})
export const server = app.listen(process.env.PORT,()=>{
        console.log("Listening on port 3000")
    })


    import WebSocket, { WebSocketServer } from 'ws';
    import { createClass } from "../ws/ws.createRoom.js"
    export const wss = new WebSocketServer({server});

    createClass(wss)

    // const wss = new WebSocketServer({server});

  

    // wss.on('connection', function connection(ws) {
    // ws.on('error', console.error);
    
    // ws.on('message', function message(data, isBinary) {
    //     wss.clients.forEach(function each(client) {
    //     if (client.readyState === WebSocket.OPEN) {
    //         client.send(data, { binary: isBinary });
    //     }
    //     });
    // });
    // });


// createServer()