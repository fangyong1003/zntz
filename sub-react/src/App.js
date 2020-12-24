import React from 'react';
import './App.css';
import { renderRoutes } from 'react-router-config'
import { BrowserRouter as Router } from 'react-router-dom'
import routes from './routes/index'

function App() {
  return (
    <div className="App">
      <Router>
          {renderRoutes(routes)}
        </Router>
    </div>
  );
}

export default App;
