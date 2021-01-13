const { createProxyMiddleware } = require('http-proxy-middleware');
module.exports = function(app) {
  app.use('/sys/', createProxyMiddleware({ target: 'http://172.16.15.202:9600/',"changeOrigin": true }));
  app.use('/znd/', createProxyMiddleware({ target: 'http://172.16.15.210:9506/',"changeOrigin": true }));
};
// 202:9600
