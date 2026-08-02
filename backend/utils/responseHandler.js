/**
 * Standardized API Response Helpers
 */
class ResponseHandler {
  static success(res, message, data = {}, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      ...data
    });
  }

  static error(res, message, statusCode = 400, details = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      ...(details ? { details } : {})
    });
  }
}

module.exports = ResponseHandler;
