const { createProxyMiddleware } = require('http-proxy-middleware');
module.exports = function(app) {
  // 172.16.0.212:9600  
  // 172.16.0.220:9600  杨
  //172.16.15.210:9600  强
  //172.16.15.207:9600  伟
    //172.16.15.208:9600  东
  app.use('/sys/', createProxyMiddleware({ target: 'http://172.16.15.210:9600/',"changeOrigin": true }));
  app.use('/znd/', createProxyMiddleware({ target: 'http://172.16.15.210:9600/',"changeOrigin": true }));
};
