/*担保品管理*/
import React, {Component} from 'react';
import {
    Row,
    Col,
    Table,
    Spin,
    Button,
    Form,
    Input,
    Pagination,
    Card,
    Tabs,
    message,
    Popconfirm,
    Select,
    DatePicker
} from 'antd';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterThousands} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import ApplyStop from "@/components/common/applyStop";
import WarrantEdit from "@/components/warrant/warrantEdit";
import WarrantDetail from "@/components/warrant/detail/warrantDetail";

const {TabPane} = Tabs;
const {RangePicker} = DatePicker;

class WarrantManage extends Component {
    queryFormRef1 = React.createRef();
    queryFormRef2 = React.createRef();
    state = {
        tabPaneArray: [
            {key: '1', tabName: '申请列表', columnName: 'applyColumns'},
            {key: '2', tabName: '担保品列表', columnName: 'warrantColumns'}
        ],
        getListUrl: {
            '1': `/${API.ApiPath}/v1/obligor/warrant/apply/list`,
            '2': `/${API.ApiPath}/v1/obligor/warrant/list`
        },
        tabsActiveKey: '1',
        applyColumns: [
            {
                title: '债务人名称',
                dataIndex: 'obligorName',
                key: 'obligorName'
            },
            {
                title: '所属资产包',
                dataIndex: 'assetsName',
                key: 'assetsName'
            },
            {
                title: '最新估值合计（元）',
                dataIndex: 'totalNewAmount',
                key: 'totalNewAmount',
                render: (text, record) => <div>{filterThousands(record.totalNewAmount)}</div>
            },
            {
                title: '处置价值合计（元）',
                dataIndex: 'totalDisposalAmount',
                key: 'totalDisposalAmount',
                render: (text, record) => <div>{filterThousands(record.totalDisposalAmount)}</div>
            },
            {
                title: '申请日期',
                dataIndex: 'applyTime',
                key: 'applyTime'
            },
            {
                title: '类型',
                dataIndex: 'operationTypeStr',
                key: 'operationTypeStr'
            },
            {
                title: '状态',
                dataIndex: 'applyStatusStr',
                key: 'applyStatusStr'
            },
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
                                        onClick={() => this.openModal('detail', record, 'apply')}>查看</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '编辑') && (record.applyStatus === '0' || record.applyStatus === '3' || record.applyStatus === '99') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.edit('edit', record, 'apply')}>编辑</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '终止') && record.applyStatus === '99' &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('stop', record, 'apply')}>终止</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '删除') &&
                                <Col>
                                    <Popconfirm
                                        title="请确认是否删除！"
                                        onConfirm={() => this.delete(record)}
                                        okText="确 定"
                                        cancelText="取 消">
                                        {(record.applyStatus === '0' || record.applyStatus === '3') &&
                                        <Button type="link" className="goldLink" size="small">删除</Button>}
                                    </Popconfirm>
                                </Col>
                            }
                        </Row>
                    );
                }
            }
        ],
        warrantColumns: [
            {
                title: '债务人名称',
                dataIndex: 'obligorName',
                key: 'obligorName'
            },
            {
                title: '所属资产包',
                dataIndex: 'assetsName',
                key: 'assetsName'
            },
            {
                title: '最新估值合计（元）',
                dataIndex: 'totalNewAmount',
                key: 'totalNewAmount',
                render: (text, record) => <div>{filterThousands(record.totalNewAmount)}</div>
            },
            {
                title: '处置价值合计（元）',
                dataIndex: 'totalDisposalAmount',
                key: 'totalDisposalAmount',
                render: (text, record) => <div>{filterThousands(record.totalDisposalAmount)}</div>
            },
            {
                title: '更新日期',
                dataIndex: 'updateTime',
                key: 'updateTime'
            },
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
                                        onClick={() => this.openModal('detail', record, 'transApply')}>查看</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '信息变更') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.edit('update', record, 'record')}>信息变更</Button>
                            }
                        </Row>
                    );
                }
            }
        ],
        applyStatusOptions: [//状态
            {label: '全部', value: ''},
            {label: '草稿', value: '0'},
            {label: '审批中', value: '1'},
            {label: '退回', value: '99'},
            {label: '不通过', value: '3'},
            {label: '通过', value: '2'}
            // {label: '终止', value: '9'}
        ],
        loading: false,
        dataList: [],
        total: 0,
        pageSize: 10,
        pageNum1: 1,
        pageNum2: 1,
        showToggle: 1, //1-列表，2-申请编辑/信息变更，3-终止，4-查看
        rowData: {},
        applyTimeStart: '',
        applyTimeEnd: ''
    };

    componentDidMount() {
        this.getList('1');
    }

    onTabsChange = (activeKey) => {
        this.setState({
            tabsActiveKey: activeKey,
            dataList: [],
            total: 0,
            [`pageNum${activeKey}`]: 1,
            applyTimeStart: '',
            applyTimeEnd: ''
        }, () => {
            this[`queryFormRef${activeKey}`].current.resetFields();
            this.getList(activeKey);
        });
    };
    getList = (type) => {
        this.setState({
            loading: true
        });
        let queryForm = this[`queryFormRef${type}`].current && this[`queryFormRef${type}`].current.getFieldsValue();
        let params = {
            pageNum: this.state[`pageNum${type}`] || 1,
            pageSize: this.state.pageSize,
            searchName: queryForm.searchName,
            applyStatus: queryForm.applyStatus,
            applyTimeStart: this.state.applyTimeStart,
            applyTimeEnd: this.state.applyTimeEnd
        };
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
                message.error(res.msg, 5);
                this.setState({
                    dataList: [],
                    total: 0
                });
            }
        });
    };
    resets = () => {
        this[`queryFormRef${this.state.tabsActiveKey}`].current.resetFields();
        this.setState({
            [`pageNum${this.state.tabsActiveKey}`]: 1,
            applyTimeStart: '',
            applyTimeEnd: ''
        }, () => this.getList(this.state.tabsActiveKey));
    };
    pageChange = page => {
        this.setState({
            [`pageNum${this.state.tabsActiveKey}`]: page
        }, () => this.getList(this.state.tabsActiveKey));
    };
    dateChange = (dates, dateStrings) => {
        if (dates) {
            let applyTimeStart = dateStrings[0];
            let applyTimeEnd = dateStrings[1];
            this.setState({applyTimeStart: applyTimeStart, applyTimeEnd: applyTimeEnd});
        }
    };
    getDetail = (record, tabType) => {
        let url = tabType === 'apply' ? `/${API.ApiPath}/v1/obligor/warrant/apply/detail` : `/${API.ApiPath}/v1/obligor/warrant/detail`;
        let params = tabType === 'apply' ? {applyId: record.id} : {id: record.id};
        return API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg, 5);
            }
        });
    };
    edit = (type, record, tabType) => {
        if (type === 'add') {
            this.setState({showToggle: 2}, () => {
                this.$WarrantEdit.init(type);
            });
        } else {
            this.getDetail(record, tabType).then((detail) => {
                if (detail) {
                    this.setState({showToggle: 2}, () => {
                        this.$WarrantEdit.init(type, detail);
                    });
                }
            });
        }
    };
    openModal = (type, record, tabType) => {
        if (type === 'stop') {
            this.setState({showToggle: 3}, () => {
                this.$ApplyStop.init(record, {url: `/${API.ApiPath}/v1/obligor/warrant/apply/stop`, method: 'GET'});
            });
        } else if (type === 'detail') {
            this.getDetail(record, tabType).then((detail) => {
                if (detail) {
                    this.setState({showToggle: 4}, () => {
                        this.$WarrantDetail.init(detail);
                    });
                }
            });
        }
    };
    delete = (record) => {
        let url = `/${API.ApiPath}/v1/obligor/warrant/apply/delete`;
        API.GET(url, {applyId: record.id}).then((res) => {
            if (res.code === '000000') {
                message.success(res.msg);
                this.getList(this.state.tabsActiveKey);
            } else {
                message.error(res.msg, 5);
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
                                    <div>
                                        <Card bordered={false} className="common_cardStyle noHover">
                                            <Form layout="inline" ref={this[`queryFormRef${item.key}`]}
                                                  name="query"
                                                  initialValues={{
                                                      searchName: '',
                                                      applyStatus: '',
                                                      applyTime: ''
                                                  }}>
                                                <Row style={{width: '100%'}}>
                                                    <Form.Item name="searchName" label="名称">
                                                        <Input placeholder="请输入债权名称/所属资产包查询"/>
                                                    </Form.Item>
                                                    {
                                                        item.key === '1' &&
                                                        <Form.Item label="状态：" name="applyStatus">
                                                            <Select options={this.state.applyStatusOptions}
                                                                    defaultValue=""/>
                                                        </Form.Item>
                                                    }
                                                    <Form.Item name="applyTime" label="更新日期">
                                                        <RangePicker format="YYYY-MM-DD" onChange={this.dateChange}/>
                                                    </Form.Item>
                                                    <Col>
                                                        <Button className={`goldBtn`}
                                                                onClick={() => this.getList(item.key)}>查询</Button>
                                                        <Button className={`defaultBtn`}
                                                                onClick={() => this.resets()}>重置</Button>
                                                    </Col>
                                                    <Col style={{marginLeft: 'auto'}}>
                                                        {
                                                            ishasBtn(this.props.location.state, '新增') &&
                                                            item.key === '1' &&
                                                            <Button className={`goldBorderBtn`}
                                                                    onClick={() => this.edit('add')}>新增</Button>
                                                        }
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
                                                            pageSize={this.state.pageSize}
                                                            showSizeChanger={false}
                                                            onChange={this.pageChange}/>
                                            </Col>
                                        </Row>
                                    </div>
                                </TabPane>
                            ))
                        }
                    </Tabs>
                </div>
                {
                    this.state.showToggle === 2 &&
                    <WarrantEdit onRef={ref => this.$WarrantEdit = ref}
                                 goBack={isQuery => {
                                     this.goBack(isQuery);
                                 }}/>
                }
                {
                    this.state.showToggle === 3 &&
                    <ApplyStop onRef={ref => this.$ApplyStop = ref}
                               goBack={isQuery => {
                                   this.goBack(isQuery);
                               }}/>
                }
                {
                    this.state.showToggle === 4 &&
                    <WarrantDetail onRef={ref => this.$WarrantDetail = ref} showType='warrantDetail'
                                   goBack={isQuery => {
                                       this.goBack(isQuery);
                                   }}/>
                }
            </div>
        );
    }
}

export default withRouter(WarrantManage);
