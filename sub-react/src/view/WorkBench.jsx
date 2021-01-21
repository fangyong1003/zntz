import React, {Component} from 'react'
import workBenchImg from '@assets/image/workBench.png'
import * as API from '@api/index'
export default class WorkBenck extends Component{
    formRef = React.createRef()
    state={
    }
    componentDidMount(){
    }
    render(){
        return(
            <div>
                {/* <img src={workBenchImg} style={{position:'relative',top:0,left:0}}/> */}
            </div>
        )
    }
}