const { filterXSS } = require('xss');

const xssClean = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;

  Object.keys(obj).forEach((key) => {
    if (typeof obj[key] === 'string') {
      obj[key] = filterXSS(obj[key]);
    } else if (typeof obj[key] === 'object') {
      xssClean(obj[key]);
    }
  });
  return obj;
};

const xssMiddleware = (req, res, next) => {
  if (req.body) xssClean(req.body);
  if (req.query) xssClean(req.query);
  if (req.params) xssClean(req.params);
  next();
};

module.exports = xssMiddleware;
