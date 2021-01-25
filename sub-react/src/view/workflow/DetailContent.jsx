import React, {Component} from 'react'
import {Row, Col , Form, Divider, Table, Button } from 'antd';
import { tableStyleFun } from '@public/'
import NodeDetail from '@view/workflow/NodeDetail.jsx'
export default class DetailMsg extends Component{
    formRef = React.createRef()
    state={
        list: [
            {
                title: 'ID',
                dataIndex: 'tempId',
                key: 'tempId',
                width:100,
            },
            {
                title: '节点名称',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '执行角色',
                dataIndex: 'userRoleName',
                key: 'userRoleName',
                width:150,
                render:(text,record,index) =>(<div>{this.returuserRoleName(record.wfModelExecuteList || '')}</div>)
            },
            {
                title: '执行人',
                dataIndex: 'userName',
                key: 'userName',
                width:150,
                render:(text,record,index) =>(<div>{this.returuserName(record.wfModelExecuteList || '')}</div>)
            },
			{
				title: '操作',
				dataIndex: '',
				key: 'index',
                width:150,
                render: (text,index) =>
                    (text.type!='START_NODE'&&text.type!='END_NODE')?
                    (
                        <span key={index}>
						    <Button type="link" className="goldLink" size="small" onClick={()=>{this.lookNodeDetail(text)}}>查看</Button>
                        </span>
                    )
                    :null
            },
        ],
    }
    returuserRoleName = (obj) => {
        var strArr =[];
        if(obj){
            for(var key in obj){
                if(obj[key].userRoleName){
                    strArr.push(obj[key].userRoleName)
                }
            }
        }
      return strArr.join(',');
    }
    returuserName = (obj) => {
        var strArr =[];
        if(obj){
            for(var key in obj){
                if(obj[key].userName){
                    if(obj[key].userName){
                        strArr.push(obj[key].userName)
                    }
                }
            }
        }
        return strArr.join(',');
    }
    lookNodeDetail = (text) => {
        this.$NodeDetail.openDialog(text);
    }
    render(){
        let infoMsg = this.props.detailInfo;
        return(
            <div>
                <Form labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} >
                    <Row>
                        <Col span={12}>
                            <Form.Item label="企业名称：">{infoMsg.companyName}</Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="流程名称：">{infoMsg.name}</Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="流程类型：">{infoMsg.type}</Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="流程结束通知所有人：">{infoMsg.noticeStatus==1?'是':'否'}</Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="模板唯一编码：">{infoMsg.businessCode}</Form.Item>
                        </Col>
                    </Row>
                    <Divider/>
                    <Row>
                        <Col span={24}>
                            <Table rowKey={e => e.id} bordered={false} className="common_table" columns={this.state.list} dataSource={infoMsg.wfModelTaskList||[]} pagination={false} rowClassName={(record, index) => tableStyleFun(index)}/>
                        </Col>
                    </Row>
                </Form>
                <NodeDetail onRef={(ref)=> {this.$NodeDetail=ref}}/>
            </div>
        )
    }
}