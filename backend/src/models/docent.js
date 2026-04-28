/**
 campos

name
lastname
email
password
isActive
isVerified
loginsAttempts
timeOut
 */

import mongoose from "mongoose";

const docentSchema = new mongoose.Schema({
    name: {type: String},
    lastname: {type: String},
    email: {type: String},
    password: {type: String},
    isActive: {type: Boolean},
    isVerified: {type: Boolean},
    loginsAttempts: {type: Number},
    timeOut: {type: Date}
}, {
     timestamps: true,
      strict: false 
    });

export default mongoose.model("Docent", docentSchema);