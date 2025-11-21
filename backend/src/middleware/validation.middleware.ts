import { body, param, query, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { ValidationError } from '../utils/errors';

/**
 * Middleware to handle validation errors
 */
export const handleValidationErrors = (req: Request, _res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    throw new ValidationError('Validation failed', errors.array());
  }
  
  next();
};

/**
 * Auth validation rules
 */
export const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number'),
  
  handleValidationErrors,
];

export const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors,
];

/**
 * Profile validation rules
 */
export const updateProfileValidation = [
  body('username')
    .optional()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('firstName')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters')
    .trim(),
  
  body('lastName')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be between 1 and 50 characters')
    .trim(),
  
  body('aboutMe')
    .optional()
    .isLength({ max: 500 })
    .withMessage('About me must not exceed 500 characters')
    .trim(),
  
  body('locationId')
    .optional()
    .isUUID()
    .withMessage('Location ID must be a valid UUID'),
  
  handleValidationErrors,
];

export const updateBioValidation = [
  body('interests')
    .optional()
    .isArray()
    .withMessage('Interests must be an array'),
  
  body('interests.*')
    .optional()
    .isString()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each interest must be between 1 and 50 characters')
    .trim(),
  
  body('hobbies')
    .optional()
    .isArray()
    .withMessage('Hobbies must be an array'),
  
  body('hobbies.*')
    .optional()
    .isString()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each hobby must be between 1 and 50 characters')
    .trim(),
  
  body('musicGenres')
    .optional()
    .isArray()
    .withMessage('Music genres must be an array'),
  
  body('musicGenres.*')
    .optional()
    .isString()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each music genre must be between 1 and 50 characters')
    .trim(),
  
  body('foodPreferences')
    .optional()
    .isArray()
    .withMessage('Food preferences must be an array'),
  
  body('foodPreferences.*')
    .optional()
    .isString()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each food preference must be between 1 and 50 characters')
    .trim(),
  
  body('travelStyle')
    .optional()
    .isString()
    .isLength({ min: 1, max: 100 })
    .withMessage('Travel style must be between 1 and 100 characters')
    .trim(),
  
  body('lookingForMinAge')
    .optional()
    .isInt({ min: 18, max: 100 })
    .withMessage('Minimum age must be between 18 and 100'),
  
  body('lookingForMaxAge')
    .optional()
    .isInt({ min: 18, max: 100 })
    .withMessage('Maximum age must be between 18 and 100'),
  
  body('lookingForGender')
    .optional()
    .isIn(['MALE', 'FEMALE', 'OTHER', 'ANY'])
    .withMessage('Invalid gender value'),
  
  body('maxDistance')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Max distance must be between 1 and 10000 km'),
  
  body('interestsWeight')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Interests weight must be between 1 and 10'),
  
  body('hobbiesWeight')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Hobbies weight must be between 1 and 10'),
  
  body('musicGenresWeight')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Music genres weight must be between 1 and 10'),
  
  body('foodPreferencesWeight')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Food preferences weight must be between 1 and 10'),
  
  body('travelStyleWeight')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Travel style weight must be between 1 and 10'),
  
  handleValidationErrors,
];

/**
 * UUID parameter validation
 */
export const uuidParamValidation = (paramName: string = 'id') => [
  param(paramName)
    .isUUID()
    .withMessage(`${paramName} must be a valid UUID`),
  
  handleValidationErrors,
];

/**
 * Pagination validation
 */
export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
  
  handleValidationErrors,
];

/**
 * Chat message validation
 */
export const sendMessageValidation = [
  body('content')
    .notEmpty()
    .withMessage('Message content is required')
    .isLength({ min: 1, max: 5000 })
    .withMessage('Message content must be between 1 and 5000 characters')
    .trim(),
  
  handleValidationErrors,
];

/**
 * Recommendation limit validation
 */
export const recommendationLimitValidation = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
    .toInt(),
  
  handleValidationErrors,
];