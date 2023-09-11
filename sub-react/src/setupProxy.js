const { createProxyMiddleware } = require('http-proxy-middleware');
module.exports = function(app) {
  // 172.16.0.247:9020  测
  // 172.16.0.220:9600  杨
  //172.16.15.210:9600  强
  //172.16.15.207:9600  伟
  //172.16.15.208:9600  东
  app.use('/sys/', createProxyMiddleware({ target: 'http://172.16.15.200:9010',"changeOrigin": true }));//http://172.16.14.16:9500/
  app.use('/common/', createProxyMiddleware({ target: 'http://172.16.15.200:9010',"changeOrigin": true }));//http://znd.test.znjf33.cn/
  app.use('/znd/', createProxyMiddleware({ target: 'http://172.16.15.200:9010',"changeOrigin": true }));  //http://172.16.14.17:9502/
};
