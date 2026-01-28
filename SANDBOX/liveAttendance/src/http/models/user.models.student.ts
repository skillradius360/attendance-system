import mongoose from "mongoose"
import bcrypt from "bcrypt"
const userSchema = new mongoose.Schema({
name:{
    type:String,
    required:true
},
email:{
    type:String,
    required:true
},
password:{
    type:String,
    required:true
},
role:{
    type:String,
    enum:['teacher',"student"],
    default:"student"
}

})


userSchema.pre("save",async function (this){
if(!this.isModified("password"))return 

    this.password=  await bcrypt.hash(this.password,8)
    

})

userSchema.methods.comparePassword = async function (password:string){
    if(!password || ""){
        return false
    }
    return await bcrypt.compare(password,this.password)
}

export const userModel = mongoose.model("users",userSchema)