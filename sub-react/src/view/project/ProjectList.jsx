import React, {Component} from 'react';
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message} from 'antd';
import ProjectDetail from '@view/project/ProjectDetail.jsx';
import WorkFlowRecord from '@/components/workFlow/WorkFlowRecord.jsx';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterThousands} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';

const {TabPane} = Tabs;

class ProjectApply extends Component {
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
                width: 150,
                render: (text, record, index) =>
                    <div>
                        {
                            filterThousands(record.amount)
                        }

                    </div>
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
                title: '申请时间',
                dataIndex: 'applyTime',
                key: 'applyTime',
                width: 180
            },
            {
                title: '操作',
                width: 100,
                fixed: 'right',
                render: (text, record, index) =>
                    <div>
                        {
                            ishasBtn(this.props.location.state, '查看') ?
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.lookDetail(record)}>查看</Button> : null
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
            projectName: ''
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
        API.GET(`/${API.ApiPath}/v1/project/approval/report`, {projectNo: this.state.rowData.projectNo}).then(res => {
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
        API.GET(`/${API.ApiPath}/v1/project/group/report`, {projectNo: this.state.rowData.projectNo}).then(res => {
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
        API.GET(`/${API.ApiPath}/v1/project/approval/notice`, {projectNo: this.state.rowData.projectNo}).then(res => {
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
                this.$Recordss.getList(this.state.detailMsg.processId);
            } else if (val == 5) {
                this.$Recordss.getList(this.state.overMsg.processId);
            }
        });
    };
    getList = () => {
        this.setState({
            loading: true
        });
        API.POST(`/${API.ApiPath}/v1/project/list`, {
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            projectName: this.state.searchFormValue.name,
            projectTabTag: this.state.tabKey,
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
            projectName: ''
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
                this.getSupplementList(record);
            }
            if (this.$Recordss) {
                this.$Recordss.getList(record.processId);
            }
        });
    };
    getProjectDetail = record => {//项目信息
        let apiDetailPath;
        switch (record.typeDetail) {
            case 'LSG_DEBT_WTDK'://委托贷款
            case 'LSG_DEBT_MGSZ'://明股实债
            case 'LSG_DEBT_XTDK'://信托贷款
            case 'LSG_DEBT_GDJK'://股东贷款
            case 'LSG_OTHER'://其他
                apiDetailPath = `/${API.ApiPath}/v1/project/details/debt`;
                break;
            case 'LSG_CB'://可转债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/securities/cb`;
                break;
            case 'LSG_EB'://可交债
                apiDetailPath = `/${API.ApiPath}/v1/project/details/securities/eb`;
                break;
            case 'GQ_DIRECT'://非上市股权直投
                apiDetailPath = `/${API.ApiPath}/v1/project/details/direct`;
                break;
            case 'GQ_STOCK_INCREASE'://二级市场定增
                apiDetailPath = `/${API.ApiPath}/v1/project/details/stock/increase`;
                break;
            case 'ZQ_STOCK_TRANS'://二级市场股票交易
                apiDetailPath = `/${API.ApiPath}/v1/project/details/stock/trans`;
                break;
            case 'JJ_FUND'://证券投资基金
                apiDetailPath = `/${API.ApiPath}/v1/project/details/securities/fund`;
                break;
        }
        if (record.type === 'ALLOTMENT') {
            apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details`;
            if (record.operationType === 'PROJECT_PA_ACQUISITION') {//配资转自营
                apiDetailPath = `/${API.ApiPath}/v1/project/allotment/details/acquisition`;
            }
        }
        API.GET(apiDetailPath, {projectNo: record.projectNo}).then(async res => {
            if (res.code == '000000') {
                let tt =  res.data;
                tt.projectPermissionRange = res.data.projectBaseDTO.projectPermissionRange;
                tt.declareType= res.data.projectBaseDTO.declareType;
                this.setState({
                    detailMsg: tt
                }, () => {
                    console.log(this.state.detailMsg.projectBaseDTO);
                    if (record.type === 'ALLOTMENT') {
                        this.$ProjectDetail.initAllotmentTab('projectList', record);
                    }
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    getRepayDetail = record => {//还款信息
        API.GET(`/${API.ApiPath}/v1/project/repayment/view`, {
            projectNo: record.projectNo
        }).then(res => {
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
        API.GET(`/${API.ApiPath}/v1/project/over/view`, {
            projectNo: record.projectNo
        }).then(res => {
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
    tabCallBack = async (key) => {
        let clearForm = {
            projectName: ''
        };
        await this.searchFormRef.current.resetFields();
        this.setState({
            searchFormValue: clearForm,
            pageNum: 1,
            total: 0,
            listData: [],
            tabKey: key
        }, () => this.getList());
    };
    allotmentDetailTabChange = (activeKey) => {
        this.setState({allotmentTab: activeKey}, () => {
            if (activeKey === '1') {
                this.$Recordss.getList(this.state.rowData.processId);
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
            <div>
                <div style={{display: `${this.state.showToggle == 1 ? '' : 'none'}`}}>
                    <Tabs defaultActiveKey="0" onChange={this.tabCallBack} className="common_tab_card">
                        <TabPane tab="存续项目" key="0">
                            <Card bordered={false} hoverable={false} style={{marginBottom: '20px'}}
                                  className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform"
                                          onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="name">
                                                <Input placeholder="请输入项目名称查询"/>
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
                        </TabPane>
                        <TabPane tab="已结束项目" key="1">
                            <Card bordered={false} hoverable={false} style={{marginBottom: '20px'}}
                                  className="common_cardStyle noHover">
                                <Row>
                                    <Form layout="inline" ref={this.searchFormRef} name="searchform"
                                          onFinish={this.search}>
                                        <Col>
                                            <Form.Item name="name">
                                                <Input placeholder="请输入项目名称查询"/>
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
                        </TabPane>
                    </Tabs>
                </div>
                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 2 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">查看</p>
                    <ProjectDetail onRef={(ref) => this.$ProjectDetail = ref} parentFun={this.changeTabState}
                                   detailMsg={this.state.detailMsg} repayMsg={this.state.repayMsg}
                                   financeMsg={this.state.financeMsg} contractMsg={this.state.contractMsg}
                                   overMsg={this.state.overMsg} supplementMsg={this.state.supplementMsg}
                                   listType="projectList"
                                   allotmentDetailTabChange={activeKey => this.allotmentDetailTabChange(activeKey)}/>
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.cancelModal}>关 闭</Button>
                    </div>
                    {
                        ((this.state.rowData.type !== 'ALLOTMENT' && this.state.parentState.tabsVal == '0' && this.state.rowData.status == 1) || (this.state.allotmentTab === '1' && this.state.rowData.status == 1)) ? <>
                            <p className="fullScreenTitle">
                                <span>审批记录</span>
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
                                </span>
                            </p>
                        </> : null
                    }
                    {
                        ((this.state.rowData.type !== 'ALLOTMENT' && this.state.parentState.tabsVal == '0' || this.state.parentState.tabsVal == '5') || this.state.allotmentTab === '1') ?
                            <WorkFlowRecord onRef={ref => this.$Recordss = ref}/> : null
                    }
                </div>
            </div>
        );
    }
}

export default withRouter(ProjectApply);
