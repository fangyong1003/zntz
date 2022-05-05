const { createProxyMiddleware } = require('http-proxy-middleware');
module.exports = function(app) {
  // 172.16.0.247:9020  测
  // 172.16.0.220:9600  杨
<<<<<<< HEAD
  //172.16.15.210:9600  强
  //172.16.15.207:9600  伟
  //172.16.15.208:9600  东
  app.use('/sys/', createProxyMiddleware({ target: 'http://172.16.15.213:9500/',"changeOrigin": true }));
  app.use('/znd/', createProxyMiddleware({ target: 'http://172.16.15.213:9502/',"changeOrigin": true }));
=======
  // 172.16.15.210:9600  强
  // 172.16.15.207:9600  伟
  // 172.16.15.208:9600  东
  //http://172.16.15.213:9500  sys  http://172.16.15.213:9502/ znd 蔡
  app.use('/sys/', createProxyMiddleware({ target: 'http://172.16.15.213:9110/',"changeOrigin": true }));  //9500
  app.use('/znd/', createProxyMiddleware({ target: 'http://172.16.15.213:9010/',"changeOrigin": true })); //9502
>>>>>>> release
};
