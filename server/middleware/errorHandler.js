const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const status =
    error.name === "ValidationError" || error.name === "CastError" ? 400 : 500;

  res.status(status).json({
    message: error.message || "Internal server error",
  });
};

module.exports = errorHandler;
