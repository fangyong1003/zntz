/* 单户债权管理-自营处置申请-销账 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Select} from 'antd';
import '@/assets/css/public.scss';
import Big from "big.js";
import moment from "moment";

let {TextArea} = Input;

class DisposalWriteOffForm extends Component {
    editFormRef = React.createRef();
    state = {
        judicialStatusOptions: [//司法状态
            {label: '未诉', value: '未诉'},
            {label: '财保', value: '财保'},
            {label: '起诉', value: '起诉'},
            {label: '开庭', value: '开庭'},
            {label: '判决', value: '判决'},
            {label: '裁定', value: '裁定'},
            {label: '首次执行', value: '首次执行'},
            {label: '恢复执行', value: '恢复执行'},
            {label: '终本执行', value: '终本执行'},
            {label: '和解', value: '和解'},
            {label: '破产重整', value: '破产重整'},
            {label: '其他', value: '其他'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (obligorApplyWrapper, modalType) => {
        //债权本息=债权本金+债权利息
        let totalPrincipalInterest = new Big(obligorApplyWrapper.principal || 0).plus(new Big(obligorApplyWrapper.interest || 0)).toFixed(2);
        //收回本息=收回本金+收回利息
        let totalRealPrincipalInterest = new Big(obligorApplyWrapper.realPrincipal || 0).plus(new Big(obligorApplyWrapper.realInterest || 0)).toFixed(2);
        //总完成率=收回本息合计/债权本息
        let completeRate = new Big(totalRealPrincipalInterest || 0).div(new Big(totalPrincipalInterest || 0)).times(100).toFixed(2);
        let editForm = {
            baseDate: obligorApplyWrapper.baseDate && moment(obligorApplyWrapper.baseDate, 'YYYY-MM-DD'),
            totalPrincipalInterest: totalPrincipalInterest,
            principal: obligorApplyWrapper.principal,
            interest: obligorApplyWrapper.interest,
            totalRealPrincipalInterest: totalRealPrincipalInterest,
            realPrincipal: obligorApplyWrapper.realPrincipal,
            realInterest: obligorApplyWrapper.realInterest,
            completeRate: completeRate
        };
        if (modalType) {
            editForm.judicialStatus = obligorApplyWrapper.judicialStatus;
            editForm.judicialStatusRemark = obligorApplyWrapper.judicialStatusRemark;
        }
        this.editFormRef.current.setFieldsValue(editForm);
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>债权信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="基准日" name="baseDate">
                                <DatePicker format="YYYY-MM-DD" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="司法状态：" name="judicialStatus" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.judicialStatusOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债权本息：" name="totalPrincipalInterest">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债权本金：" name="principal">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债权利息：" name="interest">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="收回本息合计：" name="totalRealPrincipalInterest">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="收回本金合计：" name="realPrincipal">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="收回利息合计：" name="realInterest">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="总完成率：" name="completeRate">
                                <Input placeholder="请输入" suffix="%" disabled/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="备注：" name="judicialStatusRemark" className="textareaForm marginC">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </div>
        );
    }
}

export default DisposalWriteOffForm;
