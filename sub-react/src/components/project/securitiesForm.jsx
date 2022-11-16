/* 项目申请-不良资产次级档证券收购-新增/编辑/信息变更 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, DatePicker} from 'antd';
import '@/assets/css/public.scss';
import moment from "moment";
import UploadFile from "@/components/common/uploadFile";
import {filterQueryString} from '@public/';
import Big from "big.js";

let {TextArea} = Input;

class SecuritiesForm extends Component {
    state = {
        record: {},
        acquisitionMethodOptions: [//拟收购方式
            {label: '协议转让', value: 'AGREEMENT_TRANS'},
            {label: '公开竞拍', value: 'AUCTION'},
            {label: '其他', value: 'OTHER'}
        ],
        paymentMethodOptions: [//付款方式
            {label: '一次性付款', value: '一次性付款'},
            {label: '分期付款', value: '分期付款'}
        ],
        debtTransNumOptions: [//债权流转次数
            {label: '一手包', value: '1'},
            {label: '二手包', value: '2'}
        ],
        uploadFileArray: [
            {key: '1', formLabel: '尽调报告', formName: 'dueDiligenceReport', refName: '$DueDiligenceReport'},
            {key: '2', formLabel: '项目资料', formName: 'projectMaterialReport', refName: '$ProjectMaterialReport'},
            {key: '3', formLabel: '补充资料', formName: 'supplementInfo', refName: '$SupplementInfo'},
            {key: '4', formLabel: '交易对手资料', formName: 'transInfo', refName: '$TransInfo'},
            {key: '5', formLabel: '其他资料', formName: 'otherReport', refName: '$OtherReport'},
            {key: '6', formLabel: '审查报告', formName: 'reviewReport', refName: '$ReviewReport'},
            {key: '7', formLabel: '评审会议纪要', formName: 'meetingReport', refName: '$MeetingReport'}
        ],
        firstScaleInfo: {},
        secondScaleInfo: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (detail) => {
        this.setState({record: detail});
        let {projectBaseDTO, projectSecuritiesAcquisitionDetailsDTO: securitiesAcquisition} = detail;
        securitiesAcquisition.preTrustCreateDate = securitiesAcquisition.preTrustCreateDate ? moment(securitiesAcquisition.preTrustCreateDate, 'YYYY-MM-DD') : '';
        securitiesAcquisition.initStartDate = securitiesAcquisition.initStartDate ? moment(securitiesAcquisition.initStartDate, 'YYYY-MM-DD') : '';
        let firstScaleInfo = {
            firstScale: securitiesAcquisition.firstScale,
            firstRatio: securitiesAcquisition.firstRatio,
            firstRate: securitiesAcquisition.firstRate,
            firstPreEndDate: securitiesAcquisition.firstPreEndDate ? moment(securitiesAcquisition.firstPreEndDate, 'YYYY-MM-DD') : '',
            firstLegalEndDate: securitiesAcquisition.firstLegalEndDate ? moment(securitiesAcquisition.firstLegalEndDate, 'YYYY-MM-DD') : '',
            firstCreditLevel: securitiesAcquisition.firstCreditLevel
        };
        let secondScaleInfo = {
            secondScale: securitiesAcquisition.secondScale,
            secondAmount: securitiesAcquisition.secondAmount,
            secondRate: securitiesAcquisition.secondRate,
            secondPreEndDate: securitiesAcquisition.secondPreEndDate ? moment(securitiesAcquisition.secondPreEndDate, 'YYYY-MM-DD') : '',
            secondLegalEndDate: securitiesAcquisition.secondLegalEndDate ? moment(securitiesAcquisition.secondLegalEndDate, 'YYYY-MM-DD') : '',
            secondCreditLevel: securitiesAcquisition.secondCreditLevel
        };
        this.setState({firstScaleInfo, secondScaleInfo});
        let projectBase = {
            assetsNo: securitiesAcquisition.assetsNo,
            assetsName: securitiesAcquisition.assetsName,
            purpose: securitiesAcquisition.purpose
        };
        //材料附件
        let materials = {
            dueDiligenceReport: projectBaseDTO.dueDiligenceReport,
            projectMaterialReport: projectBaseDTO.projectMaterialReport,
            otherReport: projectBaseDTO.otherReport,
            supplementInfo: securitiesAcquisition.supplementInfo,
            transInfo: securitiesAcquisition.transInfo,
            reviewReport: projectBaseDTO.reviewReport,
            meetingReport: projectBaseDTO.meetingReport
        };
        this.state.uploadFileArray.map(item => materials[item.formName] = this.initUploadFile(materials[item.formName], item.refName));
        console.log(materials);
        //申请信息
        let projectApply = {
            specialRemark: projectBaseDTO.specialRemark,
            processRemark: projectBaseDTO.processRemark
        };
        let params = {...projectBase, ...securitiesAcquisition, ...materials, ...projectApply};
        this.props.setFieldsValue(params);
    };
    getFormValue = (values) => {
        let projectBaseForm = {
            dueDiligenceReport: this.formatUploadFile(values.dueDiligenceReport),
            projectMaterialReport: this.formatUploadFile(values.projectMaterialReport),
            otherReport: this.formatUploadFile(values.otherReport),
            reviewReport: this.formatUploadFile(values.reviewReport),
            meetingReport: this.formatUploadFile(values.meetingReport)
        };
        let projectForm = Object.assign({}, values, {
            preTrustCreateDate: values.preTrustCreateDate ? moment(values.preTrustCreateDate).format('YYYY-MM-DD') : '',
            initStartDate: values.transBaseDate ? moment(values.initStartDate).format('YYYY-MM-DD') : '',
            firstPreEndDate: values.firstPreEndDate ? moment(values.firstPreEndDate).format('YYYY-MM-DD') : '',
            firstLegalEndDate: values.firstLegalEndDate ? moment(values.firstLegalEndDate).format('YYYY-MM-DD') : '',
            secondPreEndDate: values.secondPreEndDate ? moment(values.secondPreEndDate).format('YYYY-MM-DD') : '',
            secondLegalEndDate: values.secondLegalEndDate ? moment(values.secondLegalEndDate).format('YYYY-MM-DD') : '',
            supplementInfo: this.formatUploadFile(values.supplementInfo),
            transInfo: this.formatUploadFile(values.transInfo)
        });
        return {projectBaseForm, projectForm};
    };
    validatorNumber = (rule, value, callback, reg) => {
        reg = reg ? reg : /^\d*(\.\d*)?$/;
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
    uploadCallBack = (fileList, formName) => {
        this.props.setFieldsValue({[formName]: fileList});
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
    getScaleTr = (type, securitiesDetails) => {
        return (
            <tr>
                <td>{type === 'first' ? '优先档' : '次级档'}</td>
                <td><Input bordered={false} className="noneBorder" placeholder="请输入"
                           value={securitiesDetails[`${type}Scale`]}
                           onChange={(...arg) => this.setSelectedRow(...arg, [`${type}ScaleInfo`], [`${type}Scale`])}/>
                </td>
                <td><Input bordered={false} className="noneBorder" placeholder="请输入"
                           value={securitiesDetails[`${type}Ratio`]}
                           onChange={(...arg) => this.setSelectedRow(...arg, [`${type}ScaleInfo`], [`${type}Ratio`])}/>
                </td>
                <td><Input bordered={false} className="noneBorder" placeholder="请输入"
                           value={securitiesDetails[`${type}Rate`]}
                           onChange={(...arg) => this.setSelectedRow(...arg, [`${type}ScaleInfo`], [`${type}Rate`])}/>
                </td>
                <td><DatePicker bordered={false} className="noneBorder" format="YYYY-MM-DD"
                                value={securitiesDetails[`${type}PreEndDate`]}
                                onChange={(...arg) => this.setSelectedRow(...arg, [`${type}ScaleInfo`], [`${type}PreEndDate`])}/>
                </td>
                <td><DatePicker bordered={false} className="noneBorder" format="YYYY-MM-DD"
                                value={securitiesDetails[`${type}LegalEndDate`]}
                                onChange={(date, dateString) => this.setSelectedRow(dateString, [`${type}ScaleInfo`], [`${type}LegalEndDate`])}/>
                </td>
                <td><Input bordered={false} className="noneBorder" placeholder="请输入"
                           value={securitiesDetails[`${type}CreditLevel`]}
                           onChange={(...arg) => this.setSelectedRow(...arg, [`${type}ScaleInfo`], [`${type}CreditLevel`])}/>
                </td>
            </tr>
        );
    };
    initScale = () => {
        let securitiesDetails = this.state.record.projectSecuritiesAcquisitionDetailsDTO || {};
        let firstScale = this.getScaleTr('first', securitiesDetails);
        let secondScale = this.getScaleTr('second', securitiesDetails);
        let total = <tr>
            <td>合计</td>
            <td>{new Big(this.state.firstScaleInfo.firstScale || 0).plus(new Big(this.state.firstScaleInfo.secondScale || 0))}</td>
            <td>{new Big(this.state.firstScaleInfo.firstRatio || 0).plus(new Big(this.state.firstScaleInfo.amousecondRationt || 0))}</td>
            <td>——</td>
            <td/>
            <td/>
            <td/>
        </tr>;
        return [firstScale, secondScale, total];
    };
    setSelectedRow = (e, type, field) => {
        debugger
        let item = this.state[`${type}`];
        item[field] = e.target ? e.target.value : e.value;
        this.setState({[`${type}`]: item});
    };
    // calculate = () => {
    //
    // };

    render() {
        return (
            <div>
                <p className="fullScreenTitle">ABS发行基本信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="发行规模：" name="issueScale"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="优先档收购金额：" name="firstAmount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="次级档收购金额：" name="secondAmount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="我司拟收购总额：" name="preAcquisitionAmount"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="贷款服务机构：" name="loanServiceCompany"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="发行人：" name="publisher" rules={[{required: true, message: '不能为空'}]}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="牵头主承销商：" name="leadDistributor" rules={[{required: true, message: '不能为空'}]}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="联席主承销售商：" name="mainDistributor" rules={[{required: true, message: '不能为空'}]}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="信用评级机构：" name="creditLevelCompany"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="预计信托设立日" name="preTrustCreateDate"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <DatePicker format="YYYY-MM-DD"/>
                        </Form.Item>
                    </Col>
                    <Col span={24}>
                        <Form.Item label="备注：" name="remark" className="textareaForm">
                            <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                        </Form.Item>
                    </Col>
                </Row>
                <Row>
                    <table className="commonTableLine">
                        <tbody>
                        <tr className="titleLine">
                            <td>分层结构</td>
                            <td>发行金额（元）</td>
                            <td>占比（%）</td>
                            <td>发行利率（%/年）</td>
                            <td>预期到期日</td>
                            <td>法定到期日</td>
                            <td>最高信用评级</td>
                        </tr>
                        {this.initScale()}
                        </tbody>
                    </table>
                </Row>
                <p className="fullScreenTitle">ABS基础资产池信息</p>
                <Row>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="初始起算日" name="initStartDate"
                                   rules={[{required: true, message: '不能为空'}]}>
                            <DatePicker format="YYYY-MM-DD"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="贷款笔数：" name="loanNum"
                                   rules={[{
                                       required: true,
                                       validator: (rule, value, callback) => this.validatorNumber(rule, value, callback, /^\d*?$/)
                                   }]}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="借款人户数：" name="loanHouseholdNum"
                                   rules={[{
                                       required: true,
                                       validator: (rule, value, callback) => this.validatorNumber(rule, value, callback, /^\d*?$/)
                                   }]}>
                            <Input placeholder="请输入"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="资产池未偿本息费余额：" name="notRepayBalance"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="资产池未偿本金费余额：" name="notRepayPrincipal"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="资产池未偿利息费余额：" name="notRepayInterest"
                                   rules={[{required: true, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="预计回收总金额：" name="preRecoveryTotalAmount"
                                   rules={[{required: false, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="预计五年回收总金额：" name="fiveYearRecoveryTotalAmount"
                                   rules={[{required: false, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="单笔贷款最大未偿本息费余额：" name="singleNotRepayBalance"
                                   rules={[{required: false, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="单笔贷款平均本息费余额：" name="singleNotRepayAverageBalance"
                                   rules={[{required: false, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="元"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="抵押贷款金额占比：" name="mortgageRatio"
                                   rules={[{required: false, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="请输入" suffix="%"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="初始抵押倍数：" name="initMortgageMultiple"
                                   rules={[{required: false, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="抵押物初始评估价值÷贷款发放日合同金额"/>
                        </Form.Item>
                    </Col>
                    <Col xl={{span: 8}} lg={{span: 12}}>
                        <Form.Item label="入池抵押倍数：" name="poolMortgageMultiple"
                                   rules={[{required: false, validator: this.validatorNumber}]}
                                   validateTrigger={['onChange']}>
                            <Input placeholder="入池时抵押物评估价值÷初始起算日贷款未偿本金余额"/>
                        </Form.Item>
                    </Col>
                </Row>
                <p className="fullScreenTitle">材料附件</p>
                <Row>
                    {
                        this.state.uploadFileArray.map(item => (
                            <Col xl={{span: 8}} lg={{span: 12}} key={item.key}>
                                <Form.Item label={item.formLabel}
                                           name={item.formName}>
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
                <p className="fullScreenTitle">申请信息</p>
            </div>
        );
    }
}

export default SecuritiesForm;
