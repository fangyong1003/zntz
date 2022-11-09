/* 单户债权管理-新增/编辑-债权基本信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select, Tooltip} from 'antd';
import '@/assets/css/public.scss';
import Big from "big.js";
import moment from "moment";

class ObligatoryRightForm extends Component {
    editFormRef = React.createRef();
    state = {
        judicialStatusOptions: [//司法状态
            {label: '未诉', value: '未诉'},
            {label: '财保', value: '财保'},
            {label: '起诉 ', value: '起诉 '},
            {label: '开庭', value: '开庭'},
            {label: '判决', value: '判决'},
            {label: '裁定', value: '裁定'},
            {label: '首次执行', value: '首次执行'},
            {label: '恢复执行', value: '恢复执行'},
            {label: '终本执行', value: '终本执行'},
            {label: '和解', value: '和解'},
            {label: '破产重整', value: '破产重整'},
            {label: '其他', value: '其他'}
        ],
        disposalStatusOptions: [//处置状态
            {label: '清收中', value: '0'},
            {label: '转让', value: '1'},
            {label: '销账', value: '2'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        record.baseDate = record.baseDate && moment(record.baseDate, 'YYYY-MM-DD');
        record.concernDate = record.concernDate && moment(record.concernDate, 'YYYY-MM-DD');
        this.editFormRef.current.setFieldsValue(record);
    };
    getFormValue = () => {
        let values = this.editFormRef.current.getFieldsValue();
        values.baseDate = values.baseDate && moment(values.baseDate).format('YYYY-MM-DD');
        values.concernDate = values.concernDate && moment(values.concernDate).format('YYYY-MM-DD');
        return values;
    };
    validatorNumber = (rule, value, callback) => {
        let reg = /^\d*(\.\d*)?$/;
        if (value === '' || value === undefined) {
            if (rule.required) {
                callback('不能为空');
            } else {
                callback();
            }
        } else if (reg.test(value)) {
            callback();
        } else {
            callback('仅支持数字格式');
        }
    };
    onValuesChange = (changedValues, allValues) => {
        if (allValues.principal && allValues.interest) {
            let total = new Big(allValues.principal).plus(new Big(allValues.interest));
            this.editFormRef.current.setFieldsValue({totalRealPrincipalInterest: Number(total).toFixed(2)});
        }
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>债权基本信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}
                      onValuesChange={this.onValuesChange}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="基准日" name="baseDate" rules={[{required: true, message: '不能为空'}]}>
                                <DatePicker format="YYYY-MM-DD"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="司法状态：" name="judicialStatus" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.judicialStatusOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="诉讼法院：" name="litigationCourt">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债权本金：" name="principal"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债权利息：" name="interest"
                                       rules={[{required: true, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="本息合计：" name="totalRealPrincipalInterest"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="处置状态：" name="disposalStatus">
                                <Select options={this.state.disposalStatusOptions} disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 16}} lg={{span: 24}}>
                            <Form.Item label="司法状态备注：" name="judicialStatusRemark">
                                <Input placeholder="请输入" style={{width: '100%'}}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="关注日" name="concernDate">
                                <Tooltip title='关注日为债权法律允许有效追偿时间'>
                                    <DatePicker format="YYYY-MM-DD"/>
                                </Tooltip>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 16}} lg={{span: 24}}>
                            <Form.Item label="关注日说明：" name="concernDateRemark">
                                <Input placeholder="请输入" style={{width: '100%'}}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default ObligatoryRightForm;
