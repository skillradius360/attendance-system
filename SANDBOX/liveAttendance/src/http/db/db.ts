import mongoose from "mongoose";

export async function mongoConnect(){
    
try {
    const adata = await mongoose.connect(`${process.env.DB_URI}/${process.env.DB_name}`)
if(!adata) throw new Error("failed to connect ot db")    
    console.log("connected to db")
} catch (error) {
    console.error("failed connecting to db")
}
}