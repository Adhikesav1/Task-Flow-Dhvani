const express = require('express');
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  createTaskSchema,
  updateTaskSchema,
  listTasksQuerySchema,
} = require('../login/validators/taskValidator');

const router = express.Router();
//to check JWT token is there or not
router.use(protect);

//usual crud operation calling via router.
router
  .route('/')
  .get(validate(listTasksQuerySchema, 'query'), taskController.listTasks)
  .post(validate(createTaskSchema), taskController.createTask);

router
  .route('/:id')
  .get(taskController.getTaskById)
  .patch(validate(updateTaskSchema), taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;