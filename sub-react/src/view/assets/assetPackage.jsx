/*资产包管理*/
import React, {Component} from 'react';
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, Tabs, message, Popconfirm, Select} from 'antd';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterThousands} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import AssetPackageEdit from "@/components/assets/assetPackageEdit";
import AssetPackageDetail from "@/components/assets/assetPackageDetail";
import ApplyStop from "@/components/common/applyStop";

const {TabPane} = Tabs;

class AssetPackage extends Component {
    queryFormRef1 = React.createRef();
    queryFormRef2 = React.createRef();
    state = {
        tabPaneArray: [
            {key: '1', tabName: '申请列表', columnName: 'applyColumns'},
            {key: '2', tabName: '资产列表', columnName: 'recordColumns'}
        ],
        getListUrl: {
            '1': `/${API.ApiPath}/v1/project/list`,
            '2': `/${API.ApiPath}/v1/project/list`
        },
        tabsActiveKey: '1',
        defaultColumns: [
            {
                title: '资产包编号',
                dataIndex: 'packageNo',
                key: 'packageNo'
            },
            {
                title: '资产包名称',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '主要所在地',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '业务类型',
                dataIndex: 'businessType',
                key: 'businessType'
            },
            {
                title: '户数（户）',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '前手名称',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '收购方式',
                dataIndex: 'purchasesType',
                key: 'purchasesType'
            },
            {
                title: '收购金额（元）',
                dataIndex: 'amount',
                key: 'amount',
                render: (text, record) => <div>{filterThousands(record.amount)}</div>
            },
            {
                title: '我司投资金额（元）',
                dataIndex: 'investmentAmount',
                key: 'investmentAmount',
                render: (text, record) => <div>{filterThousands(record.investmentAmount)}</div>
            },
            {
                title: '投资比例',
                dataIndex: 'ratio',
                key: 'ratio'
            },
            {
                title: '收购日期',
                dataIndex: 'establishTime',
                key: 'establishTime'
            }
        ],
        applyColumns: [],
        recordColumns: [],
        businessTypeOptions: [//业务类型
            {label: '全部', value: ''},
            {label: '配资业务', value: '配资业务'},
            {label: '自营业务', value: '自营业务'}
        ],
        purchasesTypeOptions: [//收购方式
            {label: '全部', value: ''},
            {label: '协议转让', value: '协议转让'},
            {label: '竞拍', value: '竞拍'},
            {label: '其他', value: '其他'}
        ],
        statusOptions: [//状态
            {label: '全部', value: ''},
            {label: '草稿', value: '0'},
            {label: '审批中', value: '1'},
            {label: '退回', value: '99'},
            {label: '不通过', value: '3'},
            {label: '通过', value: '2'}
        ],
        loading: false,
        dataList: [],
        total: 0,
        pageSize: 10,
        pageNum1: 1,
        pageNum2: 1,
        showToggle: 1, //1-列表，2-编辑，3-查看，4-终止
        rowData: {}
    };

    componentDidMount() {
        this.initColumns();
        this.getList('1');
    }

