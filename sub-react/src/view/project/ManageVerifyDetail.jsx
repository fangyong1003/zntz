import React, {Component} from 'react'
import {Row, Col, message, Button, Form} from 'antd';
import BraftEditor from 'braft-editor'
import 'braft-editor/dist/index.css'
import '@assets/css/public.scss'
export default class ManageVerifyDetail extends Component {
    submitformRef = React.createRef();
    state = {
        editorState:'',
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
        const parWorkflowData = this.props.workflowData || {};
        return(
            <div>
                <Form ref={this.submitformRef} name="submitFormName" onFinish={this.submitForm} className="common_formStyle accountForm">
                    {
                        // 风控总复核控股批单、董事长复核控股批单
                        (parWorkflowData=='DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL'||parWorkflowData=='CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL')?<>
                            <Row>
                                <Col span={24}>
                                    <Form.Item label="控股审批单">
                                        <Button type="link" target="blank" href="">下载</Button>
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