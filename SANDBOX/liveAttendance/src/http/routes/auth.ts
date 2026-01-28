import zod from "zod"
import { type Request, type Response } from "express"
import { userModel } from "../models/user.models.student.js"
import { generateAccessToken } from "../index.js"
import { Types } from "mongoose"
import { wss } from "../index.js"
import WebSocket from "ws"


const bodySchema = zod.object({

    name: zod.string(),
    password: zod.string(),
    email: zod.string(),
    role: zod.string()
})
export type bodySchema = zod.infer<typeof bodySchema>
export interface bodySchemaX extends bodySchema {
    _id: Types.ObjectId

}


export async function signup(req: Request, res: Response) {

    const bodyData = bodySchema.safeParse(req.body)
    if (!bodyData.success && bodyData.error) {
        throw new Error("please enter data correctly to signup")
    }

    const instance = await userModel.create(bodyData.data)
    if (!instance) throw new Error("creation of student failed")

    res.status(200).json({
        status: "success",
        data: instance
    })

}


export async function signin(req: Request, res: Response) {

    if (req.uid) {
        const data = await userModel.findById(req.uid)
        res.status(200).json({
            "msg": "logged in with cookie",
            data
        })
    }
    const bodyType = zod.object({
        name: zod.string(),
        password: zod.string()
    })

    const validData = bodyType.safeParse(req.body)
    if (!validData.success) {
        return res.status(401).json({
            "msg": "unauthorized"
        })
    }

    const datareq: bodySchemaX | any = await userModel.findOne({
        name: validData?.data?.name ?? "",
    });
    if (!datareq) return res.status(304).json("unauthorized")

    if (!datareq.comparePassword(datareq.password, validData?.data.password)) {
        return res.status(401).json({ "msg": "unauthorized" })
    }
    const token = await generateAccessToken(datareq?._id, datareq?.role)
    return res
        .cookie("access_token", "Bearer " + token, { httpOnly: true })
        .status(200)
        .json({ msg: "Signed in successfully", datareq });
}

// import { userModel } from "../models/user.models.student.js";
import { classModel } from "../models/user.models.class.js";
import { attendanceModel } from "../models/user.models.attendance.js";

// req
// teacher?
// createClass

// export type userSocket = { uid?:string, user: WebSocket }
// export type classList = Record<string, userSocket[]>

// const totalUsers: classList = {}
// export async function createClass(req: Request, res: Response) {
//     const id = req.uid
//     if(!id) return res.status(401).json({"msg":"unauthrized"})
//     const datareq: bodySchemaX |any = await userModel.findById(req.uid);


//     wss.on('connection', function connection(ws) {
//         ws.on('error', console.error);
//         ws.on('message', function message(data: string) {
//             const message = JSON.parse(data)

//             if (message.command == "create" && datareq.role == 'teacher') {
//                 if (!totalUsers[message?.roomId]) {
//                     totalUsers[message.roomId] = []

//                     console.log(totalUsers)
//                 }
//             }


//             else if (message.command == "studentConnect" && datareq.role == 'student') {
//                 if (!totalUsers[message?.roomId]?.some((data) => data.uid?.toString() == id)) {
//                     totalUsers[message.roomId]?.push({uid:id, user:ws})

//                      console.log(totalUsers)
//                 }

//             }

//         });

//         ws.send('something');
//     });
// // console.log(totalUsers)
// res.status(200).json({"msg":"polling started"})

// }
// export function createClass(arrayStore:users){

//     classModel.create({
//         className:
//     })
// } 

