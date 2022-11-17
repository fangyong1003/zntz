/* 项目申请-不良资产-配资处置申请 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select, message, Button} from 'antd';
import '@/assets/css/public.scss';
import * as API from '@/api/index';
import Big from "big.js";
import moment from "moment";
import {filterQueryString} from '@/public/';
import AllotmentFormTrans from "@/components/project/allotmentFormTrans";
import RepaymentRecordModal from "@/components/project/disposal/repaymentRecordModal";
import DisposalRepayForm from "@/components/project/disposal/disposalRepayForm";

class AllotmentDisposalEdit extends Component {
    basicFormRef = React.createRef();
    state = {
        record: {},
        projectRepaymentZgDetailsDTOS: {},
        loading: false,
        disposalMethodOptions: [//处置方式
            {label: '还款确认', value: '还款确认'},
            {label: '展期', value: '展期'},
            {label: '配资转自营', value: '配资转自营'},
            {label: '结清处置', value: '结清处置'}
        ],
        disposalMethod: '还款确认'
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.setState({record: record});
        this.getAllotmentDetail(record).then(detail => {
            if (detail) {
                let {projectBaseDTO = {}, projectAllotmentDetailsDTO = {}, projectRepaymentZgDetailsDTOS = []} = detail;
                let projectBase = {
                    projectNo: projectBaseDTO.projectNo,
                    name: projectBaseDTO.name,
                    type: projectBaseDTO.type,
                    typeDetail: projectBaseDTO.typeDetail,
                    assetsNo: projectAllotmentDetailsDTO.assetsNo,
                    assetsName: projectAllotmentDetailsDTO.assetsName,
                    disposalMethod: this.state.disposalMethod
                };
                //交易信息
                let allotmentRate = new Big(projectAllotmentDetailsDTO.allotmentAmount || 0).div(new Big(projectBaseDTO.amount)) * 100;
                let projectAllotment = {
                    amount: projectBaseDTO.amount,
                    firstAmount: projectAllotmentDetailsDTO.firstAmount,
                    allotmentAmount: projectAllotmentDetailsDTO.allotmentAmount,
                    allotmentRate: Number(allotmentRate).toFixed(2),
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
                this.setState({projectRepaymentZgDetailsDTOS: projectRepaymentZgDetailsDTOS});
                //退回编辑
                if (record.processTaskType === 'START_NODE') {
                    //todo
                    this.setState({disposalMethod: record.disposalMethod});
                    projectBase.disposalMethod = record.disposalMethod;
                    if (record.disposalMethod === '还款确认') {
                        let params = projectRepaymentZgDetailsDTOS;
                        params.repayTime = params.repayTime ? moment(params.repayTime, 'YYYY-MM-DD') : '';
                        this.$DisposalRepayForm.state.uploadFileArray.map(item => params[`${item.formName}`] = this.initUploadFile(params[`${item.formName}`], item.refName));
                        this.$DisposalRepayForm.repayFormRef.current.setFieldsValue(params);
                    } else if (record.disposalMethod === '展期') {

                    } else if (record.disposalMethod === '配资转自营') {

                    } else if (record.disposalMethod === '结清处置') {

                    }
                }
                this.basicFormRef.current.setFieldsValue({...projectBase, ...projectAllotment});
            }
        });
    };
    openModal = () => {
        this.$RepaymentRecordModal.openModal(this.state.projectRepaymentZgDetailsDTOS);
    };
    getAllotmentDetail = (rowData) => {
        let url = `/${API.ApiPath}/v1/project/allotment/details/apply`;
        return API.GET(url, {projectApplyId: rowData.id}).then(async res => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        });
    };
    disposalMethodChange = (value) => {
        this.setState({disposalMethod: value});
        this.basicFormRef.current.setFieldsValue({disposalMethod: value});
        if (value === '还款确认') {
            this.$DisposalRepayForm.repayFormRef.current.resetFields();
        } else if (value === '展期') {

        } else if (value === '配资转自营') {

        } else if (value === '结清处置') {

        }
    };
    submitApply = async () => {
        try {
            let values = await this.basicFormRef.current.validateFields();
            if (values.disposalMethod === '还款确认') {
                await this.$DisposalRepayForm.repayFormRef.current.validateFields();
            } else if (values.disposalMethod === '展期') {

            } else if (values.disposalMethod === '配资转自营') {

            } else if (values.disposalMethod === '结清处置') {

            }
            let params = {};
            if (values.disposalMethod === '还款确认') {
                params = this.$DisposalRepayForm.repayFormRef.current.getFieldsValue();
                params.repayTime = params.repayTime ? moment(params.repayTime).format('YYYY-MM-DD') : '';
                this.$DisposalRepayForm.state.uploadFileArray.map(item => params[`${item.formName}`] = this.formatUploadFile(params[`${item.formName}`]));
            } else if (values.disposalMethod === '展期') {

            } else if (values.disposalMethod === '配资转自营') {

            } else if (values.disposalMethod === '结清处置') {

            }
            this.setState({loading: true});
            this.submit(params);
        } catch (e) {
            console.log(e);
        }
    };
    submit = (values) => {
        let params = JSON.parse(JSON.stringify(values));
        let url = '';
        if (values.disposalMethod === '还款确认') {
            url = `/${API.ApiPath}/v1/project/apply/allotment/repay`;
        } else if (values.disposalMethod === '展期') {
            url = `/${API.ApiPath}/v1/project/apply/allotment/extension`;
        } else if (values.disposalMethod === '配资转自营') {
            url = `/${API.ApiPath}/v1/project/apply/allotment/acquisition`;
        } else if (values.disposalMethod === '结清处置') {
            url = `/${API.ApiPath}/v1/project/apply/allotment/settle`;
        }
        this.setState({loading: true});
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
                                        onChange={this.disposalMethodChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="资产包名称：" name="assetsName">
                                <Input placeholder="请输入" disabled/>
                            </Form.Item>
                        </Col>
                    </Row>
                    <AllotmentFormTrans onRef={ref => this.$AllotmentFormTrans = ref} calRate={this.calRate}
                                        showType="allotmentDisposal"/>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="实还记录：">
                            <Button type="link" className="goldLink" size="small"
                                    onClick={this.openModal}>查看</Button>
                        </Form.Item>
                    </Col>
                </Form>
                {/*还款确认*/
                    this.state.disposalMethod === '还款确认' &&
                    <DisposalRepayForm onRef={ref => this.$DisposalRepayForm = ref}/>
                }
                <div className="FuscreenFooter">
                    <Button className="defaultBtn" onClick={() => this.props.goBack()}>取消</Button>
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
