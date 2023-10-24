import React, {Component} from 'react'
import {Row, Col, message, Button, Form, Upload, Input } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
// import BraftEditor from 'braft-editor'
import 'braft-editor/dist/index.css'
import '@assets/css/public.scss'
import * as API from '@api/index'

import ProjectLgsWtdk from '@view/project/ProjectLgsWtdk.jsx'
import ProjectLgsKzz from '@view/project/ProjectLgsKzz.jsx'
import ProjectLgsKjz from '@view/project/ProjectLgsKjz.jsx'
import ProjectGqFss from '@view/project/ProjectGqFss.jsx'
import ProjectGqEjdt from '@view/project/ProjectGqEjdt.jsx'
import ProjectZqEjtz from '@view/project/ProjectZqEjtz.jsx'
import ProjectjjZqtz from '@view/project/ProjectjjZqtz.jsx'
import AllotmentDisposalDetail from "@/components/project/disposal/detail/allotmentDisposalDetail";
import AllotmentBasic from "@/components/project/detail/allotmentBasic";

const { TextArea } = Input;
export default class downVerifyReport extends Component {
    submitformRef = React.createRef();
    state = {
        fileList:[],
    }
    componentDidMount(){
        this.props.onRef && this.props.onRef(this);
    }

    getAllotmentDisposal = (operationType) => {
        return operationType === 'ALLOTMENT_REPAY' || operationType === 'PROJECT_PA_EXTENSION' || operationType === 'PROJECT_PA_ACQUISITION' || operationType === 'PROJECT_PA_OVER'
    };
    init = () => {
        let detailMsg = this.props.detailMsg || {}
        let {projectBaseDTO = {}} = detailMsg;
        if(this.getAllotmentDisposal(projectBaseDTO.operationType)) {
            this.$AllotmentDisposalDetail.init()
        } else {
            if (projectBaseDTO.typeDetail === 'PA_ACQUISITION') {
                this.$AllotmentBasic.init(projectBaseDTO);
            }
        }
    };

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
        this.setState({fileList:[]})
        await this.submitformRef.current.resetFields();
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
        const detailMsg = this.props.detailMsg || {};
        const parWorkflowData = this.props.workflowData || {};
        let projectBaseDTO = detailMsg.projectBaseDTO;
        const fileChange = info => {
            if(info.file.status === 'error'){
                message.error('上传失败')
                info.fileList.pop();
            }else if(info.file.status === 'done'){
                if(info.file.response.code!='000000'){
                    message.error(info.file.response.msg)
                    info.fileList.pop();
                }
            }
            this.setState({
                fileList:info.fileList,
            })
        }
        const handlePreview = async file => {
            window.open(file.response.data.url)
        };
        return(
            <div>
                {
                    // 委托贷款、明股实债
                    (detailMsg.typeDetail=='LSG_DEBT_WTDK'||detailMsg.typeDetail=='LSG_DEBT_MGSZ'||detailMsg.typeDetail=='LSG_DEBT_XTDK'||detailMsg.typeDetail=='LSG_DEBT_GDJK'||detailMsg.typeDetail=='LSG_OTHER')?<ProjectLgsWtdk details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 可交债
                    detailMsg.typeDetail=='LSG_EB'?<ProjectLgsKjz details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 可转债
                    detailMsg.typeDetail=='LSG_CB'?<ProjectLgsKzz details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 非上市股权直投
                    detailMsg.typeDetail=='GQ_DIRECT'?<ProjectGqFss details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 二级市场定增
                    detailMsg.typeDetail=='GQ_STOCK_INCREASE'?<ProjectGqEjdt details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 二级市场股票交易
                    detailMsg.typeDetail=='ZQ_STOCK_TRANS'?<ProjectZqEjtz details={detailMsg} parWorkflowData={parWorkflowData} listType="verifyType"/>:null
                }
                {
                    // 证券投资基金
                    detailMsg.typeDetail=='JJ_FUND'?<ProjectjjZqtz details={detailMsg}/>:null
                }
                {
                    //不良资产
                    projectBaseDTO &&
                    (projectBaseDTO.type === 'ALLOTMENT' && this.getAllotmentDisposal(projectBaseDTO.operationType) ?
                    <AllotmentDisposalDetail onRef={ref => this.$AllotmentDisposalDetail = ref} details={detailMsg} listType="verifyType" parWorkflowData={parWorkflowData}/> :
                    <AllotmentBasic onRef={ref => this.$AllotmentBasic = ref} details={detailMsg} listType="verifyType" parWorkflowData={parWorkflowData}/>)
                }
                <Form ref={this.submitformRef} name="submitFormName" onFinish={this.submitForm} className="common_formStyle accountForm" style={{marginTop:'20px'}}>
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
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="上传控股审批单" name="approvalGroupReport" rules={[{ required: true, message: '不能为空' }]}>
                                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList} onChange={fileChange} onPreview={handlePreview} multiple listType="picture-card">
                                            {this.state.fileList.length >= 10 ? null : <PlusOutlined/>}
                                        </Upload>
                                    </Form.Item>
                                </Col>
                            </Row>
                        </>:null
                    }
                    <Row>
                        <Col span={24}>
                            <Form.Item label="批复内容" name="reviewRemark" rules={[{ required: true, message: '不能为空' }]} className="textareaForm">
                                {/* <BraftEditor placeholder="请输入内容"/> */}
                                <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入批复内容" maxLength={500} showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        )
    }
}
