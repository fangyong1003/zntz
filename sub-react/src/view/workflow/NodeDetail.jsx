import React, {Component} from 'react'
import {Row, Col , Modal, Form } from 'antd';
export default class NodeDetail extends Component{
    formRef = React.createRef()
    state={
        visible:false,
        row:'',
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    openDialog = (row) => {
        this.setState({
            row:row,
            visible:true,
        });
    }
	closeDialogs = () => {
		this.setState({
		  	visible: false,
        });
    }
    render(){
        let rowData = this.state.row;
        let nodePerson = (
            (rowData.wfModelExecuteList || []).map(item=>(
                <div key={item.id}>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="企业名称：">{item.userCompanyName}</Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="执行角色：">{item.userName}</Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={12}>
                            <Form.Item label="操作权限：">{item.wfModelExecutePermissionArray}</Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item label="业务编码：">{item.businessCode}</Form.Item>
                        </Col>
                    </Row>
                    {
                        (item.wfModelExecuteList || []).map(items=>(
                            <Row key={items.id}>
                                <Col span={12}>
                                    <Form.Item label="附属资料名称：">{items.dataName}</Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="附属资料类型：">{items.dataType}</Form.Item>
                                </Col>
                            </Row>
                        ))
                    }
                </div>
            ))
        )
        return(
            <div>
                <Modal title="查看节点信息" visible={this.state.visible} okType="primary" okText="确 认" onOk={this.closeDialogs} onCancel={this.closeDialogs} cancelText="关 闭" style={{minWidth:'960px'}}>
                    <Form ref={this.formRef} labelCol={{ span: 9 }} wrapperCol={{ span: 12 }} >
                        <Row>
                            <Col span={12}>
                                <Form.Item label="节点名称：">{rowData.name}</Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="节点类型：">{rowData.executeTypeStr}</Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={12}>
                                <Form.Item label="业务编码：">{rowData.businessCode}</Form.Item>
                            </Col>
                        </Row>
                        {nodePerson}
                    </Form>
                </Modal>                
            </div>
        )
    }
}