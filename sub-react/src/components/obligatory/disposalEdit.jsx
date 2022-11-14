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
        disposalMethodOptions: [//处置方式
            {label: '回款确认', value: '回款确认'},
            {label: '单户清收', value: '单户清收'},
            {label: '销账', value: '销账'}
        ],
        disposalMethod: '回款确认'
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (modalType, record) => {
        let obligorApplyWrapper = record.obligorApplyWrapper || record.obligorWrapper || {};
        this.setState({
            obligorApplyWrapper: obligorApplyWrapper,
            modalType: modalType,
            disposalMethod: obligorApplyWrapper.disposalMethod || '回款确认'
        }, () => {
            let repayApplyWrapper = record.repayApplyWrapper || {};
            let basicForm = Object.assign({}, obligorApplyWrapper, {
                disposalMethod: this.state.disposalMethod,
                managerId: repayApplyWrapper.managerId,
                managerName: repayApplyWrapper.managerName,
                repayMethod: repayApplyWrapper.repayMethod
            });
            this.basicFormRef.current.setFieldsValue(basicForm);
            if (this.state.disposalMethod === '回款确认') {
                let params = {
                    repayVoucher: repayApplyWrapper.repayVoucher,
                    otherDebtFile: obligorApplyWrapper.otherDebtFile
                };
                this.$DisposalRepayForm.state.uploadFileArray.map(item => params[`${item.formName}`] = this.initUploadFile(params[`${item.formName}`], item.refName));
                this.$DisposalRepayForm.materialsFormRef.current.setFieldsValue(params);
            } else if (this.state.disposalMethod === '单户清收') {
                this.$DisposalLiquidateForm.init(obligorApplyWrapper);
            } else if (this.state.disposalMethod === '销账') {
                this.$DisposalWriteOffForm.editFormRef.current.setFieldsValue(obligorApplyWrapper);
            }
            this.applyRemarkFormRef && this.applyRemarkFormRef.current.setFieldsValue({applyRemark: obligorApplyWrapper.applyRemark});
        });
    };
    submitApply = async (type) => {
        if (type === "submit") {
            try {
                await this.basicFormRef.current.validateFields();
                if (this.state.disposalMethod === '销账') {
                    await this.$DisposalWriteOffForm.editFormRef.current.validateFields();
                }
                await this.applyRemarkFormRef.current.validateFields();
            } catch (e) {
                console.log(e);
                return;
            }
        }
        let operationType;
        if (this.state.modalType === 'add') {
            operationType = this.state.disposalMethod === '回款确认' ? 'REPAY_CONFIRM' : this.state.disposalMethod === '单户清收' ? 'SINGLE_LIQUIDATE' : 'WRITE_OFF';
        } else {
            operationType = this.state.obligorApplyWrapper.operationType;
        }
        let basicInfo = this.basicFormRef.current.getFieldsValue(true);
        let params = {};
        let mainApplyDTO = {
            obligorNo: this.state.obligorApplyWrapper.obligorNo,
            obligorName: this.state.obligorApplyWrapper.obligorName,
            assetsNo: this.state.obligorApplyWrapper.assetsNo,
            assetsName: this.state.obligorApplyWrapper.assetsName,
            operationType: operationType,
            disposalMethod: basicInfo.disposalMethod
        };
        if (this.state.disposalMethod === '回款确认') {
            let materialsInfo = this.$DisposalRepayForm.materialsFormRef.current.getFieldsValue();
            this.$DisposalRepayForm.state.uploadFileArray.map(item => materialsInfo[`${item.formName}`] = this.formatUploadFile(materialsInfo[`${item.formName}`]));
            mainApplyDTO.otherDebtFile = materialsInfo.otherDebtFile;
            let repayApplyDTO = {
                realPrincipal: basicInfo.realPrincipal,
                realInterest: basicInfo.realInterest,
                managerId: basicInfo.managerId,
                managerName: basicInfo.managerName,
                repayMethod: basicInfo.repayMethod,
                repayVoucher: materialsInfo.repayVoucher
            };
            params = {mainApplyDTO, repayApplyDTO};
        } else if (this.state.disposalMethod === '单户清收') {
            let materialsInfo = this.$DisposalLiquidateForm.materialsFormRef.current.getFieldsValue();
            this.$DisposalLiquidateForm.state.uploadFileArray.map(item => materialsInfo[`${item.formName}`] = this.formatUploadFile(materialsInfo[`${item.formName}`]));
            mainApplyDTO.disposalPlan = materialsInfo.disposalPlan;
            mainApplyDTO.otherDebtFile = materialsInfo.otherDebtFile;
            params = {mainApplyDTO};
        } else if (this.state.disposalMethod === '销账') {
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
                message.error(res.msg, 5);
            }
        });
    };
    initUploadFile = (file, formName) => {
        let fileList = [];
        if (file) {
            (file.split(',') || []).map(item => fileList.push({name: filterQueryString(item), url: item}));
            this[`${formName}`].initValues(fileList);
        }
        return fileList;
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
        let totalRealPrincipalInterest = new Big(allValues.realPrincipal || 0).plus(new Big(allValues.realInterest || 0));
        //当前剩余本金 = 债权剩余本金（取项目信息）- 回款本金
        let currentRemainPrincipal = new Big(allValues.remainPrincipal || 0).minus(new Big(allValues.realPrincipal || 0));
        //当前剩余利息 = 债权剩余利息（取项目信息）- 回款利息
        let currentRemainInterest = new Big(allValues.remainInterest || 0).minus(new Big(allValues.realInterest || 0));
        this.basicFormRef.current.setFieldsValue({
            totalRealPrincipalInterest: Number(totalRealPrincipalInterest).toFixed(2),
            currentRemainPrincipal: Number(currentRemainPrincipal).toFixed(2),
            currentRemainInterest: Number(currentRemainInterest).toFixed(2)
        });
    };
    disposalMethodChange = (value) => {
        this.setState({disposalMethod: value});
        this.basicFormRef.current.resetFields();
        this.basicFormRef.current.setFieldsValue(
            {
                disposalMethod: value,
                projectNo: this.state.obligorApplyWrapper.projectNo,
                projectName: this.state.obligorApplyWrapper.projectName,
                obligorName: this.state.obligorApplyWrapper.obligorName,
                obligorNo: this.state.obligorApplyWrapper.obligorNo
            }
        );
    };
    setFieldsValue = (params) => {
        this.basicFormRef.current.setFieldsValue(params);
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
                            <Form.Item label="处置方式：" name="disposalMethod" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.disposalMethodOptions}
                                        onChange={this.disposalMethodChange}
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
                            this.state.disposalMethod === '回款确认' &&
                            <DisposalRepayBasicForm setFieldsValue={value => this.setFieldsValue(value)}
                                                    onValuesChange={this.onValuesChange}/>
                        }
                        {
                            (this.state.disposalMethod === '单户清收' || this.state.disposalMethod === '销账') &&
                            <DisposalLiquidateBasicForm/>
                        }
                    </Row>
                </Form>
                {
                    this.state.disposalMethod === '回款确认' &&
                    <DisposalRepayForm onRef={ref => this.$DisposalRepayForm = ref}/>
                }
                {
                    this.state.disposalMethod === '单户清收' &&
                    <DisposalLiquidateForm onRef={ref => this.$DisposalLiquidateForm = ref}/>
                }
                {
                    this.state.disposalMethod === '销账' &&
                    <DisposalWriteOffForm onRef={ref => this.$DisposalWriteOffForm = ref}/>
                }
                <Form ref={this.applyRemarkFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}
                      style={{margin: '20px 0'}}>
                    <Row>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="applyRemark" className="textareaForm"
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
