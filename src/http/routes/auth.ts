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

