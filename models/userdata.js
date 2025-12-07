const mongoose = require("mongoose")
const schema = mongoose.Schema(
    {
        "fname": {type:String,required:true},
        "email": {type:String,required:true},
        "mobileno": {type:String,required:true},
        "pass": {type:String,required:true},
        "cpass":{type:String,required:true},
    }
)
let userdatamodel = mongoose.model("userdata",schema)
module.exports={userdatamodel }   