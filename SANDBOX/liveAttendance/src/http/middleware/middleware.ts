import jwt from "jsonwebtoken"
import { type JwtPayload } from "jsonwebtoken"
import type{ Request,Response,NextFunction } from "express"
import { userModel } from "../models/user.models.student.js"
import type { Types} from "mongoose"
import {type ReqExtender}  from "../app.js"

interface JwtPlus extends JwtPayload{
    userId:Types.ObjectId,
    role:"teacher"| "student"
}

type User= {
    _id:Types.ObjectId,
    role: "teacher" | "student";
    name: string;
    email: string;
    password: string;

}

export async function checkJWT(req:ReqExtender,res:any,next:any){
const {access_token} = req.cookies
if(!access_token){
    res.json(401).json({"msg":"access denied!"})
}
const token = access_token.split(" ")[1] as string 
const isTokenOK:JwtPlus | any= await jwt.verify(token,process.env.ACCESS_TOKEN_SECRET as string)
if(!isTokenOK) throw new Error("token capture failed!")
    
    console.log(isTokenOK)
   const data :User | any=  await userModel.findById(isTokenOK?.userId)
   req.uid= data._id
   console.log(data._id)
next()
}