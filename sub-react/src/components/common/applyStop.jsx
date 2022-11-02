/*申请-终止*/
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import {Button, Col, Form, Input, message, Row} from "antd";
import moment from "moment";

const {TextArea} = Input;

class ApplyStop extends Component {
    stopFormRef = React.createRef();

    state = {
        record: {},
        loading: false,
        url:'',
        method:'GET',
        params:{}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    resetForm = () => {
        this.stopFormRef.current.resetFields();
    };
    init = (record, requestInfo) => {
        this.setState({
            record: record || {},
            url: requestInfo.url || '',
            method: requestInfo.method || 'GET',
            params: requestInfo.params || {applyId: record.id}
        });
    };
    submit = () => {
        this.stopFormRef.current.validateFields().then(values => {
            this.setState({loading: true});
            let params = Object.assign(this.state.params, values);
            API[this.state.method](this.state.url, params).then((res) => {
                this.setState({loading: false});
                if (res.code === '000000') {
                    message.success(res.msg);
                    this.props.goBack(true);
                } else {
                    message.error(res.msg);
                }
            });
        }).catch(errorInfo => {
            console.log(errorInfo);
        });
    };

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle">终止</p>
                <Form ref={this.stopFormRef} className="common_formStyle accountForm"
                      labelAlign="left" labelWrap colon={false}>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name={this.props.formName || 'remark'} className="textareaForm"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入申请说明" maxLength={500}
                                          showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={this.props.goBack}>关闭</Button>
                    <Button className="goldBtn" onClick={this.submit} loading={this.state.loading}>提交</Button>
                </div>
            </div>
        );
    }
}

export default ApplyStop;
