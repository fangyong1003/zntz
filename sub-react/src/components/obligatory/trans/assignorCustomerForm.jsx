/* 单户债权管理-转让-委托人基本信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select, message} from 'antd';
import '@/assets/css/public.scss';
import moment from "moment";
import * as API from '@/api/index';

let timer = null;

class AssignorCustomerForm extends Component {
    editFormRef = React.createRef();
    state = {
        customerOptions: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        record.entrustDate = record.entrustDate && moment(record.entrustDate, 'YYYY-MM-DD');
        let assignorCustomerData = record.assignorCustomerData || {};
        delete assignorCustomerData.id;
        let params = {
            ...assignorCustomerData,
            entrustDate: record.entrustDate,
            type: assignorCustomerData.type === 'PERSON' ? '身份证' : assignorCustomerData.type
        };
        this.editFormRef.current.setFieldsValue(params);
    };
    getFormValue = () => {
        let values = Object.assign({}, this.editFormRef.current.getFieldsValue(true));
        values.entrustDate = values.entrustDate && moment(values.entrustDate).format('YYYY-MM-DD');
        return values;
    };
    selectSearch = (value, type) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(async () => {
                this.getOptions(value, type);
            }, 500);
        } else {
            this.setState({[`${type}`]: []});
        }
    };
    getOptions = (value, type) => {
        return API.POST(`/${API.ApiPath}/v1/customer/list`, {
            searchName: value,
            type: 'PERSON',
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let options = [];
                let data = res.data || {};
                (data.listSearchDTOList || []).forEach((item) => {
                    options.push({
                        label: item.name,
                        value: item.customerNo,
                        info: item
                    });
                });
                this.setState({[`${type}`]: options});
            } else {
                this.setState({[`${type}`]: []});
                message.error(res.msg);
            }
        });
    };
    selectChange = (value, option) => {
        option = option.info;
        if (value) {
            this.editFormRef.current.setFieldsValue({
                customerNo: option.customerNo,
                name: option.name,
                type: '身份证号',
                certNumber: option.certNumber
            });
        }
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>委托人基本信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="委托人名称：" name="name">
                                <Select showSearch defaultActiveFirstOption={false}
                                        showArrow={false} filterOption={false}
                                        options={this.state.customerOptions}
                                        onSearch={value => this.selectSearch(value, 'customerOptions')}
                                        onChange={this.selectChange}
                                        notFoundContent={null}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="证件类型：" name="type">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="证件号：" name="certNumber">
                                <Input placeholder="" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="委托日期" name="entrustDate">
                                <DatePicker format="YYYY-MM-DD"/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default AssignorCustomerForm;
