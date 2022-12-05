/* 单户债权管理-自营处置申请-单户清收 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker, Button} from 'antd';
import '@/assets/css/public.scss';
import UploadFile from "@/components/common/uploadFile";
import RepayRecord from "@/components/obligatory/disposal/repayRecord";
import {filterQueryString} from '@public/';
import moment from "moment";
import Big from "big.js";

class DisposalLiquidateForm extends Component {
    editFormRef = React.createRef();
    materialsFormRef = React.createRef();
    state = {
        obligorApplyWrapper: {},
        uploadFileArray: [
            {key: '1', formLabel: '处置方案', formName: 'disposalPlanFile', refName: '$DisposalPlanFile'},
            {key: '2', formLabel: '其他资料', formName: 'otherDebtFile', refName: '$OtherDebtFile'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (obligorApplyWrapper, modalType) => {
        this.setState({obligorApplyWrapper: obligorApplyWrapper});
        //债权本息=债权本金+债权利息
        let totalPrincipalInterest = new Big(obligorApplyWrapper.principal || 0).plus(new Big(obligorApplyWrapper.interest || 0)).toFixed(2);
        //剩余本金=债权本金-回款本金
        let remainPrincipal = new Big(obligorApplyWrapper.principal || 0).minus(new Big(obligorApplyWrapper.realPrincipal || 0)).toFixed(2);
        //剩余利息=债权利息-回款利息
        let remainInterest = new Big(obligorApplyWrapper.interest || 0).minus(new Big(obligorApplyWrapper.realInterest || 0)).toFixed(2);
        //剩余本息=剩余本金+剩余利息
        let remainPrincipalInterest = new Big(remainPrincipal || 0).plus(new Big(remainInterest || 0)).toFixed(2);
        let editForm = {
            baseDate: obligorApplyWrapper.baseDate && moment(obligorApplyWrapper.baseDate, 'YYYY-MM-DD'),
            totalPrincipalInterest: totalPrincipalInterest,
            principal: obligorApplyWrapper.principal,
            interest: obligorApplyWrapper.interest,
            remainPrincipalInterest: remainPrincipalInterest,
            remainPrincipal: remainPrincipal,
            remainInterest: remainInterest
        };
        this.editFormRef.current.setFieldsValue(editForm);
        if(modalType) {
            let params = {
                disposalPlanFile: obligorApplyWrapper.disposalPlanFile,
                otherDebtFile: obligorApplyWrapper.otherDebtFile
            };
            this.state.uploadFileArray.map(item => params[`${item.formName}`] = this.initUploadFile(params[`${item.formName}`], item.refName));
            this.materialsFormRef.current.setFieldsValue(params);
        }
    };
    initUploadFile = (file, formName) => {
        let fileList = [];
        if (file) {
            (file.split(',') || []).map(item => fileList.push({name: filterQueryString(item), url: item}));
            this[`${formName}`].initValues(fileList);
        }
        return fileList;
    };
    uploadCallBack = (fileList, formName) => {
        this.materialsFormRef.current.setFieldsValue({[formName]: fileList});
    };
    openModal = () => {
        this.$RepayRecord.openModal(this.state.obligorApplyWrapper);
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
                            <Form.Item label="剩余本息：" name="remainPrincipalInterest">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="剩余本金：" name="remainPrincipal">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="剩余利息：" name="remainInterest">
                                <Input placeholder="请输入" suffix="元" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="回款记录：">
                                <Button type="link" className="goldLink" size="small"
                                        onClick={this.openModal}>查看</Button>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <Form ref={this.materialsFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        {
                            this.state.uploadFileArray.map(item => (
                                <Col xl={{span: 8}} lg={{span: 12}} key={item.key}>
                                    <Form.Item label={item.formLabel} name={item.formName}>
                                        <UploadFile onRef={ref => this[`${item.refName}`] = ref}
                                                    maxCount={item.maxCount || 10}
                                                    uploadCallBack={fileList => {
                                                        this.uploadCallBack(fileList, item.formName);
                                                    }}/>
                                    </Form.Item>
                                </Col>
                            ))
                        }
                    </Row>
                </Form>
                <RepayRecord onRef={ref => this.$RepayRecord = ref}/>
            </div>
        );
    }
}

export default DisposalLiquidateForm;
