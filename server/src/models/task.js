const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
{
    title:{
        type:String,
        required:[true, 'Ttile is required'],
        trim:true,
        minlength:[3,'Title must be at leat 3 characters'],
        maxlength:[100,'Title cannot exceed 100 characters'],
    },
    description:{
        type:String,
        trim:true,
        maxlength:[1000,'Description cannot exceed 1000 character'],
        default:'',
    },
    notes:{
        type:String,
        trim:true,
        maxlength:[1000,'notes'],
        default:'',
    },
    status:{
        type:String,
        enum:['todo','in_progress','done'],
        default:'todo',
    },
    priority:{
        type:String,
        enum:['low','medium','high'],
        default: 'medium',
    },
    dueDate:{
        type:Date,
        default:null,
    },
    assignee:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:[true,'Assignee is required'],
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref:'User',
        required: true,
    },
    },
    {
        timestamps:true,
        toJSON:{
            virtuals:true,
            transform:(_,ret)=>{
                ret.id = ret._id.toString();
                delete ret._id;
                delete ret.__v;
                return ret;
            },
        },
    }
);

taskSchema.index({assignee:1, status:1});

module.exports = mongoose.model('Task', taskSchema);