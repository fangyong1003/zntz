import React, {Component} from 'react'
import {Row, Col, Modal, message, Row, Col, Form, Input, Select } from 'antd';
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
    openDialog = async () => {
        await this.formRef.current.resetFields();
        this.setState({dialogVisible:true});
        this.getPersonOption();
    }
    getPersonOption = () => {
		API.POST(`/sys/v1/operator/list`).then(res=>{
             if(res.code=='000000'){
                this.setState({peopleOption:res.data});
            }else{
                this.setState({peopleOption:[]});
                message.error(res.msg)
            }
		})
    }
	formSubmit = async ()=>{
        const values = await this.submitformRef.current.validateFields();
		API.POST(`/${API.ApiPath}/v1/approval/actual/forward`,{
            processId:'',
            executeId:'',
            forwardTitle:values.forwardTitle,
            targetUserIdList:values.targetUserIdList,
        }).then(res=>{
             if(res.code=='000000'){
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
            <Modal title="转发" maskClosable={false} forceRender visible={this.state.visible} onOk={this.formSubmit} onCancel={this.cancelDialog}
            footer={[
                <Button className="defaultBtn" onClick={this.cancelDialog}>取消</Button>,
                <Button className="goldBtn" onClick={this.formSubmit}>确定</Button>,
            ]}>
                <Form ref={this.formRef} name="searchform" className="common_formStyle accountForm">
                    <Row>
                        <Col>
                            <Form.Item label="转发人员" name="targetUserIdList" rules={[{ required: true, message: '转发人员不能为空' }]}>
                                <Select placeholder="请选择" multiple>
                                    {
                                        (this.state.peopleOption||[]).map(item=><Option value={item.id} key={item.id}>{item.name}</Option>)
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row>
                        <Col>
                            <Form.Item label="转发说明" name="forwardTitle" rules={[{ required: true, message: '转发说明不能为空' }]}>
                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入转发说明" maxLength={200} showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>
		)
    }
}
export default Transmit
