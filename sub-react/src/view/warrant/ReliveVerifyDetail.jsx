import React, {Component} from 'react'
import { Divider } from 'antd'
import '@assets/css/public.scss'
export default class ReliveVerifyDetail extends Component {
    render(){
        const detailMsg = this.props.detailMsg.relieveDetail || {};
        return(
            <div>
                <Divider orientation="left" style={{fontWeight:'bold'}}>解除</Divider>
                <table className="commonTable">
                    <tbody>
                        <tr>
                            <td>项目名称</td>
                            <td>{detailMsg?detailMsg.projectName:null}</td>
                            <td>担保类型</td>
                            <td>{detailMsg?detailMsg.typeStr:null}</td>
                        </tr>
                        <tr>
                            <td>解除日期</td>
                            <td>{detailMsg?detailMsg.applyTime:null}</td>
                            <td>解除原因</td>
                            <td>{detailMsg?detailMsg.remark:null}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        )
    }
}