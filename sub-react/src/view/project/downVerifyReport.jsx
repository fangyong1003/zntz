import React, {Component} from 'react'
import {Row, Col, message, Button, Form, Upload } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import BraftEditor from 'braft-editor'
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
export default class downVerifyReport extends Component {
    submitformRef = React.createRef();
    state = {
        editorState:'',
        fileList:[],
    }
    submitContent = async () => {
        // 在编辑器获得焦点时按下ctrl+s会执行此方法
        // 编辑器内容提交到服务端之前，可直接调用editorState.toHTML()来获取HTML格式的内容
        const htmlContent = this.state.editorState.toHTML()
        // const result = await saveEditorContent(htmlContent)
        console.log(htmlContent);
    }
    handleEditorChange = (editorState) => {
        this.setState({ editorState })
    }
    submitForm = async () => {
        const values = await this.submitformRef.current.validateFields();
        console.log(values);
    }
    cancelSubmit = async () => {
        await this.submitformRef.current.resetFields();
    }
    render(){
        const detailMsg = this.props.detailMsg || {};
        const parWorkflowData = this.props.workflowData || {};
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
                    detailMsg.typeDetail=='LSG_DEBT'?<ProjectLgsWtdk details={detailMsg}/>:null
                }
                {
                    // 可交债
                    detailMsg.typeDetail=='LSG_EB'?<ProjectLgsKjz details={detailMsg}/>:null
                }
                {
                    // 可转债
                    detailMsg.typeDetail=='LSG_CB'?<ProjectLgsKzz details={detailMsg}/>:null
                }
                {
                    // 非上市股权直投
                    detailMsg.typeDetail=='GQ_DIRECT'?<ProjectGqFss details={detailMsg}/>:null
                }
                {
                    // 二级市场定增
                    detailMsg.typeDetail=='GQ_STOCK_INCREASE'?<ProjectGqEjdt details={detailMsg}/>:null
                }
                {
                    // 二级市场股票交易
                    detailMsg.typeDetail=='ZQ_STOCK_TRANS'?<ProjectZqEjtz details={detailMsg}/>:null
                }
                {
                    // 证券投资基金
                    detailMsg.typeDetail=='JJ_FUND'?<ProjectjjZqtz details={detailMsg}/>:null
                }
                <Form ref={this.submitformRef} name="submitFormName" onFinish={this.submitForm} className="common_formStyle accountForm">
                    {
                        // 上传（下载）控股审批单
                        parWorkflowData=='UPLOAD_GROUP_REPORT_APPROVAL'?<>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="控股审批单下载">
                                        <Button type="link" target="blank" href="">下载</Button>
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="控股审批单上传">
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
                            <Form.Item label="批复内容">
                                <BraftEditor value={this.state.editorState} onChange={this.handleEditorChange} onSave={this.submitContent}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        )
    }
}