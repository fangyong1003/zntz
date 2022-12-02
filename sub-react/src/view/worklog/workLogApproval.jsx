/*日志审批*/
import React, {Component} from 'react';
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, message, Tabs} from 'antd';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import WorkLogDetail from "@/components/worklog/workLogDetail";

const {TabPane} = Tabs;

class WorkLogApproval extends Component {
    queryFormRef1 = React.createRef();
    queryFormRef2 = React.createRef();
    state = {
        tabPaneArray: [
            {key: '1', tabName: '待审批', columnName: 'approvalPendColumns'},
            {key: '2', tabName: '已审批', columnName: 'approvalColumns'}
        ],
        getListUrl: {
            '1': `/${API.ApiPath}/v1/work/log/approval/pend/list`,
            '2': `/${API.ApiPath}/v1/work/log/approval/complete/list`
        },
        tabsActiveKey: '1',
        defaultColumns: [
            {
                title: '流程名称',
                dataIndex: 'processName',
                key: 'processName'
            },
            {
                title: '所属资产包',
                dataIndex: 'assetsName',
                key: 'assetsName'
            },
            {
                title: '债务人名称',
                dataIndex: 'obligorName',
                key: 'obligorName'
            },
            {
                title: '发起人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName'
            },
            {
                title: '接收时间',
                dataIndex: 'updateTime',
                key: 'updateTime'
            }
        ],
        approvalPendColumns: [],
        approvalColumns: [],
        loading: false,
        dataList: [],
        total: 0,
        pageSize: 10,
        pageNum1: 1,
        pageNum2: 1,
        showToggle: 1, //1-列表，2-审批/查看
        rowData: {},
        showType: ''
    };

    componentDidMount() {
        this.initColumns();
        this.getList('1');
    }

    initColumns = () => {
        let approvalPendColumns = [...this.state.defaultColumns, ...[
            {
                title: '操作',
                key: 'action',
                width: 200,
                fixed: 'right',
                render: (text, record) => {
                    return (
                        <Row>
                            {
                                ishasBtn(this.props.location.state, '查看') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('detail', record)}>查看</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '审批') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('approval', record)}>审批</Button>
                            }
                        </Row>
                    );
                }
            }]];
        let approvalColumns = [...this.state.defaultColumns, ...[
            {
                title: '操作',
                key: 'action',
                width: 150,
                fixed: 'right',
                render: (text, record) => {
                    return (
                        <Row>
                            {
                                ishasBtn(this.props.location.state, '查看') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('detail', record)}>查看</Button>
                            }
                        </Row>
                    );
                }
            }]];
        this.setState({
            approvalPendColumns: approvalPendColumns,
            approvalColumns: approvalColumns
        });
    };
    onTabsChange = (activeKey) => {
        this.setState({
            tabsActiveKey: activeKey,
            dataList: [],
            total: 0,
            [`pageNum${activeKey}`]: 1
        }, () => {
            this[`queryFormRef${activeKey}`].current.resetFields();
            this.getList(activeKey);
        });
    };
    getList = (type) => {
        this.setState({
            loading: true
        });
        let params = Object.assign({
            pageNum: this.state[`pageNum${type}`] || 1,
            pageSize: this.state.pageSize
        }, this[`queryFormRef${type}`].current && this[`queryFormRef${type}`].current.getFieldsValue());
        API.POST(this.state.getListUrl[type], params).then(res => {
            this.setState({
                loading: false
            });
            if (res.code === '000000') {
                this.setState({
                    dataList: res.data ? res.data.list : [],
                    total: res.data ? res.data.total : 0
                });
            } else {
                message.error(res.msg);
                this.setState({
                    dataList: [],
                    total: 0
                });
            }
        });
    };
    resets = () => {
        this[`queryFormRef${this.state.tabsActiveKey}`].current.resetFields();
        this.setState({[`pageNum${this.state.tabsActiveKey}`]: 1}, () => this.getList(this.state.tabsActiveKey));
    };
    pageChange = page => {
        this.setState({[`pageNum${this.state.tabsActiveKey}`]: page}, () => this.getList(this.state.tabsActiveKey));
    };
    getDetail = (record) => {
        let url = `/${API.ApiPath}/v1/work/log/apply/detail`;
        let params = {applyId: record.id};
        return API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        });
    };
    openModal = (type, record) => {
        this.getDetail(record).then((detail) => {
            if (detail) {
                this.setState({
                    showToggle: 2,
                    rowData: detail
                }, () => {
                    this.$WorkLogDetail.init(type === 'approval' ? 'workApproval' : 'workDetail');
                });
            }
        });
    };
    goBack = (isQuery) => {
        this.setState({showToggle: 1, [`pageNum${this.state.tabsActiveKey}`]: 1}, () => {
            if (isQuery) {
                this.getList(this.state.tabsActiveKey);
            }
        });
    };

    render() {
        return (
            <div>
                <div style={{display: `${this.state.showToggle === 1 ? '' : 'none'}`}}>
                    <Tabs defaultActiveKey={this.state.tabsActiveKey} className="common_tab_card"
                          onChange={this.onTabsChange}>
                        {
                            this.state.tabPaneArray.map(item => (
                                <TabPane tab={item.tabName} key={item.key} forceRender>
                                    <Card bordered={false} className="common_cardStyle noHover">
                                        <Form layout="inline" ref={this[`queryFormRef${item.key}`]} name="query"
                                              initialValues={{processName: ''}}>
                                            <Row style={{width: '100%'}}>
                                                <Form.Item name="processName" label="名称">
                                                    <Input placeholder="请输入流程名称"/>
                                                </Form.Item>
                                                <Col>
                                                    <Button className={`goldBtn`}
                                                            onClick={() => this.getList(item.key)}>查询</Button>
                                                    <Button className={`defaultBtn`}
                                                            onClick={() => this.resets()}>重置</Button>
                                                </Col>
                                            </Row>
                                        </Form>
                                    </Card>
                                    <Row style={{marginBottom: 20, padding: '0 20px'}}>
                                        <Col span={24}>
                                            <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                                <Table rowKey={e => e.id} className="common_table"
                                                       scroll={{x: 'max-content'}}
                                                       rowClassName={(record, index) => tableStyleFun(index)}
                                                       columns={this.state[item.columnName]}
                                                       dataSource={this.state.dataList}
                                                       pagination={false}/>
                                            </Spin>
                                        </Col>
                                    </Row>
                                    <Row style={{textAlign: 'right', padding: '0 20px'}}>
                                        <Col span={24}>
                                            <Pagination showTotal={total => `共${total}条`} defaultCurrent={1}
                                                        current={this.state[`pageNum${item.key}`]}
                                                        total={this.state.total}
                                                        pageSize={this.state.pageSize} showSizeChanger={false}
                                                        onChange={this.pageChange}/>
                                        </Col>
                                    </Row>
                                </TabPane>
                            ))
                        }
                    </Tabs>
                </div>
                {
                    this.state.showToggle === 2 &&
                    <WorkLogDetail onRef={ref => this.$WorkLogDetail = ref}
                                   record={this.state.rowData}
                                   goBack={isQuery => {
                                       this.goBack(isQuery);
                                   }}/>
                }
            </div>
        );
    }
}

export default withRouter(WorkLogApproval);
