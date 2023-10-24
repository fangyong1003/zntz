import React, { Component } from 'react'
import { Row, Col, Table, message, Spin, Button, Modal, Form, Input, Pagination, Card, Select, DatePicker } from 'antd';
import { tableStyleFun } from '@public/'
import { withRouter } from 'react-router-dom'

import CrmShow from '@/components/crm/crmShow.jsx'//客户信息
import CrmTrans from '@/components/crm/crmShowTrans.jsx'//移交客户信息
import ProjectDetail from '@view/project/ProjectDetail.jsx'//项目信息

// 担保品相关信息
import WarrentDetail from '@view/warrant/WarrentDetail.jsx'
import MortgageDetail from '@view/warrant/MortgageDetail.jsx'
import PledgeDetail from '@view/warrant/PledgeDetail.jsx'
import ReliveDetail from '@view/warrant/ReliveDetail.jsx'


import AccountDetail from '@view/finance/AccountDetail.jsx'//账户信息
import FinanceDetail from '@view/finance/FinanceDetail.jsx'//用款信息
import PayDetail from '@view/finance/PayDetail.jsx'//支付信息
import PayVerifyDetail from '@view/finance/PayVerifyDetail.jsx'//支付审批记录
import ContractShow from '@/components/contract/contractShow.jsx'//合同信息
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx'
import AssetPackageDetailBasic from "@/components/assets/assetPackageDetailBasic"; //资产包新建/修改
import ObligatoryRightDetailBasic from "@/components/obligatory/detail/obligatoryRightDetailBasic"; //单户债权新建/修改
import WarrantDetail from "@/components/warrant/detail/warrantDetail";  //不良资产担保品
import DisposalRepayDetail from "@/components/obligatory/disposal/detail/disposalRepayDetail"; //单户债权回款确认
import DisposalLiquidateDetail from "@/components/obligatory/disposal/detail/disposaLiquidateDetail";//单户债权单户清收
import DisposalWriteOffDetail from "@/components/obligatory/disposal/detail/disposalWriteOffDetail";//单户债权销账
import TransDetail from "@/components/obligatory/trans/detail/transDetail";//单户债权转让
import WorkLogDetail from "@/components/worklog/workLogDetail";//工作日志/工作简报新增