    initColumns = () => {
        let applyColumns = [...this.state.defaultColumns, ...[
            {
                title: '类型',
                dataIndex: 'typeStr',
                key: 'typeStr'
            },
            {
                title: '状态',
                dataIndex: 'statusStr',
                key: 'statusStr'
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
                                        onClick={() => this.openModal('detail', record)}>查看</Button>
                            }
                            {
                                //草稿、退回、不通过
                                ishasBtn(this.props.location.state, '编辑') && (record.status === '0' || record.status === '3' || record.status === '99') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.edit('edit', record)}>编辑</Button>
                            }
                            {
                                //退回
                                ishasBtn(this.props.location.state, '终止') && record.status === '99' &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('stop', record)}>终止</Button>
                            }
                            {
                                //草稿、不通过
                                ishasBtn(this.props.location.state, '删除') &&
                                <Col>
                                    <Popconfirm
                                        title="请确认是否删除！"
                                        onConfirm={() => this.delete(record)}
                                        okText="确 定"
                                        cancelText="取 消">
                                        {(record.status === '0' || record.status === '3') &&
                                        <Button type="link" className="goldLink" size="small">删除</Button>}
                                    </Popconfirm>
                                </Col>
                            }
                        </Row>
                    );
                }
            }]];
        let recordColumns = [...this.state.defaultColumns, ...[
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
                                ishasBtn(this.props.location.state, '信息变更') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.edit('change', record)}>信息变更</Button>
                            }
                        </Row>
                    );
                }
            }]];
        this.setState({
            applyColumns: applyColumns,
            recordColumns: recordColumns
        });
    };
    onTabsChange = (activeKey) => {
        this[`queryFormRef${activeKey}`].current.resetFields();
        this.setState({
            tabsActiveKey: activeKey,
            dataList: [],
            total: 0,
            [`pageNum${activeKey}`]: 1
        }, () => {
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

            //todo
            res.data.list = [{
                packageNo: '1111',
                packageName: '资产包测试',
                businessType: '配资业务',
                purchasesType: '协议转让',
                amount: '100000',
                investmentAmount: '20000',
                ratio: '20',
                establishTime: '2022-11-02',
                status: '3',
                statusStr: '不通过',
                amountUnit: '元',
                investmentAmountUnit: '万元'
            },
                {
                    packageNo: '1111',
                    packageName: '资产包测试',
                    businessType: '自营业务',
                    purchasesType: '竞拍',
                    amount: '200000',
                    investmentAmount: '20000',
                    ratio: '10',
                    // establishTime: '2022-11-01',
                    status: '99',
                    statusStr: '退回',
                    amountUnit: '元',
                    investmentAmountUnit: '万元'
                }];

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
        this.setState({
            [`pageNum${this.state.tabsActiveKey}`]: 1
        }, () => this.getList(this.state.tabsActiveKey));
    };
    search = () => {
        this.setState({
            [`pageNum${this.state.tabsActiveKey}`]: 1
        }, () => this.getList(this.state.tabsActiveKey));
    };
    pageChange = page => {
        this.setState({
            [`pageNum${this.state.tabsActiveKey}`]: page
        }, () => this.getList(this.state.tabsActiveKey));
    };
    getDetail = (record) => {
        return API.GET(`/${API.ApiPath}/v1/loan/apply/view`, {id: record.id}).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg, 5);
            }
        });
    };
    edit = (type, record) => {
        if (type === 'add') {
            this.setState({showToggle: 2}, () => {
                this.$AssetPackageEdit.init(type);
            });
        } else {
            //todo
            let detail = record;
            // this.getDetail(record).then((detail) => {
            //     if (detail) {
            this.setState({showToggle: 2}, () => {
                this.$AssetPackageEdit.init(type, detail);
            });
            //     }
            // });
        }
    };
    openModal = (type, record) => {
        if (type === 'stop') {
            this.setState({
                showToggle: 4
            }, () => {
                this.$ApplyStop.init(record, {url: `/${API.ApiPath}/customer/approval/stop`, method: 'GET'});
            });
        } else if (type === 'detail') {
            this.setState({
                showToggle: 3,
                rowData: record
            });
        }
    };
    delete = (record) => {
        API.GET(`/${API.ApiPath}/v1/customer/apply/delete`, {id: record.id}).then((res) => {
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
                                <TabPane tab={item.tabName} key={item.key}>
                                    {
                                        <div>
                                            <Card bordered={false} className="common_cardStyle noHover">
                                                <Form layout="inline" ref={this[`queryFormRef${item.key}`]} name="query"
                                                      initialValues={{customerName: '', creditName: ''}}
                                                      onFinish={this.search}>
                                                    <Row style={{width: '100%'}}>
                                                        <Form.Item name="packageNo" label="名称">
                                                            <Input placeholder="请输入资产包编号/资产包/前手名称"/>
                                                        </Form.Item>
                                                        <Form.Item label="业务类型：" name="businessType">
                                                            <Select options={this.state.businessTypeOptions}
                                                                    defaultValue=""/>
                                                        </Form.Item>
                                                        <Form.Item label="收购方式：" name="purchasesType">
                                                            <Select options={this.state.purchasesTypeOptions}
                                                                    defaultValue=""/>
                                                        </Form.Item>
                                                        {
                                                            item.key === '1' &&
                                                            <Form.Item label="状态：" name="status">
                                                                <Select options={this.state.statusOptions}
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
                                        </div>
                                    }
                                </TabPane>
                            ))
                        }
                    </Tabs>
                </div>
                {
                    this.state.showToggle === 2 &&
                    <AssetPackageEdit onRef={ref => this.$AssetPackageEdit = ref}
                                      goBack={isQuery => {
                                          this.goBack(isQuery);
                                      }}/>
                }
                {
                    this.state.showToggle === 3 &&
                    <AssetPackageDetail record={this.state.rowData}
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
            </div>
        );
    }
}

export default withRouter(AssetPackage);
