import mongoose from "mongoose"
import bcrypt from "bcrypt"
const userSchema = new mongoose.Schema({
classId:{
    type:mongoose.Types.ObjectId,
    ref:"classs"
},
studentId:{
     type:mongoose.Types.ObjectId,
    ref:"students"
},
status:{
    type:String,
    enum:['present',"absent"],
    default:"absent"
}

})

userSchema.methods.encryptPassword=async function (){

try {
    this.password=  await bcrypt.hash(this.password,8)
} catch (error) {
    console.error("password hashing problem occured")
}  
}


export const attendanceModel = mongoose.model("attendances",userSchema)