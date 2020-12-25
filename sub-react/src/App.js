import React, { Component } from 'react'
import './App.css';
import { renderRoutes } from 'react-router-config'
import { BrowserRouter as Router } from 'react-router-dom'
import routes from './routes/index'
import {observer, Provider} from 'mobx-react'
import {configure} from 'mobx'
import rootStore from './stores/RootStore'
configure({enforceActions: 'always'})

// @observer
export default class App extends Component{
  constructor(props){
    super(props)
  }
  render () {
    return (
      <div>
        <Provider rootStore={rootStore}>
          <Router>
            {renderRoutes(routes)}
          </Router>
          </Provider>
      </div>
    )
  }
}
