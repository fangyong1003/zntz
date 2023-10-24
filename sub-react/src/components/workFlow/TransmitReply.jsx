import React, {Component} from 'react'
import { Modal, message, Row, Col, Form, Input, Button } from 'antd';
import VerifyDetail from '@view/project/VerifyDetail.jsx'
import * as API from '@api/index'
import '@assets/css/public.scss'
const { TextArea } = Input;
class TransmitReply extends Component {
    formRef = React.createRef()
    state = {
        dialogVisible:false,
        fileList:[],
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

    lookModel = () => {
        let params = new URLSearchParams();
        let projectApplyId = this.props.detailMsg.id
        let projectBaseDTO = (this.props.detailMsg || {}).projectBaseDTO;
        if(projectBaseDTO && projectBaseDTO.type === 'ALLOTMENT') {
            projectApplyId = projectBaseDTO.id
        }
        params.append("projectApplyId",projectApplyId);
        API.downLoad(`/${API.ApiPath}/v1/project/group/report/model`,params)
    }



	render(){
        const parWorkflowData = this.props.workflowData || {};
		return (    
            <Modal title="项目审批" maskClosable={false} forceRender visible={this.state.dialogVisible} onOk={this.formSubmit} onCancel={this.cancelDialog} width="80%"
            footer={[
                <Button className="defaultBtn" onClick={this.cancelDialog}>取消</Button>,
                <Button className="goldBtn" onClick={this.formSubmit}>确定</Button>,
            ]}>
                    {
                                (parWorkflowData.businessCode!='UPLOAD_GROUP_REPORT_APPROVAL'&&
                                parWorkflowData.businessCode!='DIRECTOR_ENDORSEMENT_APPROVAL'&&
                                parWorkflowData.businessCode!='GENERATE_GROUP_REPORT_APPROVAL'&&
                                parWorkflowData.businessCode!='DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL'&&
                                parWorkflowData.businessCode!='CHAIRMAN_ENDORSEMENT_APPROVAL'&&
                                parWorkflowData.businessCode!='CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL')?<VerifyDetail countMsg={this.props.countMsg} detailMsg={this.props.detailMsg} parWorkflowData={parWorkflowData}/>:null
                   }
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

                    {
                        // 上传（下载）控股审批单
                        parWorkflowData.businessCode=='UPLOAD_GROUP_REPORT_APPROVAL'?<>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="下载控股审批单">
                                        <Button type="link" target="blank" onClick={this.lookModel}>下载</Button>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </>:null
                    }

                <Form ref={this.formRef} name="searchform" className="common_formStyle accountForm">
                    <div  className="titlest">回复</div>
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
