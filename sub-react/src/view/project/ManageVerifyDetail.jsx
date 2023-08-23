import React, {Component} from 'react'
import {Row, Col, Button, Form, Input, message} from 'antd';
// import BraftEditor from 'braft-editor'
import * as API from '@api/index'
import 'braft-editor/dist/index.css'
import '@assets/css/public.scss'
const { TextArea } = Input;
export default class ManageVerifyDetail extends Component {
    submitformRef = React.createRef();
    componentDidMount(){
        this.props.onRef(this);
    }
    setReviewRemark = objVal => {
        let reviewRemark = objVal.reviewRemark
        let projectBaseDTO = (objVal || {}).projectBaseDTO;
        if(projectBaseDTO && projectBaseDTO.type === 'ALLOTMENT') {
            reviewRemark = projectBaseDTO.reviewRemark
        }
        this.submitformRef.current.setFieldsValue({
            // reviewRemark: BraftEditor.createEditorState(objVal?objVal.reviewRemark:'')
            reviewRemark: reviewRemark
        })
    }
    submitForm = async () => {
        const values = await this.submitformRef.current.validateFields();
        return {
            ...values,
            // reviewRemark:values.reviewRemark.toHTML(),
            reviewRemark:values.reviewRemark,
        }
    }
    cancelSubmit = async () => {
        await this.submitformRef.current.resetFields();
    }
    downGroupReports = () => {
        let projectNo = this.props.detailMsg.projectNo
        let projectBaseDTO = (this.props.detailMsg || {}).projectBaseDTO;
        if(projectBaseDTO && projectBaseDTO.type === 'ALLOTMENT') {
            projectNo = projectBaseDTO.projectNo
        }
        API.GET(`/${API.ApiPath}/v1/project/group/report/apply`,{projectNo: projectNo}).then(res=>{
            if(res.code=='000000'){
                window.open(res.data);
            }else{
                message.error(res.msg);
            }
        })
    }
    render(){
        const parWorkflowData = this.props.workflowData || {};
        return(
            <div>
                <Form ref={this.submitformRef} name="submitFormName" onFinish={this.submitForm} className="common_formStyle accountForm" style={{marginTop:'20px'}}>
                    {
                        // 风控总复核控股批单、董事长复核控股批单
                        (parWorkflowData.businessCode=='DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL'||parWorkflowData.businessCode=='CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL')?<>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="控股审批单">
                                        <Button type="link" onClick={this.downGroupReports}>下载</Button>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </>:null
                    }
                    <Row>
                        <Col span={24}>
                            <Form.Item label="批复内容" name="reviewRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                {/* <BraftEditor  placeholder="请输入内容"/> */}
                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入批复内容" maxLength={500} showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        )
    }
}
