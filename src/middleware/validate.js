const Joi = require('joi');

const validate = (schema) => (req, res, next) => {
  if (!schema) return next();

  const { value, error } = schema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const details = error.details.map(detail => detail.message);
    return res.status(400).json({
      errorCode: 'INVALID_INPUT',
      message: 'Validation failed',
      details: details
    });
  }

  req.body = value;
  next();
};

module.exports = validate;
