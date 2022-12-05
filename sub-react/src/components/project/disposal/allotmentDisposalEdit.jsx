/* 项目申请-不良资产-配资处置申请 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select, message, Button} from 'antd';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import Big from "big.js";
import moment from "moment";
import AllotmentFormTrans from "@/components/project/allotmentFormTrans";
import RepaymentRecordModal from "@/components/project/disposal/repaymentRecordModal";
import DisposalRepayForm from "@/components/project/disposal/disposalRepayForm";
import DisposalExtensionForm from "@/components/project/disposal/disposalExtensionForm";
import DisposalAcquisitionForm from "@/components/project/disposal/disposalAcquisitionForm";
import DisposalExtensionDetailBasic from "@/components/project/disposal/detail/disposalExtensionDetailBasic";

let {TextArea} = Input;

class AllotmentDisposalEdit extends Component {
    basicFormRef = React.createRef();
    overFormRef = React.createRef();
    state = {
        modalType: 'add',
        record: {},
        detail: {},
        projectRepaymentZgDetailsDTOS: {},
        projectExtensionDetailsDTO: {},
        loading: false,
        disposalMethodOptions: [//处置方式
            {label: '还款确认', value: 'ALLOTMENT_REPAY'},
            {label: '展期', value: 'PROJECT_PA_EXTENSION'},
            {label: '配资转自营', value: 'PROJECT_PA_ACQUISITION'},
            {label: '结清处置', value: 'PROJECT_PA_OVER'}
        ],
        disposalMethod: 'ALLOTMENT_REPAY',
        planPeriod: ''
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (modalType = 'add', record) => {
        this.setState({record: record, modalType: modalType});
        this.getAllotmentDetail(modalType, record).then(detail => {
            if (detail) {
                let {
                    projectBaseDTO = {},
                    projectAllotmentDetailsDTO = {},
                    projectRepaymentZgDetailsDTOS = [],
                    projectExtensionDetailsDTO = {}
                } = detail;
                let projectBase = {
                    projectNo: projectBaseDTO.projectNo,
                    name: projectBaseDTO.name,
                    type: projectBaseDTO.type,
                    typeDetail: projectBaseDTO.typeDetail,
                    assetsNo: projectAllotmentDetailsDTO.assetsNo,
                    assetsName: projectAllotmentDetailsDTO.assetsName,
                    disposalMethod: modalType === 'add' ? this.state.disposalMethod : record.operationType
                };
                let allotmentRate = '';
                if (projectAllotmentDetailsDTO.allotmentAmount && projectBaseDTO.amount && projectBaseDTO.amount !== 0) {
                    allotmentRate = Number(new Big(projectAllotmentDetailsDTO.allotmentAmount || 0).div(new Big(projectBaseDTO.amount)) * 100).toFixed(2);
                }
                let projectAllotment = {
                    amount: projectBaseDTO.amount,
                    firstAmount: projectAllotmentDetailsDTO.firstAmount,
                    allotmentAmount: projectAllotmentDetailsDTO.allotmentAmount,
                    allotmentRate: allotmentRate,
                    allotmentTerm: projectAllotmentDetailsDTO.allotmentTerm,
                    prepaymentTerm: projectAllotmentDetailsDTO.prepaymentTerm,
                    rate: projectAllotmentDetailsDTO.rate,
                    rateYearDays: projectAllotmentDetailsDTO.rateYearDays,
                    repaymentMethod: projectAllotmentDetailsDTO.repaymentMethod,
                    serviceFeeType: projectAllotmentDetailsDTO.serviceFeeType,
                    serviceFeeRate: projectAllotmentDetailsDTO.serviceFeeRate,
                    serviceFeeRemark: projectAllotmentDetailsDTO.serviceFeeRemark,
                    serviceFeePaymentMethod: projectAllotmentDetailsDTO.serviceFeePaymentMethod,
                    transModel: projectAllotmentDetailsDTO.transModel,
                    debtTransNum: projectAllotmentDetailsDTO.debtTransNum,
                    proTransDate: projectAllotmentDetailsDTO.proTransDate ? moment(projectAllotmentDetailsDTO.proTransDate, 'YYYY-MM-DD') : ''
                };
                this.basicFormRef.current.setFieldsValue({...projectBase, ...projectAllotment});
                this.$AllotmentFormTrans.setServiceFeeRateUnit(projectAllotmentDetailsDTO.serviceFeeRateUnit);
                //还款信息
                this.setState({
                    projectRepaymentZgDetailsDTOS: projectRepaymentZgDetailsDTOS,
                    projectExtensionDetailsDTO: projectExtensionDetailsDTO,
                    detail: detail,
                    planPeriod: projectAllotmentDetailsDTO.planPeriod
                });
                if (modalType === 'edit') { //退回编辑
                    this.setState({disposalMethod: record.operationType});
                    projectBase.disposalMethod = record.operationType;
                    if (projectBase.disposalMethod === 'ALLOTMENT_REPAY') {
                        let projectRepayment = detail.projectRepaymentZgDetailsDTO || {};
                        projectRepayment.processRemark = projectBaseDTO.processRemark;
                        this.$DisposalRepayForm.init(projectRepayment.planPeriod, projectRepayment);
                        this.setState({planPeriod: projectRepayment.planPeriod});
                    } else if (projectBase.disposalMethod === 'PROJECT_PA_EXTENSION') {
                        this.$DisposalExtensionForm.init(detail, modalType);
                    } else if (projectBase.disposalMethod === 'PROJECT_PA_ACQUISITION') {
                        this.$DisposalAcquisitionForm.init(record, detail, 'edit');
                    } else if (projectBase.disposalMethod === 'PROJECT_PA_OVER') {
                        this.overFormRef.current.setFieldsValue({remark: projectBaseDTO.processRemark});
                    }
                } else {
                    if (this.state.disposalMethod === 'ALLOTMENT_REPAY') {
                        this.$DisposalRepayForm && this.$DisposalRepayForm.init(projectAllotmentDetailsDTO.planPeriod);
                    }
                }
            }
        });
    };
    openModal = () => {
        this.$RepaymentRecordModal.openModal(this.state.projectRepaymentZgDetailsDTOS);
    };
    getAllotmentDetail = (modalType, rowData) => {
        let url = modalType === 'add' ? `/${API.ApiPath}/v1/project/allotment/details` : `/${API.ApiPath}/v1/project/allotment/details/apply`;
        let params = modalType === 'add' ? {projectNo: rowData.projectNo} : {projectApplyId: rowData.id};
        if (rowData.processTaskType === 'START_NODE' && rowData.operationType === 'PROJECT_PA_ACQUISITION') {
            url = `/${API.ApiPath}/v1/project/allotment/details/acquisition/apply`;
            params = {projectApplyId: rowData.id};
        }
        return API.GET(url, params).then(async res => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        });
    };
    disposalMethodChange = (value) => {
        this.setState({disposalMethod: value}, () => {
            if (value === 'ALLOTMENT_REPAY') {
                this.$DisposalRepayForm.formRef.current.resetFields();
                this.$DisposalRepayForm.init(this.state.planPeriod);
            } else if (value === 'PROJECT_PA_EXTENSION') {
                this.$DisposalExtensionForm.formRef.current.resetFields();
                this.$DisposalExtensionForm.init(this.state.detail);
            } else if (value === 'PROJECT_PA_ACQUISITION') {
                this.$DisposalAcquisitionForm.formRef.current.resetFields();
                this.$DisposalAcquisitionForm.init(this.state.record, this.state.detail, 'add');
            } else if (value === 'PROJECT_PA_OVER') {
                this.overFormRef.current.resetFields();
            }
        });
        this.basicFormRef.current.setFieldsValue({disposalMethod: value});
    };
    submitApply = async () => {
        try {
            let params = {}, url = '';
            let values = await this.basicFormRef.current.validateFields();
            if (values.disposalMethod === 'ALLOTMENT_REPAY') {
                url = `/${API.ApiPath}/v1/project/apply/allotment/repay`;
                await this.$DisposalRepayForm.formRef.current.validateFields();
                params = Object.assign({}, this.$DisposalRepayForm.formRef.current.getFieldsValue(true));
                params.repayTime = params.repayTime ? moment(params.repayTime).format('YYYY-MM-DD') : '';
                this.$DisposalRepayForm.state.uploadFileArray.map(item => params[`${item.formName}`] = this.formatUploadFile(params[`${item.formName}`]));
            } else if (values.disposalMethod === 'PROJECT_PA_EXTENSION') {
                url = `/${API.ApiPath}/v1/project/apply/allotment/extension`;
                await this.$DisposalExtensionForm.formRef.current.validateFields();
                params = Object.assign({}, this.$DisposalExtensionForm.formRef.current.getFieldsValue());
                params.extensionStartTime = params.extensionStartTime ? moment(params.extensionStartTime).format('YYYY-MM-DD') : '';
                params.serviceFeeRateUnit = this.$DisposalExtensionForm.getServiceFeeRateUnit();
                this.$DisposalExtensionForm.state.uploadFileArray.map(item => params[`${item.formName}`] = this.formatUploadFile(params[`${item.formName}`]));
            } else if (values.disposalMethod === 'PROJECT_PA_ACQUISITION') {
                url = `/${API.ApiPath}/v1/project/apply/allotment/acquisition`;
                await this.$DisposalAcquisitionForm.formRef.current.validateFields();
                params = this.$DisposalAcquisitionForm.getFormValue();
                let projectBaseDTO = this.state.detail.projectBaseDTO || {};
                params.oldProjectNo = this.state.modalType === 'add' ? this.state.record.projectNo : projectBaseDTO.projectNo;
            } else if (values.disposalMethod === 'PROJECT_PA_OVER') {
                url = `/${API.ApiPath}/v1/project/apply/allotment/settle`;
                await this.overFormRef.current.validateFields();
                params = this.overFormRef.current.getFieldsValue();
            }
            if (values.disposalMethod !== 'PROJECT_PA_ACQUISITION') {
                params.applyId = this.state.record.id;
                params.projectNo = this.state.record.projectNo;
            }
            this.setState({loading: true});
            API.POST(url, params).then((res) => {
                this.setState({loading: false});
                if (res.code === '000000') {
                    this.props.goBack(true);
                } else {
                    message.error(res.msg);
                }
            });
        } catch (e) {
            console.log(e);
        }
    };
    formatUploadFile = (file) => {
        if (file) {
            let filePath = [];
            file.map((item) => filePath.push(item.url));
            file = filePath.join(',');
        }
        return file;
    };
    goBack = () => {
        this.setState({
            projectRepaymentZgDetailsDTOS: [],
            projectExtensionDetailsDTO: {},
            detail: {},
            disposalMethod: 'ALLOTMENT_REPAY',
            planPeriod: ''
        });
        this.props.goBack();
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">基础信息</p>
                <Form ref={this.basicFormRef} className="common_formStyle accountForm" labelWrap>
                    <Row>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="项目名称：" name="name">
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
                            <Form.Item label="资产包名称：" name="assetsName">
                                <Input placeholder="请输入" disabled/>
                            </Form.Item>
                        </Col>
                        <AllotmentFormTrans onRef={ref => this.$AllotmentFormTrans = ref} showType="allotmentDisposal"/>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实还记录：">
                                <Button type="link" className="goldLink" size="small"
                                        onClick={this.openModal}>查看</Button>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {/*还款确认*/
                    this.state.disposalMethod === 'ALLOTMENT_REPAY' &&
                    <DisposalRepayForm onRef={ref => this.$DisposalRepayForm = ref}/>
                }
                {/*展期申请*/
                    this.state.disposalMethod === 'PROJECT_PA_EXTENSION' &&
                    <DisposalExtensionForm onRef={ref => this.$DisposalExtensionForm = ref}/>
                }
                {/*配资转自营*/
                    this.state.disposalMethod === 'PROJECT_PA_ACQUISITION' &&
                    <>
                        {
                            this.state.projectExtensionDetailsDTO &&
                            <DisposalExtensionDetailBasic
                                projectExtensionDetailsDTO={this.state.projectExtensionDetailsDTO}/>
                        }
                        <DisposalAcquisitionForm onRef={ref => this.$DisposalAcquisitionForm = ref}/>
                    </>
                }
                {/*结清*/
                    this.state.disposalMethod === 'PROJECT_PA_OVER' &&
                    <Form ref={this.overFormRef} className="common_formStyle accountForm" labelWrap>
                        <Col span={24}>
                            <Form.Item label="申请说明：" name="remark" className="textareaForm marginC"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Form>
                }
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={this.goBack}>取消</Button>
                    {/*<Button className="defaultBtn" loading={this.state.loading}*/}
                    {/*        onClick={() => this.submitApply('save')}>保存</Button>*/}
                    <Button className="goldBtn" loading={this.state.loading}
                            onClick={() => this.submitApply('submit')}>提交</Button>
                </div>
                <RepaymentRecordModal onRef={ref => this.$RepaymentRecordModal = ref}/>
            </div>
        );
    }
}

export default AllotmentDisposalEdit;
