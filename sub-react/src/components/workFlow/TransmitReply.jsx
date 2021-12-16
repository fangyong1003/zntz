import React, {Component} from 'react'
import { Modal, message, Row, Col, Form, Input, Button } from 'antd';
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TextArea } = Input;
class TransmitReply extends Component {
    formRef = React.createRef()
    state = {
        dialogVisible:false,
    }
    componentDidMount(){
        this.props.onRef(this)
    }
    openDialog = async () => {
        await this.formRef.current.resetFields();
        this.setState({dialogVisible:true});
    }
	formSubmit = async ()=>{
        const values = await this.formRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/approval/actual/forward/execute`,{
            processId:this.props.workflowData.processId,
            executeId:this.props.workflowData.executeId,
            remark:values.remark,
        }).then(res=>{
             if(res.code=='000000'){
                this.props.getOuterRecord();
                message.success(res.msg)
                this.setState({dialogVisible:false});
            }else{
                message.error(res.msg)
            }
		})
    }
    cancelDialog = () => {
        this.setState({dialogVisible:false});
        this.formRef.current.resetFields();
    }
	render(){
		return (    
            <Modal title="回复" maskClosable={false} forceRender visible={this.state.dialogVisible} onOk={this.formSubmit} onCancel={this.cancelDialog} width="80%"
            footer={[
                <Button className="defaultBtn" onClick={this.cancelDialog}>取消</Button>,
                <Button className="goldBtn" onClick={this.formSubmit}>确定</Button>,
            ]}>
                <Form ref={this.formRef} name="searchform" className="common_formStyle accountForm">
                    <Row>
                        <Col span={24}>
                            <Form.Item label="审批说明" name="remark" rules={[{ required: true, message: '回复内容不能为空' }]} className="textareaForm">
                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入回复内容" maxLength={200} showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
		)
    }
}
export default TransmitReply
