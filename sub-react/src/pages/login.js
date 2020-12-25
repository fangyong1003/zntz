import React, { Component } from 'react'
import loginbg from '../assets/bgimage.png';

export default class Login extends Component {
    a(){
      console.log(this.props)
    }
    componentWillMount(){
      this.a()
    }
    render(){
      return (
        <img src={loginbg} className="bgimg" alt="bgimage"/>
      )
    }
}

