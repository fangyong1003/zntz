const { name } = require('./package.json');
const {
  override,
  fixBabelImports,
  addLessLoader,
  useEslintRc,
  addDecoratorsLegacy
} = require('customize-cra')

const variables = require('./src/styles/variables')
const antdThemes = require('./src/styles/antd')

const themes = {}
Object.keys(antdThemes).forEach(key => {
  themes['@' + key] = variables[key]
})
module.exports = {
  webpack: function override(config, env) {
    config.entry = config.entry.filter(
      (e) => !e.includes('webpackHotDevClient')
    );

    config.output.library = `${name}-[name]`;
    config.output.libraryTarget = 'umd';
    config.output.jsonpFunction = `webpackJsonp_${name}`;
    return config;
  },
  devServer: (configFunction) => {
    return function (proxy, allowedHost) {
      const config = configFunction(proxy, allowedHost);
      config.open = false;
      config.hot = false;
      config.headers = {
        'Access-Control-Allow-Origin': '*',
      };
      // Return your customised Webpack Development Server config.
      return config;
    };
  },
};
module.exports = override(
  fixBabelImports('import', {
    libraryName: 'antd', libraryDirectory: 'es', style: true
  }),
  addLessLoader({
    javascriptEnabled: true,
    modifyVars: themes,
    data: Object.keys(variables).map(key => `@${key}:${variables[key]}`).join(`\n`),
    localIdentName: '[local]--[hash:base64:5]'
  }),
  addDecoratorsLegacy(),
  useEslintRc()
)
