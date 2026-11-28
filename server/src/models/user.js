const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            trim: true,
        },
        email:{
            type: String,
            required: true,
            unique:true,
            lowercase: true,
            trim: true,
        },
        password:{
            type: String,
            required: true,
            // exclude in queries by default
            select: false,
        },
        role:{
            type: String,
            enum: ['admin','member'],
            default: 'member',
        },
        isVerified:{
            type: Boolean,
            default: false,
        },
    },
    {
        //created at, updated at storage
        timestamps: true,
        toJSON:{
            transform(_doc,ret){
                // proper renaming of system store variable to client readble way.
                ret.id = ret._id;
                // deletes things which are users not supposed to see, version of mongoose and all
                delete ret._id;
                delete ret.__v;
                delete ret.password;
            },
        },

    },
);


// hash password before saving on registering for first time
userSchema.pre('save',async function(){

    // to skip hashing again when verifying otp following logins
    if(!this.isModified('password')) return;
    
    //12 is the cost factor here making it run 2^12 hashing
    this.password= await bcrypt.hash(this.password,12);

});

//compare plain-text login password against hash password which is stored
userSchema.methods.comparePassword= async function (candidatePassword){
    return bcrypt.compare(candidatePassword,this.password);
};

module.exports = mongoose.model('User',userSchema);