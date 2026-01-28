import mongoose from "mongoose"
import bcrypt from "bcrypt"
const userSchema = new mongoose.Schema({
className:{
    type:String,
    required:true
},
teacherId:{
     type:mongoose.Types.ObjectId,
   ref:"teachers"
},
studentIds:{
   type:[mongoose.Types.ObjectId],
   ref:"students"
}

})


export const classModel = mongoose.model("classs",userSchema)