import * as API from '@api/index'
import { CaretDownOutlined, CaretUpOutlined } from '@ant-design/icons';
import '@assets/css/public.scss'
import Crmstyles from '@assets/css/apply.module.scss';
import moment from 'moment';
const { Option } = Select;
class WaitDone extends Component {
    searchFormRef = React.createRef()
    state = {
        iframeSrc: '',//页面地址
        list: [
            // {
            //     title: '序号',
            //     dataIndex: 'businessKey',
            //     key: 'businessKey',
            //     width:100,
            // },
            {
                title: '业务类型',
                dataIndex: 'processName',
                key: 'processName',
                width: 150,
            },
            {
                title: '流程名称',
                dataIndex: 'instanceName',
                key: 'instanceName',
                width: 350,
            },
            {
                title: '申请人',
                dataIndex: 'applicantName',
                key: 'applicantName',
                width: 100,
            },
            {
                title: '申请时间',
                dataIndex: 'processStartTime',
                key: 'processStartTime',
                width: 180,
            },
            {
                title: '接收时间',
                dataIndex: 'taskStartTime',
                key: 'taskStartTime',
                width: 180,
            },
            {
                title: '处理时间',
                dataIndex: 'taskProcessTime',
                key: 'taskProcessTime',
                width: 180,
            },
            {
                title: '当前节点耗时',
                dataIndex: 'currentDurationTime',
                key: 'currentDurationTime',
                width: 150,
            },
            {
                title: '操作',
                width: 120,
                fixed: 'right',
                render: (text, record, index) => <Button type="link" className="goldLink" size="small" onClick={() => this.lookDetail(record)}>查看</Button>
            },
        ],
        loading: false,
        listData: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
        typeOption: [],
        searchFormValue: {
            type: '',
            searchName: '',
            applyName: '',
            startDate: '',
            endDate: '',
            handleStartDate: '',
            handleEndDate: '',
        },
        showToggle: 1,
        rowData: '',
        crmDetail: '',
        crmTransferDetail: '',
        modalVisible: false,
        projectDetailMsg: '',
        projectRepayMsg: '',
        projectFinanceMsg: '',
        ProjectContractMsg: '',
        projectOverMsg: '',
        parentState: '',
        warrantDetailMsg: '',
        accountDetail: '',
        loanFinanceDetail: '',
        warrentVisible: false,
        loanUseWarrant: '',
        payDetail: '',
        verifyPayDetail: '',
        contractDetail: '',
        JTreport: '',
        recordReport: '',
        projectData: '',
        noticeReport: '',
        allotmentTab: '1',
        projectSupplementMsg: [],
        assetsDetail: {},
        workLogDetail: {}
    }
    UNSAFE_componentWillMount() {
        this.getTypeList();
        this.getList();
    }
    getTypeList = () => {
        API.GET(`/common/v1/workflow/list`).then(res => {
            if (res.code == '000000') {
                let objKeys = res.data || {};
                let newArr = [{
                    label: '全部',
                    value: '',
                }];
                (objKeys || []).map(item => {
                    newArr.push({
                        label: item.buzName,
                        value: item.buzCode
                    })

                })
                this.setState({
                    typeOption: newArr,
                })
            } else {
                message.error(res.msg)
            }
        })
    }
    getList = () => {
        this.setState({
            loading: true,
        })
        API.POST(`/common/v1/my/work/complete/list`, {
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            searchName: this.state.searchFormValue.searchName,
            type: this.state.searchFormValue.type,
            applyName: this.state.searchFormValue.applyName,
            startDate: this.state.searchFormValue.startDate ? `${moment(this.state.searchFormValue.startDate).format('YYYY-MM-DD')} 00:00:00` : '',
            endDate: this.state.searchFormValue.endDate ? `${moment(this.state.searchFormValue.endDate).format('YYYY-MM-DD')} 23:59:59` : '',
            handleStartDate: this.state.searchFormValue.handleStartDate ? `${moment(this.state.searchFormValue.handleStartDate).format('YYYY-MM-DD')} 00:00:00` : '',
            handleEndDate: this.state.searchFormValue.handleEndDate ? `${moment(this.state.searchFormValue.handleEndDate).format('YYYY-MM-DD')} 23:59:59` : '',
        }).then(res => {
            this.setState({
                loading: false,
            })
            if (res.code == '000000') {
                this.setState({
                    listData: res.data.list || [],
                    total: res.data.total || 0,
                })
            } else {
                this.setState({
                    listData: [],
                    total: 0,
                })
                message.error(res.msg)
            }
        })
    }
    search = async () => {
        const values = await this.searchFormRef.current.getFieldsValue()
        this.setState({
            searchFormValue: values,
            pageNum: 1,
        }, () => this.getList())
    }
    pageChange = page => {
        this.setState({
            pageNum: page,
        }, () => this.getList())
    }
    reset = () => {
        let clearForm = {
            type: '',
            customerName: '',
            searchName: '',
            applyName: '',
            startDate: '',
            endDate: '',
            handleStartDate: '',
            handleEndDate: '',
        }
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue: clearForm,
            pageNum: 1,
        }, () => this.getList())
    }

    getProjectApplyData = (record) =>{
        return API.GET(`/${API.ApiPath}/v1/project/apply/view`, {applyId: record.businessKey}).then(res => {
            if (res.code == '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        })
    }

    lookDetail = record => {
        if (record.buzCode == 'CREDIT_ADD' || record.buzCode == 'CREDIT_EXTENSION' || record.buzCode == 'LOAN_EXHIBITION') {
            //西湖小跨系统审批
            this.setState({
                showToggle: 5,
                iframeSrc: `${API.xhxdcrossPath}systemVerify?id=${record.businessKey}&procInstId=${record.procInstId}&type=${record.buzCode}`
            })
            return
        }

        if (record.buzCode == 'PRODUCT_SERVICE_FEE_CONFIRM' || record.buzCode == 'PRODUCT_SERVICE_FEE_SETTLE' || record.buzCode == 'INVESTOR_CONFIRM_UPDATE' || record.buzCode == 'PRODUCT_CONTRACT_ADD' || record.buzCode == 'PRODUCT_CONTRACT_END' || record.buzCode == 'SUBSCRIPTION_CASHING') {
            //星沃跨系统审批
            this.setState({
                showToggle: 5,
                iframeSrc: `${API.starWalcrossPath}systemVerify?id=${record.businessKey}&procInstId=${record.procInstId}&type=${record.buzCode}`
            })
            return
        }
        this.$DetailRecords.getList(record.procInstId);//获取审批记录
        this.setState({
            rowData: record,
            showToggle: 2,
            recordReport: '',
            JTreport: '',
            noticeReport: '',
        }, async () => {
            this.getProjectApplyData(record).then((res) => {
                this.setState({
                    rowData : Object.assign({},res,record)
                },async()=>{
                    if (record.buzCode == 'PROJECT_APPROVAL' || record.buzCode == 'PROJECT_OVER_APPROVAL' || record.buzCode == 'PROJECT_REPAYMENT_APPROVAL' || record.buzCode === 'PROJECT_ALLOTMENT') {// 项目信息、项目结束信息、项目还款信息、项目财务信息、项目合同信息
                        if (record.buzCode !== 'PROJECT_ALLOTMENT') {
                            await this.$ProjectDetail.resetTabKey();
                            this.setState({
                                parentState: this.$ProjectDetail.state
                            })
                        } else {
                            this.getSupplementList(this.state.rowData);
                        }
                        if (record.buzCode == 'PROJECT_APPROVAL' || record.buzCode === 'PROJECT_ALLOTMENT') {
                            this.downRecord();
                            this.downReport();
                            this.downNote();
                        }
                    };
                    if(record.buzCode == 'PROJECT_APPROVAL' || record.buzCode == 'PROJECT_OVER_APPROVAL' || record.buzCode == 'PROJECT_REPAYMENT_APPROVAL' 
                    || record.buzCode === 'PROJECT_ALLOTMENT' || record.buzCode == 'PROJECT_PA_REPAYMENT' || record.buzCode === 'PROJECT_PA_EXTENSION'
                    || record.buzCode === 'PROJECT_PA_ACQUISITION' || record.buzCode == 'PROJECT_PA_OVER'){
                        this.getProjectDetail(record,this.state.rowData);
                        this.getRepayDetail(record);
                        this.getFinanceDetail(this.state.rowData);
                        this.getContractDetail(this.state.rowData);
                        this.getOverDetail(this.state.rowData);
                    }
                })
            })
            

        })
        switch (record.buzCode) {
            case 'CUSTOMER_APPROVAL':
            case 'CUSTOMER_NATURE_APPROVAL':// 客户信息、客户性质变更
                this.getCrmDetail(record);
                break;
            case 'CUSTOMER_BATCH_APPROVAL':// 移交客户信息
                this.getTransferCrmDetail(record);
                break;
            case 'PROJECT_APPROVAL':
            case 'PROJECT_OVER_APPROVAL':
            case 'PROJECT_REPAYMENT_APPROVAL':// 项目信息、项目结束信息、项目还款信息、项目财务信息、项目合同信息
            case 'PROJECT_ALLOTMENT': //项目新增（不良资产业务）
            case 'PROJECT_PA_REPAYMENT': // 项目配资还款
            case 'PROJECT_PA_EXTENSION': // 项目配资展期
            case 'PROJECT_PA_ACQUISITION': // 项目配资转自营
            case 'PROJECT_PA_OVER': // 项目配资转结清
                // this.getProjectDetail(record);
                // this.getRepayDetail(record);
                // this.getFinanceDetail(this.state.rowData);
                // this.getContractDetail(record);
                // this.getOverDetail(record);
                break;
            case 'WARRANT_APPROVAL':
            case 'WARRANT_OVER_APPROVAL':// 担保信息、担保解除信息
                this.getWarrantDetail(record);
                break;
            case 'FINANCE_ACCOUNT_APPROVAL':// 账户信息
                this.getAccountDetail(record);
                break;
            case 'FINANCE_APPROVAL':// 用款信息
                this.getloanFinanceDetail(record);
                break;
            case 'FINANCE_PAYMENT':// 支付信息
                this.getPayDetail(record);
                break;
            case 'CONTRACT_APPROVAL':// 合同信息
                this.getContractDetail(record);
                break;
            case 'ASSETS_PACKAGE_ADD': // 资产包新增
            case 'ASSETS_PACKAGE_UPDATE': //资产包信息变更
            case 'OBLIGOR_ADD': // 单户债权新增
            case 'OBLIGOR_UPDATE': //单户债权信息变更
            case 'OBLIGOR_REPAY_CONFIRM': // 单户债权回款确认
            case 'OBLIGOR_SINGLE_LIQUIDATE': //单户债权单户清收
            case 'OBLIGOR_WRITE_OFF': // 单户债权销账
            case 'OBLIGOR_TRANS': // 单户债权转让
            case 'OBLIGOR_WARRANT_ADD': // 抵质押担保新增
            case 'OBLIGOR_WARRANT_UPDATE': //抵质押担保信息变更
                this.getAssetsDetail(record);
                break;
            case 'WORK_LOG_ADD': // 工作日志新增
            case 'WORK_BRIEFING_ADD': //工作简报新增
                this.getWorkDetail(record);
                break;
        }

    }
    closeModal = () => {
        if (this.state.showToggle === 2 && this.getAllotment(this.state.rowData.buzCode)) {//查看关闭
            this.$ProjectDetail.resetAllotmentTab();
        }
        this.setState({
            showToggle: 1,
            rowData: '',
            allotmentTab: '1',
            projectSupplementMsg: [],
            assetsDetail: {},
            workLogDetail: {}
        })
    }
    getCrmDetail = record => {
        API.GET('/znd/v1/customer/apply/view', { customerApplyId: record.businessKey }).then((res) => {
            if (res.code === '000000') {
                let newData = JSON.parse(JSON.stringify(res.data));
                for (var i in newData.recordViewWrappers) {
                    newData.recordViewWrappers[i].flag = false;
                }
                this.setState({
                    crmDetail: newData
                })
            } else {
                message.error(res.msg);
            }
        })
    }
    changeBlock = j => {
        let newCrmDetail = JSON.parse(JSON.stringify(this.state.crmDetail.recordViewWrappers));
        newCrmDetail[j].flag = !newCrmDetail[j].flag;
        this.state.crmDetail.recordViewWrappers = newCrmDetail;
        this.setState({
            crmDetail: this.state.crmDetail
        })
    }

    getTransferCrmDetail = async (record) => {
        API.GET('/znd/v1/customer/batch/view', { batchId: record.businessKey, type: 0 }).then((res) => {
            if (res.code === '000000') {
                this.setState({
                    crmTransferDetail: res.data
                })
            } else {
                message.error(res.msg);
            }
        })
    }
    CrmChangeRecord = () => {
        this.setState({
            showToggle: 3,
        })
    }
    closeChangeRecord = () => {
        this.setState({
            showToggle: 2,
        })
    }
    showCrmRecord = procInstId => {
        this.setState({
            modalVisible: true,
        })
        this.$WorkFlowRd.getList(procInstId);
    }
    closeVisible = () => {
        this.setState({
            modalVisible: false,
        })
    }
    changeTabState = val => {
        this.setState({
            parentState: {
                tabsVal: val
            }
        }, () => {
            if (val == 0) {
                this.$DetailRecords.getList(this.state.projectDetailMsg.procInstId);
            } else if (val == 5) {
                this.$DetailRecords.getList(this.state.projectOverMsg.procInstId);
            }
        })
    }
    downRecord = () => {//审批记录
        API.GET(`/${API.ApiPath}/v1/project/approval/report`, {
            projectNo: this.state.rowData.projectNo,
        }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({ recordReport: res.data });
                }
            } else {
                this.setState({ recordReport: '' });
            }
        })
    }
    downReport = () => {//项目审批表（控股）
        API.GET(`/${API.ApiPath}/v1/project/group/report`, {
            projectNo: this.state.rowData.projectNo,
        }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({ JTreport: res.data });
                }
            } else {
                this.setState({ JTreport: '' });
            }
        })
    }
    downNote = () => {//审批通知书
        API.GET(`/${API.ApiPath}/v1/project/approval/notice`, {
            projectNo: this.state.rowData.projectNo
        }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({ noticeReport: res.data });
                }
            } else {
                this.setState({ noticeReport: '' });
            }
        })
    }
    getProjectDetail = (record,rowData) => {//项目信息
        let apiDetailPath;
        switch (rowData.typeDetail) {
            case 'LSG_DEBT_WTDK'://委托贷款
            case 'LSG_DEBT_MGSZ'://明股实债
            case 'LSG_DEBT_XTDK'://信托贷款
            case 'LSG_DEBT_GDJK'://股东贷款
            case 'LSG_OTHER'://其他
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/debt`;
                break
            case 'LSG_CB'://可转债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/cb`;
                break
            case 'LSG_EB'://可交债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/eb`;
                break
            case 'GQ_DIRECT'://非上市股权直投
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/direct`;
                break
            case 'GQ_STOCK_INCREASE'://二级市场定增
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/increase`;
                break
            case 'ZQ_STOCK_TRANS'://二级市场股票交易
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/stock/trans`;
                break
            case 'JJ_FUND'://证券投资基金
                apiDetailPath = `/${API.ApiPath}/v1/project/details/apply/securities/fund`;
                break
        }
        if (record.buzCode !== 'PROJECT_APPROVAL' && record.buzCode !== 'PROJECT_REPAYMENT_APPROVAL' && record.buzCode !== 'PROJECT_OVER_APPROVAL') {
            apiDetailPath = this.getAllotmentUrl(record.buzCode);
        }
        API.GET(apiDetailPath, {
            projectApplyId: record.businessKey,
        }).then(res => {
            if (res.code == '000000') {
                this.$DetailRecords.getList(res.data.processId);
                this.setState({
                    projectDetailMsg: res.data,
                }, () => {
                    if (this.getAllotment(record.buzCode)) {
                        this.$ProjectDetail.initAllotmentTab('projectVerify');
                    }
                })
            } else {
                this.setState({
                    projectDetailMsg: '',
                })
            }
        })
    }
    getRepayDetail = record => {//还款信息
        API.GET(`/${API.ApiPath}/v1/project/repayment/apply/view`, {
            projectApplyId: record.businessKey,
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    projectRepayMsg: res.data || [],
                })
            } else {
                this.setState({
                    projectRepayMsg: [],
                })
            }
        })
    }
    getFinanceDetail = (record) => {//财务信息
        API.POST(`/${API.ApiPath}/v1/finance/expense/related/list`, {
            relatedType: 'PROJECT',
            relatedInfoNo: record.projectNo,
            enablePaging: false,
            pageNum: 0,
            pageSize: 100,
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    projectFinanceMsg: res.data ? (res.data.list || []) : [],
                })
            } else {
                this.setState({
                    projectFinanceMsg: [],
                })
            }
        })
    }
    getContractDetail = record => {//合同信息
        API.GET(`/${API.ApiPath}/v1/contract/apply/listByProjectNo`, {
            projectNo: record.projectNo,
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    ProjectContractMsg: res.data || [],
                })
            } else {
                this.setState({
                    ProjectContractMsg: [],
                })
            }
        })
    }
    getOverDetail = record => {//结束信息
        API.GET(`/${API.ApiPath}/v1/project/over/view`, {
            projectNo: record.projectNo,
        }).then(res => {
            if (res.code == '000000') {
                this.$DetailRecords.getList(res.data.procInstId);
                this.setState({
                    projectOverMsg: res.data || [],
                })
            } else {
                this.setState({
                    projectOverMsg: [],
                })
            }
        })
    }
    getWarrantDetail = record => {
        API.POST(`/${API.ApiPath}/v1/warrant/apply/detail`, {
            warrantApplyId: record.businessKey,
            procInstId: record.procInstId
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    warrantDetailMsg: res.data,
                })
            } else {
                message.error(res.msg);
                this.setState({
                    warrantDetailMsg: '',
                })
            }
        })
    }
    getAccountDetail = record => {
        API.GET(`/${API.ApiPath}/v1/finance/account/apply/detail`, {
            applyId: record.businessKey,
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    accountDetail: res.data,
                })
            } else {
                message.error(res.msg);
                this.setState({
                    accountDetail: '',
                })
            }
        })
    }
    getloanFinanceDetail = record => {
        API.GET(`/${API.ApiPath}/v1/finance/expense/view/id`, { financeExpenseId: record.businessKey }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    loanFinanceDetail: res.data
                })
            } else {
                message.error(res.msg)
            }
        })
    }
    lookWarrentDetail = record => {
        API.POST(`/${API.ApiPath}/v1/warrant/detail`, { warrantNo: record.warrantNo }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    loanUseWarrant: res.data,
                })
            } else {
                message.error(res.msg);
                this.setState({
                    loanUseWarrant: '',
                })
            }
        })
        this.setState({
            warrentVisible: true,
        })
    }
    closeWarrant = () => {
        this.setState({
            warrentVisible: false,
        })
    }
    getPayDetail = record => {
        API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`, { paymentId: record.businessKey }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    payDetail: res.data
                })
            } else {
                message.error(res.msg)
            }
        })
    }
    openRecords = e => {
        e.stopPropagation();
        if (this.state.rowData.procInstId != '' && this.state.rowData.procInstId != undefined) {
            this.$WorkFlowRd.getList(this.state.rowData.procInstId);
        }
        this.setState({
            modalVisible: true,
        })
    }
    onpenPayVerify = () => {
        let para = this.state.rowData;
        API.GET(`/${API.ApiPath}/v1/finance/payment/history/list`, { paymentId: para.businessKey }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    verifyPayDetail: res.data,
                })
            } else {
                message.error(res.msg)
                this.setState({
                    verifyPayDetail: '',
                })
            }
        })
        this.setState({
            showToggle: 4
        })
    }
    closePayVerifyDetail = () => {
        this.setState({
            showToggle: 2
        })
    }
    closeIframe = () => {
        this.setState({
            showToggle: 1,
            iframeSrc: ''
        })
        this.getList();
    }

    getContractDetail = record => {
        API.GET('/znd/v1/contract/apply/detail', { contractNo: record.businessNo }).then((res) => {
            if (res.code === '000000') {
                this.setState({
                    contractDetail: res.data
                })
            }
        })
    }
    getAllotment = (type) => {//不良资产
        return type === 'PROJECT_ALLOTMENT' || type === 'PROJECT_PA_REPAYMENT' || type === 'PROJECT_PA_EXTENSION' || type === 'PROJECT_PA_ACQUISITION' || type === 'PROJECT_PA_OVER';
    };
    getAllotmentUrl = (type) => {
        let apiDetailPath = '';
        switch (type) {
            case 'PROJECT_ALLOTMENT'://项目新增（不良资产业务）
            case 'PROJECT_PA_REPAYMENT'://项目配资还款
            case 'PROJECT_PA_EXTENSION'://项目配资展期
            case 'PROJECT_PA_OVER'://项目配资转结清
                apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/apply`;
                break;
            case 'PROJECT_PA_ACQUISITION'://配资转自营
                apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/acquisition/apply`;
                break;
        }
        return apiDetailPath;
    };
    allotmentDetailTabChange = (activeKey) => {
        this.setState({ allotmentTab: activeKey }, () => {
            if (activeKey === '1') {
                this.$DetailRecords.getList(this.state.rowData.procInstId);
            }
        });
    }
    getSupplementList = (record) => {//补充信息
        API.POST(`/${API.ApiPath}/v1/project/details/supplement`, {
            projectNo: record.projectNo,
            pageNum: 1,
            pageSize: 10
        }).then(res => {
            if (res.code === '000000') {
                let data = res.data || {};
                this.setState({ projectSupplementMsg: data.list || [] });
            } else {
                this.setState({ projectSupplementMsg: [] });
            }
        });
    };
    getAssetsDetail = record => {
        let url = '';
        let params = { applyId: record.businessKey };
        if (record.buzCode === 'ASSETS_PACKAGE_ADD' || record.buzCode === 'ASSETS_PACKAGE_UPDATE') {//新建、信息变更
            url = `/${API.ApiPath}/v1/assets/apply/detail`;
        } else if (record.buzCode === 'OBLIGOR_ADD' || record.buzCode === 'OBLIGOR_UPDATE' || record.buzCode === 'OBLIGOR_REPAY_CONFIRM' || record.buzCode === 'OBLIGOR_SINGLE_LIQUIDATE' || record.buzCode === 'OBLIGOR_WRITE_OFF') {
            //单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
            url = `/${API.ApiPath}/v1/obligor/apply/detail`;
        } else if (record.buzCode === 'OBLIGOR_TRANS') {//单户债权转让
            url = `/${API.ApiPath}/v1/obligor/trans/apply/detail`;
        } else if (record.buzCode === 'OBLIGOR_WARRANT_ADD' || record.buzCode === 'OBLIGOR_WARRANT_UPDATE') {//担保品新建/修改
            url = `/${API.ApiPath}/v1/obligor/warrant/apply/detail`;
        }
        API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                let detail = res.data || {};
                if (detail) {
                    if (record.buzCode === 'ASSETS_PACKAGE_ADD' || record.buzCode === 'ASSETS_PACKAGE_UPDATE' || record.buzCode === 'OBLIGOR_ADD' 
                    || record.buzCode === 'OBLIGOR_UPDATE' || record.buzCode === 'OBLIGOR_REPAY_CONFIRM' 
                    || record.buzCode === 'OBLIGOR_SINGLE_LIQUIDATE' || record.buzCode === 'OBLIGOR_WRITE_OFF') {
                        //资产包新建/信息变更、单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
                        this.setState({ assetsDetail: detail });
                    } else if (record.buzCode === 'OBLIGOR_WARRANT_ADD' || record.buzCode === 'OBLIGOR_WARRANT_UPDATE') {//担保品新建/修改
                        this.$WarrantDetail.init(detail);
                    } else if (record.buzCode === 'OBLIGOR_TRANS') {//单户债权转让
                        this.$TransDetail.init(detail);
                    }
                }
            } else {
                message.error(res.msg);
            }
        });
    };
    getWorkDetail = record => {
        let url = `/${API.ApiPath}/v1/work/log/apply/detail`;
        let params = { applyId: record.businessKey };
        API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                let detail = res.data || {};
                if (detail) {
                    this.setState({ workLogDetail: detail });
                    this.$WorkLogDetail.init('workWaitDo');
                }
            } else {
                message.error(res.msg);
            }
        });
    };

    render() {
        //修订记录
        let recordList = [];
        if (this.state.crmDetail.recordViewWrappers) {
            this.state.crmDetail.recordViewWrappers.map((items, j) => recordList.push(
                <table className={Crmstyles.tableStyle} key={j}>
                    <tbody>
                        <tr>
                            <td className={Crmstyles.oddNum} onClick={() => this.changeBlock(j)} style={{ cursor: 'pointer' }}>修订人
                                <span className={`${items.flag == true ? Crmstyles.is_showInline : Crmstyles.is_hide}`}>
                                    <CaretUpOutlined style={{ color: '#ba9152' }} />
                                </span>
                                <span className={`${items.flag == false ? Crmstyles.is_showInline : Crmstyles.is_hide}`} >
                                    <CaretDownOutlined style={{ color: '#ba9152' }} />
                                </span>
                            </td>
                            <td>{items.applyOperatorName}</td>
                            <td className={Crmstyles.oddNum}>修订时间</td>
                            <td>{items.updateTime}</td>
                            <td className={Crmstyles.oddNum}>审批记录</td>
                            <td><a className={Crmstyles.shows} onClick={() => this.showCrmRecord(items.procInstId)}>查看</a></td>
                        </tr>
                    </tbody>
                    <tfoot className={`${items.flag == true ? '' : Crmstyles.is_hide}`}>
                        <tr>
                            <td className={Crmstyles.tdtitle} colSpan={2}>修订字段</td>
                            <td className={Crmstyles.tdtitle} colSpan={2}>更新前</td>
                            <td className={Crmstyles.tdtitle} colSpan={2}>更新后</td>
                        </tr>
                        {
                            items.modifyRecordViewWrappers.map((secondItem, y) => (
                                <tr key={y}>
                                    <td colSpan={2}>{secondItem.fieldTitle}</td>
                                    <td colSpan={2}>{secondItem.fieldBefore == 'INTERNAL' ? '内部客户' : secondItem.fieldBefore == 'EXTERNAL' ? '外部客户' : secondItem.fieldBefore}</td>
                                    <td colSpan={2}>{secondItem.fieldAfter == 'INTERNAL' ? '内部客户' : secondItem.fieldAfter == 'EXTERNAL' ? '外部客户' : secondItem.fieldAfter}</td>
                                </tr>
                            ))
                        }
                    </tfoot>
                </table>
            ))
        } else {
            recordList.push(<div style={{ textAlign: 'center' }}>暂无数据</div>)
        }
        const isHaveReportAuth = authNameStr => {
            const authStorageStr = JSON.stringify(window.localStorage.getItem('mockroute') || '');
            let isAuth = authStorageStr ? authStorageStr.includes(authNameStr) : false;
            return isAuth;
        }
        return (
            <div className={`${Crmstyles.applyList}`}>
                <div style={{ display: `${this.state.showToggle == 1 ? '' : 'none'}` }}>
                    <Card bordered={false} style={{ marginBottom: '20px' }} className="common_cardStyle pps">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search} initialValues={{ type: '' }}>
                                <Col style={{ marginBottom: '15px' }}>
                                    <Form.Item label="流程类型：" name="type">
                                        <Select allowClear={true}>
                                            {
                                                this.state.typeOption.map(item => <Option value={item.value} key={item.value}>{item.label}</Option>)
                                            }

                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col style={{ marginBottom: '15px' }}>
                                    <Form.Item label="流程名称：" name="searchName">
                                        <Input placeholder="请输入流程名称" />
                                    </Form.Item>
                                </Col>
                                <Col style={{ marginBottom: '15px' }}>
                                    <Form.Item label="申请人：" name="applyName">
                                        <Input placeholder="请输入申请人名称" />
                                    </Form.Item>
                                </Col>
                                <Col style={{ marginBottom: '15px' }}>
                                    <Form.Item label="申请时间：">
                                        <Form.Item style={{ display: "inline-block" }} name="startDate">
                                            <DatePicker placeholder="开始日期" format="YYYY-MM-DD" />
                                        </Form.Item>
                                        <span style={{ lineHeight: '40px', margin: '0 10px 0 -6px' }}>-</span>
                                        <Form.Item style={{ display: "inline-block" }} name="endDate">
                                            <DatePicker placeholder="结束日期" format="YYYY-MM-DD" />
                                        </Form.Item>
                                    </Form.Item>
                                </Col>
                                <Col style={{ marginBottom: '15px' }}>
                                    <Form.Item label="处理时间：">
                                        <Form.Item style={{ display: "inline-block" }} name="handleStartDate">
                                            <DatePicker placeholder="开始日期" format="YYYY-MM-DD" />
                                        </Form.Item>
                                        <span style={{ lineHeight: '40px', margin: '0 10px 0 -6px' }}>-</span>
                                        <Form.Item style={{ display: "inline-block" }} name="handleEndDate">
                                            <DatePicker placeholder="结束日期" format="YYYY-MM-DD" />
                                        </Form.Item>
                                    </Form.Item>
                                </Col>
                                <Col >
                                    <Button onClick={this.search} className="goldBtn">查询</Button>
                                </Col>
                                <Col >
                                    <Button onClick={this.reset} className="defaultBtn">重置</Button>
                                </Col>
                            </Form>
                        </Row>
                    </Card>
                    <Row style={{ marginBottom: 20, padding: '0 20px' }}>
                        <Col span={24}>
                            <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                <Table rowKey={e => e.id} className="common_table" columns={this.state.list} dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }} rowClassName={(record, index) => tableStyleFun(index)} />
                            </Spin>
                        </Col>
                    </Row>
                    <Row style={{ textAlign: 'right', padding: '0 20px' }}>
                        <Col span={24}>
                            <Pagination showTotal={total => `共${total}条`} defaultCurrent={1} current={this.state.pageNum} total={this.state.total} pageSize={this.state.pageSize} showSizeChanger={false} onChange={this.pageChange} />
                        </Col>
                    </Row>
                </div>
                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 2 ? '' : 'none'}`, position: 'relative' }}>
                    <p className="fullScreenTitle">
                        <span>查看</span>
                        {
                            this.state.rowData.buzCode == 'FINANCE_PAYMENT' ? <span style={{ position: 'absolute', right: '50px', fontSize: '14px', color: '#7B7D86' }}>{this.state.payDetail.sourceChannel == 'OA_FINANCE_EXPENSE' ? 'OA用款审批单' : ''}</span> : null

                        }
                    </p>
                    {
                        // 客户查看
                        this.state.rowData.buzCode == 'CUSTOMER_APPROVAL' || this.state.rowData.type == 'CUSTOMER_NATURE_APPROVAL' ?
                            <>
                                <CrmShow column={this.state.crmDetail} />
                                <Row>
                                    <Col span={24} ><Button className="goldBorderBtn" onClick={this.CrmChangeRecord}>修订记录</Button></Col>
                                </Row>
                            </>
                            : null
                    }
                    {
                        // 移交客户查看
                        this.state.rowData.buzCode == 'CUSTOMER_BATCH_APPROVAL' ?
                            <>
                                <CrmTrans column={this.state.crmTransferDetail} />
                            </>
                            : null
                    }
                    {
                        // 项目信息、项目结束信息、项目还款信息、项目财务信息、项目合同信息
                        (this.state.rowData.buzCode == 'PROJECT_APPROVAL' || this.state.rowData.buzCode == 'PROJECT_OVER_APPROVAL' || this.state.rowData.buzCode == 'PROJECT_REPAYMENT_APPROVAL' || this.getAllotment(this.state.rowData.buzCode)) ?
                            <ProjectDetail onRef={(ref) => { this.$ProjectDetail = ref }} parentFun={this.changeTabState} detailMsg={this.state.projectDetailMsg} repayMsg={this.state.projectRepayMsg} financeMsg={this.state.projectFinanceMsg} contractMsg={this.state.ProjectContractMsg} overMsg={this.state.projectOverMsg} supplementMsg={this.state.projectSupplementMsg} listType="projectList" allotmentDetailTabChange={activeKey => this.allotmentDetailTabChange(activeKey)} /> : null
                    }
                    {
                        // 担保信息、担保解除信息
                        this.state.rowData.buzCode == 'WARRANT_APPROVAL' || this.state.rowData.buzCode == 'WARRANT_OVER_APPROVAL' ?
                            <>
                                {/* 抵押 */}
                                {
                                    this.state.rowData.businessType == 'MORTGAGE' ? <MortgageDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                                {/* 质押 */}
                                {
                                    this.state.rowData.businessType == 'PLEDGE' ? <PledgeDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                                {/* 保证 */}
                                {
                                    this.state.rowData.businessType == 'WARRANT' ? <WarrentDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                                {/* 解除查看 */}
                                {
                                    this.state.warrantDetailMsg.relieveDetail && this.state.warrantDetailMsg.relieveDetail.applyTime ? <ReliveDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                            </> : null
                    }
                    {
                        // 账户信息
                        this.state.rowData.buzCode == 'FINANCE_ACCOUNT_APPROVAL' ? <AccountDetail rowData={this.state.accountDetail} type={1} /> : null
                    }
                    {
                        // 用款信息
                        this.state.rowData.buzCode == 'FINANCE_APPROVAL' ? <FinanceDetail detailMsg={this.state.loanFinanceDetail} warrantFun={this.lookWarrentDetail} /> : null

                    }
                    {
                        // 支付信息
                        this.state.rowData.buzCode == 'FINANCE_PAYMENT' ? <PayDetail detailMsg={this.state.payDetail} keyStatus={2} open={this.onpenPayVerify} /> : null
                    }
                    {
                        // 合同信息
                        this.state.rowData.buzCode == 'CONTRACT_APPROVAL' ? <ContractShow column={this.state.contractDetail} /> : null
                    }
                    {/*资产包新建/修改*/
                        (this.state.rowData.buzCode === 'ASSETS_PACKAGE_ADD' || this.state.rowData.buzCode === 'ASSETS_PACKAGE_UPDATE') &&
                        <AssetPackageDetailBasic record={this.state.assetsDetail} />
                    }
                    {/*单户债权新建/修改*/
                        (this.state.rowData.buzCode === 'OBLIGOR_ADD' || this.state.rowData.buzCode === 'OBLIGOR_UPDATE') &&
                        <ObligatoryRightDetailBasic record={this.state.assetsDetail} />
                    }
                    {/*担保品新建/修改*/
                        (this.state.rowData.buzCode === 'OBLIGOR_WARRANT_ADD' || this.state.rowData.buzCode === 'OBLIGOR_WARRANT_UPDATE') &&
                        <WarrantDetail onRef={ref => this.$WarrantDetail = ref} showType="warrantApproval" />
                    }
                    {/*单户债权回款确认*/
                        this.state.rowData.buzCode === 'OBLIGOR_REPAY_CONFIRM' &&
                        <DisposalRepayDetail record={this.state.assetsDetail} />
                    }
                    {/*单户债权单户清收*/
                        this.state.rowData.buzCode === 'OBLIGOR_SINGLE_LIQUIDATE' &&
                        <DisposalLiquidateDetail record={this.state.assetsDetail} />
                    }
                    {/*单户债权销账*/
                        this.state.rowData.buzCode === 'OBLIGOR_WRITE_OFF' &&
                        <DisposalWriteOffDetail record={this.state.assetsDetail} />
                    }
                    {/*单户债权转让*/
                        this.state.rowData.buzCode === 'OBLIGOR_TRANS' &&
                        <TransDetail onRef={ref => this.$TransDetail = ref} showType="approval" />
                    }
                    {/*工作日志/工作简报新增*/
                        (this.state.rowData.buzCode === 'WORK_LOG_ADD' || this.state.rowData.buzCode === 'WORK_BRIEFING_ADD') &&
                        <WorkLogDetail onRef={ref => this.$WorkLogDetail = ref}
                            record={this.state.workLogDetail} />
                    }
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeModal}>关 闭</Button>
                    </div>
                    <p className="fullScreenTitle">
                        <span>审批记录</span>
                        {
                            (this.state.rowData.buzCode == 'PROJECT_APPROVAL' || this.state.rowData.buzCode == 'PROJECT_ALLOTMENT') && this.state.projectDetailMsg.processTaskType == 'END_NODE' ?
                                <span style={{ float: 'right' }} >
                                    {
                                        (isHaveReportAuth('项目审批表（控股）') && this.state.projectDetailMsg.projectPermissionRange == 'JT_RANGE' && this.state.JTreport) ? <a className="goldLink" target="blank" href={this.state.JTreport}>项目审批表（控股） </a> : null
                                    }
                                    {
                                        (isHaveReportAuth('审批记录') && this.state.recordReport) ? <a className="goldLink" target="blank" href={this.state.recordReport}>审批记录 </a> : null
                                    }
                                    {
                                        (isHaveReportAuth('审批通知书') && this.state.projectDetailMsg.declareType != 'POOL_ENTRY' && this.state.noticeReport) ? <a className="goldLink" target="blank" href={this.state.noticeReport}>审批通知书</a> : null
                                    }
                                </span> : null
                        }
                    </p>
                    <WorkFlowRecord onRef={ref => this.$DetailRecords = ref} />
                </div>
                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 3 ? '' : 'none'}` }}>
                    <p className="fullScreenTitle">修订记录</p>
                    {recordList}
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closeChangeRecord}>关 闭</Button>
                    </div>
                </div>
                {/* 支付审批记录 */}
                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 4 ? '' : 'none'}` }}>
                    <p className="fullScreenTitle" style={{ position: 'relative' }}>
                        <span>支付审批记录</span>
                        <span style={{ position: 'absolute', right: '50px', fontSize: '14px', color: '#7B7D86' }}>{this.state.rowData.sourceChannel == 'OA_FINANCE_EXPENSE' ? 'OA用款审批单' : ''}</span>
                    </p>
                    <PayVerifyDetail keyStatus={2} detailMsg={this.state.verifyPayDetail} openVerifyDetail={e => this.openRecords(e)} />
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closePayVerifyDetail}>关 闭</Button>
                    </div>
                </div>



                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 5 ? '' : 'none'}` }}>
                    <iframe id="iframe" src={this.state.iframeSrc} width="100%" height={1000} frameborder="0"></iframe>
                </div>

                <Modal title="审批记录" forceRender width={960} visible={this.state.modalVisible} onCancel={this.closeVisible} footer={[
                    <Button className="goldBtn" onClick={this.closeVisible}>关闭</Button>
                ]}>
                    <WorkFlowRecord onRef={ref => this.$WorkFlowRd = ref} />
                </Modal>
                <Modal title="担保品详情" forceRender visible={this.state.warrentVisible} style={{ minWidth: '960px' }} onCancel={this.closeWarrant} zIndex={1001}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeWarrant}>关 闭</Button>,
                    ]}>
                    {/* 抵押 */}
                    {
                        this.state.loanUseWarrant.type == 'MORTGAGE' ? <MortgageDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                    {/* 质押 */}
                    {
                        this.state.loanUseWarrant.type == 'PLEDGE' ? <PledgeDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                    {/* 保证 */}
                    {
                        this.state.loanUseWarrant.type == 'WARRANT' ? <WarrentDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                    {/* 解除查看 */}
                    {
                        this.state.loanUseWarrant.relieveDetail && this.state.loanUseWarrant.relieveDetail.applyTime ? <ReliveDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                </Modal>
            </div>
        )
    }
}
export default withRouter(WaitDone)
