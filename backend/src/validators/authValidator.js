import { body } from 'express-validator';

export const loginValidations = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isString()
    .isLength({ min: 6, max: 100 })
    .withMessage('Password must be 6-100 characters'),
];
