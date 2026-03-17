const mongoose = require('mongoose');

const mongoose = require('mongoose');

/*
Custom Validation Helper Functions
*/

// Email validation regex
// const emailRegex = ^[\w+((\.-)?\w+)*@\w+((\.-)?\w+)*(\.\w{2,3})+$;

// Phone validation regex
const phoneRegex =
/^\+?[[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;

/*
Validate email format
*/
const isValidEmail = (email) => {
  return emailRegex.test(email);
};

/*
Validate phone format
*/
const isValidPhone = (phone) => {
  return phoneRegex.test(phone);
};

/*
Validate MongoDB ObjectId
*/
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};



const isValidDecimal = (value, decimalPlaces = 2) => {
  const regex = new RegExp(`^\\d+(\\.\\d{1,${decimalPlaces}})?$`);
  return regex.test(value.toString());
};

/*
User Validation Middleware
*/
const validateUser = (req, res, next) => {
  const errors = [];
  const { name, email, age, phone, address, status, role } = req.body;

  // Name validation
  if (!name) {
    errors.push({ field: 'name', message: 'Name is required' });
  } else if (typeof name !== 'string') {
    errors.push({ field: 'name', message: 'Name must be a string' });
  } else if (name.trim().length < 2 || name.trim().length > 50) {
    errors.push({ field: 'name', message: 'Name must be between 2 and 50 characters' });
  }

  // Email validation
  if (!email) {
    errors.push({ field: 'email', message: 'Email is required' });
  }

  // Age validation
  if (age !== undefined) {
    if (!Number.isInteger(age)) {
      errors.push({ field: 'age', message: 'Age must be an integer' });
    } else if (age < 0 || age > 150) {
      errors.push({ field: 'age', message: 'Age must be between 0 and 150' });
    }
  }

  // Status validation
  if (status && !['active', 'inactive', 'pending'].includes(status)) {
    errors.push({
      field: 'status',
      message: 'Status must be active, inactive, or pending'
    });
  }

  // Role validation
  if (role && !['user', 'admin', 'moderator'].includes(role)) {
    errors.push({
      field: 'role',
      message: 'Role must be user, admin, or moderator'
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

/*
Validate User ID
*/
const validateUserId = (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user ID format',
      errors: [{ field: 'id', message: 'Invalid user ID format' }]
    });
  }

  next();
};

/*
Validate Product ID
*/
const validateProductId = (req, res, next) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid product ID format',
      errors: [{ field: 'id', message: 'Invalid product ID format' }]
    });
  }

  next();
};

module.exports = {
  validateUser,
  validateUserId,
  validateProductId
};