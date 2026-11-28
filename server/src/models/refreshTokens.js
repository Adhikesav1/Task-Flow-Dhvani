const  mongoose  = require("mongoose");

const refreshTokenSchema = new mongoose.Schema(
    {
        user:{
            // mongo db unique id 
            type: mongoose.Schema.Types.ObjectId,
            // refrence typically like foriegn key
            ref: 'User',
            required: true,
            //create an db entry so that tokens can be found and delete
            index:true,
        },
         tokenHash:{
            type: String,
            required: true,
            unique: true,
         },
         expiresAt:{
            type: Date,
            required: true,
            index:{expires:0},
         },   
    },
    {timestamps:true}
);

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);

