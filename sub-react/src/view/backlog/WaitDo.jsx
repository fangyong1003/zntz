import React, { Component } from 'react';
import { Row, Col, Table, message, Spin, Button, Modal, Form, Input, Pagination, Card, Select, DatePicker } from 'antd';
import { tableStyleFun, authUrl } from '@public/';
import { withRouter } from 'react-router-dom';
import { ishasBtn } from '@/utils/verifyBtn.jsx';

import CrmShow from '@/components/crm/crmShow.jsx';//客户信息
import CrmTrans from '@/components/crm/crmShowTrans.jsx';//移交客户信息

// 项目相关以及定制化审批页面
import DownVerifyReport from '@view/project/DownVerifyReport.jsx';
import ManageVerifyDetail from '@view/project/ManageVerifyDetail.jsx';
import VerifyDetail from '@view/project/VerifyDetail.jsx';
import FinishDetail from '@view/project/FinishDetail.jsx';
import RepayDetail from '@view/project/RepayDetail.jsx';

// 担保品相关信息
import WarrentDetail from '@view/warrant/WarrentDetail.jsx';
import MortgageDetail from '@view/warrant/MortgageDetail.jsx';
import PledgeDetail from '@view/warrant/PledgeDetail.jsx';
import ReliveDetail from '@view/warrant/ReliveDetail.jsx';


import AccountDetail from '@view/finance/AccountDetail.jsx';//账户信息
import FinanceDetail from '@view/finance/FinanceDetail.jsx';//用款信息
import PayDetail from '@view/finance/PayDetail.jsx';//支付信息
import PayVerifyDetail from '@view/finance/PayVerifyDetail.jsx';//支付审批记录
import ContractShow from '@/components/contract/contractShow.jsx';//合同信息
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx';
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx';
import AssetPackageDetailBasic from "@/components/assets/assetPackageDetailBasic"; //资产包新建/修改
import ObligatoryRightDetailBasic from "@/components/obligatory/detail/obligatoryRightDetailBasic"; //单户债权新建/修改
import WarrantDetail from "@/components/warrant/detail/warrantDetail";  //不良资产担保品
import DisposalRepayDetail from "@/components/obligatory/disposal/detail/disposalRepayDetail"; //单户债权回款确认
import DisposalLiquidateDetail from "@/components/obligatory/disposal/detail/disposaLiquidateDetail";//单户债权单户清收
import DisposalWriteOffDetail from "@/components/obligatory/disposal/detail/disposalWriteOffDetail";//单户债权销账
import TransDetail from "@/components/obligatory/trans/detail/transDetail";//单户债权转让
import WorkLogDetail from "@/components/worklog/workLogDetail";//工作日志/工作简报新增

// 转发回复
import Transmit from '@/components/workFlow/Transmit.jsx';
import TransmitReply from '@/components/workFlow/TransmitReply.jsx';
import TurnBack from '@/components/workFlow/TurnBack.jsx';

import * as API from '@api/index';
import '@assets/css/public.scss';
import Crmstyles from '@assets/css/apply.module.scss';
import { CaretDownOutlined, CaretUpOutlined } from '@ant-design/icons';
import moment from 'moment';
import md5 from 'js-md5';

const { Option } = Select;


class WaitDone extends Component {
    searchFormRef = React.createRef();
    reportFormRef = React.createRef();
    permissionFormRef = React.createRef();
    pwdFormRef = React.createRef();
    state = {
        iframeSrc: '',//页面地址
        list: [
            // {
            //     title: '序号',
            //     dataIndex: 'businessKey',
            //     key: 'businessKey',
            //     width: 100
            // },
            {
                title: '业务类型',
                dataIndex: 'processName',
                key: 'processName',
                width: 150
            },
            {
                title: '流程名称',
                dataIndex: 'instanceName',
                key: 'instanceName',
                width: 350
            },
            {
                title: '申请人',
                dataIndex: 'applicantName',
                key: 'applicantName',
                width: 100
            },
            {
                title: '申请时间',
                dataIndex: 'processStartTime',
                key: 'processStartTime',
                width: 180
            },
            {
                title: '当前节点耗时',
                dataIndex: 'currentDurationTime',
                key: 'currentDurationTime',
                width: 150
            },
            {
                title: '未操作者',
                dataIndex: 'unProcessTaskAssigneeOrGroupName',
                key: 'unProcessTaskAssigneeOrGroupName',
                width: 100
            },
            {
                title: '操作',
                width: 100,
                fixed: 'right',
                render: (text, record, index) => <>
                    {
                        ishasBtn(this.props.location.state, '立即处理') ?
                            <Button type="link" className="goldLink" size="small"
                                onClick={() => this.toVerify(record)}>立即处理</Button> : null
                    }
                </>
            }
        ],
        loading: false,
        listData: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
        typeOption: [],
        searchFormValue: {
            type: '',
            customerName: ''
        },
        showToggle: 1,
        rowData: '',
        businessData: '',
        crmDetail: '',
        crmTransferDetail: '',
        modalVisible: false,
        projectDetailMsg: '',
        projectRepayMsg: '',
        projectOverMsg: '',
        warrantDetailMsg: '',
        accountDetail: '',
        loanFinanceDetail: '',
        warrentVisible: false,
        loanUseWarrant: '',
        payDetail: '',
        verifyPayDetail: '',
        contractDetail: '',
        workflowData: '',
        countMsg: '',
        assetsDetail: {},
        workLogDetail: {}
    };

