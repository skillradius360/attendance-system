import WebSocket, { WebSocketServer } from "ws"
import { type Request, type Response } from "express"
import { userModel } from "../http/models/user.models.student.js"
import { type bodySchemaX } from "../http/routes/auth.js"
import jwt from "jsonwebtoken"
import { z as zod } from "zod"



export type attendance = { uid?: string, user: WebSocket, status: boolean | null, Sdate: Date | number }
export type classList = Record<string, attendance[]>

export let totalUsers: classList = {}

// const id = req.uid
// if(!id) return res.status(401).json({"msg":"unauthrized"})
export async function createSession(req: Request, res: Response) {
    const { roomId } = req.body
    if (!roomId) {
        return res.status(404).json({
            "msg": "no class Id given"
        })
    }

    if (!totalUsers[roomId]) {
        totalUsers[roomId] = []
    }

    res.status(200).json({
        msg: "polling started"
    })
}

export async function createClass(wss: WebSocketServer) {

    wss.on('connection', function connection(ws, request) {
        ws.on('error', console.error);
        ws.on('message', async function message(data: string) {
            const message = JSON.parse(data)


            if (!request.url) {
                ws.send("No auth")
                return
            }
            const url: URL = new URL(request.url, `http://${request.headers.host}`)
            const parsedURL = url.searchParams.get("token") as string
            console.log(parsedURL)

            const parsedData: bodySchemaX | any = await jwt.verify(parsedURL, process.env.ACCESS_TOKEN_SECRET || "")
            if (!parsedData) { ws.send("auth failed in sockets"); return }
            console.log(parsedData)


            //  ****************mark attendance
            if (message.event == "mark_attendance" && parsedData.role == 'teacher') {
                if (!totalUsers[message?.roomId]) {
                    ws.send(JSON.stringify({
                        "code": 404,
                        "msg": "no class exists in this name"
                    }))

                }
                else {
                    totalUsers[message?.roomId]?.forEach(data => {
                        if (data.uid === message.userId) {
                            data.status = true;
                        }
                    });



                    console.log(totalUsers)

                    totalUsers[message?.roomId]?.forEach(users => {
                        if (users.uid == message.userId && users.status == true && users.user.readyState == WebSocket.OPEN) {
                            console.log("marked")
                            users.user.send(JSON.stringify({
                                event: "attendance_marked",
                                userId: message.userId,
                                msg: "Teacher marked you present"
                            }));
                        }

                    })

                }
            }


            else if (message.event == "studentConnect" && parsedData.role == 'student') {
                if (!totalUsers[message?.roomId]?.some((data) => data.uid?.toString() == parsedData.userId)) {
                    totalUsers[message.roomId]?.push({ uid: parsedData.userId, user: ws, Sdate: Date.now(), status: null })

                    console.log(totalUsers)
                }

                else {
                    ws.send(JSON.stringify({
                        "code": 403,
                        "msg": "not student"
                    }))
                }
            }

        });

        ws.send('something');
    })
}

// console.log(totalUsers)


