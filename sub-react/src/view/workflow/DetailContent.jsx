import React, {Component} from 'react'
import {Row, Col , Form, Divider, Table, Button } from 'antd';
import NodeDetail from '@view/workflow/NodeDetail.jsx'
export default class DetailMsg extends Component{
    formRef = React.createRef()
    state={
        list: [
            {
                title: '节点名称',
                dataIndex: 'id',
                key: 'id',
                width:150,
            },
            {
                title: '节点类型',
                dataIndex: 'name',
                key: 'name',
                width:150,
            },
            {
                title: '执行角色',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width:150,
            },
            {
                title: '执行人',
                dataIndex: 'userName',
                key: 'userName',
                width:150,
            },
			{
				title: '操作',
				dataIndex: '',
				key: '',
                width:150,
                render: (text,index) =>
                    (text.type!='START_NODE'&&text.type!='END_NODE')?
                    (
                        <span key={index}>
						    <Button type="link" size="small" onClick={()=>{this.lookNodeDetail(text)}}>查看</Button>
                        </span>
                    )
                    :null
            },
        ],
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
                    <Divider/>
                    <Row>
                        <Col span={24}>
                            <Table bordered={true} columns={this.state.list} dataSource={infoMsg.wfModelTaskList||[]} pagination={false}/>
                        </Col>
                    </Row>
                </Form>
                <NodeDetail onRef={(ref)=> {this.$NodeDetail=ref}}/>
            </div>
        )
    }
}