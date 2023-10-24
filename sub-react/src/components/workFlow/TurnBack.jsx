import React, {Component} from 'react';
import {Modal, message, Row, Col, Form, Input, Select, Button, Checkbox, Radio} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
const { TextArea } = Input;
const {Option} = Select;

class Transmit extends Component {
  formRef = React.createRef();
  state = {
    dialogVisible: false,
    workflowData: '',
    url: ''
  };

  componentDidMount() {
    this.props.onRef && this.props.onRef(this);
    
  }

  openDialog = (url,workflowData) => {
    this.setState({
      dialogVisible: true,
      url: url,
      workflowData: workflowData
    });
  };
  cancelDialog = () => {
    this.setState({dialogVisible:false});
    this.formRef.current.resetFields();
  }

  confirmTurnBack = async () => {
    try {
        const verifyData = await this.formRef.current.validateFields();
        //组装数据
        let formData={
            applyId:this.state.workflowData.businessKey,
            taskId:this.state.workflowData.taskId,
            backTaskKey:verifyData.backTaskKey,
            taskResult:'back',
            procInstId:this.state.workflowData.procInstId,
            remark:verifyData.remark,
            turnBackToApplicant:verifyData.backTaskKey=='applyStart'?1:0,
            redoAll: verifyData.redoAll
        };
        API.POST(this.state.url, formData).then(res => {
            if (res.code === '000000') {
              this.setState({dialogVisible:false});
              message.success(res.msg);
              this.props.closeModal();
            } else {
                message.error(res.msg);
            }
        });
    } catch (e) {
        this.setState({loading: false});
    }
};

  cancelDialog = () => {
    this.setState({dialogVisible: false});
    this.formRef.current.resetFields();
  };

  render() {
    return (
      <Modal title="退回" maskClosable={false} visible={this.state.dialogVisible} onOk={this.formSubmit}
             onCancel={this.cancelDialog} width="50%"
             footer={[
               <Button key="cancel" className="defaultBtn" onClick={this.cancelDialog}>取消</Button>,
               <Button key="submit" className="goldBtn" onClick={this.confirmTurnBack}>确定</Button>
             ]}>
        <Form ref={this.formRef} name="searchform" className="common_formStyle accountForm">
          <Row>
            <Col span={24}>
              <Form.Item label="退回：" name="backTaskKey" rules={[{required: true, message: '退回节点不能为空'}]}>
                <Select allowClear={true}>
                  {
                    (this.state.workflowData.turnBackList || []).map(item => <Option value={item.taskKey}
                                                                          key={item.taskKey}>{item.taskName}</Option>)
                  }
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row>
              <Col span={24}>
                  <Form.Item label="退回说明" name="remark" className="textareaForm">
                      <TextArea autoSize={{ minRows: 5, maxRows: 10 }} placeholder="请输入退回说明" maxLength={500} showCount/>
                  </Form.Item>
              </Col>
          </Row>
          <Row>
            <Col span={24}>
              <Form.Item label="退回后再提交方式" name="redoAll"
                         rules={[{required: true, message: '退回后再提交方式不能为空'}]}>
                <Radio.Group>
                  <Radio value={true}>逐级审批</Radio>
                  <Radio value={false}>直达本节点</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    );
  }
}

export default Transmit;