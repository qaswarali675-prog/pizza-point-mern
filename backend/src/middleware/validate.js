import { validationResult } from 'express-validator';
import { badRequest } from '../utils/errors.js';

// Run express-validator chains and collect errors
export const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const messages = errors.array().map((e) => e.msg);
      return next(badRequest('Validation failed', messages));
    }
    next();
  };
};
