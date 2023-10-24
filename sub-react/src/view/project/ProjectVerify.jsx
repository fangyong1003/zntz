import React, { Component } from 'react';
import { Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message } from 'antd';
import VerifyDetail from '@view/project/VerifyDetail.jsx';
import FinishDetail from '@view/project/FinishDetail.jsx';
import RepayDetail from '@view/project/RepayDetail.jsx';
import ProjectDetail from '@view/project/ProjectDetail.jsx';
import DownVerifyReport from '@view/project/DownVerifyReport.jsx';
import ManageVerifyDetail from '@view/project/ManageVerifyDetail.jsx';
import WorkflowVerify from '@components/workFlow/WorkflowVerify.jsx';
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx';
import Transmit from '@/components/workFlow/Transmit.jsx';
import TurnBack from '@/components/workFlow/TurnBack.jsx';
import TransmitReply from '@/components/workFlow/TransmitReply.jsx';
import { withRouter } from 'react-router-dom';
import { ishasBtn } from '@/utils/verifyBtn.jsx';
import { tableStyleFun } from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import '@assets/css/projectApply.scss';

const { TabPane } = Tabs;

class ProjectVerify extends Component {
    searchFormRef = React.createRef();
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
                title: '金融业务分类',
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
                width: 180
            },
            {
                title: '期限',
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
                title: '接收时间',
                dataIndex: 'taskStartTime',
                key: 'taskStartTime',
                width: 180
            },
            {
                title: '审批类型',
                dataIndex: 'operationTypeStr',
                key: 'operationTypeStr',
                width: 150
            },
            {
                title: '操作',
                width: 150,
                fixed: 'right',
                render: (text, record, index) =>
                    <div>
                        {
                            ishasBtn(this.props.location.state, '查看') ?
                                <Button type="link" className="goldLink" size="small"
                                    onClick={() => this.lookDetail(record)}>查看</Button> : null
                        }
                        {
                            this.state.tabKey == '0' && ishasBtn(this.props.location.state, '审批') ?
                                <Button type="link" className="goldLink" size="small"
                                    onClick={() => this.toVerify(record)}>审批</Button>
                                : null
                        }

                    </div>
            }
        ],
        loading: false,
        listData: [],
        total: 0,
        pageNum: 1,
        pageSize: 10,
        searchFormValue: {
            name: ''
        },
        showToggle: 1,
        rowData: '',
        tabKey: 0,
        detailMsg: '',
        repayMsg: '',
        financeMsg: '',
        contractMsg: '',
        overMsg: '',
        parentState: '',
        workflowData: {},
        countMsg: '',
        btnLoading: false,
        JTreport: '',
        recordReport: '',
        noticeReport: '',
        allotmentTab: '1',
        supplementMsg: []
    };

    UNSAFE_componentWillMount() {
        this.getList();
    }

    componentDidMount() {
        this.setState({
            parentState: this.$ProjectDetail.state
        });
    }

    downRecord = () => {//审批记录
        API.GET(`/${API.ApiPath}/v1/project/approval/report`, { projectNo: this.state.rowData.projectNo }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({ recordReport: res.data });
                }
            } else {
                this.setState({ recordReport: '' });
            }
        });
    };
    downReport = () => {//项目审批表（控股）
        API.GET(`/${API.ApiPath}/v1/project/group/report`, { projectNo: this.state.rowData.projectNo }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({ JTreport: res.data });
                }
            } else {
                this.setState({ JTreport: '' });
            }
        });
    };
    downNote = () => {//审批通知书
        API.GET(`/${API.ApiPath}/v1/project/approval/notice`, { projectNo: this.state.rowData.projectNo }).then(res => {
            if (res.code == '000000') {
                if (res.data) {
                    this.setState({ noticeReport: res.data });
                }
            } else {
                this.setState({ noticeReport: '' });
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
                this.$Recordss.getList(this.state.detailMsg.processId);
            } else if (val == 5) {
                this.$Recordss.getList(this.state.overMsg.processId);
            }
        });
    };
    getWorkflow = record => {
        API.GET(`/common/v1/workflow/task/detail`, { taskId: record.taskId, status: 'todo' }).then(res => {
            if (res.code == '000000') {
                if (res.data.taskKey == "forward") {//转发回复
                    //回复显示定制页面
                    let tt = {};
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
                    if (record.type === 'ALLOTMENT') {
                        apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/apply`;
                        if (record.operationType === 'PROJECT_PA_ACQUISITION') {//配资转自营
                            apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/acquisition/apply`;
                        }
                    }
                    API.GET(apiDetailPath, { projectApplyId: record.id }).then(async res => {
                        if (res.code == '000000') {
                            this.setState({ detailMsg: res.data });
                        } else {
                            message.error(res.msg);
                        }
                    });

                    API.GET(`/${API.ApiPath}/v1/project/apply/review/result`, { projectApplyId: record.id }).then(res => {
                        if (res.code == '000000') {
                            this.setState({
                                countMsg: res.data
                            });
                        } else {
                            this.setState({
                                countMsg: {}
                            });
                        }
                    });
                    this.setState({ workflowData: res.data || {}, detailMsg: tt });
                    this.$transmitReplyRef.openDialog();
                } else {
                    this.$Recordss.getList(record.procInstId);
                    this.$WorkflowVerify.getWorkflowData(res.data);
                    this.setState({
                        rowData: record,
                        showToggle: 3,
                        workflowData: res.data || {}
                    }, () => {
                        if (record.operationType == 'ADD_UPDATE' || record.operationType == 'UPDATE' || record.operationType == 'ALLOTMENT_REPAY' || record.operationType == 'PROJECT_PA_EXTENSION' || record.operationType == 'PROJECT_PA_ACQUISITION' || record.operationType == 'PROJECT_PA_OVER') {
                            this.getProjectDetail(record, 2);
                        } else if (record.operationType == 'OVER') {
                            API.GET(`/${API.ApiPath}/v1/project/over/apply/view`, {
                                projectApplyId: record.id
                            }).then(res => {
                                if (res.code == '000000') {
                                    this.setState({
                                        detailMsg: res.data
                                    });
                                } else {
                                    this.setState({
                                        detailMsg: ''
                                    });
                                    message.error(res.msg);
                                }
                            });
                        } else if (record.operationType == 'REPAYMENT') {
                            API.GET(`/${API.ApiPath}/v1/project/repayment/apply/view`, {
                                projectApplyId: record.id
                            }).then(res => {
                                if (res.code == '000000') {
                                    this.setState({
                                        detailMsg: res.data
                                    });
                                } else {
                                    this.setState({
                                        detailMsg: ''
                                    });
                                    message.error(res.msg);
                                }
                            });
                        }
                    });
                    API.GET(`/${API.ApiPath}/v1/project/apply/review/result`, { projectApplyId: record.id }).then(res => {
                        if (res.code == '000000') {
                            this.setState({
                                countMsg: res.data
                            });
                        } else {
                            this.setState({
                                countMsg: {}
                            });
                        }
                    });
                }
            } else {
                this.setState({
                    workflowData: {}
                });
                message.error(res.msg);
            }
        });
    };
    toVerify = record => {
        this.getWorkflow(record);
    };
    submitVerify = async (result) => {
        
        const verifyData = await this.$WorkflowVerify.submitForm();
        verifyData.applyId = this.state.rowData.id || '';
        let url = '';
        if (this.state.rowData.operationType == 'REPAYMENT') {
            url = `/${API.ApiPath}/v1/project/repayment/approval`;
        } else if (this.state.rowData.operationType == 'OVER') {
            url = `/${API.ApiPath}/v1/project/over/approval`;
        } else if (this.state.rowData.operationType == 'ADD_UPDATE' || this.state.rowData.operationType == 'UPDATE' || this.state.rowData.operationType == 'ALLOTMENT_REPAY' || this.state.rowData.operationType == 'PROJECT_PA_EXTENSION' || this.state.rowData.operationType == 'PROJECT_PA_ACQUISITION' || this.state.rowData.operationType == 'PROJECT_PA_OVER') {
            url = `/${API.ApiPath}/v1/project/approval/execute`;
        }
        if(result === 'back'){
            this.toTurnBack(url,this.state.workflowData);
            this.setState({loading: false});
            return ;
            }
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
        verifyData.taskResult = result;
        this.setState({ btnLoading: true });
        API.POST(url, verifyData).then(res => {
            if (res.code == '000000') {
                this.setState({
                    showToggle: 1,
                    pageNum: 1,
                    btnLoading: false
                }, () => this.getList());
                message.success(res.msg);
            } else {
                this.setState({ btnLoading: false });
                message.error(res.msg);
            }
        });
    };
    getList = () => {
        this.setState({
            loading: true
        });
        API.POST(`/${API.ApiPath}/v1/project/approval/query/list`, {
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            searchName: this.state.searchFormValue.name,
            projectApprovalTabTag: this.state.tabKey,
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
            name: ''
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
            rowData: record,
            JTreport: ''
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
                if (record.operationType === 'ADD_UPDATE' || record.operationType === 'UPDATE') {
                    this.getSupplementList(record);
                }
            }
            this.$Records.getList(record.procInstId);
        });
    };
    getProjectDetail = (record, type) => {//项目信息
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
        if (record.type === 'ALLOTMENT') {
            apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/apply`;
            if (record.operationType === 'PROJECT_PA_ACQUISITION') {//配资转自营
                apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/acquisition/apply`;
            }
        }
        API.GET(apiDetailPath, { projectApplyId: record.id }).then(async res => {
            if (res.code == '000000') {
                this.setState({ detailMsg: res.data }, async () => {
                    if (type !== 2 && record.type === 'ALLOTMENT') {
                        this.$ProjectDetail.initAllotmentTab('projectVerify');
                    }
                    if (type == 2) {
                        if (record.typeDetail === 'PA_ACQUISITION') {
                            //不良资产收购
                            if (this.$downVerifyReportRef) {
                                this.$downVerifyReportRef.init();
                            } else if (this.$VerifyDetail) {
                                this.$VerifyDetail.init();
                            }
                        }
                        // 定制化页面处理
                        if (this.state.workflowData.businessCode == 'UPLOAD_GROUP_REPORT_APPROVAL' ||
                            this.state.workflowData.businessCode == 'GENERATE_GROUP_REPORT_APPROVAL') {
                            await this.$downVerifyReportRef.cancelSubmit();
                            this.$downVerifyReportRef.setReviewRemark(this.state.detailMsg);
                        }
                        if (this.state.workflowData.businessCode == 'DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL' ||
                            this.state.workflowData.businessCode == 'CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL' ||
                            this.state.workflowData.businessCode == 'DIRECTOR_ENDORSEMENT_APPROVAL' ||
                            this.state.workflowData.businessCode == 'CHAIRMAN_ENDORSEMENT_APPROVAL') {
                            await this.$manageVerifyDetailRef.cancelSubmit();
                            this.$manageVerifyDetailRef.setReviewRemark(this.state.detailMsg);
                        }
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
                    repayMsg: res.data || []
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
                this.$Records.getList(res.data.procInstId);
                this.setState({
                    overMsg: res.data || []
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
                this.setState({ supplementMsg: data.list || [] });
            } else {
                this.setState({ supplementMsg: [] });
            }
        });
    };
    cancelModal = () => {
        if (this.state.showToggle === 2 && this.state.rowData.type === 'ALLOTMENT') {//查看关闭
            this.$ProjectDetail.resetAllotmentTab();
        }
        this.setState({
            showToggle: 1,
            allotmentTab: '1',
            supplementMsg: []
        });
    };
    tabCallBack = async key => {
        let clearForm = {
            name: ''
        };
        await this.searchFormRef.current.resetFields();
        this.setState({
            pageNum: 1,
            total: 0,
            listData: [],
            tabKey: key,
            searchFormValue: clearForm
        }, () => this.getList());
    };
    toTransmit = () => {//转发
        this.$transmitRef.openDialog();
    };
    toTurnBack = (url,workflowData) => {
        this.$turnbackRef.openDialog(url,workflowData);
    };
    allotmentDetailTabChange = (activeKey) => {
        this.setState({ allotmentTab: activeKey }, () => {
            if (activeKey === '1') {
                this.$Recordss.getList(this.state.rowData.procInstId);
            }
        });
    };

    render() {
        const isHaveReportAuth = authNameStr => {
            const authStorageStr = JSON.stringify(window.localStorage.getItem('mockroute') || '');
            let isAuth = authStorageStr ? authStorageStr.includes(authNameStr) : false;
            return isAuth;
        };
        return (
            <div className="projectVerify">
                <div style={{ display: `${this.state.showToggle == 1 ? '' : 'none'}` }}>
                    <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="待审批" key="0">
                            <Card bordered={false} hoverable={false} style={{ marginBottom: '20px' }}
                                className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform"
                                        onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="name">
                                                <Input placeholder="请输入项目名称查询" />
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
                        </TabPane>
                        <TabPane tab="已审批" key="1">
                            <Card bordered={false} hoverable={false} style={{ marginBottom: '20px' }}
                                className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform"
                                        onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="name">
                                                <Input placeholder="请输入项目名称查询" />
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
                        </TabPane>
                    </Tabs>
                </div>
                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 2 ? '' : 'none'}` }}>
                    <p className="fullScreenTitle">查看</p>
                    <ProjectDetail onRef={(ref) => this.$ProjectDetail = ref} parentFun={this.changeTabState}
                        detailMsg={this.state.detailMsg} repayMsg={this.state.repayMsg}
                        financeMsg={this.state.financeMsg} contractMsg={this.state.contractMsg}
                        overMsg={this.state.overMsg} supplementMsg={this.state.supplementMsg}
                        listType="projectList"
                        allotmentDetailTabChange={activeKey => this.allotmentDetailTabChange(activeKey)} />
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    {
                        ((this.state.rowData.type !== 'ALLOTMENT' && this.state.parentState.tabsVal == '0' || this.state.parentState.tabsVal == '5') || this.state.allotmentTab === '1') ? <>
                            <p className="fullScreenTitle">
                                <span>审批记录</span>
                                {
                                    this.state.tabKey == '1' && this.state.detailMsg.processTaskType == 'END_NODE' ?
                                        <span style={{ float: 'right' }}>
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
                            <WorkFlowRecord onRef={ref => this.$Records = ref} />
                        </> : null
                    }
                </div>
                <div className="fullScreenModal" style={{ display: `${this.state.showToggle == 3 ? '' : 'none'}` }}>
                    <p className="fullScreenTitle">审批</p>
                    {
                        (this.state.rowData.operationType == 'ADD_UPDATE' || this.state.rowData.operationType == 'UPDATE' || this.state.rowData.operationType == 'ALLOTMENT_REPAY' || this.state.rowData.operationType == 'PROJECT_PA_EXTENSION' || this.state.rowData.operationType == 'PROJECT_PA_ACQUISITION' || this.state.rowData.operationType == 'PROJECT_PA_OVER') ?
                            <>
                                {
                                    // 下载控股审批单、生成审批通知书
                                    (this.state.workflowData.businessCode == 'UPLOAD_GROUP_REPORT_APPROVAL' ||
                                        this.state.workflowData.businessCode == 'GENERATE_GROUP_REPORT_APPROVAL') ?
                                        <DownVerifyReport onRef={(ref) => {
                                            this.$downVerifyReportRef = ref;
                                        }} detailMsg={this.state.detailMsg}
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
                                        }} detailMsg={this.state.detailMsg}
                                            workflowData={this.state.workflowData} /> : null
                                }
                                {
                                    (this.state.workflowData.businessCode != 'UPLOAD_GROUP_REPORT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'DIRECTOR_ENDORSEMENT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'GENERATE_GROUP_REPORT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'DIRECTOR_REVIEW_GROUP_REPORT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'CHAIRMAN_ENDORSEMENT_APPROVAL' &&
                                        this.state.workflowData.businessCode != 'CHAIRMAN_REVIEW_GROUP_REPORT_APPROVAL') ?
                                        <VerifyDetail onRef={(ref) => this.$VerifyDetail = ref}
                                            countMsg={this.state.countMsg} detailMsg={this.state.detailMsg}
                                            parWorkflowData={this.state.workflowData} /> : null
                                }

                            </>
                            : null
                    }
                    {
                        this.state.rowData.operationType == 'OVER' ?
                            <FinishDetail detailMsg={this.state.detailMsg} /> : null
                    }
                    {
                        this.state.rowData.operationType == 'REPAYMENT' ?
                            <RepayDetail detailMsg={this.state.detailMsg} /> : null
                    }
                    <WorkflowVerify onRef={ref => this.$WorkflowVerify = ref} />
                    <div className="FuscreenFooter">
                        {(this.state.workflowData.executePermissionList || []).map((item,index) => <Button key={index} className="goldBtn" onClick={() => this.submitVerify(item.code)} loading={this.state.loading}>{item.name}</Button>)
                        }
                        <Button key="transfer" className="goldBtn" onClick={this.toTransmit} loading={this.state.loading}>转发</Button>
                        <Button key="cancel" className="defaultBtn" onClick={this.cancelModal}>关闭</Button>
                    </div>
                    <p className="fullScreenTitle">审批记录</p>
                    <WorkFlowRecord onRef={ref => this.$Recordss = ref} />
                </div>
                {/* <Transmit onRef={ref => this.$transmitRef = ref} workflowData={this.state.workflowData}
                    getOuterRecord={() => this.$Recordss.getList(this.state.rowData.processId)} /> */}
                    <Transmit onRef={ref => this.$transmitRef = ref} workflowData={this.state.workFlow} closeModal={() => {this.cancelModal();}} getOuterRecord={() => this.$Recordss.getList(this.state.rowData.procInstId)}/>
                    <TurnBack onRef={ref => this.$turnbackRef = ref} workflowData={this.state.workFlow} closeModal={() => {this.cancelModal();}}/>
                {/* <TransmitReply onRef={ref => this.$transmitReplyRef = ref} workflowData={this.state.workflowData}
                    detailMsg={this.state.detailMsg} getOuterRecord={() => this.getList()} /> */}
            </div>
        );
    }
}

export default withRouter(ProjectVerify);
