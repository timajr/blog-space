function errorMiddleware(error, req, res, next) {
  console.error(error);
  const isDatabaseConnectionError = ["ECONNREFUSED", "ENOTFOUND"].includes(error.code);

  res.status(500).json({
    errors: [
      isDatabaseConnectionError
        ? "Cannot connect to PostgreSQL. Check DATABASE_URL and make sure PostgreSQL is running."
        : error.message || "Server error"
    ]
  });
}

module.exports = { errorMiddleware };
