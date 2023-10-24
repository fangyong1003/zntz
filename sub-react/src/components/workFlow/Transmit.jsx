import React, {Component} from 'react'
import {Modal, message, Row, Col, Form, Input, Select, Button, Checkbox} from 'antd';
import * as API from '@api/index'
import '@assets/css/public.scss'
const { Option } = Select;
const { TextArea } = Input;
class Transmit extends Component {
    formRef = React.createRef()
    state = {
        dialogVisible:false,
        peopleOption:[],
    }
    componentDidMount(){
        this.props.onRef && this.props.onRef(this);
    }
    openDialog = () => {
        this.setState({dialogVisible:true}, () => {
            this.formRef.current.resetFields();
            this.getPersonOption();
        });
    }
    getPersonOption = () => {
		API.POST(`/common/sys/v1/operator/list`,{
            pageNum: 1,
            pageSize: 200,
        }).then(res=>{
             if(res.code=='000000'){
                this.setState({peopleOption:res.data?res.data.list:[]});
            }else{
                this.setState({peopleOption:[]});
                message.error(res.msg)
            }
		})
    }
	formSubmit = async ()=>{
        const values = await this.formRef.current.validateFields();
		API.POST(`/common/v1/workflow/forward`,{
            taskId:this.props.workflowData.taskId,
            notifyAssigner:values.notifyAssigner,
            remark:values.forwardTitle,
            taskStatus: 'todo',
            forwardAssignee:values.targetUserIdList,
        }).then(res=>{
             if(res.code=='000000'){
                this.setState({dialogVisible:false});
                message.success(res.msg);
                this.props.closeModal();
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
            <Modal title="转发" maskClosable={false} visible={this.state.dialogVisible} onOk={this.formSubmit} onCancel={this.cancelDialog} width="50%"
            footer={[
                <Button key='cancel' className="defaultBtn" onClick={this.cancelDialog}>取消</Button>,
                <Button key='submit' className="goldBtn" onClick={this.formSubmit}>确定</Button>,
            ]}>
                <Form ref={this.formRef} name="searchform" className="common_formStyle accountForm" initialValues={{notifyAssigner: false}}>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="转发人员" name="targetUserIdList" rules={[{ required: true, message: '转发人员不能为空' }]} className="selectForm">
                                <Select placeholder="请选择" mode="multiple" size="large" allowClear getPopupContainer={triggerNode => triggerNode.parentElement}>
                                    {
                                        (this.state.peopleOption||[]).map(item=><Option value={item.operatorNo} key={item.operatorNo}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="转发说明" name="forwardTitle" rules={[{ required: true, message: '转发说明不能为空' }]} className="textareaForm">
                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入转发说明" maxLength={200} showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={24}>
                            <Form.Item  name="notifyAssigner" valuePropName="checked"  className="goldCheckBox">
                                <Checkbox>转发接收人批注后通知我</Checkbox>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
		)
    }
}
export default Transmit
