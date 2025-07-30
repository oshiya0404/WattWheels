const sendSuccess = (res, data, message = 'Success') => {
  res.json({ 
    success: true, 
    message, 
    data 
  });
};

const sendError = (res, message, statusCode = 500) => {
  console.log('Error:', message);
  res.status(statusCode).json({ 
    error: message 
  });
};

const checkRequiredFields = (data, fields) => {
  for (let field of fields) {
    if (!data[field]) {
      throw new Error(`${field} is required`);
    }
  }
};

const isValidEmail = (email) => {
  return email && email.includes('@') && email.includes('.');
};

module.exports = {
  sendSuccess,
  sendError,
  checkRequiredFields,
  isValidEmail
}; 