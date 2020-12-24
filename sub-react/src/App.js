import React, { Component } from 'react'
import './App.css';
import { renderRoutes } from 'react-router-config'
import { BrowserRouter as Router } from 'react-router-dom'
import routes from './routes/index'

export default class App extends Component {
  render () {
    return (
      <div>
        <Router>
          {renderRoutes(routes)}
        </Router>
      </div>
    )
  }
}

