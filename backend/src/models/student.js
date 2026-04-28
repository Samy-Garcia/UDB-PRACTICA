/*
campos

name
lastname
email
password
career
isActive
loginsAttempts
timeOut
*/

import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        
    },
    lastname: {
        type: String,
        
    },
    email: {
        type: String,
        
        
    },
    password: {
        type: String,
        
    },
    career: {
        type: String,
        
    },
    isActive: {
        type: Boolean,
       
    },
    loginsAttempts: {
        type: Number,
       
    },
    timeOut: {
        type: Date
    }
}, { timestamps: true, 
    strict: false
}); 

export default mongoose.model("Student", studentSchema);