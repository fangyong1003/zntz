/* 单户债权管理-债权列表-自营处置申请 */
import React, {Component} from 'react';
import {message, Button, Form, Row, Col, Select, Input} from 'antd';
import * as API from '@/api/index';
import {filterQueryString} from '@/public/';
import '@/assets/css/public.scss';
import Big from "big.js";
import DisposalRepayBasicForm from "@/components/obligatory/disposal/disposalRepayBasicForm";
import DisposalRepayForm from "@/components/obligatory/disposal/disposalRepayForm";
import DisposalLiquidateBasicForm from "@/components/obligatory/disposal/disposalLiquidateBasicForm";
import DisposalLiquidateForm from "@/components/obligatory/disposal/disposalLiquidateForm";
import DisposalWriteOffForm from "@/components/obligatory/disposal/disposalWriteOffForm";

let {TextArea} = Input;

class DisposalEdit extends Component {
    basicFormRef = React.createRef();
    applyRemarkFormRef = React.createRef();
    state = {
        loading: false,
        modalType: '',
        obligorApplyWrapper: {},
        operationTypeOptions: [//处置方式
            {label: '回款确认', value: 'REPAY_CONFIRM'},
            {label: '单户清收', value: 'SINGLE_LIQUIDATE'},
            {label: '销账', value: 'WRITE_OFF'}
        ],
        operationType: 'REPAY_CONFIRM'
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (modalType, record) => {
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        this.setState({
            obligorApplyWrapper: obligorApplyWrapper,
            modalType: modalType,
            operationType: modalType === 'add' ? 'REPAY_CONFIRM' : obligorApplyWrapper.operationType || 'REPAY_CONFIRM'
        }, () => {
            let basicForm = this.initBasicForm(obligorApplyWrapper, this.state.operationType);
            if (modalType !== 'add') {
                if (this.state.operationType === 'REPAY_CONFIRM') {
                    let repayApplyWrapper = record.repayApplyWrapper || {};
                    basicForm = Object.assign(basicForm, {
                        id: repayApplyWrapper.id,
                        managerId: repayApplyWrapper.managerId,
                        managerName: repayApplyWrapper.managerName,
                        repayMethod: repayApplyWrapper.repayMethod,
                        realPrincipal: repayApplyWrapper.realPrincipal,
                        realInterest: repayApplyWrapper.realInterest
                    });
                    this.$DisposalRepayForm.init(record);
                } else if (this.state.operationType === 'SINGLE_LIQUIDATE') {
                    this.$DisposalLiquidateForm.init(obligorApplyWrapper, modalType);
                } else if (this.state.operationType === 'WRITE_OFF') {
                    this.$DisposalWriteOffForm.init(obligorApplyWrapper, modalType);
                }
                this.applyRemarkFormRef && this.applyRemarkFormRef.current.setFieldsValue({applyRemark: obligorApplyWrapper.applyRemark});
            } else {
                if (this.state.operationType === 'REPAY_CONFIRM') {
                    let userInfo = JSON.parse(window.localStorage.getItem('user'))
                    basicForm = Object.assign(basicForm, {
                        managerId: userInfo.id,
                        managerName: userInfo.name,
                    });
                }
            }
            this.basicFormRef.current.setFieldsValue(basicForm);
            if (this.state.operationType === 'REPAY_CONFIRM') {
                this.onValuesChange();
            }
        });
    };
    submitApply = async (type) => {
        if (type === "submit") {
            try {
                await this.basicFormRef.current.validateFields();
                if (this.state.operationType === 'WRITE_OFF') {
                    await this.$DisposalWriteOffForm.editFormRef.current.validateFields();
                }
                await this.applyRemarkFormRef.current.validateFields();
            } catch (e) {
                console.log(e);
                return;
            }
        }
        let basicInfo = this.basicFormRef.current.getFieldsValue(true);
        let params = {};
        let mainApplyDTO = {
            obligorNo: this.state.obligorApplyWrapper.obligorNo,
            obligorName: this.state.obligorApplyWrapper.obligorName,
            assetsNo: this.state.obligorApplyWrapper.assetsNo,
            assetsName: this.state.obligorApplyWrapper.assetsName,
            operationType: basicInfo.operationType
        };
        if (this.state.modalType !== 'add') {
            mainApplyDTO.id = this.state.obligorApplyWrapper.id;
        }
        if (this.state.operationType === 'REPAY_CONFIRM') {
            let materialsInfo = this.$DisposalRepayForm.materialsFormRef.current.getFieldsValue();
            this.$DisposalRepayForm.state.uploadFileArray.map(item => materialsInfo[`${item.formName}`] = this.formatUploadFile(materialsInfo[`${item.formName}`]));
            mainApplyDTO.otherDebtFile = materialsInfo.otherDebtFile;
            let repayApplyDTO = {
                id: basicInfo.id,
                realPrincipal: basicInfo.realPrincipal,
                realInterest: basicInfo.realInterest,
                managerId: basicInfo.managerId,
                managerName: basicInfo.managerName,
                repayMethod: basicInfo.repayMethod,
                repayVoucher: materialsInfo.repayVoucher
            };
            params = {mainApplyDTO, repayApplyDTO};
        } else if (this.state.operationType === 'SINGLE_LIQUIDATE') {
            let materialsInfo = this.$DisposalLiquidateForm.materialsFormRef.current.getFieldsValue();
            this.$DisposalLiquidateForm.state.uploadFileArray.map(item => materialsInfo[`${item.formName}`] = this.formatUploadFile(materialsInfo[`${item.formName}`]));
            mainApplyDTO.disposalPlanFile = materialsInfo.disposalPlanFile;
            mainApplyDTO.otherDebtFile = materialsInfo.otherDebtFile;
            params = {mainApplyDTO};
        } else if (this.state.operationType === 'WRITE_OFF') {
            let writeOffInfo = this.$DisposalWriteOffForm.editFormRef.current.getFieldsValue();
            mainApplyDTO.judicialStatus = writeOffInfo.judicialStatus;
            mainApplyDTO.judicialStatusRemark = writeOffInfo.judicialStatusRemark;
            params = {mainApplyDTO};
        }
        params.mainApplyDTO.applyRemark = this.applyRemarkFormRef.current.getFieldsValue().applyRemark;
        this.setState({loading: true});
        this.submit(type, params);
    };
    submit = (type, values) => {
        let params = JSON.parse(JSON.stringify(values));
        let url;
        if (type === "save") {
            url = `/${API.ApiPath}/v1/obligor/apply/save`;
        } else {
            url = `/${API.ApiPath}/v1/obligor/apply/submit`;
        }
        API.POST(url, params).then((res) => {
            this.setState({loading: false});
            if (res.code === '000000') {
                this.props.goBack(true);
            } else {
                message.error(res.msg);
            }
        });
    };
    formatUploadFile = (file) => {
        if (file) {
            let filePath = [];
            file.map((item) => filePath.push(item.url));
            file = filePath.join(',');
        }
        return file;
    };
    onValuesChange = () => {
        let allValues = this.basicFormRef.current.getFieldsValue();
        //回款本息 = 回款本金 + 回款利息
        let totalRealPrincipalInterest = new Big(allValues.realPrincipal || 0).plus(new Big(allValues.realInterest || 0)).toFixed(2);
        //当前剩余本金 = 债权剩余本金（取项目信息）- 回款本金
        let currentRemainPrincipal = new Big(allValues.remainPrincipal || 0).minus(new Big(allValues.realPrincipal || 0)).toFixed(2);
        //当前剩余利息 = 债权剩余利息（取项目信息）- 回款利息
        let currentRemainInterest = new Big(allValues.remainInterest || 0).minus(new Big(allValues.realInterest || 0)).toFixed(2);
        this.basicFormRef.current.setFieldsValue({
            totalRealPrincipalInterest: totalRealPrincipalInterest,
            currentRemainPrincipal: currentRemainPrincipal,
            currentRemainInterest: currentRemainInterest
        });
    };
    operationTypeChange = (value) => {
        this.setState({operationType: value}, () => {
            if (value === 'SINGLE_LIQUIDATE') {
                this.$DisposalLiquidateForm.init(this.state.obligorApplyWrapper);
            } else if (value === 'WRITE_OFF') {
                this.$DisposalWriteOffForm.init(this.state.obligorApplyWrapper);
            }
        });
        this.basicFormRef.current.resetFields();
        let basicForm = this.initBasicForm(this.state.obligorApplyWrapper, value);
        this.basicFormRef.current.setFieldsValue(basicForm);
    };
    setFieldsValue = (params) => {
        this.basicFormRef.current.setFieldsValue(params);
    };
    initBasicForm = (obligorApplyWrapper, operationType) => {
        let basicForm = {
            operationType: operationType,
            projectName: obligorApplyWrapper.projectName,
            obligorNo: obligorApplyWrapper.obligorNo,
            obligorName: obligorApplyWrapper.obligorName
        };
        if (operationType === 'REPAY_CONFIRM') {
            //剩余本金=债权本金-回款本金
            let remainPrincipal = new Big(obligorApplyWrapper.principal || 0).minus(new Big(obligorApplyWrapper.realPrincipal || 0)).toFixed(2);
            //剩余利息=债权利息-回款利息
            let remainInterest = new Big(obligorApplyWrapper.interest || 0).minus(new Big(obligorApplyWrapper.realInterest || 0)).toFixed(2);
            basicForm = Object.assign(basicForm, {
                principal: obligorApplyWrapper.principal,
                interest: obligorApplyWrapper.interest,
                remainPrincipal: remainPrincipal,
                remainInterest: remainInterest
            });
        } else {
            basicForm = Object.assign(basicForm, {
                legalCustomerName: obligorApplyWrapper.legalName,
                legalPhone: obligorApplyWrapper.legalPhone,
                actualCustomerName: obligorApplyWrapper.actualName,
                actualPhone: obligorApplyWrapper.actualPhone,
                companyAddress: obligorApplyWrapper.companyAddress,
                companyRealAddress: obligorApplyWrapper.companyRealAddress
            });
        }
        return basicForm;
    };

    render() {
        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>基础信息</p>
                <Form ref={this.basicFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所属项目：" name="projectName">
                                <Input placeholder="请输入" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="处置方式：" name="operationType" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.operationTypeOptions}
                                        onChange={this.operationTypeChange}
                                        disabled={this.state.modalType === 'edit'}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债务人名称：" name="obligorName">
                                <Input placeholder="请输入" disabled/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债务人编号：" name="obligorNo">
                                <Input placeholder="请输入" disabled/>
                            </Form.Item>
                        </Col>
                        {
                            this.state.operationType === 'REPAY_CONFIRM' &&
                            <DisposalRepayBasicForm setFieldsValue={value => this.setFieldsValue(value)}
                                                    onValuesChange={this.onValuesChange}/>
                        }
                        {
                            (this.state.operationType === 'SINGLE_LIQUIDATE' || this.state.operationType === 'WRITE_OFF') &&
                            <DisposalLiquidateBasicForm/>
                        }
                    </Row>
                </Form>
                {
                    this.state.operationType === 'REPAY_CONFIRM' &&
                    <DisposalRepayForm onRef={ref => this.$DisposalRepayForm = ref}/>
                }
                {
                    this.state.operationType === 'SINGLE_LIQUIDATE' &&
                    <DisposalLiquidateForm onRef={ref => this.$DisposalLiquidateForm = ref}/>
                }
                {
                    this.state.operationType === 'WRITE_OFF' &&
                    <DisposalWriteOffForm onRef={ref => this.$DisposalWriteOffForm = ref}/>
                }
                <Form ref={this.applyRemarkFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}
                      style={{margin: '20px 0'}}>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="applyRemark" className="textareaForm marginC"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={() => this.props.goBack()}>取消</Button>
                    {
                        this.state.modalType === 'edit' &&
                        <Button className="defaultBtn" loading={this.state.loading}
                                onClick={() => this.submitApply('save')}>保存</Button>
                    }
                    <Button className="goldBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('submit')}>提交</Button>
                </div>
            </div>
        );
    }
}

export default DisposalEdit;
