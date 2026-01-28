import express from "express"
import cookieParser from "cookie-parser"
import { Types } from "mongoose"


export const app = express()
app.use(express.json({
    limit:"20kb"
}))
app.use(express.urlencoded({
    limit:"16kb"
}))

export interface ReqExtender extends Request{
uid:Types.ObjectId,
cookies:{
    access_token:string 
}
}
app.use(cookieParser())