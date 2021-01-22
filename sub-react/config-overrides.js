const { name } = require('./package.json');
const path = require('path')

module.exports = {
  webpack: function override(config, env) {
    config.entry = config.entry.filter(
      (e) => !e.includes('webpackHotDevClient')
    );
    config.resolve.alias = {
      ...config.resolve.alias,
      ['@assets']: path.resolve(__dirname, './src/assets'),
      ['@api']: path.resolve(__dirname, './src/api'),
      ['@view']: path.resolve(__dirname, './src/view'),
      ['@public']: path.resolve(__dirname, './src/public'),
      ['@components']: path.resolve(__dirname, './src/components'),
      ['@']: path.resolve(__dirname, './src'),
    };
    config.output.library = `${name}-[name]`;
    config.output.libraryTarget = 'umd';
    config.output.jsonpFunction = `webpackJsonp_${name}`;
    return config;
  },
  devServer: (configFunction) => {
    return function (proxy, allowedHost) {
      const config = configFunction(proxy, allowedHost);
      config.open = false;
      config.hot = true;
      config.headers = {
        'Access-Control-Allow-Origin': '*',
      };
      // Return your customised Webpack Development Server config.
      return config;
    };
  },
};
