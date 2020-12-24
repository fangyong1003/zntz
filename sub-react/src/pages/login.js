import React from 'react'
import loginbg from '../assets/bgimage.png';

function Login(){
  return (
    <div className="App">
      <header className="App-header">
        <img src={loginbg} className="bgimg" alt="bgimage"/>
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
    </div>
  );
}

export default Login
