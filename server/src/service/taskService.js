const mongoose = require('mongoose');
const Task = require('../models/task');
const User = require('../models/user');
const AppError = require('../utils/appError');

//to prevent injection attacks 
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const ensureValidId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid task ID', 400);
  }
};

const listTasks = async (query, user) => {
  const { page = 1, limit = 10, search = '', status, priority, sort = '-createdAt' } = query;
  const filter = {};

  if (user.role !== 'admin') {
    // query db using or codition if the user created that task or assigne is that user
    filter.$or = [{ assignee: user.userId }, { createdBy: user.userId }];
  }
  //add status task to filter
  if (status) filter.status = status;
  // priorty of the task to filter
  if (priority) filter.priority = priority;

  //
  if (search) {
    //i makes it case insensitive
    filter.title = { $regex: escapeRegex(search), $options: 'i' };
  }
  // pagination math
  const skip = (page - 1) * limit;


  //task filtering
  const [tasks, total] = await Promise.all([
    Task.find(filter)
    // tells mongoose return name and email to populate
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    // count of the documents
    Task.countDocuments(filter),
  ]);

  return {
    data: tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const createTask = async (payload, user) => {
  let assigneeId = payload.assignee;

  if (user.role === 'admin') {
    if (!assigneeId) {
      throw new AppError('Assignee is required', 400);
    }
    const assigneeExists = await User.exists({ _id: assigneeId });
    if (!assigneeExists) {
      throw new AppError('Assignee user not found', 404);
    }
  } else {
    if (assigneeId && assigneeId !== user.userId) {
      throw new AppError('Members can only assign tasks to themselves', 403);
    }
    assigneeId = user.userId;
  }

  const task = await Task.create({
    ...payload,
    assignee: assigneeId,
    createdBy: user.userId,
  });

  return task.populate([
    { path: 'assignee', select: 'name email' },
    { path: 'createdBy', select: 'name email' },
  ]);
};

const getTaskById = async (taskId, user) => {
  ensureValidId(taskId);

  const task = await Task.findById(taskId)
    .populate('assignee', 'name email')
    .populate('createdBy', 'name email');

  if (!task) {
    throw new AppError('Task not found', 404);
  }

  if (user.role !== 'admin') {
    const isOwner = task.createdBy._id.toString() === user.userId;
    const isAssignee = task.assignee._id.toString() === user.userId;
    if (!isOwner && !isAssignee) {
      throw new AppError('You do not have permission to view this task', 403);
    }
  }

  return task;
};

const updateTask = async (taskId, payload, user) => {
  ensureValidId(taskId);

  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const isAdmin = user.role === 'admin';
  const isOwner = task.createdBy.toString() === user.userId;
  const isAssignee = task.assignee.toString() === user.userId;

  if (!isAdmin) {
    if (!isOwner && !isAssignee) {
      throw new AppError('You do not have permission to update this task', 403);
    }

    if (!isOwner && isAssignee) {
      const allowedEdit=['status','description'];
      //gets the field name of everything to be patch
      const keys = Object.keys(payload);
      //even if there is one key other than status thorws error
      if (keys.some((k) => !!allowedEdit.includes(k))) {
        throw new AppError('Assigned members can only update task status', 403);
      }
    }

    if (payload.assignee && payload.assignee !== user.userId) {
      throw new AppError('Members cannot reassign tasks to other users', 403);
    }
  } else if (payload.assignee) {
    const assigneeExists = await User.exists({ _id: payload.assignee });
    if (!assigneeExists) {
      throw new AppError('Assignee user not found', 404);
    }
  }

  Object.assign(task, payload);
  await task.save();

  return task.populate([
    { path: 'assignee', select: 'name email' },
    { path: 'createdBy', select: 'name email' },
  ]);
};

const deleteTask = async (taskId, user) => {
  ensureValidId(taskId);

  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  const isOwner = task.createdBy.toString() === user.userId;
  if (user.role !== 'admin' && !isOwner) {
    throw new AppError('You can only delete tasks you created', 403);
  }

  await task.deleteOne();
};

module.exports = {
  listTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};