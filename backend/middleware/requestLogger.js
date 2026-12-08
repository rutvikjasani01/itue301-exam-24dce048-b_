function requestLogger(req, res, next) {
  const start = Date.now();
  const method = req.method;
  const path = req.originalUrl || req.url;

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${method}] [${path}] [${res.statusCode}] [${duration} ms]`);
  });

  next();
}

module.exports = requestLogger;
