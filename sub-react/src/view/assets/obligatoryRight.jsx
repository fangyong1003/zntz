/*单户债权管理*/
import React, {Component} from 'react';
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Popconfirm, Select} from 'antd';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterThousands} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import ObligatoryRightEdit from "@/components/obligatory/obligatoryRightEdit";
import ObligatoryRightTransEdit from "@/components/obligatory/obligatoryRightTransEdit";
import ObligatoryRightList from "@/components/obligatory/obligatoryRightList";
import ObligatoryRightDetail from "@/components/obligatory/detail/obligatoryRightDetail";
import ApplyStop from "@/components/common/applyStop";
import DisposalEdit from "@/components/obligatory/disposalEdit";

const {TabPane} = Tabs;

let timer = null;

class ObligatoryRight extends Component {
    queryFormRef1 = React.createRef();
    queryFormRef2 = React.createRef();
    state = {
        tabPaneArray: [
            {key: '1', tabName: '申请列表', columnName: 'applyColumns'},
            {key: '2', tabName: '转让申请列表', columnName: 'transColumns'},
            {key: '3', tabName: '债权列表', columnName: 'obligatoryColumns'}
        ],
        getListUrl: {
            '1': `/${API.ApiPath}/v1/obligor/apply/list`,
            '2': `/${API.ApiPath}/v1/obligor/trans/apply/list`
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
                title: '所在地',
                dataIndex: 'area',
                key: 'area'
            },
            {
                title: '企业工商状态',
                dataIndex: 'companyStatus',
                key: 'companyStatus'
            },
            {
                title: '担保方式',
                dataIndex: 'warrantTypeStr',
                key: 'warrantTypeStr'
            },
            {
                title: '司法状态',
                dataIndex: 'judicialStatusStr',
                key: 'judicialStatus'
            },
            {
                title: '处置状态',
                dataIndex: 'disposalStatusStr',
                key: 'disposalStatusStr'
            },
            {
                title: '债权本金（元）',
                dataIndex: 'principal',
                key: 'principal',
                render: (text, record) => <div>{filterThousands(record.principal)}</div>
            },
            {
                title: '本息合计（元）',
                dataIndex: 'totalPrincipalInterest',
                key: 'totalPrincipalInterest',
                render: (text, record) => <div>{filterThousands(record.totalPrincipalInterest)}</div>
            },
            {
                title: '剩余本金（元）',
                dataIndex: 'remainPrincipal',
                key: 'remainPrincipal',
                render: (text, record) => <div>{filterThousands(record.remainPrincipal)}</div>
            },
            {
                title: '剩余本息合计（元）',
                dataIndex: 'remainPrincipalInterest',
                key: 'remainPrincipalInterest',
                render: (text, record) => <div>{filterThousands(record.remainPrincipalInterest)}</div>
            },
            {
                title: '最新估值（元）',
                dataIndex: 'latestValuation',
                key: 'latestValuation',
                render: (text, record) => <div>{filterThousands(record.latestValuation)}</div>
            },
            {
                title: '申请时间',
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
                                        onConfirm={() => this.delete(record, 'apply')}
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
        transColumns: [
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
                title: '转让户数（户）',
                dataIndex: 'transHouseholdsNum',
                key: 'transHouseholdsNum'
            },
            {
                title: '转让价格（元）',
                dataIndex: 'preTransAmount',
                key: 'preTransAmount',
                render: (text, record) => <div>{filterThousands(record.preTransAmount)}</div>
            },
            {
                title: '申请时间',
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
                                        onClick={() => this.openModal('detail', record, 'transApply')}>查看</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '编辑') && (record.applyStatus === '0' || record.applyStatus === '3' || record.applyStatus === '99') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.edit('transEdit', record, 'transApply')}>编辑</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '删除') &&
                                <Col>
                                    <Popconfirm
                                        title="请确认是否删除！"
                                        onConfirm={() => this.delete(record, 'transApply')}
                                        okText="确 定"
                                        cancelText="取 消">
                                        {(record.applyStatus === '0' || record.applyStatus === '3' || record.applyStatus === '99') &&
                                        <Button type="link" className="goldLink" size="small">删除</Button>}
                                    </Popconfirm>
                                </Col>
                            }
                        </Row>
                    );
                }
            }
        ],
        assetPackageOptions: [],
        applyStatusOptions: [//状态
            {label: '全部', value: ''},
            {label: '草稿', value: '0'},
            {label: '审批中', value: '1'},
            {label: '退回', value: '99'},
            {label: '不通过', value: '3'},
            {label: '通过', value: '2'},
            {label: '终止', value: '9'}
        ],
        loading: false,
        dataList: [],
        total: 0,
        pageSize: 10,
        pageNum1: 1,
        pageNum2: 1,
        showToggle: 1, //1-列表，2-申请编辑，3-转让编辑，4-终止，5-查看，6-自营处置编辑
        rowData: {}
    };

    componentDidMount() {
        this.getList('1');
    }

    onTabsChange = (activeKey) => {
        if (activeKey === '3') {
            this.$ObligatoryRightList && this.$ObligatoryRightList.init(this.props.location);
        } else {
            this.setState({
                tabsActiveKey: activeKey,
                dataList: [],
                total: 0,
                [`pageNum${activeKey}`]: 1
            }, () => {
                this[`queryFormRef${activeKey}`].current.resetFields();
                this.getList(activeKey);
            });
        }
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
            [`pageNum${this.state.tabsActiveKey}`]: 1
        }, () => this.getList(this.state.tabsActiveKey));
    };
    pageChange = page => {
        this.setState({
            [`pageNum${this.state.tabsActiveKey}`]: page
        }, () => this.getList(this.state.tabsActiveKey));
    };
    assetPackageSearch = (value) => {
        if (value) {
            clearTimeout(timer);
            timer = setTimeout(async () => {
                this.getAssetPackageOption(value);
            }, 500);
        } else {
            this.setState({assetPackageOptions: []});
        }
    };
    getAssetPackageOption = (value) => {
        return API.POST(`/${API.ApiPath}/v1/customer/list`, {
            searchName: value,
            pageNum: 1,
            pageSize: 10
        }).then((res) => {
            if (res.code === '000000') {
                let assetPackageOptions = [];
                let data = res.data || {};
                (data.listSearchDTOList || []).forEach((item) => {
                    assetPackageOptions.push({
                        label: item.name,
                        value: item.customerNo,
                        info: item
                    });
                });
                this.setState({assetPackageOptions: assetPackageOptions});
            } else {
                this.setState({assetPackageOptions: []});
                message.error(res.msg, 5);
            }
        });
    };
    assetPackageChange = (value, option) => {
        console.log(option);
    };
    getDetail = (record, tabType) => {
        let url = tabType === 'apply' ? `/${API.ApiPath}/v1/obligor/apply/detail` : `/${API.ApiPath}/v1/obligor/trans/apply/detail`;
        let params = {applyId: record.id};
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
                this.$ObligatoryRightEdit.init(type);
            });
        } else if (type === 'trans') {
            this.setState({showToggle: 3}, () => {
                this.$ObligatoryRightTransEdit.init(type);
            });
        } else {
            this.getDetail(record, tabType).then((detail) => {
                if (detail) {
                    if (tabType === 'apply') {
                        if(record.operationType === 'ADD' || record.operationType === 'UPDATE') {
                            this.setState({showToggle: 2}, () => {
                                this.$ObligatoryRightEdit.init(type, detail);
                            });
                        } else {
                            this.setState({showToggle: 6}, () => {
                                this.$DisposalEdit.init(type, detail);
                            });
                        }
                    } else if (tabType === 'transApply') {
                        this.setState({showToggle: 3}, () => {
                            this.$ObligatoryRightTransEdit.init(type, detail);
                        });
                    }
                }
            });
        }
    };
    openModal = (type, record, tabType) => {
        if (type === 'stop') {
            this.setState({
                showToggle: 4
            }, () => {
                this.$ApplyStop.init(record, {url: `/${API.ApiPath}/v1/obligor/apply/stop`, method: 'GET'});
            });
        } else if (type === 'detail') {
            this.getDetail(record, tabType).then((detail) => {
                if (detail) {
                    this.setState({
                        showToggle: 5,
                        rowData: detail
                    });
                }
            });
        }
    };
    delete = (record, tabType) => {
        let url = tabType === 'apply' ? `/${API.ApiPath}/v1/obligor/apply/delete` : `/${API.ApiPath}/v1/obligor/trans/apply/delete`;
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
                                    {
                                        item.key === '3' ?
                                            <ObligatoryRightList onRef={ref => this.$ObligatoryRightList = ref}
                                                                 showType="list"
                                                                 goBack={this.props.goBack}/> :
                                            <div>
                                                <Card bordered={false} className="common_cardStyle noHover">
                                                    <Form layout="inline" ref={this[`queryFormRef${item.key}`]}
                                                          name="query"
                                                          initialValues={{
                                                              searchName: '',
                                                              assetsNo: '',
                                                              applyStatus: ''
                                                          }}>
                                                        <Row style={{width: '100%'}}>
                                                            <Form.Item name="searchName" label="名称">
                                                                <Input placeholder="请输入债权人名称/所在地名称查询"/>
                                                            </Form.Item>
                                                            <Form.Item label="所属资产包：" name="assetsNo">
                                                                <Select showSearch defaultActiveFirstOption={false}
                                                                        showArrow={false} filterOption={false}
                                                                        options={this.state.assetPackageOptions}
                                                                        onSearch={this.assetPackageSearch}
                                                                        onChange={this.assetPackageChange}
                                                                        notFoundContent={null}/>
                                                            </Form.Item>
                                                            {
                                                                item.key !== '3' &&
                                                                <Form.Item label="状态：" name="applyStatus">
                                                                    <Select options={this.state.applyStatusOptions}
                                                                            defaultValue=""/>
                                                                </Form.Item>
                                                            }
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
                                                                {
                                                                    ishasBtn(this.props.location.state, '转让') &&
                                                                    item.key === '2' &&
                                                                    <Button className={`goldBorderBtn`}
                                                                            onClick={() => this.edit('trans')}>转让</Button>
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
                                    }
                                </TabPane>
                            ))
                        }
                    </Tabs>
                </div>
                {
                    this.state.showToggle === 2 &&
                    <ObligatoryRightEdit onRef={ref => this.$ObligatoryRightEdit = ref}
                                         goBack={isQuery => {
                                             this.goBack(isQuery);
                                         }}/>
                }
                {
                    this.state.showToggle === 3 &&
                    <ObligatoryRightTransEdit onRef={ref => this.$ObligatoryRightTransEdit = ref}
                                              goBack={isQuery => {
                                                  this.goBack(isQuery);
                                              }}/>
                }
                {
                    this.state.showToggle === 4 &&
                    <ApplyStop onRef={ref => this.$ApplyStop = ref}
                               goBack={isQuery => {
                                   this.goBack(isQuery);
                               }}/>
                }
                {
                    this.state.showToggle === 5 &&
                    <ObligatoryRightDetail record={this.state.rowData}
                                           goBack={isQuery => {
                                               this.goBack(isQuery);
                                           }}/>
                }
                {
                    this.state.showToggle === 6 &&
                    <DisposalEdit onRef={ref => this.$DisposalEdit = ref}
                                  goBack={isQuery => {
                                      this.goBack(isQuery);
                                  }}/>
                }
            </div>
        );
    }
}

export default withRouter(ObligatoryRight);
