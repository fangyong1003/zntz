import React, {Component} from 'react';
import {
    Row,
    Col,
    InputNumber,
    Table,
    message,
    Spin,
    Space,
    Button,
    Form,
    Input,
    Pagination,
    Card,
    Select,
    Popconfirm,
    DatePicker,
    Upload
} from 'antd';
import moment from 'moment';
import {UploadOutlined} from '@ant-design/icons';
import ProjectDetail from '@view/project/ProjectDetail.jsx';
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterQueryString, authUrl} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import '@assets/css/projectApply.scss';
import AllotmentEdit from "@/components/project/allotmentEdit";
import AllotmentDisposalEdit from "@/components/project/disposal/allotmentDisposalEdit";

const {TextArea} = Input;
const {Option} = Select;

class ProjectApply extends Component {
    submitformRef = React.createRef();
    searchFormRef = React.createRef();
    finishFormRef = React.createRef();
    repayFormRef = React.createRef();
    suppleFormRef = React.createRef();
    shutFormRef = React.createRef();
    state = {
        list: [
            {
                title: '项目编号',
                dataIndex: 'projectNo',
                key: 'projectNo',
                width: 200
            },
            {
                title: '项目名称',
                dataIndex: 'name',
                key: 'name',
                width: 150
            },
            {
                title: '金融业务类型',
                dataIndex: 'typeStr',
                key: 'typeStr',
                width: 150
            },
            {
                title: '二级细分业务',
                dataIndex: 'typeDetailStr',
                key: 'typeDetailStr',
                width: 150
            },
            {
                title: '金额（万元）',
                dataIndex: 'amount',
                key: 'amount',
                width: 150
            },
            {
                title: '周期',
                dataIndex: 'termStr',
                key: 'termStr',
                width: 150
            },
            {
                title: '发起人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName',
                width: 100
            },
            {
                title: '添加时间',
                dataIndex: 'createTime',
                key: 'createTime',
                width: 180
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr',
                width: 100
            },
            {
                title: '操作',
                dataIndex: '',
                key: '',
                width: 200,
                fixed: 'right',
                render: (text, record, index) =>
                    <div>
                        {
                            //  (record.applyStatus=='1'&&record.operationType!='ADD_UPDATE')||(record.applyStatus=='2'&&record.status!='2')||(record.applyStatus=='0'&&record.processTaskType=='START_NODE')||record.status==1?
                            record.status == 1 ? <>
                                {
                                    record.type !== 'ALLOTMENT' && ishasBtn(this.props.location.state, '发起合同') ?
                                        <Button type="link" className="goldLink" size="small"
                                                onClick={() => this.goContract(record)}>发起合同</Button> : null
                                }
                                {
                                    record.type === 'ALLOTMENT' && ishasBtn(this.props.location.state, '信息变更') &&
                                    <Button type="link" className="goldLink" size="small"
                                            onClick={() => this.addItem(3, record)}>信息变更</Button>
                                }
                                {
                                    ishasBtn(this.props.location.state, '发起用款') ?
                                        <Button type="link" className="goldLink" size="small"
                                                onClick={() => this.goFinance(record)}>发起用款</Button> : null
                                }
                                {
                                    record.type === 'ALLOTMENT' && this.getAllotment(record.typeDetail) &&
                                    ishasBtn(this.props.location.state, '配资处置') &&
                                    <Button type="link" className="goldLink" size="small"
                                            onClick={() => this.goDisposal('add', record)}>配资处置</Button>
                                }
                            </> : null
                        }
                        {
                            (record.type !== 'ALLOTMENT' && (record.applyStatus == '2' || record.applyStatus == '3') && record.status == '1') ? <>
                                {
                                    ishasBtn(this.props.location.state, '还款') ?
                                        <Button type="link" className="goldLink" size="small"
                                                onClick={() => this.repay(record)}>还款</Button> : null
                                }
                            </> : null
                        }
                        {
                            record.type !== 'ALLOTMENT' && record.status == '1' && record.applyStatus != '1' ? <>
                                {
                                    ishasBtn(this.props.location.state, '结束') ?
                                        <Button type="link" className="goldLink" size="small"
                                                onClick={() => this.finish(record)}>结束</Button> : null
                                }
                            </> : null
                        }
                        {
                            (record.applyStatus != '0') && ishasBtn(this.props.location.state, '查看') ?
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.lookDetail(record)}>查看</Button> : null
                        }
                        {
                            record.applyStatus == '0'||record.applyStatus == '99' ?
                                <>
                                    {
                                        ishasBtn(this.props.location.state, '编辑') ?
                                            <Button type="link" className="goldLink" size="small"
                                                    onClick={() => this.addOrOther(record)}>编辑</Button> : null
                                    }
                                    <Popconfirm
                                        title={`请确认是否删除${record.name}项目！`}
                                        onConfirm={() => this.deleteProject(record)}
                                        okText="确 定"
                                        cancelText="取 消">
                                        {
                                            ishasBtn(this.props.location.state, '删除') && record.applyStatus != '99' ?
                                                <Button type="link" className="goldLink" size="small">删除</Button> : null
                                        }
                                    </Popconfirm>
                                    {
                                        ishasBtn(this.props.location.state, '终止') && record.applyStatus == '99' ?
                                            <Button type="link" className="goldLink" size="small"
                                                    onClick={() => this.shutDown(record)}>终止</Button> : null
                                    }
                                </>
                                : null
                        }
                        {
                            (record.applyStatus != '0' && record.status != '2') ?
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.supplementFun(record)}>补充</Button> : null
                        }
                    </div>
            }
        ],
        loading: false,
        listData: [],
        loadings: false,
        total: 0,
        pageNum: 1,
        pageSize: 10,
        searchFormValue: {
            type: '',
            projectName: '',
            status: ''
        },
        financingCustomerType: '',
        showToggle: 1,
        rowData: {},
        dialogTitle: '项目申请',
        typeOptions: [
            {
                label: '类固收',
                value: 'LSG'
            },
            {
                label: '股权投资业务',
                value: 'GQ'
            },
            {
                label: '证券投资业务',
                value: 'ZQ'
            },
            {
                label: '基金投资业务',
                value: 'JJ'
            },
            {
                label: '不良资产业务',
                value: 'ALLOTMENT'
            }
        ],
        lsgTypeDetailOptions: [
            {
                label: '委托贷款',
                value: 'LSG_DEBT_WTDK'
            },
            {
                label: '明股实债',
                value: 'LSG_DEBT_MGSZ'
            },
            {
                label: '信托贷款',
                value: 'LSG_DEBT_XTDK'
            },
            {
                label: '可转债',
                value: 'LSG_CB'
            },
            {
                label: '可交债',
                value: 'LSG_EB'
            },
            {
                label: '股东借款',
                value: 'LSG_DEBT_GDJK'
            },
            {
                label: '其它',
                value: 'LSG_OTHER'
            }
        ],
        gqTypeDetailOptions: [
            {
                label: '非上市股权直投',
                value: 'GQ_DIRECT'
            },
            {
                label: '二级市场定增',
                value: 'GQ_STOCK_INCREASE'
            }
        ],
        zqTypeDetailOptions: [
            {
                label: '二级市场股票交易',
                value: 'ZQ_STOCK_TRANS'
            }
        ],
        jjTypeDetailOptions: [
            {
                label: '证券投资基金',
                value: 'JJ_FUND'
            }
        ],
        allotmentTypeDetailOptions: [
            {
                label: '回购配资',
                value: 'ALLOTMENT_BUYBACK'
            },
            {
                label: '物权配资',
                value: 'ALLOTMENT_REAL_RIGHT'
            },
            {
                label: '经营处置配资',
                value: 'ALLOTMENT_MANAGEMENT'
            },
            {
                label: '其他配资',
                value: 'ALLOTMENT_OTHER'
            },
            {
                label: '不良资产收购',
                value: 'PA_ACQUISITION'
            },
            {
                label: '不良资产次级档证券收购',
                value: 'PA_SUBORDINATED_BOND'
            },
            {
                label: '管理业务',
                value: 'PA_ADMINISTRATION'
            },
            {
                label: '通道业务',
                value: 'PA_PASSAGEWAY'
            }
        ],
        statusOption: [
            {
                label: '全部',
                value: ''
            },
            {
                label: '存续',
                value: 3
            },
            {
                label: '结束',
                value: 4
            }
        ],
        repayOption: [
            {
                label: '按季付息，到期还本',
                value: 'AJFX_DQHB'
            },
            {
                label: '到期一次性还本付息',
                value: 'YCX'
            },
            {
                label: '按月付息，到期还本',
                value: 'AYFX_DQHB'
            },
            {
                label: '等额本金',
                value: 'DEBJ'
            },
            {
                label: '等额本息',
                value: 'DEBX'
            },
            {
                label: '按月付息到期还本(20日结息)',
                value: 'XXHB_TWENTY_DAYS'
            },
            {
                label: '分期还款',
                value: 'FQHK'
            },
            {
                label: '随借随还',
                value: 'SJSH'
            },
            {
                label: '组合贷款',
                value: 'ZHDK'
            },
            {
                label: '到期一次性还本付息（当日计息）',
                value: 'YCX_DAY'
            },
            {
                label: '等额本息(首期按持有天数计息)',
                value: 'DEBX_DAY'
            }
        ],
        curOption: [],
        typeShow: '',
        typeDetailShow: '',
        dueDiligenceFileList: [],
        materialFileList: [],
        otherFileList: [],
        isEqual: false,
        curTypeShow: 'COMPANY',
        objPath: {
            certPath: '',
            actualPath: '',
            legalPath: ''
        },
        totalAmount: 0,
        detailMsg: '',
        repayMsg: '',
        financeMsg: '',
        contractMsg: '',
        overMsg: '',
        parentState: '',
        suppleFileList: [],
        stockPlaceOption: [
            {
                label: '上海交易所',
                value: 'SHANG_HAI'
            },
            {
                label: '深圳交易所',
                value: 'SHEN_ZHEN'
            },
            {
                label: '北京交易所',
                value: 'BEI_JING'
            }
        ],
        stockPlateOption: [
            {
                label: '主板',
                value: 'MAIN'
            },
            {
                label: '中小板',
                value: 'SME'
            },
            {
                label: '创业板',
                value: 'GEM'
            },
            {
                label: '科创板',
                value: 'STAR'
            },
            {
                label: '新三板',
                value: 'NEW_OTC'
            }
        ],
        isPubulicOption: [
            {
                label: '公开发行',
                value: 'PUBLIC'
            },
            {
                label: '非公开发行',
                value: 'PRIVATE'
            }
        ],
        normalOption: [
            {
                label: '否',
                value: '0'
            },
            {
                label: '是',
                value: '1'
            }
        ],
        declareTypeVal: '',
        interestMethodVal: '',
        bondIssueTermVal: [],
        priceCapTagVal: '',
        partnerOption: [],
        curUserDetail: {},
        curCompanyOption: [],
        JTreport: '',
        recordReport: '',
        noticeReport: '',
        allotmentTab: '1',
        dialogType: '',
        supplementMsg: []
    };

    UNSAFE_componentWillMount() {
        this.getList();
    }

    async componentDidMount() {
        this.setState({
            parentState: this.$ProjectDetail.state
        });
        if (this.getQueryStr() && this.getQueryStr().visible == 'show') {
            await this.addItem(1);
        }
    }

    bondIssueTermBlur = async e => {//可转债 债券发行期限改变
        let arr = [];
        var r = /^[0-9]*[1-9][0-9]*$/;　　//正整数
        if (r.test(Number(e.target.value))) {
            if (Number(e.target.value) > 0 && Number(e.target.value) <= 20) {
                for (let index = 0; index < Number(e.target.value); index++) {
                    arr.push(index);
                }
            } else {
                message.warning('请输入1-10的正整数');
                await this.submitformRef.current.setFieldsValue({
                    bondIssueTerm: ''
                });
                arr = [];
            }
        } else {
            message.warning('请输入正整数');
            await this.submitformRef.current.setFieldsValue({
                bondIssueTerm: ''
            });
            arr = [];
        }
        this.setState({bondIssueTermVal: [...arr]});
    };
    interestMethodChange = async val => {//可转债 计息方式改变
        const values = await this.submitformRef.current.getFieldsValue();
        await this.submitformRef.current.setFieldsValue({
            bondInterestRateArr: [],
            bondInterestRate: ''
        });
        this.bondIssueTermBlur({target: {value: values.bondIssueTerm}});
        this.setState({interestMethodVal: val});
    };
    declareTypeChange = val => {//可转债 申报类型改变
        this.setState({declareTypeVal: val});
    };
    priceCapTagChange = val => {//股权投资业务 二级市场定增
        this.setState({priceCapTagVal: val});
    };
    suppleChange = info => {
        if (info.file.status === 'error') {
            message.error('上传失败');
            info.fileList.pop();
        } else if (info.file.status === 'done') {
            if (info.file.response.code != '000000') {
                message.error(info.file.response.msg);
                info.fileList.pop();
            }
        }
        this.setState({
            suppleFileList: info.fileList
        });
    };
    submitsupple = async () => {
        const values = await this.suppleFormRef.current.validateFields();
        let suppleFileList = [];
        (values.supplementReport ? values.supplementReport.fileList : []).forEach(element => {
            if (element && element.response && element.response.data && element.response.data.url) {
                suppleFileList.push(element.response.data.url);
            }
        });
        API.POST(`/${API.ApiPath}/v1/project/apply/supplement/save`, {
            projectNo: this.state.rowData.projectNo,
            remark: values.remark,
            supplementReport: suppleFileList ? suppleFileList.join(',') : ''
        }).then(res => {
            if (res.code == '000000') {
                message.success(res.msg);
                this.getList();
                this.setState({
                    showToggle: 1
                });
            } else {
                message.error(res.msg);
            }
        });
    };

    submitShut = async () => {
        const values = await this.shutFormRef.current.validateFields();
        API.GET(`/${API.ApiPath}/v1/project/approval/stop`, {
            processId: this.state.rowData.processId,
            remark: values.remark
        }).then(res => {
            if (res.code == '000000') {
                message.success(res.msg);
                this.getList();
                this.setState({
                    showToggle: 1
                });
            } else {
                message.error(res.msg);
            }
        });
    };

    supplementFun = async record => {
        await this.suppleFormRef.current.resetFields();
        this.setState({
            showToggle: 6,
            rowData: record,
            suppleFileList: []
        });
    };
    shutDown = async record => {
        await this.shutFormRef.current.resetFields();
        this.setState({
            showToggle: 7,
            rowData: record
        });
    };

    getQueryStr = () => {
        let str = this.props.location.search;
        if (str !== '' && str !== undefined) {
            let newUrl = JSON.parse("{" +
                str.replace("?", "\"")
                    .replace(new RegExp(/(&)/g), '\",\"')
                    .replace(new RegExp(/(=)/g), '\":\"')
                + "\"}");
            return newUrl;
        }
    };
    goFinance = record => {
        this.props.history.push({
            pathname: '/finance/financeapply',
            search: `?visible=show&relatedType=PROJECT&projectName=${record.name}&projectNo=${record.projectNo}`
        });
    };
    goContract = record => {
        this.props.history.push({
            pathname: '/contract/apply',
            search: `?visible=show&relatedType=project&projectName=${record.name}&projectNo=${record.projectNo}&projectId=${record.id}&termNum=${record.termNum}&amount=${Number(record.amount) * 10000}`
        });
    };
    downRecord = () => {//审批记录
        API.GET(`/${API.ApiPath}/v1/project/approval/report`, {
            projectNo: this.state.rowData.projectNo
        }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({recordReport: res.data});
                }
            } else {
                this.setState({recordReport: ''});
            }
        });
    };
    downReport = () => {//项目审批表（控股）
        API.GET(`/${API.ApiPath}/v1/project/group/report`, {
            projectNo: this.state.rowData.projectNo
        }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({JTreport: res.data});
                }
            } else {
                this.setState({JTreport: ''});
            }
        });
    };
    downNote = () => {//审批通知书
        API.GET(`/${API.ApiPath}/v1/project/approval/notice`, {
            projectNo: this.state.rowData.projectNo
        }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({noticeReport: res.data});
                }
            } else {
                this.setState({noticeReport: ''});
            }
        });
    };
    changeTabState = val => {
        this.setState({
            parentState: {
                tabsVal: val
            }
        }, () => {
            if (val == 0) {
                this.$Recordss.getList(this.state.detailMsg.procInstId);
            } else if (val == 5) {
                this.$Recordss.getList(this.state.overMsg.procInstId);
            }
        });
    };
    formatterData = values => {
        let dueDiligenceReportList = [];
        let projectMaterialReportList = [];
        let otherReportList = [];
        (values.dueDiligenceReport ? values.dueDiligenceReport.fileList : []).forEach(element => {
            if (element && element.response && element.response.data && element.response.data.url) {
                dueDiligenceReportList.push(element.response.data.url);
            }
        });
        (values.projectMaterialReport ? values.projectMaterialReport.fileList : []).forEach(element => {
            if (element && element.response && element.response.data && element.response.data.url) {
                projectMaterialReportList.push(element.response.data.url);
            }
        });
        (values.otherReport ? values.otherReport.fileList : []).forEach(element => {
            if (element && element.response && element.response.data && element.response.data.url) {
                otherReportList.push(element.response.data.url);
            }
        });

        let curObj = this.state.curOption.find(item => values.financingCustomerNo == item.customerNo);
        var curName, curNo;
        if (values.typeDetail == 'ZQ_STOCK_TRANS') {
            curName = '';
            curNo = '';
        } else {
            curName = curObj ? curObj.name : '';
            curNo = values.financingCustomerNo;
        }
        let newProjectBaseForm = {
            amount: values.amount,
            applyId: this.state.rowData.id || '',
            financingCustomerName: curName,
            financingCustomerNo: curNo,
            name: values.name,
            operationType: 'ADD_UPDATE',
            applyRemark: values.applyRemark,
            dueDiligenceReport: dueDiligenceReportList.join(','),//尽调报告
            projectMaterialReport: projectMaterialReportList.join(','),//项目材料
            otherReport: otherReportList.join(','),//项目材料
            projectNo: this.state.rowData.projectNo || '',
            specialRemark: values.specialRemark,
            type: values.type,
            typeDetail: values.typeDetail
        };
        switch (values.typeDetail) {
            case 'LSG_DEBT_WTDK'://委托贷款
            case 'LSG_DEBT_MGSZ'://明股实债
            case 'LSG_DEBT_XTDK'://信托贷款
            case 'LSG_DEBT_GDJK'://股东贷款
            case 'LSG_OTHER'://其他
                let newCreditMethodArr = [];
                for (const item of values.creditMethodArr) {
                    if (item.creditMethod != '' && item.creditMethod != null && item.creditMethod != undefined) {
                        newCreditMethodArr.push(item.creditMethod);
                    }
                }
                return {
                    creditMethod: newCreditMethodArr,
                    interestRate: values.interestRate,
                    legalControlTag: values.legalActualConsistent || '',
                    controlCustomerNo: this.state.curUserDetail.actualCustomerNo,
                    legalCustomerNo: this.state.curUserDetail.legalCustomerNo,
                    purpose: values.purpose,
                    rateYearDays: values.rateYearDays,
                    repaymentMethod: values.repaymentMethod,
                    repaymentSource: values.repaymentSource,
                    serviceFee: values.serviceFeeObj ? values.serviceFeeObj.serviceFee : '',
                    serviceFeeUnit: values.serviceFeeObj ? values.serviceFeeObj.serviceFeeUnit : '',
                    term: values.termObj ? values.termObj.term : '',
                    termUnit: values.termObj ? values.termObj.termUnit : '',
                    projectBaseForm: newProjectBaseForm
                };
            case 'LSG_CB'://可转债
                var newBondInterestRateStr = '';
                if (values.interestMethod == 'LADDER') {
                    var rateArr = [];
                    (values.bondInterestRateArr || []).forEach(item => {
                        rateArr.push(item.bondInterestRate);
                    });
                    newBondInterestRateStr = rateArr ? rateArr.join(',') : '';
                } else if (values.interestMethod == 'FIXED') {
                    newBondInterestRateStr = values.bondInterestRate;
                }
                return {
                    bondInterestRate: newBondInterestRateStr,
                    bondIssueDate: values.bondIssueDate ? moment(values.bondIssueDate).format('YYYY-MM-DD') : '',
                    bondIssueMethod: values.bondIssueMethod,
                    bondIssueScale: values.bondIssueScale,
                    bondIssueTerm: values.bondIssueTerm,
                    conversionPriceInit: values.conversionPriceInit,
                    conversionPriceLatest: values.conversionPriceLatest,
                    conversionPriceTerm: values.conversionPriceTerm,
                    declareType: values.declareType,
                    expireCompensateRate: values.expireCompensateRate,
                    interestMethod: values.interestMethod,
                    investMethod: values.investMethod,
                    otherClause: values.otherClause,
                    redemptionClause: values.redemptionClause,
                    resaleClause: values.resaleClause,
                    revisedClause: values.revisedClause,
                    stockName: values.stockName,
                    stockNo: values.stockNo,
                    stockPlace: values.stockPlace,
                    stockPlate: values.stockPlate,
                    projectBaseForm: newProjectBaseForm
                };
            case 'LSG_EB'://可交债
                var newBondInterestRateStr = '';
                if (values.interestMethod == 'LADDER') {
                    var rateArr = [];
                    (values.bondInterestRateArr || []).forEach(item => {
                        rateArr.push(item.bondInterestRate);
                    });
                    newBondInterestRateStr = rateArr ? rateArr.join(',') : '';
                } else if (values.interestMethod == 'FIXED') {
                    newBondInterestRateStr = values.bondInterestRate;
                }
                return {
                    bondInterestRate: newBondInterestRateStr,
                    bondIssueDate: values.bondIssueDate ? moment(values.bondIssueDate).format('YYYY-MM-DD') : '',
                    bondIssueMethod: values.bondIssueMethod,
                    bondIssueScale: values.bondIssueScale,
                    bondIssueTerm: values.bondIssueTerm,
                    conversionPriceInit: values.conversionPriceInit,
                    conversionPriceTerm: values.conversionPriceTerm,
                    expireCompensateRate: values.expireCompensateRate,
                    guaranteeClause: values.guaranteeClause,
                    interestMethod: values.interestMethod,
                    investMethod: values.investMethod,
                    otherClause: values.otherClause,
                    redemptionClause: values.redemptionClause,
                    resaleClause: values.resaleClause,
                    revisedClause: values.revisedClause,
                    stockName: values.stockName,
                    stockNo: values.stockNo,
                    stockPlace: values.stockPlace,
                    stockPlate: values.stockPlate,
                    targetCustomerNo: values.targetCustomerNo,
                    projectBaseForm: newProjectBaseForm
                };
            case 'GQ_DIRECT'://非上市股权直投
                return {
                    antiDilutionClause: values.antiDilutionClause,
                    conditionsPrecedentClause: values.conditionsPrecedentClause,
                    controlCustomerNo: this.state.curUserDetail.actualCustomerNo,
                    legalCustomerNo: this.state.curUserDetail.legalCustomerNo,
                    corporateGovernanceClause: values.corporateGovernanceClause,
                    covenantsWarrantiesClause: values.covenantsWarrantiesClause,
                    exitMethod: values.exitMethod,
                    investRounds: values.investRounds,
                    investStockNum: values.investStockNum,
                    legalControlTag: values.legalActualConsistent,
                    liquidationPreferenceClause: values.liquidationPreferenceClause,
                    otherClause: values.otherClause,
                    saleClause: values.saleClause,
                    stockProportion: values.stockProportion,
                    transactionStructureClause: values.transactionStructureClause,
                    valuationAdjustmentClause: values.valuationAdjustmentClause,
                    projectBaseForm: newProjectBaseForm
                };
            case 'GQ_STOCK_INCREASE'://二级市场定增
                return {
                    increaseIssueScale: values.increaseIssueScale,
                    name: values.stockName,
                    no: values.no,
                    raisedAmount: values.raisedAmount,
                    passedDate: values.passedDate ? moment(values.passedDate).format('YYYY-MM-DD') : '',
                    place: values.place,
                    plate: values.plate,
                    priceCap: values.priceCap,
                    noCapRemark: values.noCapRemark,
                    priceCapTag: values.priceCapTag,
                    purpose: values.purpose,
                    restrictedTerm: values.restrictedTerm,
                    totalEquity: values.totalEquity,
                    totalValue: values.totalValue,
                    projectBaseForm: newProjectBaseForm
                };
            case 'ZQ_STOCK_TRANS'://二级市场股票交易
                return {
                    companyExcessTag: values.companyExcessTag,
                    companyNature: values.companyNature,
                    customerNo: values.financingCustomerNo,
                    declareType: values.declareType,
                    investMethod: values.investMethod,
                    name: values.stockName,
                    no: values.no,
                    place: values.place,
                    plate: values.plate,
                    purchaseAmount: values.purchaseAmount,
                    totalEquity: values.totalEquity,
                    totalValue: values.totalValue,
                    tradableNum: values.tradableNum,
                    tradableValue: values.tradableValue,
                    warningStock: values.warningStock,
                    projectBaseForm: newProjectBaseForm
                };
            case 'JJ_FUND'://证券投资基金
                return {
                    contributionMethod: values.contributionMethod,
                    fundName: values.fundName,
                    fundScale: values.fundScale,
                    fundTerm: values.fundTerm,
                    incomeDistribution: values.incomeDistribution,
                    investLimit: values.investLimit,
                    investMethod: values.investMethod,
                    investRange: values.investRange,
                    investStrategy: values.investStrategy,
                    managementMethod: values.managementMethod,
                    partnerCustomerNo: values.partnerCustomerNo,
                    serviceRate: values.serviceRate,
                    projectBaseForm: newProjectBaseForm,
                    subscriptionRate: values.subscriptionRate,
                    redeemRate: values.redeemRate,
                    trusteeshipRate: values.trusteeshipRate,
                    stopRate: values.stopRate
                };
        }
    };
    saveForm = async () => {
        const values = await this.submitformRef.current.getFieldsValue();
        if (values.name == '' || values.name == undefined || values.name == null) {
            message.warning('项目名称不能为空');
            return;
        } else if (values.type == '' || values.type == undefined || values.type == null) {
            message.warning('金融业务分类不能为空');
            return;
        } else if (values.typeDetail == '' || values.typeDetail == undefined || values.typeDetail == null) {
            message.warning('二级细分业务不能为空');
            return;
        }

        if (values.type === 'ALLOTMENT') {
            this.submitAllotment('save');
            return;
        }

        let apiSavePath;
        switch (values.typeDetail) {
            case 'LSG_DEBT_WTDK'://委托贷款
            case 'LSG_DEBT_MGSZ'://明股实债
            case 'LSG_DEBT_XTDK'://信托贷款
            case 'LSG_DEBT_GDJK'://股东贷款
            case 'LSG_OTHER'://其他
                apiSavePath = `/${API.ApiPath}/v1/project/apply/lsg/debt/save`;
                break;
            case 'LSG_CB'://可转债
                apiSavePath = `/${API.ApiPath}/v1/project/apply/lsg/cb/save`;
                break;
            case 'LSG_EB'://可交债
                apiSavePath = `/${API.ApiPath}/v1/project/apply/lsg/eb/save`;
                break;
            case 'GQ_DIRECT'://非上市股权直投
                apiSavePath = `/${API.ApiPath}/v1/project/apply/gq/direct/save`;
                break;
            case 'GQ_STOCK_INCREASE'://二级市场定增
                apiSavePath = `/${API.ApiPath}/v1/project/apply/gq/stock/increase/save`;
                break;
            case 'ZQ_STOCK_TRANS'://二级市场股票交易
                apiSavePath = `/${API.ApiPath}/v1/project/apply/zq/stock/trans/save`;
                break;
            case 'JJ_FUND'://证券投资基金
                apiSavePath = `/${API.ApiPath}/v1/project/apply/jj/fund/save`;
                break;
        }
        let tt = this.formatterData(values);
        tt.projectBaseForm.financingCustomerType = this.state.financingCustomerType;
        console.log(tt, this.state.financingCustomerType);
        this.setState({
            loadings: true
        });
        API.POST(apiSavePath, tt).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1,
                    loadings: false
                });
                this.getList();
                message.success(res.msg);
            } else {
                message.error(res.msg);
                this.setState({
                    loadings: false
                });
            }
        });
        if (this.getQueryStr()) {
            authUrl('/backlog/createworkflow', this.props);
        }
    };
    submitForm = async () => {
        const values = await this.submitformRef.current.validateFields();

        if (values.type === 'ALLOTMENT') {
            this.submitAllotment('submit');
            return;
        }

        let submitData = this.formatterData(values);
        let apiSubmitPath;
        switch (values.typeDetail) {
            case 'LSG_DEBT_WTDK'://委托贷款
            case 'LSG_DEBT_MGSZ'://明股实债
            case 'LSG_DEBT_XTDK'://信托贷款
            case 'LSG_DEBT_GDJK'://股东贷款
            case 'LSG_OTHER'://其他
                apiSubmitPath = `/${API.ApiPath}/v1/project/apply/lsg/debt/submit`;
                break;
            case 'LSG_CB'://可转债
                apiSubmitPath = `/${API.ApiPath}/v1/project/apply/lsg/cb/submit`;
                break;
            case 'LSG_EB'://可交债
                apiSubmitPath = `/${API.ApiPath}/v1/project/apply/lsg/eb/submit`;
                break;
            case 'GQ_DIRECT'://非上市股权直投
                apiSubmitPath = `/${API.ApiPath}/v1/project/apply/gq/direct/submit`;
                break;
            case 'GQ_STOCK_INCREASE'://二级市场定增
                apiSubmitPath = `/${API.ApiPath}/v1/project/apply/gq/stock/increase/submit`;
                break;
            case 'ZQ_STOCK_TRANS'://二级市场股票交易
                apiSubmitPath = `/${API.ApiPath}/v1/project/apply/zq/stock/trans/submit`;
                break;
            case 'JJ_FUND'://证券投资基金
                apiSubmitPath = `/${API.ApiPath}/v1/project/apply/jj/fund/submit`;
                break;
        }
        if (this.state.rowData.processTaskType == 'START_NODE') {
            this.setState({
                loadings: true
            });//退回申请
            API.GET(`/${API.ApiPath}/v1/approval/common/use/apply/process`, {
                processId: this.state.rowData.processId
            }).then(res => {
                if (res.code == '000000') {
                    submitData.projectBaseForm.financingCustomerType = this.state.financingCustomerType;
                    API.POST(apiSubmitPath, submitData).then(res => {
                        if (res.code == '000000') {
                            this.setState({
                                showToggle: 1,
                                loadings: false
                            });
                            this.getList();
                            message.success(res.msg);
                        } else {
                            message.error(res.msg);
                            this.setState({
                                loadings: false
                            });
                        }
                    });
                }
            });
        } else {//正常流程
            this.setState({
                loadings: true
            });
            submitData.projectBaseForm.financingCustomerType = this.state.financingCustomerType;
            submitData.taskId = this.state.rowData.taskId;
            submitData.remark = submitData.projectBaseForm.applyRemark;
            API.POST(apiSubmitPath, submitData).then(res => {
                if (res.code == '000000') {
                    // 退回情况需单独处理
                    this.setState({
                        showToggle: 1,
                        loadings: false
                    });
                    this.getList();
                    message.success(res.msg);
                } else {
                    message.error(res.msg);
                    this.setState({
                        loadings: false
                    });
                }
            });
        }
        if (this.getQueryStr()) {
            authUrl('/backlog/createworkflow', this.props);
        }
    };
    typeChange = async value => {
        const values = await this.submitformRef.current.getFieldsValue();
        await this.submitformRef.current.resetFields();
        this.submitformRef.current.setFieldsValue({
            name: values.name,
            type: values.type
        });
        this.setState({
            typeShow: value,
            typeDetailShow: '',
            dueDiligenceFileList: [],
            materialFileList: [],
            otherFileList: [],
            isEqual: false,
            curTypeShow: 'COMPANY',
            objPath: {
                certPath: '',
                actualPath: '',
                legalPath: ''
            },
            totalAmount: 0,
            curOption: [],
            partnerOption: [],
            declareTypeVal: '',
            interestMethodVal: '',
            bondIssueTermVal: [],
            priceCapTagVal: '',
            curCompanyOption: []
        });
    };
    typeDetailChange = async value => {
        const values = await this.submitformRef.current.getFieldsValue();
        await this.submitformRef.current.resetFields();
        this.submitformRef.current.setFieldsValue({
            name: values.name,
            type: values.type,
            typeDetail: values.typeDetail
        });
        this.setState({
            typeDetailShow: value,
            dueDiligenceFileList: [],
            materialFileList: [],
            otherFileList: [],
            isEqual: false,
            curTypeShow: 'COMPANY',
            objPath: {
                certPath: '',
                actualPath: '',
                legalPath: ''
            },
            totalAmount: 0,
            curOption: [],
            partnerOption: [],
            declareTypeVal: '',
            interestMethodVal: '',
            bondIssueTermVal: [],
            priceCapTagVal: '',
            curCompanyOption: []
        }, () => {
            if (this.state.dialogTitle.includes('项目申请') && this.state.typeShow === 'ALLOTMENT') {
                this.$AllotmentEdit.init('add');
            }
        });
    };
    curChange = async value => {
        API.GET(`/${API.ApiPath}/v1/customer/view`, {customerNo: value}).then(async res => {
            if (res.code == '000000') {
                if (res.data.type == "COMPANY" || res.data.type == "PARTNERSHIP") {//企业
                    await this.submitformRef.current.setFieldsValue({
                        // 法人是否实控人
                        legalActualConsistent: (res.data.actualIdNo == res.data.legalIdNo && res.data.actualName == res.data.legalName) ? '1' : '0',
                        // 客户证件号
                        financingCustomeridNo: res.data.certNumber,
                        // 法人
                        legalName: res.data.legalName,
                        legalIdNo: res.data.legalIdNo,
                        // 实控人
                        actualName: res.data.actualName,
                        actualIdNo: res.data.actualIdNo,
                        partnerCustomerNo: res.data.legalCustomerNo
                    });
                    let isEquals;
                    if (res.data.actualIdNo == res.data.legalIdNo && res.data.actualName == res.data.legalName) {//法人、实控人一致
                        isEquals = true;
                    } else {
                        isEquals = false;
                    }
                    this.state.objPath = {
                        certPath: res.data.certPath,
                        actualPath: res.data.actualPath,
                        legalPath: res.data.legalPath
                    };
                    this.setState({
                        curUserDetail: res.data,
                        isEqual: isEquals,
                        curTypeShow: res.data.type,
                        objPath: this.state.objPath,
                        financingCustomerType: res.data.type
                    });
                } else if (res.data.type == 'PERSON') {//个人
                    await this.submitformRef.current.setFieldsValue({
                        // 客户证件号
                        financingCustomeridNo: res.data.certNumber,
                        // 法人
                        legalName: '',
                        legalIdNo: '',
                        // 实控人
                        actualName: '',
                        actualIdNo: ''
                    });
                    this.state.objPath = {
                        certPath: res.data.certPath,
                        actualPath: '',
                        legalPath: ''
                    };
                    this.setState({
                        curUserDetail: res.data,
                        isEqual: false,
                        curTypeShow: res.data.type,
                        objPath: this.state.objPath,
                        financingCustomerType: res.data.type
                    });
                } else {
                    message.error('不可选择个体工商户');
                }
            } else {
                message.error(res.msg);
            }
        });
    };
    partnerChange = async value => {
        API.GET(`/${API.ApiPath}/v1/customer/view`, {customerNo: value}).then(async res => {
            if (res.code == '000000') {
                await this.submitformRef.current.setFieldsValue({partnerCustomeridNo: res.data.certNumber});
            } else {
                message.error(res.msg);
            }
        });
    };
    getCurOption = async (value, type) => {//融资方模糊搜索
        API.POST(`/${API.ApiPath}/v1/customer/list`, {
            searchName: value,
            type: '',
            pageSize: 10,
            pageNum: 1
        }).then(res => {
            if (res.code == '000000') {
                if (type == 1) {
                    this.setState({
                        partnerOption: res.data.listSearchDTOList || []
                    });
                } else if (type == 2) {
                    this.setState({
                        curCompanyOption: res.data.listSearchDTOList || []
                    });
                } else {
                    this.setState({
                        curOption: res.data.listSearchDTOList || []
                    });
                }
            } else {
                if (type == 1) {
                    this.setState({
                        partnerOption: []
                    });
                } else if (type == 2) {
                    this.setState({
                        curCompanyOption: []
                    });
                } else {
                    this.setState({
                        curOption: []
                    });
                }
                message.error(res.msg);
            }
        });
    };
    repay = async record => {
        let resData = 0;
        await this.repayFormRef.current.resetFields();
        if (record.processTaskType == 'START_NODE') {//退回申请
            await API.GET(`/${API.ApiPath}/v1/project/repayment/apply/view`, {
                projectApplyId: record.id
            }).then(async res => {
                if (res.code == '000000') {
                    resData = Number(res.data.principal) + Number(res.data.interest) + Number(res.data.managementAmount) + Number(res.data.penaltyAmount);
                    await this.repayFormRef.current.setFieldsValue({
                        payTime: res.data.payTime ? moment(res.data.payTime) : '',
                        principal: res.data.principal,
                        interest: res.data.interest,
                        managementAmount: res.data.managementAmount,
                        penaltyAmount: res.data.penaltyAmount,
                        applyRemark: res.data.applyRemark
                    });
                    this.setState({
                        financingCustomerType: res.data.financingCustomerType
                    });
                } else {
                    message.error(res.msg);
                }
            });
        }
        this.setState({
            totalAmount: resData,
            rowData: record || {},
            showToggle: 5
        }, () => {
            if (record.processTaskType == 'START_NODE') {
                this.$RecordRepay.getList(record.processId);
            }
        });
    };
    moneyChange = async (e, type) => {
        e.persist();
        let val = e.target.value;
        const values = await this.repayFormRef.current.getFieldsValue();
        let amount = 0;
        if (val != '' && val != undefined && val != null && Object.prototype.toString.call(Number(val)).includes('Number')) {
            switch (Number(type)) {
                case 1:
                    amount = Number(val) + Number(values.interest || 0) + Number(values.managementAmount || 0) + Number(values.penaltyAmount || 0);
                    break;
                case 2:
                    amount = Number(values.principal || 0) + Number(val) + Number(values.managementAmount || 0) + Number(values.penaltyAmount || 0);
                    break;
                case 3:
                    amount = Number(values.principal || 0) + Number(values.interest || 0) + Number(val) + Number(values.penaltyAmount || 0);
                    break;
                case 4:
                    amount = Number(values.principal || 0) + Number(values.interest || 0) + Number(values.managementAmount || 0) + Number(val);
                    break;
            }
        }
        this.setState({
            totalAmount: amount
        });
    };
    submitRepay = async () => {//还款
        const values = await this.repayFormRef.current.validateFields();
        API.POST(`/${API.ApiPath}/v1/project/repayment/submit`, {
            id: this.state.rowData.id,
            projectNo: this.state.rowData.projectNo,
            projectApplyId: values.projectApplyId,
            payTime: values.payTime ? moment(values.payTime || '').valueOf() : '',
            principal: values.principal,
            interest: values.interest,
            managementAmount: values.managementAmount,
            penaltyAmount: values.penaltyAmount,
            applyRemark: values.applyRemark
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1
                });
                this.getList();
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    finish = async record => {
        await this.finishFormRef.current.resetFields();
        if (record.processTaskType == 'START_NODE') {//退回申请
            API.GET(`/${API.ApiPath}/v1/project/over/apply/view`, {
                projectApplyId: record.id
            }).then(async res => {
                if (res.code == '000000') {
                    await this.finishFormRef.current.setFieldsValue({
                        overTime: res.data.overTime ? moment(res.data.overTime) : '',
                        applyRemark: res.data.applyRemark
                    });
                    this.setState({
                        financingCustomerType: res.data.financingCustomerType
                    });
                } else {
                    message.error(res.msg);
                }
            });
        }
        this.setState({
            rowData: record,
            showToggle: 4
        }, () => {
            if (record.processTaskType == 'START_NODE') {
                this.$RecordFinish.getList(record.processId);
            }
        });
    };
    submitFinish = async () => {//结束
        const values = await this.finishFormRef.current.validateFields();
        API.POST(`/${API.ApiPath}/v1/project/over/submit`, {
            projectApplyId: this.state.rowData.id,
            projectNo: this.state.rowData.projectNo,
            overTime: values.overTime ? moment(values.overTime || '').valueOf() : '',
            applyRemark: values.applyRemark
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1
                });
                this.getList();
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    deleteProject = record => {//删除
        API.GET(`/${API.ApiPath}/v1/project/delete`, {
            projectApplyId: record.id
        }).then(res => {
            if (res.code == '000000') {
                this.getList();
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    addOrOther = record => {
        if (record.operationType == 'ADD_UPDATE') {//新增退回申请、编辑
            this.addItem(2, record);
        } else if (record.operationType == 'OVER') {//结束退回申请
            this.finish(record);
        } else if (record.operationType == 'REPAYMENT') {//还款退回申请
            this.repay(record);
        } else if (record.operationType === 'UPDATE') {//信息变更退回
            this.addItem(3, record);
        } else if (this.getAllotmentDisposal(record.operationType)) {//配资处置退回
            this.goDisposal('edit', record);
        }
    };
    addItem = async (type, record) => {
        await this.submitformRef.current.resetFields();
        this.setState({
            dialogType: type,
            dialogTitle: type == 1 ? '项目申请' : '编辑项目',
            rowData: record || {},
            showToggle: 3,
            dueDiligenceFileList: [],
            materialFileList: [],
            otherFileList: [],
            isEqual: false,
            curTypeShow: 'COMPANY',
            typeShow: record ? record.type : '',
            typeDetailShow: '',
            objPath: {
                certPath: '',
                actualPath: '',
                legalPath: ''
            },
            curOption: [],
            partnerOption: [],
            declareTypeVal: '',
            interestMethodVal: '',
            bondIssueTermVal: [],
            priceCapTagVal: '',
            curUserDetail: {},
            curCompanyOption: []
        }, () => {
            if (record && record.type === 'ALLOTMENT') {
                if (type === 2) {
                    this.initAllotment('edit', record);
                } else if (type === 3) {
                    this.initAllotment('update', record);
                }
            }
        });
        if (type === 2 && record.type !== 'ALLOTMENT') {
            let apiDetailPath;
            switch (record.typeDetail) {
                case 'LSG_DEBT_WTDK'://委托贷款
                case 'LSG_DEBT_MGSZ'://明股实债
                case 'LSG_DEBT_XTDK'://信托贷款
                case 'LSG_DEBT_GDJK'://股东贷款
                case 'LSG_OTHER'://其他
                    apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/debt`;
                    break;
                case 'LSG_CB'://可转债
                    apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/cb`;
                    break;
                case 'LSG_EB'://可交债
                    apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/eb`;
                    break;
                case 'GQ_DIRECT'://非上市股权直投
                    apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/direct`;
                    break;
                case 'GQ_STOCK_INCREASE'://二级市场定增
                    apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/increase`;
                    break;
                case 'ZQ_STOCK_TRANS'://二级市场股票交易
                    apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/trans`;
                    break;
                case 'JJ_FUND'://证券投资基金
                    apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/fund`;
                    break;
            }
            API.GET(apiDetailPath, {projectApplyId: record.id}).then(async res => {
                if (res.code == '000000') {
                    if (record.processTaskType == 'START_NODE') {
                        this.$RecordBack.getList(res.data.processId);
                    }
                    let dueDiligenceFileArr = [];
                    let materialfileArr = [];
                    let otherFileArr = [];
                    let dueDiligenceFileNewArr = res.data.dueDiligenceReport ? res.data.dueDiligenceReport.split(',') : [];
                    let materialfileNewArr = res.data.projectMaterialReport ? res.data.projectMaterialReport.split(',') : [];
                    let otherFileNewArr = res.data.otherReport ? res.data.otherReport.split(',') : [];
                    if (res.data.dueDiligenceReport) {
                        (dueDiligenceFileNewArr || []).forEach(element => {
                            dueDiligenceFileArr.push({
                                status: 'done',
                                name: filterQueryString(element),
                                url: element,
                                response: {
                                    code: '000000',
                                    data: {
                                        url: element
                                    }
                                }
                            });
                        });
                    }
                    if (res.data.projectMaterialReport) {
                        (materialfileNewArr || []).forEach(element => {
                            materialfileArr.push({
                                status: 'done',
                                name: filterQueryString(element),
                                url: element,
                                response: {
                                    code: '000000',
                                    data: {
                                        url: element
                                    }
                                }
                            });
                        });
                    }
                    if (res.data.otherReport) {
                        (otherFileNewArr || []).forEach(element => {
                            otherFileArr.push({
                                status: 'done',
                                name: filterQueryString(element),
                                url: element,
                                response: {
                                    code: '000000',
                                    data: {
                                        url: element
                                    }
                                }
                            });
                        });
                    }
                    let curNo;
                    if (res.data.typeDetail == 'ZQ_STOCK_TRANS') {
                        curNo = res.data.customerNo;
                    } else {
                        curNo = res.data.financingCustomerNo;
                    }
                    var publicFormData = {
                        amount: res.data.amount,
                        applyId: record.id || '',
                        financingCustomerNo: curNo,
                        name: res.data.name,
                        operationType: 'ADD_UPDATE',
                        applyRemark: res.data.applyRemark,
                        dueDiligenceReport: {fileList: dueDiligenceFileArr},
                        projectMaterialReport: {fileList: materialfileArr},
                        otherReport: {fileList: otherFileArr},
                        projectNo: res.data.projectNo,
                        specialRemark: res.data.specialRemark,
                        type: res.data.type,
                        typeDetail: res.data.typeDetail
                    };
                    var detailFormData;
                    switch (res.data.typeDetail) {
                        case 'LSG_DEBT_WTDK'://委托贷款
                        case 'LSG_DEBT_MGSZ'://明股实债
                        case 'LSG_DEBT_XTDK'://信托贷款
                        case 'LSG_DEBT_GDJK'://股东贷款
                        case 'LSG_OTHER'://其他
                            let newCreditMethodArr = [];
                            if (res.data.creditMethod && res.data.creditMethod.length > 0) {
                                for (const item of res.data.creditMethod) {
                                    newCreditMethodArr.push({creditMethod: item});
                                }
                            } else {
                                newCreditMethodArr = [[{creditMethod: ''}]];
                            }
                            detailFormData = {
                                creditMethodArr: newCreditMethodArr,
                                interestRate: res.data.interestRate,
                                legalControlTag: res.data.legalActualConsistent,
                                purpose: res.data.purpose,
                                rateYearDays: res.data.rateYearDays,
                                repaymentMethod: res.data.repaymentMethod,
                                repaymentSource: res.data.repaymentSource,
                                serviceFeeObj: {
                                    serviceFee: res.data.serviceFee,
                                    serviceFeeUnit: res.data.serviceFeeUnit
                                },
                                termObj: {
                                    term: res.data.term,
                                    termUnit: res.data.termUnit
                                }
                            };
                            break;
                        case 'LSG_CB'://可转债
                            var newBondInterestRate = [];
                            var arrNum = [];
                            if (res.data.interestMethod == 'LADDER') {
                                (res.data.bondInterestRates || []).forEach((item, index) => {
                                    newBondInterestRate.push({bondInterestRate: item});
                                    arrNum.push(index);
                                });
                            } else if (res.data.interestMethod == 'FIXED') {
                                newBondInterestRate = res.data.bondInterestRates ? res.data.bondInterestRates.join(',') : '';
                            }
                            detailFormData = {
                                bondInterestRateArr: newBondInterestRate,
                                bondInterestRate: newBondInterestRate,
                                bondIssueDate: res.data.bondIssueDate ? moment(res.data.bondIssueDate) : '',
                                bondIssueMethod: res.data.bondIssueMethod,
                                bondIssueScale: res.data.bondIssueScale,
                                bondIssueTerm: res.data.bondIssueTerm,
                                conversionPriceInit: res.data.conversionPriceInit,
                                conversionPriceLatest: res.data.conversionPriceLatest,
                                conversionPriceTerm: res.data.conversionPriceTerm,
                                declareType: res.data.declareType,
                                expireCompensateRate: res.data.expireCompensateRate,
                                interestMethod: res.data.interestMethod,
                                investMethod: res.data.investMethod,
                                otherClause: res.data.otherClause,
                                redemptionClause: res.data.redemptionClause,
                                resaleClause: res.data.resaleClause,
                                revisedClause: res.data.revisedClause,
                                stockName: res.data.stockName,
                                stockNo: res.data.stockNo,
                                stockPlace: res.data.stockPlace,
                                stockPlate: res.data.stockPlate
                            };
                            break;
                        case 'LSG_EB'://可交债
                            var newBondInterestRate = [];
                            var arrNum = [];
                            if (res.data.interestMethod == 'LADDER') {
                                (res.data.bondInterestRates || []).forEach((item, index) => {
                                    newBondInterestRate.push({bondInterestRate: item});
                                    arrNum.push(index);
                                });
                            } else if (res.data.interestMethod == 'FIXED') {
                                newBondInterestRate = res.data.bondInterestRates ? res.data.bondInterestRates.join(',') : '';
                            }
                            if (res.data.targetCustomerNo) {
                                await this.getCurOption(res.data.targetCustomerName, 2);
                            }
                            detailFormData = {
                                bondInterestRateArr: newBondInterestRate,
                                bondInterestRate: newBondInterestRate,
                                bondIssueDate: res.data.bondIssueDate ? moment(res.data.bondIssueDate) : '',
                                bondIssueMethod: res.data.bondIssueMethod,
                                bondIssueScale: res.data.bondIssueScale,
                                bondIssueTerm: res.data.bondIssueTerm,
                                conversionPriceInit: res.data.conversionPriceInit,
                                conversionPriceTerm: res.data.conversionPriceTerm,
                                expireCompensateRate: res.data.expireCompensateRate,
                                guaranteeClause: res.data.guaranteeClause,
                                interestMethod: res.data.interestMethod,
                                investMethod: res.data.investMethod,
                                otherClause: res.data.otherClause,
                                redemptionClause: res.data.redemptionClause,
                                resaleClause: res.data.resaleClause,
                                revisedClause: res.data.revisedClause,
                                stockName: res.data.stockName,
                                stockNo: res.data.stockNo,
                                stockPlace: res.data.stockPlace,
                                stockPlate: res.data.stockPlate,
                                targetCustomerNo: res.data.targetCustomerNo
                            };
                            break;
                        case 'GQ_DIRECT'://非上市股权直投
                            detailFormData = {
                                antiDilutionClause: res.data.antiDilutionClause,
                                conditionsPrecedentClause: res.data.conditionsPrecedentClause,
                                controlCustomerNo: '',
                                corporateGovernanceClause: res.data.corporateGovernanceClause,
                                covenantsWarrantiesClause: res.data.covenantsWarrantiesClause,
                                exitMethod: res.data.exitMethod,
                                investRounds: res.data.investRounds,
                                investStockNum: res.data.investStockNum,
                                legalControlTag: res.data.legalActualConsistent,
                                legalCustomerNo: res.data.legalIdNo,
                                liquidationPreferenceClause: res.data.liquidationPreferenceClause,
                                otherClause: res.data.otherClause,
                                saleClause: res.data.saleClause,
                                stockProportion: res.data.stockProportion,
                                transactionStructureClause: res.data.transactionStructureClause,
                                valuationAdjustmentClause: res.data.valuationAdjustmentClause
                            };
                            break;
                        case 'GQ_STOCK_INCREASE'://二级市场定增
                            detailFormData = {
                                increaseIssueScale: res.data.increaseIssueScale,
                                stockName: res.data.stockName,
                                no: res.data.stockNo,
                                raisedAmount: res.data.raisedAmount,
                                passedDate: res.data.passedDate ? moment(res.data.passedDate) : '',
                                place: res.data.stockPlace,
                                plate: res.data.stockPlate,
                                priceCapTag: res.data.priceCapTag,
                                priceCap: res.data.priceCap,
                                noCapRemark: res.data.noCapRemark,
                                purpose: res.data.purpose,
                                restrictedTerm: res.data.restrictedTerm,
                                totalEquity: res.data.totalEquity,
                                totalValue: res.data.totalValue
                            };
                            break;
                        case 'ZQ_STOCK_TRANS'://二级市场股票交易
                            if (res.data.customerNo) {
                                await this.getCurOption(res.data.customerName);
                            }
                            detailFormData = {
                                companyExcessTag: res.data.companyExcessTag,
                                companyNature: res.data.companyNature,
                                declareType: res.data.declareType,
                                investMethod: res.data.investMethod,
                                stockName: res.data.stockName,
                                no: res.data.stockNo,
                                place: res.data.stockPlace,
                                plate: res.data.stockPlate,
                                purchaseAmount: res.data.purchaseAmount,
                                totalEquity: res.data.totalEquity,
                                totalValue: res.data.totalValue,
                                tradableNum: res.data.tradableNum,
                                tradableValue: res.data.tradableValue,
                                warningStock: res.data.warningStock
                            };
                            break;
                        case 'JJ_FUND'://证券投资基金
                            if (res.data.partnerCustomerNo) {
                                await this.getCurOption(res.data.partnerCustomerName, 1);
                            }
                            detailFormData = {
                                contributionMethod: res.data.contributionMethod,
                                fundName: res.data.fundName,
                                fundScale: res.data.fundScale,
                                fundTerm: res.data.fundTerm,
                                incomeDistribution: res.data.incomeDistribution,
                                investLimit: res.data.investLimit,
                                investMethod: res.data.investMethod,
                                investRange: res.data.investRange,
                                investStrategy: res.data.investStrategy,
                                managementMethod: res.data.managementMethod,
                                partnerCustomerNo: res.data.partnerCustomerNo,
                                partnerCustomeridNo: res.data.partnerCustomerIdNo,
                                serviceRate: res.data.serviceRate,
                                subscriptionRate: res.data.subscriptionRate,
                                redeemRate: res.data.redeemRate,
                                trusteeshipRate: res.data.trusteeshipRate,
                                stopRate: res.data.stopRate
                            };
                            break;
                    }
                    await this.typeDetailChange(res.data.typeDetail);
                    if (res.data.typeDetail == 'LSG_CB' || res.data.typeDetail == 'LSG_EB') {
                        this.setState({
                            bondIssueTermVal: arrNum,
                            interestMethodVal: res.data.interestMethod
                        });
                    }
                    if (res.data.typeDetail == 'LSG_CB') {
                        this.setState({declareTypeVal: res.data.declareType});
                    }
                    if (res.data.typeDetail == 'GQ_STOCK_INCREASE') {
                        this.setState({priceCapTagVal: res.data.priceCapTag});
                    }
                    await this.submitformRef.current.setFieldsValue({
                        ...detailFormData,
                        ...publicFormData
                    });
                    if (res.data.financingCustomerNo) {
                        await this.getCurOption(res.data.financingCustomerName);
                        this.curChange(res.data.financingCustomerNo);
                    }
                    this.setState({
                        dueDiligenceFileList: dueDiligenceFileArr,
                        materialFileList: materialfileArr,
                        otherFileList: otherFileArr,
                        financingCustomerType: res.data.financingCustomerType
                    });
                } else {
                    message.error(res.msg);
                }
            });
        }
    };
    getList = () => {
        this.setState({
            loading: true
        });
        API.POST(`/${API.ApiPath}/v2/project/apply/list`, {
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            projectName: this.state.searchFormValue.name,
            type: this.state.searchFormValue.type,
            status: this.state.searchFormValue.status,
            enablePaging: true
        }).then(res => {
            this.setState({
                loading: false
            });
            if (res.code == '000000') {
                this.setState({
                    listData: res.data ? res.data.list : [],
                    total: res.data ? res.data.total : 0
                });
            } else {
                message.error(res.msg);
                this.setState({
                    listData: [],
                    total: 0
                });
            }
        });
    };
    search = async () => {
        const values = await this.searchFormRef.current.getFieldsValue();
        this.setState({
            searchFormValue: values,
            pageNum: 1
        }, () => this.getList());
    };
    pageChange = page => {
        this.setState({
            pageNum: page
        }, () => this.getList());
    };
    reset = () => {
        let clearForm = {
            type: '',
            projectName: '',
            status: ''
        };
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue: clearForm,
            pageNum: 1
        }, () => this.getList());
    };

    lookDetail = record => {
        this.setState({
            showToggle: 2,
            rowData: record
        }, () => {
            this.downRecord();
            this.downReport();
            this.downNote();
            this.getProjectDetail(record);
            if (record.type !== 'ALLOTMENT') {
                this.$ProjectDetail.resetTabKey();
                this.getRepayDetail(record);
                this.getFinanceDetail(record);
                this.getContractDetail(record);
                this.getOverDetail(record);
            } else {
                this.getSupplementList(record);
            }
            this.$Recordss.getList(record.procInstId);
        });
    };
    getProjectDetail = record => {//项目信息
        let apiDetailPath;
        let params = {projectApplyId: record.id};
        switch (record.typeDetail) {
            case 'LSG_DEBT_WTDK'://委托贷款
            case 'LSG_DEBT_MGSZ'://明股实债
            case 'LSG_DEBT_XTDK'://信托贷款
            case 'LSG_DEBT_GDJK'://股东贷款
            case 'LSG_OTHER'://其他
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/debt`;
                break;
            case 'LSG_CB'://可转债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/cb`;
                break;
            case 'LSG_EB'://可交债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/eb`;
                break;
            case 'GQ_DIRECT'://非上市股权直投
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/direct`;
                break;
            case 'GQ_STOCK_INCREASE'://二级市场定增
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/increase`;
                break;
            case 'ZQ_STOCK_TRANS'://二级市场股票交易
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/trans`;
                break;
            case 'JJ_FUND'://证券投资基金
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/fund`;
                break;
        }
        if (record.type === 'ALLOTMENT') {
            apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/apply`;
            if (record.operationType === 'PROJECT_PA_ACQUISITION') {//配资转自营
                apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/acquisition/apply`;
            }
        }
        API.GET(apiDetailPath, params).then(async res => {
            if (res.code == '000000') {
                this.setState({
                    detailMsg: res.data
                }, () => {
                    if (record.type === 'ALLOTMENT') {
                        this.$ProjectDetail.initAllotmentTab('projectApply');
                    }
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    getRepayDetail = record => {//还款信息
        let url, obj;
        url = `/${API.ApiPath}/v1/project/repayment/view`;
        obj = {
            projectNo: record.projectNo
        };
        API.GET(url, obj).then(res => {
            if (res.code == '000000') {
                this.setState({
                    repayMsg: res.data
                });
            } else {
                this.setState({
                    repayMsg: []
                });
            }
        });
    };
    getFinanceDetail = record => {//财务信息
        API.POST(`/${API.ApiPath}/v1/finance/expense/related/list`, {
            relatedType: 'PROJECT',
            relatedInfoNo: record.projectNo,
            enablePaging: false,
            pageNum: 0,
            pageSize: 100
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    financeMsg: res.data ? (res.data.list || []) : []
                });
            } else {
                this.setState({
                    financeMsg: []
                });
            }
        });
    };
    getContractDetail = record => {//合同信息
        API.GET(`/${API.ApiPath}/v1/contract/apply/listByProjectNo`, {
            projectNo: record.projectNo
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    contractMsg: res.data || []
                });
            } else {
                this.setState({
                    contractMsg: []
                });
            }
        });
    };
    getOverDetail = record => {//结束信息
        let url, obj;
        if (record.operationType == 'OVER') {
            url = `/${API.ApiPath}/v1/project/over/apply/view`;
            obj = {
                projectApplyId: record.id
            };
        } else {
            url = `/${API.ApiPath}/v1/project/over/view`;
            obj = {
                projectNo: record.projectNo
            };
        }
        API.GET(url, obj).then(res => {
            if (res.code == '000000') {
                this.$Recordss.getList(res.data.processId);
                this.setState({
                    overMsg: res.data
                });
            } else {
                this.setState({
                    overMsg: []
                });
            }
        });
    };
    getSupplementList = (record) => {//补充信息
        API.POST(`/${API.ApiPath}/v1/project/details/supplement`, {
            projectNo: record.projectNo,
            pageNum: 1,
            pageSize: 10
        }).then(res => {
            if (res.code === '000000') {
                let data = res.data || {};
                this.setState({supplementMsg: data.list || []});
            } else {
                this.setState({supplementMsg: []});
            }
        });
    };
    cancelModal = type => {
        if (this.state.showToggle === 2 && this.state.rowData.type === 'ALLOTMENT') {//查看关闭
            this.$ProjectDetail.resetAllotmentTab();
        }
        this.setState({
            showToggle: 1,
            allotmentTab: '1',
            supplementMsg: []
        });
        if (type == 1) {
            if (this.getQueryStr()) {
                authUrl('/backlog/createworkflow', this.props);
            }
        }
    };
    //不良资产配资类
    getAllotment = (typeDetailShow) => {
        return typeDetailShow === 'ALLOTMENT_BUYBACK' || typeDetailShow === 'ALLOTMENT_REAL_RIGHT' || typeDetailShow === 'ALLOTMENT_MANAGEMENT' || typeDetailShow === 'ALLOTMENT_OTHER';
    };
    initAllotment = (modalType, rowData) => {
        if (rowData.processTaskType === 'START_NODE') {
            this.$RecordBack.getList(rowData.processId);
        }
        this.setState({typeDetailShow: rowData.typeDetail}, () => {
            this.$AllotmentEdit.init(modalType, rowData);
        });
    };
    submitAllotment = (type) => {
        let values = this.submitformRef.current.getFieldsValue(true);
        this.setState({loadings: true});
        this.$AllotmentEdit.submit(type, values, () => this.setState({loadings: false}));
    };
    goBack = (isQuery) => {
        this.setState({showToggle: 1, loadings: false}, () => {
            if (isQuery) {
                this.getList();
            }
        });
        if (this.getQueryStr()) {
            authUrl('/backlog/createworkflow', this.props);
        }
    };
    getFieldsValue = () => {
        return this.submitformRef.current.getFieldsValue(true);
    };
    setFieldsValue = (params) => {
        this.submitformRef.current.setFieldsValue(params);
    };
    goDisposal = (modalType, rowData) => {
        this.setState({showToggle: 8}, () => {
            this.$AllotmentDisposalEdit.init(modalType, rowData);
        });
    };
    allotmentDetailTabChange = (activeKey) => {
        this.setState({allotmentTab: activeKey}, () => {
            if (activeKey === '1') {
                this.$Recordss.getList(this.state.rowData.processId);
            }
        });
    };
    getAllotmentDisposal = (operationType) => {
        return operationType === 'ALLOTMENT_REPAY' || operationType === 'PROJECT_PA_EXTENSION' || operationType === 'PROJECT_PA_ACQUISITION' || operationType === 'PROJECT_PA_OVER';
    };

    render() {
        const dueDiligenceChange = info => {
            if (info.file.status === 'error') {
                message.error('上传失败');
                info.fileList.pop();
            } else if (info.file.status === 'done') {
                if (info.file.response.code != '000000') {
                    message.error(info.file.response.msg);
                    info.fileList.pop();
                }
            }
            this.setState({
                dueDiligenceFileList: info.fileList
            });
        };
        const materialChange = info => {
            if (info.file.status === 'error') {
                message.error('上传失败');
                info.fileList.pop();
            } else if (info.file.status === 'done') {
                if (info.file.response.code != '000000') {
                    message.error(info.file.response.msg);
                    info.fileList.pop();
                }
            }
            this.setState({
                materialFileList: info.fileList
            });
        };
        const otherChange = info => {
            if (info.file.status === 'error') {
                message.error('上传失败');
                info.fileList.pop();
            } else if (info.file.status === 'done') {
                if (info.file.response.code != '000000') {
                    message.error(info.file.response.msg);
                    info.fileList.pop();
                }
            }
            this.setState({
                otherFileList: info.fileList
            });
        };
        const fileChangeSupple = info => {
            if (info.file.status === 'error') {
                message.error('上传失败');
                info.fileList.pop();
            } else if (info.file.status === 'done') {
                if (info.file.response.code != '000000') {
                    message.error(info.file.response.msg);
                    info.fileList.pop();
                }
            }
            this.setState({
                suppleFileList: info.fileList
            });
        };
        const handlePreview = async file => {
            window.open(file.response.data.url);
        };
        const isHaveReportAuth = authNameStr => {
            const authStorageStr = JSON.stringify(window.localStorage.getItem('mockroute') || '');
            let isAuth = authStorageStr ? authStorageStr.includes(authNameStr) : false;
            return isAuth;
        };
        return (
            <div className="projectApply">
                <div style={{display: `${this.state.showToggle == 1 ? '' : 'none'}`}}>
                    <Card bordered={false} hoverable={false} style={{marginBottom: '20px'}}
                          className="common_cardStyle">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}
                                  initialValues={{type: '', status: ''}}>
                                <Col>
                                    <Form.Item name="name">
                                        <Input placeholder="请输入项目名称查询"/>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="type" label="金融业务类型">
                                        <Select>
                                            <Option value="">全部</Option>
                                            {
                                                (this.state.typeOptions || []).map(item => <Option value={item.value}
                                                                                                   key={item.value}>{item.label}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item name="status" label="状态">
                                        <Select>
                                            {
                                                (this.state.statusOption || []).map(item => <Option value={item.value}
                                                                                                    key={item.value}>{item.label}</Option>)
                                            }
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Button onClick={this.search} className="goldBtn">查询</Button>
                                </Col>
                                <Col>
                                    <Button onClick={this.reset} className="defaultBtn">重置</Button>
                                </Col>
                                <Col style={{position: 'absolute', right: '20px'}}>
                                    <Button className="goldBorderBtn" onClick={() => this.addItem(1)}>新增</Button>
                                </Col>
                            </Form>
                        </Row>
                    </Card>
                    <Row style={{marginBottom: 20, padding: '0 20px'}}>
                        <Col span={24}>
                            <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                <Table rowKey={e => e.id} className="common_table" columns={this.state.list}
                                       dataSource={this.state.listData} pagination={false} scroll={{x: 1500}}
                                       rowClassName={(record, index) => tableStyleFun(index)}/>
                            </Spin>
                        </Col>
                    </Row>
                    <Row style={{textAlign: 'right', padding: '0 20px'}}>
                        <Col span={24}>
                            <Pagination showTotal={total => `共${total}条`} defaultCurrent={1}
                                        current={this.state.pageNum} total={this.state.total}
                                        pageSize={this.state.pageSize} showSizeChanger={false}
                                        onChange={this.pageChange}/>
                        </Col>
                    </Row>
                </div>
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 2 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <ProjectDetail onRef={(ref) => this.$ProjectDetail = ref} parentFun={this.changeTabState}
                                   detailMsg={this.state.detailMsg} repayMsg={this.state.repayMsg}
                                   financeMsg={this.state.financeMsg} contractMsg={this.state.contractMsg}
                                   overMsg={this.state.overMsg} supplementMsg={this.state.supplementMsg}
                                   listType={this.state.rowData.status == 1 ? 'projectList' : ''}
                                   allotmentDetailTabChange={activeKey => this.allotmentDetailTabChange(activeKey)}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    {
                        ((this.state.rowData.type !== 'ALLOTMENT' && this.state.parentState.tabsVal == '0' || this.state.parentState.tabsVal == '5') || this.state.allotmentTab === '1') ?
                            <>
                                <p className="fullScreenTitle">
                                    <span>审批记录</span>
                                    {
                                        this.state.rowData.processTaskType == 'END_NODE' ?
                                            <span style={{float: 'right'}}>
                                            {
                                                (isHaveReportAuth('项目审批表（控股）') && this.state.detailMsg.projectPermissionRange == 'JT_RANGE' && this.state.JTreport) ?
                                                    <a className="goldLink" target="blank"
                                                       href={this.state.JTreport}>项目审批表（控股） </a> : null
                                            }
                                                {
                                                    (isHaveReportAuth('审批记录') && this.state.recordReport) ?
                                                        <a className="goldLink" target="blank"
                                                           href={this.state.recordReport}>审批记录 </a> : null
                                                }
                                                {
                                                    (isHaveReportAuth('审批通知书') && this.state.detailMsg.declareType != 'POOL_ENTRY' && this.state.noticeReport) ?
                                                        <a className="goldLink" target="blank"
                                                           href={this.state.noticeReport}>审批通知书</a> : null
                                                }
                                        </span> : null
                                    }
                                </p>
                                <WorkFlowRecord onRef={ref => this.$Recordss = ref}/>
                            </> : null
                    }
                </div>
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 3 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">{this.state.dialogTitle}</p>
                    <Form ref={this.submitformRef} name="submitform" onFinish={this.submitForm}
                          className="common_formStyle accountForm"
                          initialValues={{
                              'creditMethodArr': [{creditMethodArr: ''}]
                          }} labelWrap>
                        <Row>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="项目名称：" name="name" rules={[{required: true, message: '项目名称不能为空'}]}>
                                    <Input placeholder="请输入"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="金融业务分类：" name="type"
                                           rules={[{required: true, message: '金融业务分类不能为空'}]}>
                                    <Select onChange={this.typeChange}
                                            disabled={this.state.rowData.processTaskType == 'START_NODE' || this.state.dialogTitle.includes('编辑项目')}>
                                        {
                                            (this.state.typeOptions || []).map(item => <Option value={item.value}
                                                                                               key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="二级细分业务：" name="typeDetail"
                                           rules={[{required: true, message: '二级细分业务不能为空'}]}>
                                    <Select onChange={this.typeDetailChange}
                                            disabled={this.state.rowData.processTaskType == 'START_NODE' || this.state.dialogTitle.includes('编辑项目')}>
                                        {
                                            // 类固收
                                            this.state.typeShow == 'LSG' ? (this.state.lsgTypeDetailOptions || []).map(item =>
                                                <Option value={item.value}
                                                        key={item.value}>{item.label}</Option>) : null
                                        }
                                        {
                                            // 股权投资
                                            this.state.typeShow == 'GQ' ? (this.state.gqTypeDetailOptions || []).map(item =>
                                                <Option value={item.value}
                                                        key={item.value}>{item.label}</Option>) : null
                                        }
                                        {
                                            // 证券投资
                                            this.state.typeShow == 'ZQ' ? (this.state.zqTypeDetailOptions || []).map(item =>
                                                <Option value={item.value}
                                                        key={item.value}>{item.label}</Option>) : null
                                        }
                                        {
                                            // 基金投资
                                            this.state.typeShow == 'JJ' ? (this.state.jjTypeDetailOptions || []).map(item =>
                                                <Option value={item.value}
                                                        key={item.value}>{item.label}</Option>) : null
                                        }
                                        {
                                            // 不良资产业务
                                            this.state.typeShow === 'ALLOTMENT' && (this.state.allotmentTypeDetailOptions || []).map(item =>
                                                <Option value={item.value} key={item.value}>{item.label}</Option>)
                                        }
                                    </Select>
                                </Form.Item>
                            </Col>
                        </Row>
                        {
                            // 委托贷款、明股实债
                            this.state.typeDetailShow == 'LSG_DEBT_WTDK' || this.state.typeDetailShow == 'LSG_DEBT_MGSZ' || this.state.typeDetailShow == 'LSG_DEBT_XTDK' || this.state.typeDetailShow == 'LSG_OTHER' || this.state.typeDetailShow == 'LSG_DEBT_GDJK' ?
                                <>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="融资人名称：" name="financingCustomerNo"
                                                       rules={[{required: true, message: '融资人名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="融资人证件号：" name="financingCustomeridNo"
                                                       rules={[{required: true, message: '融资人证件号不能为空'}]}>
                                                <Input disabled/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}></Col>
                                        {
                                            this.state.curTypeShow == 'COMPANY' ?
                                                <>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人名称：" name="legalName"
                                                                   rules={[{required: true, message: '法人名称不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人证件号：" name="legalIdNo"
                                                                   rules={[{required: true, message: '法人证件号不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人是否实控人：" name="legalActualConsistent"
                                                                   rules={[{required: true, message: '不能为空'}]}>
                                                            <Select disabled showArrow={false}>
                                                                {
                                                                    (this.state.normalOption || []).map(item => <Option
                                                                        value={item.value}
                                                                        key={item.value}>{item.label}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    {
                                                        this.state.isEqual ? null :
                                                            <>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="实控人名称：" name="actualName">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="实控人证件号：" name="actualIdNo">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                            </>
                                                    }
                                                </> : null
                                        }
                                        {
                                            this.state.curTypeShow == 'PARTNERSHIP' ?
                                                <>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人：" name="legalName"
                                                                   rules={[{required: true, message: '法人名称不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人证件号：" name="legalIdNo"
                                                                   rules={[{required: true, message: '法人证件号不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人是委派代表：" name="legalActualConsistent"
                                                                   rules={[{required: true, message: '不能为空'}]}>
                                                            <Select disabled showArrow={false}>
                                                                {
                                                                    (this.state.normalOption || []).map(item => <Option
                                                                        value={item.value}
                                                                        key={item.value}>{item.label}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    {
                                                        this.state.isEqual ? null :
                                                            <>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="委派代表：" name="actualName">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="委派代表证件号：" name="actualIdNo">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                            </>
                                                    }
                                                </> : null
                                        }
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资金额：" name="amount"
                                                       rules={[{required: true, message: '投资金额不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资期限：" name="termObj" className="unitFormItem"  rules={[{required: true, message: ''}]}>
                                                <Input.Group>
                                                    <Form.Item name={['termObj', 'term']}
                                                               rules={[{required: true, message: '投资期限不能为空'}]}>
                                                        <Input placeholder="请输入"/>
                                                    </Form.Item>
                                                    <Form.Item name={['termObj', 'termUnit']}
                                                               rules={[{required: true, message: '投资期限单位不能为空'}]}>
                                                        <Select>
                                                            <Option value="MONTH">月</Option>
                                                            <Option value="YEAR">年</Option>
                                                        </Select>
                                                    </Form.Item>
                                                </Input.Group>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="还款方式：" name="repaymentMethod"
                                                       rules={[{required: true, message: '还款方式不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.repayOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="年利率：" className="inpt" name="interestRate"
                                                       rules={[{required: true, message: '年利率不能为空'}]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="年计息天数：" className="inpt" name="rateYearDays"
                                                       rules={[{required: true, message: '年计息天数不能为空'}]}>
                                                <Select>
                                                    <Option value="360" key="rateYearDays360">360天</Option>
                                                    <Option value="365" key="rateYearDays365">365天</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="管理费用" name="serviceFeeObj" className="unitFormItem">
                                                <Input.Group>
                                                    <Form.Item name={['serviceFeeObj', 'serviceFee']}
                                                               rules={[{required: true, message: '管理费用不能为空'}]}>
                                                        <Input placeholder="请输入"/>
                                                    </Form.Item>
                                                    <Form.Item name={['serviceFeeObj', 'serviceFeeUnit']}
                                                               rules={[{required: true, message: '管理费用单位不能为空'}]}>
                                                        <Select>
                                                            <Option value="YUAN">元</Option>
                                                            <Option value="MONTH">元/月</Option>
                                                            <Option value="QUARTER">元/季</Option>
                                                            <Option value="YEAR">元/年</Option>
                                                        </Select>
                                                    </Form.Item>
                                                </Input.Group>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="资金用途：" name="purpose"
                                                       rules={[{required: true, message: '资金用途不能为空'}]}
                                                       className="textareaForm marginC">
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="还款来源：" name="repaymentSource"
                                                       rules={[{required: true, message: '还款来源不能为空'}]}
                                                       className="textareaForm marginC">
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Form.List name="creditMethodArr">
                                        {(fields, {add, remove}) => (
                                            <div>
                                                {fields.map((filed, index) => (
                                                    <Row key={filed.key}>
                                                        <Col span={24}>
                                                            <Form.Item {...filed}
                                                                       fieldKey={[filed.fieldKey, 'creditMethod']}
                                                                       className="textareaFormProject">
                                                                <Form.Item name={[filed.name, 'creditMethod']}
                                                                           label={index == 0 ? '增信措施' : ' '}
                                                                           colon={index == 0 ? true : false} rules={[{
                                                                    required: true,
                                                                    message: '增信措施不能为空'
                                                                }]}>
                                                                    <TextArea autoSize={{minRows: 5, maxRows: 10}}
                                                                              placeholder="请输入" maxLength={200}/>
                                                                </Form.Item>
                                                                <Space style={{
                                                                    position: 'absolute',
                                                                    top: '37px',
                                                                    right: '0px'
                                                                }}>
                                                                    <Button className="circleBtn"
                                                                            onClick={() => add({creditMethod: ''})}
                                                                            shape="circle">+</Button>
                                                                    {
                                                                        index > 0 ?
                                                                            (<Button className="circleBtn"
                                                                                     onClick={() => remove(filed.name)}
                                                                                     shape="circle">-</Button>) :
                                                                            null
                                                                    }
                                                                </Space>
                                                            </Form.Item>
                                                        </Col>
                                                    </Row>
                                                ))}
                                            </div>
                                        )}
                                    </Form.List>
                                </>
                                : null
                        }
                        {
                            // 可转债
                            this.state.typeDetailShow == 'LSG_CB' ?
                                <>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="申报类型：" name="declareType"
                                                       rules={[{required: true, message: '申报类型不能为空'}]}>
                                                <Select onChange={this.declareTypeChange}>
                                                    <Option value="ORDINARY" key="ORDINARY">普通申报</Option>
                                                    <Option value="POOL_ENTRY" key="POOL_ENTRY">入池申报</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行人名称：" name="financingCustomerNo"
                                                       rules={[{required: true, message: '债券发行人名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票简称：" name="stockName"
                                                       rules={[{required: true, message: '股票简称不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票代码：" name="stockNo"
                                                       rules={[{required: true, message: '股票代码不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col><Col xl={{span: 8}} lg={{span: 12}}>
                                        <Form.Item label="股票上市场所：" name="stockPlace"
                                                   rules={[{required: true, message: '股票上市场所不能为空'}]}>
                                            <Select>
                                                {
                                                    (this.state.stockPlaceOption || []).map(item => <Option
                                                        value={item.value} key={item.value}>{item.label}</Option>)
                                                }
                                            </Select>
                                        </Form.Item>
                                    </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票上市板块：" name="stockPlate"
                                                       rules={[{required: true, message: '股票上市板块不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.stockPlateOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行方式：" name="bondIssueMethod"
                                                       rules={[{required: true, message: '债券发行方式不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.isPubulicOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行时间：" name="bondIssueDate"
                                                       rules={this.state.declareTypeVal == 'POOL_ENTRY' ? [{
                                                           required: true,
                                                           message: '债券发行时间不能为空'
                                                       }] : null}>
                                                <DatePicker placeholder="开始日期" format="YYYY-MM-DD"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行规模：" name="bondIssueScale"
                                                       rules={[{required: true, message: '债券发行规模不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行期限：" name="bondIssueTerm"
                                                       rules={[{required: true, message: '债券发行期限不能为空'}]}>
                                                <Input placeholder="请输入" suffix="年" onBlur={this.bondIssueTermBlur}/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="初始转股价格：" name="conversionPriceInit"
                                                       rules={this.state.declareTypeVal == 'POOL_ENTRY' ? [{
                                                           required: true,
                                                           message: '初始转股价格不能为空'
                                                       }] : null}>
                                                <Input placeholder="请输入" suffix="元/股"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="最新转股价格：" name="conversionPriceLatest"
                                                       rules={this.state.declareTypeVal == 'POOL_ENTRY' ? [{
                                                           required: true,
                                                           message: '最新转股价格不能为空'
                                                       }] : null}>
                                                <Input placeholder="请输入" suffix="元/股"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资金额：" name="amount"
                                                       rules={[{required: true, message: '投资金额不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资方式：" name="investMethod"
                                                       rules={[{required: true, message: '投资方式不能为空'}]}>
                                                <Select>
                                                    <Option value="STOCK" key="STOCK">二级市场交易</Option>
                                                    <Option value="BLOCK_TRADE" key="BLOCK_TRADE">大宗交易</Option>
                                                    <Option value="OFFLINE" key="OFFLINE">网下申购</Option>
                                                    <Option value="ONLINE" key="ONLINE">网上申购</Option>
                                                    <Option value="OTHER" key="OTHER">其他</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="转股期限：" name="conversionPriceTerm"
                                                       rules={[{required: true, message: '转股期限不能为空'}]}>
                                                <Input placeholder="请输入" suffix="月"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="计息方式：" name="interestMethod"
                                                       rules={[{required: true, message: '计息方式不能为空'}]}>
                                                <Select onChange={this.interestMethodChange}>
                                                    <Option value="FIXED" key="FIXED">固定利息</Option>
                                                    <Option value="LADDER" key="LADDER">累进利率</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        {
                                            this.state.interestMethodVal == 'FIXED' ?
                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                    <Form.Item label="债券票面利率：" name="bondInterestRate"
                                                               rules={[{required: true, message: '债券票面利率不能为空'}]}>
                                                        <Input placeholder="请输入" suffix="%"/>
                                                    </Form.Item>
                                                </Col> : null
                                        }
                                        {
                                            this.state.interestMethodVal == 'LADDER' ?
                                                (this.state.bondIssueTermVal || []).map((item, index) =>
                                                    <Col xl={{span: 8}} lg={{span: 12}} key={`bondInterestRate${item}`}>
                                                        <Form.Item label={`第${index + 1}年票面利率`}
                                                                   name={['bondInterestRateArr', index, 'bondInterestRate']}
                                                                   rules={[{required: true, message: '债券票面利率不能为空'}]}
                                                                   key={`bondInterestRate${item}`}>
                                                            <Input placeholder="请输入" suffix="%"
                                                                   key={`bondInterestRate${item}`}/>
                                                        </Form.Item>
                                                    </Col>) : null
                                        }
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="到期补偿利率：" name="expireCompensateRate"
                                                       rules={[{required: true, message: '到期补偿利率不能为空'}]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="赎回条款：" name="redemptionClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '赎回条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="回售条款：" name="resaleClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '回售条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="下修条款：" name="revisedClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '下修条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="其他条款：" name="otherClause" className="textareaForm marginC"
                                                       rules={[{required: true, message: '其他条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </>
                                : null
                        }
                        {
                            // 可交债
                            this.state.typeDetailShow == 'LSG_EB' ?
                                <>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行人名称：" name="financingCustomerNo"
                                                       rules={[{required: true, message: '债券发行人名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="标的公司名称：" name="targetCustomerNo"
                                                       rules={[{required: true, message: '标的公司名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value, 2)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curCompanyOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="标的股票简称：" name="stockName"
                                                       rules={[{required: true, message: '标的股票简称不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="标的股票代码：" name="stockNo"
                                                       rules={[{required: true, message: '标的股票代码不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="标的股票上市场所：" name="stockPlace"
                                                       rules={[{required: true, message: '标的股票上市场所不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.stockPlaceOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="标的股票上市板块：" name="stockPlate"
                                                       rules={[{required: true, message: '标的股票上市板块不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.stockPlateOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行方式：" name="bondIssueMethod"
                                                       rules={[{required: true, message: '债券发行方式不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.isPubulicOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行时间：" name="bondIssueDate">
                                                <DatePicker placeholder="开始日期" format="YYYY-MM-DD"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行规模：" name="bondIssueScale"
                                                       rules={[{required: true, message: '债券发行规模不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资金额：" name="amount"
                                                       rules={[{required: true, message: '投资金额不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资方式：" name="investMethod"
                                                       rules={[{required: true, message: '投资方式不能为空'}]}>
                                                <Select>
                                                    <Option value="STOCK" key="STOCK">二级市场交易</Option>
                                                    <Option value="BLOCK_TRADE" key="BLOCK_TRADE">大宗交易</Option>
                                                    <Option value="OFFLINE" key="OFFLINE">网下申购</Option>
                                                    <Option value="ONLINE" key="ONLINE">网上申购</Option>
                                                    <Option value="OTHER" key="OTHER">其他</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="初始转股价格：" name="conversionPriceInit">
                                                <Input placeholder="请输入" suffix="元/股"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="转股期限：" name="conversionPriceTerm"
                                                       rules={[{required: true, message: '转股期限不能为空'}]}>
                                                <Input placeholder="请输入" suffix="月"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="债券发行期限：" name="bondIssueTerm"
                                                       rules={[{required: true, message: '债券发行期限不能为空'}]}>
                                                <Input placeholder="请输入" suffix="年" onBlur={this.bondIssueTermBlur}/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="计息方式：" name="interestMethod"
                                                       rules={[{required: true, message: '计息方式不能为空'}]}>
                                                <Select onChange={this.interestMethodChange}>
                                                    <Option value="FIXED" key="FIXED">固定利息</Option>
                                                    <Option value="LADDER" key="LADDER">累进利率</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        {
                                            this.state.interestMethodVal == 'FIXED' ?
                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                    <Form.Item label="债券票面利率：" name="bondInterestRate"
                                                               rules={[{required: true, message: '债券票面利率不能为空'}]}>
                                                        <Input placeholder="请输入" suffix="%"/>
                                                    </Form.Item>
                                                </Col> : null
                                        }
                                        {
                                            this.state.interestMethodVal == 'LADDER' ?
                                                (this.state.bondIssueTermVal || []).map((item, index) =>
                                                    <Col xl={{span: 8}} lg={{span: 12}} key={`bondInterestRate${item}`}>
                                                        <Form.Item label={`第${index + 1}年票面利率`}
                                                                   name={['bondInterestRateArr', index, 'bondInterestRate']}
                                                                   rules={[{required: true, message: '债券票面利率不能为空'}]}
                                                                   key={`bondInterestRate${item}`}>
                                                            <Input placeholder="请输入" suffix="%"
                                                                   key={`bondInterestRate${item}`}/>
                                                        </Form.Item>
                                                    </Col>) : null
                                        }
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="到期补偿利率：" name="expireCompensateRate">
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="担保条款：" name="guaranteeClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '担保条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="赎回条款：" name="redemptionClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '赎回条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="回售条款：" name="resaleClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '回售条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="下修条款：" name="revisedClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '下修条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="其他条款：" name="otherClause" className="textareaForm marginC"
                                                       rules={[{required: true, message: '其他条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </>
                                : null
                        }
                        {
                            // 非上市股权直投
                            this.state.typeDetailShow == 'GQ_DIRECT' ?
                                <>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="融资人名称：" name="financingCustomerNo"
                                                       rules={[{required: true, message: '融资人名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="融资人证件号：" name="financingCustomeridNo"
                                                       rules={[{required: true, message: '融资人证件号不能为空'}]}>
                                                <Input disabled/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}></Col>
                                        {
                                            this.state.curTypeShow == 'COMPANY' ?
                                                <>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人名称：" name="legalName"
                                                                   rules={[{required: true, message: '法人名称不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人证件号：" name="legalIdNo"
                                                                   rules={[{required: true, message: '法人证件号不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人是否实控人：" name="legalActualConsistent"
                                                                   rules={[{required: true, message: '不能为空'}]}>
                                                            <Select disabled showArrow={false}>
                                                                {
                                                                    (this.state.normalOption || []).map(item => <Option
                                                                        value={item.value}
                                                                        key={item.value}>{item.label}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    {
                                                        this.state.isEqual ? null :
                                                            <>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="实控人名称：" name="actualName">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="实控人证件号：" name="actualIdNo">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                            </>
                                                    }
                                                </> : null
                                        }
                                        {
                                            this.state.curTypeShow == 'PARTNERSHIP' ?
                                                <>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人：" name="legalName"
                                                                   rules={[{required: true, message: '法人名称不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人证件号：" name="legalIdNo"
                                                                   rules={[{required: true, message: '法人证件号不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人是委派代表：" name="legalActualConsistent"
                                                                   rules={[{required: true, message: '不能为空'}]}>
                                                            <Select disabled showArrow={false}>
                                                                {
                                                                    (this.state.normalOption || []).map(item => <Option
                                                                        value={item.value}
                                                                        key={item.value}>{item.label}</Option>)
                                                                }
                                                            </Select>
                                                        </Form.Item>
                                                    </Col>
                                                    {
                                                        this.state.isEqual ? null :
                                                            <>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="委派代表：" name="actualName">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                                <Col xl={{span: 8}} lg={{span: 12}}>
                                                                    <Form.Item label="委派代表证件号：" name="actualIdNo">
                                                                        <Input disabled/>
                                                                    </Form.Item>
                                                                </Col>
                                                            </>
                                                    }
                                                </> : null
                                        }
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资轮次：" name="investRounds"
                                                       rules={[{required: true, message: '投资轮次不能为空'}]}>
                                                <Select>
                                                    <Option value="ANGEL" key="ANGEL">天使轮</Option>
                                                    <Option value="PRE_A" key="PRE_A">Pre-A轮</Option>
                                                    <Option value="SERIES_A" key="SERIES_A">A轮</Option>
                                                    <Option value="SERIES_B" key="SERIES_B">B轮</Option>
                                                    <Option value="SERIES_C" key="SERIES_C">C轮</Option>
                                                    <Option value="SERIES_D" key="SERIES_D">D轮</Option>
                                                    <Option value="SERIES_E" key="SERIES_E">E轮</Option>
                                                    <Option value="SERIES_F" key="SERIES_F">F轮</Option>
                                                    <Option value="PRE_IPO" key="PRE_IPO">Pre-IPO轮</Option>
                                                    <Option value="OTHER" key="OTHER">其他</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资金额：" name="amount"
                                                       rules={[{required: true, message: '投资金额不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资股数：" name="investStockNum"
                                                       rules={[{required: true, message: '投资股数不能为空'}]}>
                                                <Input placeholder="请输入" suffix="股"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投后股权占比：" name="stockProportion"
                                                       rules={[{required: true, message: '投后股权占比不能为空'}]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="退出方式：" name="exitMethod"
                                                       rules={[{required: true, message: '退出方式不能为空'}]}>
                                                <Select>
                                                    <Option value="IPO" key="IPO">IPO退出</Option>
                                                    <Option value="BACKDOOR_LISTING"
                                                            key="BACKDOOR_LISTING">借壳上市退出</Option>
                                                    <Option value="MERGER" key="MERGER">并购退出</Option>
                                                    <Option value="NEW_OTC" key="NEW_OTC">新三板退出</Option>
                                                    <Option value="EQUITY_EXIT" key="EQUITY_EXIT">股权转让</Option>
                                                    <Option value="BUY_BACK" key="BUY_BACK">回购退出</Option>
                                                    <Option value="LIQUIDATION" key="LIQUIDATION">清算退出</Option>
                                                    <Option value="OTHER" key="OTHER">其他</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="交易结构条款：" name="transactionStructureClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '交易结构条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="先决条件条款：" name="conditionsPrecedentClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '先决条件条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="承诺与保证条款：" name="covenantsWarrantiesClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '承诺与保证条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="公司治理条款：" name="corporateGovernanceClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '公司治理条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="反稀释条款：" name="antiDilutionClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '反稀释条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="估值调整条款：" name="valuationAdjustmentClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '估值调整条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="出售权条款：" name="saleClause" className="textareaForm marginC"
                                                       rules={[{required: true, message: '出售权条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="清算优先权条款：" name="liquidationPreferenceClause"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '清算优先权条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="其他条款：" name="otherClause" className="textareaForm marginC"
                                                       rules={[{required: true, message: '其他条款不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>

                                </>
                                : null
                        }
                        {
                            // 二级市场定增
                            this.state.typeDetailShow == 'GQ_STOCK_INCREASE' ?
                                <>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="发行人名称：" name="financingCustomerNo"
                                                       rules={[{required: true, message: '发行人名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col> <Col xl={{span: 8}} lg={{span: 12}}>
                                        <Form.Item label="股票简称：" name="stockName"
                                                   rules={[{required: true, message: '股票简称不能为空'}]}>
                                            <Input placeholder="请输入"/>
                                        </Form.Item>
                                    </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票代码：" name="no"
                                                       rules={[{required: true, message: '股票代码不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票上市场所：" name="place"
                                                       rules={[{required: true, message: '股票上市场所不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.stockPlaceOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票上市板块：" name="plate"
                                                       rules={[{required: true, message: '股票上市板块不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.stockPlateOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票总股本：" name="totalEquity"
                                                       rules={[{required: true, message: '股票总股本不能为空'}]}>
                                                <Input placeholder="请输入" suffix="万股"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票总市值：" name="totalValue"
                                                       rules={[{required: true, message: '股票总市值不能为空'}]}>
                                                <Input placeholder="请输入" suffix="万元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="定增发行规模：" name="increaseIssueScale"
                                                       rules={[{required: true, message: '定增发行规模不能为空'}]}>
                                                <Input placeholder="请输入" suffix="万元"/>
                                            </Form.Item>
                                        </Col>
                                        {/* <Col xl={{span:8}} lg={{span:12}}>
                                        <Form.Item label="募集资金：" name="raisedAmount" rules={[{ required: true, message: '募集资金不能为空' }]}>
                                            <Input placeholder="请输入" suffix="万元"/>
                                        </Form.Item>
                                    </Col> */}
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="限售期限：" name="restrictedTerm"
                                                       rules={[{required: true, message: '限售期限不能为空'}]}>
                                                <Input placeholder="请输入" suffix="月"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="证监会核准批复时间：" name="passedDate"
                                                       rules={[{required: true, message: '证监会通过公告日不能为空'}]}>
                                                <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="我司拟参与定增金额：" name="amount"
                                                       rules={[{required: true, message: '我司拟参与定增金额不能为空'}]}>
                                                <Input placeholder="请输入" suffix="万元"/>
                                            </Form.Item>
                                        </Col>
                                        {/* <Col xl={{span:8}} lg={{span:12}}>
                                        <Form.Item label="是否有价格上限：" name="priceCapTag" rules={[{ required: true, message: '股票上市板块不能为空' }]}>
                                            <Select onChange={this.priceCapTagChange}>
                                                {
                                                    (this.state.normalOption||[]).map(item=><Option value={item.value} key={item.value}>{item.label}</Option>)
                                                }
                                            </Select>
                                        </Form.Item>
                                    </Col> */}
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="我司参与定增价格上限：" name="priceCap">
                                                <InputNumber
                                                    style={{
                                                        width: 250,
                                                        height: 40
                                                    }}
                                                    placeholder="请输入" addonAfter="元/股"
                                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                                    parser={value => value.replace(/\$\s?|(,*)/g, '')}
                                                />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="募集用途：" name="purpose" className="textareaForm marginC"
                                                       rules={[{required: true, message: '募集用途不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </>
                                : null
                        }
                        {
                            // 二级市场股票交易
                            this.state.typeDetailShow == 'ZQ_STOCK_TRANS' ?
                                <>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="申报类型：" name="declareType"
                                                       rules={[{required: true, message: '申报类型不能为空'}]}>
                                                <Select>
                                                    <Option value="POOL_ENTRY" key="POOL_ENTRY">入池申报</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="上市公司名称：" name="financingCustomerNo"
                                                       rules={[{required: true, message: '上市公司名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="上市公司性质：" name="companyNature"
                                                       rules={[{required: true, message: '上市公司性质不能为空'}]}>
                                                <Select>
                                                    <Option value="CENTRAL_STATE_OWNED"
                                                            key="CENTRAL_STATE_OWNED">中央国资</Option>
                                                    <Option value="LOCAL_STATE_OWNED"
                                                            key="LOCAL_STATE_OWNED">地方国资</Option>
                                                    <Option value="PRIVATE_OWNED" key="PRIVATE_OWNED">民营</Option>
                                                    <Option value="OTHER" key="OTHER">其他</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="两高一剩行业：" name="companyExcessTag"
                                                       rules={[{required: true, message: '上市公司性质不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.normalOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票简称：" name="stockName"
                                                       rules={[{required: true, message: '股票简称不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票代码：" name="no"
                                                       rules={[{required: true, message: '股票代码不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票上市场所：" name="place"
                                                       rules={[{required: true, message: '股票上市场所不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.stockPlaceOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="股票上市板块：" name="plate"
                                                       rules={[{required: true, message: '股票上市板块不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.stockPlateOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="风险警示或退市整理股票：" name="warningStock"
                                                       rules={[{required: true, message: '风险警示或退市整理股票不能为空'}]}>
                                                <Select>
                                                    {
                                                        (this.state.normalOption || []).map(item => <Option
                                                            value={item.value} key={item.value}>{item.label}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="总股本：" name="totalEquity"
                                                       rules={[{required: true, message: '总股本不能为空'}]}>
                                                <Input placeholder="请输入" suffix="股"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="总市值：" name="totalValue"
                                                       rules={[{required: true, message: '总市值不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="流通股：" name="tradableNum"
                                                       rules={[{required: true, message: '流通股不能为空'}]}>
                                                <Input placeholder="请输入" suffix="股"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="流通市值：" name="tradableValue"
                                                       rules={[{required: true, message: '流通市值不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资金额：" name="amount"
                                                       rules={[{required: true, message: '投资金额不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资方式：" name="investMethod"
                                                       rules={[{required: true, message: '投资方式不能为空'}]}>
                                                <Select>
                                                    <Option value="STOCK" key="STOCK">二级市场交易</Option>
                                                    <Option value="BLOCK_TRADE" key="BLOCK_TRADE">大宗交易</Option>
                                                    <Option value="OFFLINE" key="OFFLINE">网下申购</Option>
                                                    <Option value="ONLINE" key="ONLINE">网上申购</Option>
                                                    <Option value="OTHER" key="OTHER">其他</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="预期买入价格区间：" name="purchaseAmount"
                                                       rules={[{required: true, message: '预期买入价格区间不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元/股"/>
                                            </Form.Item>
                                        </Col>
                                    </Row>

                                </>
                                : null
                        }
                        {
                            // 证券投资基金
                            this.state.typeDetailShow == 'JJ_FUND' ?
                                <>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金管理人名称：" name="financingCustomerNo"
                                                       rules={[{required: true, message: '基金管理人名称不能为空'}]}>
                                                <Select showSearch filterOption={false}
                                                        onSearch={value => this.getCurOption(value)}
                                                        onChange={value => this.curChange(value)}>
                                                    {
                                                        (this.state.curOption || []).map(item => <Option
                                                            value={item.customerNo} key={item.customerNo}
                                                            type={item.type}>{item.name}</Option>)
                                                    }
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金管理人证件号：" name="financingCustomeridNo"
                                                       rules={[{required: true, message: '基金管理人证件号不能为空'}]}>
                                                <Input placeholder="请输入" disabled/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        {
                                            this.state.curTypeShow == 'COMPANY' ?
                                                <>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人名称：" name="legalName"
                                                                   rules={[{required: true, message: '法人名称不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="法人证件号：" name="legalIdNo"
                                                                   rules={[{required: true, message: '法人证件号不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                </> : null
                                        }
                                        <Form.Item style={{
                                            display: 'none'
                                        }} label="证件号：" name="partnerCustomerNo">
                                            <Input disabled/>
                                        </Form.Item>
                                        {
                                            this.state.curTypeShow == 'PARTNERSHIP' ?
                                                <>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人:" name="legalName"
                                                                   rules={[{required: true, message: '执行事务合伙人不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                                        <Form.Item label="执行事务合伙人证件号：" name="legalIdNo"
                                                                   rules={[{required: true, message: '执行事务合伙人不能为空'}]}>
                                                            <Input disabled/>
                                                        </Form.Item>
                                                    </Col>
                                                </> : null
                                        }
                                    </Row>
                                    <Row>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金名称：" name="fundName"
                                                       rules={[{required: true, message: '基金名称不能为空'}]}>
                                                <Input placeholder="请输入"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金募集规模：" name="fundScale"
                                                       rules={[{required: true, message: '基金募集规模不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金存续期：" name="fundTerm"
                                                       rules={[{required: true, message: '基金存续期不能为空'}]}>
                                                <Input placeholder="请输入" suffix="年"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金出资方式：" name="contributionMethod"
                                                       rules={[{required: true, message: '基金出资方式不能为空'}]}>
                                                <Select>
                                                    <Option value="CURRENCY" key="CURRENCY">货币出资</Option>
                                                    <Option value="NOT_CURRENCY" key="NOT_CURRENCY">非货币出资</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金管理方式：" name="managementMethod"
                                                       rules={[{required: true, message: '基金管理方式不能为空'}]}>
                                                <Select>
                                                    <Option value="SELF" key="SELF">自我管理</Option>
                                                    <Option value="MANDATORY" key="MANDATORY">受托管理</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="基金管理费率：" name="serviceRate"
                                                       rules={[{required: true, message: '基金管理费率不能为空'}]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资方式：" name="investMethod"
                                                       rules={[{required: true, message: '投资方式不能为空'}]}>
                                                <Select>
                                                    <Option value="APPLY" key="APPLY">申购</Option>
                                                    <Option value="SUBSCRIPTION" key="SUBSCRIPTION">认购</Option>
                                                </Select>
                                            </Form.Item>
                                        </Col>
                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="投资金额：" name="amount"
                                                       rules={[{required: true, message: '投资金额不能为空'}]}>
                                                <Input placeholder="请输入" suffix="元"/>
                                            </Form.Item>
                                        </Col>

                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="认购费率：" name="subscriptionRate"
                                                       rules={[{required: true, message: '认购费率不能为空'}]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>

                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="赎回费率：" name="redeemRate"
                                                       rules={[{required: true, message: '赎回费率不能为空'}]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>

                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="托管费率：" name="trusteeshipRate"
                                                       rules={[{required: true, message: '托管费率不能为空'}]}>
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>

                                        <Col xl={{span: 8}} lg={{span: 12}}>
                                            <Form.Item label="止损线：" name="stopRate">
                                                <Input placeholder="请输入" suffix="%"/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="基金投资范围：" name="investRange"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '基金投资范围不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="基金投资策略：" name="investStrategy"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '基金投资策略不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="基金投资限制：" name="investLimit"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '基金投资限制不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item label="基金收益分配：" name="incomeDistribution"
                                                       className="textareaForm marginC"
                                                       rules={[{required: true, message: '基金收益分配不能为空'}]}>
                                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入"
                                                          maxLength={200} showCount/>
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </>
                                : null
                        }
                        {
                            //不良资产
                            this.state.typeShow === 'ALLOTMENT' &&
                            <AllotmentEdit onRef={ref => this.$AllotmentEdit = ref}
                                           typeDetail={this.state.typeDetailShow}
                                           setFieldsValue={value => this.setFieldsValue(value)}
                                           getFieldsValue={this.getFieldsValue}
                                           goBack={isQuery => this.goBack(isQuery)}/>
                        }
                        {/* 公共部分 */}
                        <Row>
                            <Col span={24}>
                                <Form.Item label="特殊事项：" name="specialRemark" className="textareaForm marginC">
                                    <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200}
                                              showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="applyRemark"
                                           rules={[{required: true, message: '申请说明不能为空'}]}
                                           className="textareaForm marginC">
                                    <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={200}
                                              showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                        {
                            this.state.objPath.certPath ?
                                <Row>
                                    <Col span={24}>
                                        <Form.Item
                                            label={(this.state.curTypeShow == 'COMPANY' || this.state.curTypeShow == 'PARTNERSHIP') ? '营业执照' : '身份证'}>
                                            {
                                                (this.state.objPath.certPath.split(',') || []).map(element =>
                                                    <div><a className="goldLink" key={element} href={element}
                                                            target="blank">{filterQueryString(element)}</a></div>
                                                )
                                            }
                                        </Form.Item>
                                    </Col>
                                </Row>
                                : null
                        }
                        {
                            this.state.curTypeShow == 'COMPANY' ? <>
                                {
                                    this.state.objPath.legalPath ?
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label="法人身份证：">
                                                    {
                                                        (this.state.objPath.legalPath.split(',') || []).map(element =>
                                                            <div><a className="goldLink" key={element} href={element}
                                                                    target="blank">{filterQueryString(element)}</a>
                                                            </div>
                                                        )
                                                    }
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        : null
                                }
                                {
                                    this.state.objPath.actualPath && !this.state.isEqual ?
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label="实控人身份证：">
                                                    {
                                                        (this.state.objPath.actualPath.split(',') || []).map(element =>
                                                            <div><a className="goldLink" key={element} href={element}
                                                                    target="blank">{filterQueryString(element)}</a>
                                                            </div>
                                                        )
                                                    }
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        : null
                                }
                            </> : null
                        }

                        {
                            this.state.curTypeShow == 'PARTNERSHIP' ? <>
                                {
                                    this.state.objPath.legalPath ?
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label="执行事务合伙人证件：">
                                                    {
                                                        (this.state.objPath.legalPath.split(',') || []).map(element =>
                                                            <div><a className="goldLink" key={element} href={element}
                                                                    target="blank">{filterQueryString(element)}</a>
                                                            </div>
                                                        )
                                                    }
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        : null
                                }
                                {
                                    this.state.objPath.actualPath && !this.state.isEqual ?
                                        <Row>
                                            <Col span={24}>
                                                <Form.Item label="委派代表身份证：">
                                                    {
                                                        (this.state.objPath.actualPath.split(',') || []).map(element =>
                                                            <div><a className="goldLink" key={element} href={element}
                                                                    target="blank">{filterQueryString(element)}</a>
                                                            </div>
                                                        )
                                                    }
                                                </Form.Item>
                                            </Col>
                                        </Row>
                                        : null
                                }
                            </> : null
                        }
                        {
                            (this.state.typeShow !== '' && this.state.typeShow !== 'ALLOTMENT') &&
                            <div>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="尽调报告：" name="dueDiligenceReport" className="marginC"
                                                   style={{marginTop: -10}}
                                                   rules={[{required: true, message: '尽调报告不能为空'}]}>
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`}
                                                    fileList={this.state.dueDiligenceFileList}
                                                    onChange={dueDiligenceChange} onPreview={handlePreview} multiple>
                                                {this.state.dueDiligenceFileList.length >= 3 ? null :
                                                    <Button className="defaultBtn" style={{
                                                        height: '30px',
                                                        lineHeight: '20px',
                                                        padding: '0 5px',
                                                        marginBottom: '6px',
                                                        display: 'block'
                                                    }}><UploadOutlined/>上传文件</Button>}
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="项目材料：" name="projectMaterialReport" className="marginC">
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`}
                                                    fileList={this.state.materialFileList} onChange={materialChange}
                                                    onPreview={handlePreview} multiple>
                                                {this.state.materialFileList.length >= 10 ? null :
                                                    <Button className="defaultBtn" style={{
                                                        height: '30px',
                                                        lineHeight: '20px',
                                                        padding: '0 5px',
                                                        marginBottom: '6px',
                                                        display: 'block'
                                                    }}><UploadOutlined/>上传文件</Button>}
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </Row>
                                <Row>
                                    <Col span={24}>
                                        <Form.Item label="其他资料：" name="otherReport" className="marginC">
                                            <Upload action={`/${API.ApiPath}/v1/upload/file`}
                                                    fileList={this.state.otherFileList} onChange={otherChange}
                                                    onPreview={handlePreview} multiple>
                                                {this.state.otherFileList.length >= 10 ? null :
                                                    <Button className="defaultBtn" style={{
                                                        height: '30px',
                                                        lineHeight: '20px',
                                                        padding: '0 5px',
                                                        marginBottom: '6px',
                                                        display: 'block'
                                                    }}><UploadOutlined/>上传文件</Button>}
                                            </Upload>
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </div>
                        }
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={() => this.cancelModal(1)}>取 消</Button>
                        {
                            this.state.dialogType !== 3 &&
                            <Button loading={this.state.loadings} className="defaultBtn"
                                    onClick={this.saveForm}>保存</Button>
                        }
                        <Button className="goldBtn" loading={this.state.loadings} onClick={this.submitForm}>提交</Button>
                    </div>
                    {
                        this.state.rowData.processTaskType == 'START_NODE' ?
                            <>
                                <p className="fullScreenTitle">审批记录</p>
                                <WorkFlowRecord onRef={ref => this.$RecordBack = ref}/>
                            </>
                            : null
                    }
                </div>
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 4 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">登记结束</p>
                    <Form ref={this.finishFormRef} name="finishForm" onFinish={this.submitFinish}
                          className="common_formStyle accountForm">
                        <Row>
                            <Col span={12}>
                                <Form.Item label="项目名称：">
                                    <span style={{lineHeight: '40px'}}>{this.state.rowData.name}</span>
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item label="结束日期：" name="overTime" rules={[{required: true, message: '不能为空'}]}>
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="结束原因：" name="applyRemark"
                                           rules={[{required: true, message: '不能为空'}]} className="textareaForm">
                                    <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入结束原因" maxLength={200}
                                              showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitFinish}>提 交</Button>
                    </div>
                    {
                        this.state.rowData.processTaskType == 'START_NODE' ?
                            <>
                                <p className="fullScreenTitle">审批记录</p>
                                <WorkFlowRecord onRef={ref => this.$RecordFinish = ref}/>
                            </>
                            : null
                    }
                </div>
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 5 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">还款登记</p>
                    <Form ref={this.repayFormRef} name="repayForm" onFinish={this.submitRepay}
                          className="common_formStyle accountForm">
                        <Row>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="项目名称：">
                                    <span style={{lineHeight: '40px'}}>{this.state.rowData.name}</span>
                                </Form.Item>
                            </Col>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="还款日期：" name="payTime" rules={[{required: true, message: '不能为空'}]}>
                                    <DatePicker placeholder="请选择日期" format="YYYY-MM-DD"/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="还款本金：" name="principal" rules={[{required: true, message: '不能为空'}]}>
                                    <Input placeholder="请输入" suffix="元" onChange={e => this.moneyChange(e, 1)}/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="还款利息：" name="interest" rules={[{required: true, message: '不能为空'}]}>
                                    <Input placeholder="请输入" suffix="元" onChange={e => this.moneyChange(e, 2)}/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="管理费：" name="managementAmount"
                                           rules={[{required: true, message: '不能为空'}]}>
                                    <Input placeholder="请输入" suffix="元" onChange={e => this.moneyChange(e, 3)}/>
                                </Form.Item>
                            </Col>
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="罚息：" name="penaltyAmount" rules={[{required: true, message: '不能为空'}]}>
                                    <Input placeholder="请输入" suffix="元" onChange={e => this.moneyChange(e, 4)}/>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="还款总额：">￥{this.state.totalAmount}元</Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="applyRemark"
                                           rules={[{required: true, message: '不能为空'}]} className="textareaForm">
                                    <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入申请说明" maxLength={200}
                                              showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitRepay}>提 交</Button>
                    </div>
                    {
                        this.state.rowData.processTaskType == 'START_NODE' ?
                            <>
                                <p className="fullScreenTitle">审批记录</p>
                                <WorkFlowRecord onRef={ref => this.$RecordRepay = ref}/>
                            </>
                            : null
                    }
                </div>
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 6 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">补充资料</p>
                    <Form ref={this.suppleFormRef} name="suppleForm" onFinish={this.submitsupple}
                          className="common_formStyle accountForm">
                        <Row>
                            <Col span={24}>
                                <Form.Item label="项目名称：">
                                    <span style={{lineHeight: '40px'}}>{this.state.rowData.name}</span>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="补充附件：" name="supplementReport"
                                           rules={[{required: true, message: '不能为空'}]}>
                                    <Upload action={`/${API.ApiPath}/v1/upload/file`}
                                            fileList={this.state.suppleFileList} onChange={fileChangeSupple}
                                            onPreview={this.handlePreview}>
                                        <Button className="defaultBtn" style={{
                                            height: '30px',
                                            lineHeight: '20px'
                                        }}><UploadOutlined/>上传文件</Button>
                                    </Upload>
                                </Form.Item>
                            </Col>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="remark" rules={[{required: true, message: '不能为空'}]}
                                           className="textareaForm">
                                    <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入申请说明" maxLength={500}
                                              showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitsupple}>提 交</Button>
                    </div>
                </div>
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 7 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">终止</p>
                    <Form ref={this.shutFormRef} name="shutForm" onFinish={this.submitShut}
                          className="common_formStyle accountForm">
                        <Row>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="remark" rules={[{required: true, message: '不能为空'}]}
                                           className="textareaForm">
                                    <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入申请说明" maxLength={500}
                                              showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={this.cancelModal}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitShut}>提 交</Button>
                    </div>
                </div>
                {/*配资处置*/}
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 8 ? '' : 'none'}`}}>
                    <AllotmentDisposalEdit onRef={ref => this.$AllotmentDisposalEdit = ref}
                                           goBack={isQuery => this.goBack(isQuery)}/>
                </div>
            </div>
        );
    }
}

export default withRouter(ProjectApply);