    UNSAFE_componentWillMount() {
        this.getTypeList();
        this.getList();
        window.addEventListener("message", this.receiveMessage, false);
    }


    receiveMessage = (event) => {
        if (event.data == '回来的消息') {
            this.closeIframe();
        }
    };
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
    };

    getBusinessData = (applyId) => {
        API.GET(`/${API.ApiPath}/v1/project/apply/view`, { applyId: applyId }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    businessData: res.data || ''
                })
            } else {
                message.error(res.msg);
            }
        });

    }
    getList = () => {
        this.setState({
            loading: true
        });
        let buzCodeList = [];
        if (this.state.searchFormValue.type) {
            buzCodeList.push(this.state.type);
        }
        API.POST(`/common/v1/my/work/todo/list`, {
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            buzCodeList: buzCodeList,
            instanceName: this.state.searchFormValue.searchName,
            applyName: this.state.searchFormValue.applyName,
            startDate: this.state.searchFormValue.startDate ? `${moment(this.state.searchFormValue.startDate).format('YYYY-MM-DD')}` : '',
            endDate: this.state.searchFormValue.endDate ? `${moment(this.state.searchFormValue.endDate).format('YYYY-MM-DD')}` : ''
        }).then(res => {
            this.setState({
                loading: false
            });
            if (res.code == '000000') {
                this.setState({
                    listData: res.data.list || [],
                    total: res.data.total || 0
                });
            } else {
                this.setState({
                    listData: [],
                    total: 0
                });
                message.error(res.msg);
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
            searchName: '',
            applyName: '',
            startDate: '',
            endDate: ''
        };
        this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue: clearForm,
            pageNum: 1
        }, () => this.getList());
    };
    toVerify = async record => {
        if (record.buzCode == 'CREDIT_ADD' || record.buzCode == 'CREDIT_EXTENSION' || record.buzCode == 'LOAN_EXHIBITION') {
            //西湖小跨系统审批
            this.setState({
                showToggle: 5,
                iframeSrc: `${API.xhxdcrossPath}systemVerify?id=${record.businessKey}&processId=${record.processId}&type=${record.buzCode}`
            });
            return;
        }

        if (record.buzCode == 'PRODUCT_SERVICE_FEE_CONFIRM' || record.buzCode == 'PRODUCT_SERVICE_FEE_SETTLE' || record.buzCode == 'INVESTOR_CONFIRM_UPDATE' || record.buzCode == 'PRODUCT_CONTRACT_ADD' || record.buzCode == 'PRODUCT_CONTRACT_END' || record.buzCode == 'SUBSCRIPTION_CASHING') {
            //星沃跨系统审批
            this.setState({
                showToggle: 5,
                iframeSrc: `${API.starWalcrossPath}systemVerify?id=${record.businessKey}&processId=${record.processId}&type=${record.buzCode}`
            });
            return;
        }
        this.getBusinessData(record.businessKey);
        this.$WorkflowVerify.getWorkflowData(record);//获取流程数据
        this.$DetailRecords.getList(record.procInstId);//获取审批记录
        this.setState({
            rowData: record,
            workflowData: ''
        });
        if (record.buzCode != 'PROJECT_APPROVAL') {
            this.setState({ showToggle: 2 });
        }
        switch (record.buzCode) {
            case 'CUSTOMER_APPROVAL':
            case 'CUSTOMER_NATURE_APPROVAL':// 客户审批、客户性质变更审批
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/crm/apply', this.props);
                } else {
                    this.getCrmDetail(record);
                }
                break;
            case 'CUSTOMER_BATCH_APPROVAL':// 移交客户信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/crm/transferCrm', this.props);
                } else {
                    this.getTransferCrmDetail(record);
                }
                break;
            case 'PROJECT_APPROVAL': // 项目信息
            case 'PROJECT_ALLOTMENT': //项目新增（不良资产业务）
            case 'PROJECT_PA_REPAYMENT': // 项目配资还款
            case 'PROJECT_PA_EXTENSION': // 项目配资展期
            case 'PROJECT_PA_ACQUISITION': // 项目配资转自营
            case 'PROJECT_PA_OVER': // 项目配资转结清
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/project/apply', this.props);
                } else {
                    this.getProjectWorkflow(record, 2);
                }
                break;
            case 'PROJECT_OVER_APPROVAL': // 项目结束信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/project/apply', this.props);
                } else {
                    this.getProjectWorkflow(record);
                    this.getOverDetail(record);
                }
                break;
            case 'PROJECT_REPAYMENT_APPROVAL':// 项目还款信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/project/apply', this.props);
                } else {
                    this.getProjectWorkflow(record);
                    this.getRepayDetail(record);
                }
                break;
            case 'WARRANT_APPROVAL':
            case 'WARRANT_OVER_APPROVAL':// 担保信息、担保解除信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/warrant/warrantmine', this.props);
                } else {
                    this.getWarrantDetail(record);
                }
                break;
            case 'FINANCE_ACCOUNT_APPROVAL':// 账户信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/finance/accountapply', this.props);
                } else {
                    this.getAccountDetail(record);
                }
                break;
            case 'FINANCE_APPROVAL':// 用款信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/finance/financeapply', this.props);
                } else {
                    this.getloanFinanceDetail(record);
                }
                break;
            case 'FINANCE_PAYMENT':// 支付信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/finance/paymanage', this.props);
                } else {
                    this.getPayDetail(record);
                }
                break;
            case 'CONTRACT_APPROVAL':// 合同信息
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/contract/apply', this.props);
                } else {
                    this.getContractDetail(record);
                }
                break;
            case 'ASSETS_PACKAGE_ADD': // 资产包新增
            case 'ASSETS_PACKAGE_UPDATE': //资产包信息变更
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/assets/package', this.props);
                } else {
                    this.getAssetsDetail(record);
                }
                break;
            case 'OBLIGOR_ADD': // 单户债权新增
            case 'OBLIGOR_UPDATE': //单户债权信息变更
            case 'OBLIGOR_REPAY_CONFIRM': // 单户债权回款确认
            case 'OBLIGOR_SINGLE_LIQUIDATE': //单户债权单户清收
            case 'OBLIGOR_WRITE_OFF': // 单户债权销账
            case 'OBLIGOR_TRANS': // 单户债权转让
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/assets/obligatoryRight', this.props);
                } else {
                    this.getAssetsDetail(record);
                }
                break;
            case 'OBLIGOR_WARRANT_ADD': // 抵质押担保新增
            case 'OBLIGOR_WARRANT_UPDATE': //抵质押担保信息变更
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/assets/warrant', this.props);
                } else {
                    this.getAssetsDetail(record);
                }
                break;
            case 'WORK_LOG_ADD': // 工作日志新增
            case 'WORK_BRIEFING_ADD': //工作简报新增
                if (record.taskKey == 'applyStart') {//退回申请特殊处理
                    authUrl('/worklog/workLog', this.props);
                } else {
                    this.getWorkDetail(record);
                }
                break;
        }
    };
    submitVerify = async (result) => {
        switch (this.state.rowData.buzCode) {
            case 'CUSTOMER_APPROVAL':
            case 'CUSTOMER_NATURE_APPROVAL':// 客户信息、客户性质变更
                this.submitCrmVerify(result);
                break;
            case 'CUSTOMER_BATCH_APPROVAL':// 移交客户审批
                this.submitTransferCrmVerify(result);
                break;
            case 'PROJECT_APPROVAL':
            case 'PROJECT_OVER_APPROVAL':
            case 'PROJECT_REPAYMENT_APPROVAL':// 项目审批、项目结束审批、项目还款审批
            case 'PROJECT_ALLOTMENT': //项目新增（不良资产业务）
            case 'PROJECT_PA_REPAYMENT': // 项目配资还款
            case 'PROJECT_PA_EXTENSION': // 项目配资展期
            case 'PROJECT_PA_ACQUISITION': // 项目配资转自营
            case 'PROJECT_PA_OVER': // 项目配资转结清
                this.submitProjectVerify(result);
                break;
            case 'WARRANT_APPROVAL':
            case 'WARRANT_OVER_APPROVAL':// 担保信息、担保解除信息
                this.submitWarrantVerify(result);
                break;
            case 'FINANCE_ACCOUNT_APPROVAL':// 账户信息
                this.submitAccountVerify(result);
                break;
            case 'FINANCE_APPROVAL':// 用款信息
                this.submitFinanceVerify(result);
                break;
            case 'FINANCE_PAYMENT':// 支付信息
                this.submitPayVerify(result);
                break;
            case 'CONTRACT_APPROVAL':// 合同信息
                this.submitContractVerify(result);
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
                this.submitAllotmentVerify(result, 'assets');
                break;
            case 'WORK_LOG_ADD': // 工作日志新增
            case 'WORK_BRIEFING_ADD': //工作简报新增
                this.submitAllotmentVerify(result, 'work');
                break;
        }
    };
    submitCrmVerify = async (result) => {
        let url = `/${API.ApiPath}/v1/customer/approval/handle`;
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.businessKey;
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                }, () => this.getList());
            } else {
                message.error(res.msg);
            }
        });
    };
    submitTransferCrmVerify = async (result) => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.businessKey;
        let url = `/${API.ApiPath}/v1/customer/batch/approval/handle`;
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                }, () => this.getList());
            } else {
                message.error(res.msg);
            }
        });
    };
    submitProjectVerify = async (result) => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.businessKey;
        let url = '';
        if (this.state.rowData.buzCode == 'PROJECT_REPAYMENT_APPROVAL') {
            url = `/${API.ApiPath}/v1/project/repayment/approval`;
        } else if (this.state.rowData.buzCode == 'PROJECT_OVER_APPROVAL') {
            url = `/${API.ApiPath}/v1/project/over/approval`;
        } else if (this.state.rowData.buzCode == 'PROJECT_APPROVAL' || this.state.rowData.buzCode == 'PROJECT_ALLOTMENT' || this.state.rowData.buzCode == 'PROJECT_PA_REPAYMENT'
            || this.state.rowData.buzCode == 'PROJECT_PA_EXTENSION' || this.state.rowData.buzCode == 'PROJECT_PA_ACQUISITION' || this.state.rowData.type == 'PROJECT_PA_OVER') {
            url = `/${API.ApiPath}/v1/project/approval/execute`;
        }
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        // 上传批单和生成批单节点
        if (this.state.workflowData.businessCode == 'UPLOAD_GROUP_REPORT_APPROVAL' ||
            this.state.workflowData.businessCode == 'GENERATE_GROUP_REPORT_APPROVAL') {
            var uploadReportValues = await this.$downVerifyReportRef.submitForm();
            verifyData.reviewRemark = uploadReportValues.reviewRemark;
            let reportList = [];
            (uploadReportValues.approvalGroupReport ? uploadReportValues.approvalGroupReport.fileList : []).forEach(element => {
                if (element && element.response && element.response.data && element.response.data.url) {
                    reportList.push(element.response.data.url);
                }
            });
            verifyData.approvalGroupReport = reportList ? reportList.join(',') : '';
        }
        if (this.state.workflowData.businessCode == 'DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL' ||
            this.state.workflowData.businessCode == 'CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL' ||
            this.state.workflowData.businessCode == 'DIRECTOR_ENDORSEMENT_APPROVAL' ||
            this.state.workflowData.businessCode == 'CHAIRMAN_ENDORSEMENT_APPROVAL') {
            var manageReportValues = await this.$manageVerifyDetailRef.submitForm();
            verifyData.reviewRemark = manageReportValues.reviewRemark;
        }
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                }, () => this.getList());
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    submitWarrantVerify = async (result) => {
        let url = `/${API.ApiPath}/v1/warrant/approval`;
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.warrantNo = this.state.rowData.businessNo;
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                }, () => this.getList());
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    submitAccountVerify = async (result) => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.businessKey;

        let url = `/${API.ApiPath}/v1/finance/account/apply/approval`;
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                }, () => this.getList());
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    submitFinanceVerify = async (result) => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.financeExpenseId = this.state.rowData.businessKey;
        let url = `/${API.ApiPath}/v1/finance/expense/approval`;
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.getList();
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                });
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    submitPayVerify = async (result) => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        const pwdVal = await this.pwdFormRef.current.validateFields();
        verifyData.paymentId = this.state.rowData.businessKey;
        verifyData.payPassword = md5(pwdVal.payPassword);

        let url = `/${API.ApiPath}/v1/finance/payment/approval`;
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.getList();
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                });
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    submitContractVerify = async (result) => {
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.businessKey;

        let url = `/znd/v1/contract/apply/approval`;
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.getList();
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                });
                message.success(res.msg);
            } else {
                message.error(res.msg);
            }
        });
    };
    closeModal = () => {
        this.setState({
            showToggle: 1,
            rowData: ''
        });
    };
    getCrmDetail = record => {
        API.GET('/znd/v1/customer/apply/view', { customerApplyId: record.businessKey }).then((res) => {
            if (res.code === '000000') {
                let newData = JSON.parse(JSON.stringify(res.data));
                for (var i in newData.recordViewWrappers) {
                    newData.recordViewWrappers[i].flag = false;
                }
                this.setState({
                    crmDetail: newData
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    changeBlock = j => {
        let newCrmDetail = JSON.parse(JSON.stringify(this.state.crmDetail.recordViewWrappers));
        newCrmDetail[j].flag = !newCrmDetail[j].flag;
        this.state.crmDetail.recordViewWrappers = newCrmDetail;
        this.setState({
            crmDetail: this.state.crmDetail
        });
    };
    getTransferCrmDetail = async (record) => {
        API.GET('/znd/v1/customer/batch/view', { batchId: record.businessKey, type: 0 }).then((res) => {
            if (res.code === '000000') {
                this.setState({
                    crmTransferDetail: res.data
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    CrmChangeRecord = () => {
        this.setState({
            showToggle: 3
        });
    };
    closeChangeRecord = () => {
        this.setState({
            showToggle: 2
        });
    };
    showCrmRecord = processId => {
        this.setState({
            modalVisible: true
        });
        this.$WorkFlowRd.getList(processId);
    };
    closeVisible = () => {
        this.setState({
            modalVisible: false
        });
    };
    getProjectDetail = record => {//项目信息
        let apiDetailPath;
        switch (this.state.businessData.typeDetail) {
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
        if (record.buzCode !== 'PROJECT_APPROVAL' && record.buzCode !== 'PROJECT_REPAYMENT_APPROVAL' && record.buzCode !== 'PROJECT_OVER_APPROVAL') {
            apiDetailPath = this.getAllotmentUrl(record.buzCode);
        }
        API.GET(apiDetailPath, { projectApplyId: record.businessKey }).then(res => {
            if (res.code == '000000') {
                this.setState({ projectDetailMsg: res.data }, async () => {
                    if (record.buzCodeDetail === 'PA_ACQUISITION') {
                        //不良资产收购
                        if (this.$downVerifyReportRef) {
                            this.$downVerifyReportRef.init();
                        } else if (this.$VerifyDetail) {
                            this.$VerifyDetail.init();
                        }
                    }

                    // 定制化页面处理
                    if (this.state.workflowData.businessCode == 'UPLOAD_GROUP_REPORT_APPROVAL' ||
                        this.state.workflowData.businessCode == 'UPLOAD_GROUP_REPORT_APPROVAL') {
                        await this.$downVerifyReportRef.cancelSubmit();
                        this.$downVerifyReportRef.setReviewRemark(this.state.projectDetailMsg);
                    }
                    if (this.state.workflowData.businessCode == 'DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL' ||
                        this.state.workflowData.businessCode == 'CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL' ||
                        this.state.workflowData.businessCode == 'DIRECTOR_ENDORSEMENT_APPROVAL' ||
                        this.state.workflowData.businessCode == 'CHAIRMAN_ENDORSEMENT_APPROVAL') {
                        await this.$manageVerifyDetailRef.cancelSubmit();
                        this.$manageVerifyDetailRef.setReviewRemark(this.state.projectDetailMsg);
                    }
                });
            } else {
                this.setState({
                    projectDetailMsg: ''
                });
            }
        });
    };

    toTurnBack = (url, workflowData) => {
        this.$turnbackRef.openDialog(url, workflowData);
    };
    getRepayDetail = record => {//还款信息
        API.GET(`/${API.ApiPath}/v1/project/repayment/apply/view`, {
            projectApplyId: record.businessKey
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    projectRepayMsg: res.data || []
                });
            } else {
                this.setState({
                    projectRepayMsg: []
                });
            }
        });
    };
    getOverDetail = record => {//结束信息
        API.GET(`/${API.ApiPath}/v1/project/over/apply/view`, {
            projectApplyId: record.businessKey
        }).then(res => {
            if (res.code == '000000') {
                this.$VerifyRecords.getList(res.data.processId);
                this.setState({
                    projectOverMsg: res.data || []
                });
            } else {
                this.setState({
                    projectOverMsg: []
                });
            }
        });
    };
    getProjectWorkflow = (record, type) => {
        API.GET(`/common/v1/workflow/task/detail`, { taskId: record.taskId, status: 'todo' }).then(res => {
            if (res.code == '000000') {
                if (res.data.taskKey == "forward") {//转发回复
                    this.setState({ workflowData: res.data || {} });
                    let apiDetailPath;
                    switch (this.state.businessData.typeDetail) {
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
                    if (record.buzCode !== 'PROJECT_APPROVAL' && record.buzCode !== 'PROJECT_REPAYMENT_APPROVAL' && record.buzCode !== 'PROJECT_OVER_APPROVAL') {
                        apiDetailPath = this.getAllotmentUrl(record.buzCode);
                    }
                    API.GET(apiDetailPath, { projectApplyId: record.businessKey }).then(async res => {
                        if (res.code == '000000') {
                            this.setState({ detailMsg: res.data });
                        } else {
                            message.error(res.msg);
                        }
                    });
                    this.$transmitReplyRef.openDialog();
                } else {
                    this.setState({
                        showToggle: 2,
                        workflowData: res.data
                    }, async () => {
                        if (type == 2) {
                            this.getProjectDetail(record);
                        }
                    });
                    API.GET(`/${API.ApiPath}/v1/project/apply/review/result`, { projectApplyId: record.businessKey }).then(res => {
                        if (res.code == '000000') {
                            this.setState({
                                countMsg: res.data
                            });
                        } else {
                            this.setState({
                                countMsg: ''
                            });
                        }
                    });
                }
            } else {
                this.setState({
                    workflowData: ''
                });
                message.error(res.msg);
            }
        });
    };

    closeIframe = () => {
        this.setState({
            showToggle: 1,
            iframeSrc: ''
        });
        this.getList();
    };

    getWarrantDetail = record => {
        API.POST(`/${API.ApiPath}/v1/warrant/apply/detail`, {
            warrantApplyId: record.businessKey,
            processId: record.processId
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    warrantDetailMsg: res.data
                });
            } else {
                message.error(res.msg);
                this.setState({
                    warrantDetailMsg: ''
                });
            }
        });
    };
    getAccountDetail = record => {
        API.GET(`/${API.ApiPath}/v1/finance/account/apply/detail`, {
            applyId: record.businessKey
        }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    accountDetail: res.data
                });
            } else {
                message.error(res.msg);
                this.setState({
                    accountDetail: ''
                });
            }
        });
    };
    getloanFinanceDetail = record => {
        API.GET(`/${API.ApiPath}/v1/finance/expense/view/no`, { financeExpenseNo: record.businessNo }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    loanFinanceDetail: res.data
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    lookWarrentDetail = record => {
        API.POST(`/${API.ApiPath}/v1/warrant/detail`, { warrantNo: record.warrantNo }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    loanUseWarrant: res.data
                });
            } else {
                message.error(res.msg);
                this.setState({
                    loanUseWarrant: ''
                });
            }
        });
        this.setState({
            warrentVisible: true
        });
    };
    closeWarrant = () => {
        this.setState({
            warrentVisible: false
        });
    };
    getPayDetail = record => {
        API.GET(`/${API.ApiPath}/v1/finance/payment/view/id`, { paymentId: record.businessKey }).then(async res => {
            if (res.code == '000000') {
                this.setState({
                    payDetail: res.data
                });
                await this.pwdFormRef.current.resetFields();
            } else {
                message.error(res.msg);
            }
        });
    };
    openRecords = e => {
        e.stopPropagation();
        if (this.state.rowData.procInstId != '' && this.state.rowData.procInstId != undefined) {
            this.$WorkFlowRd.getList(this.state.rowData.procInstId);
        }
        this.setState({
            modalVisible: true
        });
    };
    onpenPayVerify = () => {
        let para = this.state.rowData;
        API.GET(`/${API.ApiPath}/v1/finance/payment/history/list`, { paymentId: para.businessKey }).then(res => {
            if (res.code == '000000') {
                this.setState({
                    verifyPayDetail: res.data
                });
            } else {
                message.error(res.msg);
                this.setState({
                    verifyPayDetail: ''
                });
            }
        });
        this.setState({
            showToggle: 4
        });
    };
    closePayVerifyDetail = () => {
        this.setState({
            showToggle: 2
        });
    };
    getContractDetail = record => {
        API.GET('/znd/v1/contract/apply/detail', { contractNo: record.businessNo }).then((res) => {
            if (res.code === '000000') {
                this.setState({
                    contractDetail: res.data
                });
            }
        });
    };
    toTransmit = () => {//转发
        this.$transmitRef.openDialog();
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
                    if (record.buzCode === 'ASSETS_PACKAGE_ADD' || record.buzCode === 'ASSETS_PACKAGE_UPDATE' || record.buzCode === 'OBLIGOR_ADD' || record.buzCode === 'OBLIGOR_UPDATE' || record.buzCode === 'OBLIGOR_REPAY_CONFIRM' || record.buzCode === 'OBLIGOR_SINGLE_LIQUIDATE' || record.buzCode === 'OBLIGOR_WRITE_OFF') {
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
    submitAllotmentVerify = async (result, type) => {
        let verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.businessKey;
        let url = ''
        if (type === 'assets') {
            verifyData.wfType = this.state.rowData.buzCode;
            url = `/${API.ApiPath}/v1/assets/common/approval/execute`
        } else if (type === 'work') {
            url = `/${API.ApiPath}/v1/work/log/approval/execute`
        }
        if (result === 'back') {
            this.toTurnBack(url, this.state.workflowData);
            this.setState({ loading: false });
            return;
        }
        verifyData.taskResult = result;

        API.POST(url, verifyData).then(res => {
            if (res.code === '000000') {
                this.setState({
                    showToggle: 1,
                    pageNum: 1
                }, () => this.getList());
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
                            <td className={Crmstyles.oddNum} onClick={() => this.changeBlock(j)}
                                style={{ cursor: 'pointer' }}>修订人
                                <span className={`${items.flag == true ? Crmstyles.is_showInline : Crmstyles.is_hide}`}>
                                    <CaretUpOutlined style={{ color: '#ba9152' }} />
                                </span>
                                <span className={`${items.flag == false ? Crmstyles.is_showInline : Crmstyles.is_hide}`}>
                                    <CaretDownOutlined style={{ color: '#ba9152' }} />
                                </span>
                            </td>
                            <td>{items.applyOperatorName}</td>
                            <td className={Crmstyles.oddNum}>修订时间</td>
                            <td>{items.updateTime}</td>
                            <td className={Crmstyles.oddNum}>审批记录</td>
                            <td><a className={Crmstyles.shows} onClick={() => this.showCrmRecord(items.processId)}>查看</a>
                            </td>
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
            ));
        } else {
            recordList.push(<div style={{ textAlign: 'center' }}>暂无数据</div>);
        }
        const layout = {
            wrapperCol: { span: 0 }
        };
        return (
            <div className={`${Crmstyles.applyList} projectVerify`}>
                <div style={{ display: `${this.state.showToggle == 1 ? '' : 'none'}` }}>
                    <Card bordered={false} style={{ marginBottom: '20px' }} className="common_cardStyle">
                        <Row>
                            <Form layout="inline" ref={this.searchFormRef} name="searchform" onFinish={this.search}
                                initialValues={{ type: '' }}>
                                <Col style={{ marginBottom: '20px' }}>
                                    <Form.Item label="流程类型：" name="type">
                                        <Select allowClear={true}>
                                            {
                                                this.state.typeOption.map(item => <Option value={item.value}
                                                    key={item.value}>{item.label}</Option>)
                                            }

                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col style={{ marginBottom: '20px' }}>
                                    <Form.Item label="流程名称：" name="searchName">
                                        <Input placeholder="请输入流程名称" />
                                    </Form.Item>
                                </Col>
                                <Col style={{ marginBottom: '20px' }}>
                                    <Form.Item label="申请人：" name="applyName">
                                        <Input placeholder="请输入申请人名称" />
                                    </Form.Item>
                                </Col>
                                <Col>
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
                                <Col>
                                    <Button onClick={this.search} className="goldBtn">查询</Button>
                                </Col>
                                <Col>
                                    <Button onClick={this.reset} className="defaultBtn">重置</Button>
                                </Col>
                            </Form>
                        </Row>
                    </Card>
                    <Row style={{ marginBottom: 20, padding: '0 20px' }}>
                        <Col span={24}>
                            <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                <Table rowKey={e => e.id} className="common_table" columns={this.state.list}
                                    dataSource={this.state.listData} pagination={false} scroll={{ x: 1500 }}
                                    rowClassName={(record, index) => tableStyleFun(index)} />
                            </Spin>
                        </Col>
                    </Row>
                    <Row style={{ textAlign: 'right', padding: '0 20px' }}>
                        <Col span={24}>
                            <Pagination showTotal={total => `共${total}条`} defaultCurrent={1}
                                current={this.state.pageNum} total={this.state.total}
                                pageSize={this.state.pageSize} showSizeChanger={false}
                                onChange={this.pageChange} />
                        </Col>
                    </Row>
                </div>
                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 2 ? '' : 'none'}` }}>
                    <p className="fullScreenTitle">
                        <span>审批</span>
                        {
                            this.state.rowData.buzCode == 'FINANCE_PAYMENT' ? <span style={{
                                position: 'absolute',
                                right: '50px',
                                fontSize: '14px',
                                color: '#7B7D86'
                            }}>{this.state.payDetail.sourceChannel == 'OA_FINANCE_EXPENSE' ? 'OA用款审批单' : ''}</span> : null

                        }
                    </p>
                    {
                        // 客户查看
                        this.state.rowData.buzCode == 'CUSTOMER_APPROVAL' || this.state.rowData.buzCode == 'CUSTOMER_NATURE_APPROVAL' ?
                            <>
                                <CrmShow column={this.state.crmDetail} workflow={this.state.workflowData} />
                                <Row>
                                    <Col span={24}><Button className="goldBorderBtn"
                                        onClick={this.CrmChangeRecord}>修订记录</Button></Col>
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
                    {/* 项目审批 */}
                    {
                        (this.state.rowData.buzCode == 'PROJECT_APPROVAL' || this.state.rowData.buzCode == 'PROJECT_ALLOTMENT' || this.state.rowData.buzCode == 'PROJECT_PA_REPAYMENT'
                            || this.state.rowData.buzCode == 'PROJECT_PA_EXTENSION' || this.state.rowData.buzCode == 'PROJECT_PA_ACQUISITION' || this.state.rowData.buzCode == 'PROJECT_PA_OVER') ?
                            <>
                                {
                                    // 下载控股审批单、生成审批通知书
                                    (this.state.workflowData.businessCode == 'UPLOAD_GROUP_REPORT_APPROVAL' ||
                                        this.state.workflowData.businessCode == 'GENERATE_GROUP_REPORT_APPROVAL') ?
                                        <DownVerifyReport onRef={(ref) => {
                                            this.$downVerifyReportRef = ref;
                                        }} detailMsg={this.state.projectDetailMsg}
                                            workflowData={this.state.workflowData} /> : null
                                }
                                {
                                    // 风控总监复核控股批单、董事长复核控股批单、风控总监审批批单、董事长审批批单
                                    (this.state.workflowData.businessCode == 'DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL' ||
                                        this.state.workflowData.businessCode == 'CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL' ||
                                        this.state.workflowData.businessCode == 'DIRECTOR_ENDORSEMENT_APPROVAL' ||
                                        this.state.workflowData.businessCode == 'CHAIRMAN_ENDORSEMENT_APPROVAL') ?
                                        <ManageVerifyDetail onRef={(ref) => {
                                            this.$manageVerifyDetailRef = ref;
                                        }} detailMsg={this.state.projectDetailMsg}
                                            workflowData={this.state.workflowData} /> : null
                                }
                                {
                                    (this.state.workflowData.businessCode != 'UPLOAD_GROUP_REPORT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'GENERATE_GROUP_REPORT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'DIRECTOR_ENDORSEMENT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'CHAIRMAN_ENDORSEMENT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL') ?
                                        <VerifyDetail countMsg={this.state.countMsg}
                                            detailMsg={this.state.projectDetailMsg}
                                            parWorkflowData={this.state.workflowData} /> : null
                                }
                            </>
                            : null
                    }
                    {/* 项目结束审批 */}
                    {
                        this.state.rowData.buzCode == 'PROJECT_OVER_APPROVAL' ?
                            <FinishDetail detailMsg={this.state.projectOverMsg} /> : null
                    }
                    {/* 项目还款审批 */}
                    {
                        this.state.rowData.buzCode == 'PROJECT_REPAYMENT_APPROVAL' ?
                            <RepayDetail detailMsg={this.state.projectRepayMsg} /> : null
                    }
                    {
                        // 担保信息、担保解除信息
                        this.state.rowData.buzCode == 'WARRANT_APPROVAL' || this.state.rowData.buzCode == 'WARRANT_OVER_APPROVAL' ?
                            <>
                                {/* 抵押 */}
                                {
                                    this.state.rowData.businessType == 'MORTGAGE' ?
                                        <MortgageDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                                {/* 质押 */}
                                {
                                    this.state.rowData.businessType == 'PLEDGE' ?
                                        <PledgeDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                                {/* 保证 */}
                                {
                                    this.state.rowData.businessType == 'WARRANT' ?
                                        <WarrentDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                                {/* 解除查看 */}
                                {
                                    this.state.warrantDetailMsg.relieveDetail && this.state.warrantDetailMsg.relieveDetail.applyTime ?
                                        <ReliveDetail detailMsg={this.state.warrantDetailMsg} /> : null
                                }
                            </> : null
                    }
                    {
                        // 账户信息
                        this.state.rowData.buzCode == 'FINANCE_ACCOUNT_APPROVAL' ?
                            <AccountDetail rowData={this.state.accountDetail} type={1} /> : null
                    }
                    {
                        // 用款信息
                        this.state.rowData.buzCode == 'FINANCE_APPROVAL' ?
                            <FinanceDetail detailMsg={this.state.loanFinanceDetail}
                                warrantFun={this.lookWarrentDetail} /> : null

                    }
                    {
                        // 支付信息
                        this.state.rowData.buzCode == 'FINANCE_PAYMENT' ?
                            <>
                                <PayDetail detailMsg={this.state.payDetail} open={this.onpenPayVerify} />
                                <Form ref={this.pwdFormRef} {...layout} labelAlign="right" name="pwdForm"
                                    onFinish={this.pwdPay} className="common_formStyle" style={{ marginTop: '20px' }}>
                                    <Row>
                                        <Col span={24}>
                                            <Form.Item name="payPassword" label="交易密码："
                                                rules={[{ required: true, message: '不能为空' }]} labelCol={{ span: 2 }}
                                                className="pwdLabel">
                                                <Input.Password placeholder="请输入交易密码" style={{ wdith: '350px' }} />
                                            </Form.Item>
                                        </Col>
                                    </Row>
                                </Form>
                            </> : null
                    }
                    {
                        // 合同信息
                        this.state.rowData.buzCode == 'CONTRACT_APPROVAL' ?
                            <ContractShow column={this.state.contractDetail} /> : null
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
                    <WorkflowVerify onRef={ref => this.$WorkflowVerify = ref} />

                    <div className="FuscreenFooter">
                        {(this.state.rowData.executePermissionList || []).map((item, index) => <Button key={index} className="goldBtn" onClick={() => this.submitVerify(item.code)} loading={this.state.loading}>{item.name}</Button>)
                        }
                        <Button key="transfer" className="goldBtn" onClick={this.toTransmit} loading={this.state.loading}>转发</Button>
                        <Button key="cancel" className="defaultBtn" onClick={this.closeModal    }>关闭</Button>
                    </div>


                    <p className="fullScreenTitle">审批记录</p>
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
                        <span style={{
                            position: 'absolute',
                            right: '50px',
                            fontSize: '14px',
                            color: '#7B7D86'
                        }}>{this.state.rowData.sourceChannel == 'OA_FINANCE_EXPENSE' ? 'OA用款审批单' : ''}</span>
                    </p>
                    <PayVerifyDetail keyStatus={2} detailMsg={this.state.verifyPayDetail}
                        openVerifyDetail={e => this.openRecords(e)} />
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.closePayVerifyDetail}>关 闭</Button>
                    </div>
                </div>


                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 5 ? '' : 'none'}` }}>
                    <iframe id="iframe" src={this.state.iframeSrc} width="100%" height={1000} frameborder="0"></iframe>
                </div>
                <Modal title="审批记录" forceRender width={960} visible={this.state.modalVisible}
                    onCancel={this.closeVisible} footer={[
                        <Button className="goldBtn" onClick={this.closeVisible}>关闭</Button>
                    ]}>
                    <WorkFlowRecord onRef={ref => this.$DetailRecords1 = ref} />
                </Modal>
                <Modal title="担保品详情" forceRender visible={this.state.warrentVisible} style={{ minWidth: '960px' }}
                    onCancel={this.closeWarrant} zIndex={1001}
                    footer={[
                        <Button className="goldBtn" onClick={this.closeWarrant}>关 闭</Button>
                    ]}>
                    {/* 抵押 */}
                    {
                        this.state.loanUseWarrant.type == 'MORTGAGE' ?
                            <MortgageDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                    {/* 质押 */}
                    {
                        this.state.loanUseWarrant.type == 'PLEDGE' ?
                            <PledgeDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                    {/* 保证 */}
                    {
                        this.state.loanUseWarrant.type == 'WARRANT' ?
                            <WarrentDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                    {/* 解除查看 */}
                    {
                        this.state.loanUseWarrant.relieveDetail && this.state.loanUseWarrant.relieveDetail.applyTime ?
                            <ReliveDetail detailMsg={this.state.loanUseWarrant} /> : null
                    }
                </Modal>
                <Transmit onRef={ref => this.$transmitRef = ref} workflowData={this.state.workflowData} closeModal={() => { this.closeModal(); }}
                    getOuterRecord={() => this.$VerifyRecords.getList(this.state.rowData.procInstId)} />
                <TurnBack onRef={ref => this.$turnbackRef = ref} workflowData={this.state.workflowData} closeModal={() => { this.closeModal(); }} />
                <TransmitReply onRef={ref => this.$transmitReplyRef = ref} workflowData={this.state.workflowData}
                    detailMsg={this.state.detailMsg} getOuterRecord={() => this.getList()} />
            </div>
        );
    }
}

export default withRouter(WaitDone);



