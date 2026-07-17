const express = require('express');
const Joi = require('joi');
const userController = require('../controllers/UserController');
const validate = require('../middleware/validate');

const router = express.Router();

const createUserSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required()
});

const updateUserSchema = Joi.object({
  name: Joi.string(),
  email: Joi.string().email()
}).min(1); // Require at least one field to update

router.post('/', validate(createUserSchema), userController.createUser);
router.get('/:id', userController.getUser);
router.put('/:id', validate(updateUserSchema), userController.updateUser);
router.delete('/:id', userController.deleteUser);
router.get('/:id/enriched', userController.getEnrichedUser);

module.exports = router;
