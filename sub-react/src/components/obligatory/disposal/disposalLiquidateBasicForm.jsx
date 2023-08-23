/* 单户债权管理-自营处置申请-单户清收 */
import React, {Component} from 'react';
import {Form, Col, Input} from 'antd';
import '@/assets/css/public.scss';

class DisposalLiquidateBasicForm extends Component {
    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    render() {
        return (
            <>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="法人代表：" name="legalCustomerName">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="法人代表联系方式：" name="legalPhone">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="实际控制人：" name="actualCustomerName">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="实际控制人联系方式：" name="actualPhone">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="注册地址：" name="companyAddress">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
                <Col xl={{span: 8}} lg={{span: 12}}>
                    <Form.Item label="实际经营地址：" name="companyRealAddress">
                        <Input placeholder="请输入" disabled/>
                    </Form.Item>
                </Col>
            </>
        );
    }
}

export default DisposalLiquidateBasicForm;
