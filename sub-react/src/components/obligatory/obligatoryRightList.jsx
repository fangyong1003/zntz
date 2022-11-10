/* 债权列表 */
import React, {Component} from 'react';
import {Button, Card, Col, Form, Input, message, Pagination, Row, Select, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterThousands} from '@public/';
import DisposalEdit from "@/components/obligatory/disposalEdit";
import ObligatoryRightEdit from "@/components/obligatory/obligatoryRightEdit";
import ObligatoryRightDetail from "@/components/obligatory/detail/obligatoryRightDetail";

class ObligatoryRightList extends Component {
    queryFormRef = React.createRef();
    state = {
        defaultColumns: [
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
                key: 'judicialStatusStr'
            },
            {
                title: '时效时间（天）',
                dataIndex: 'agingTime',
                key: 'agingTime',
                sorter: true,
                showSorterTooltip: false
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
                title: '更新日期',
                dataIndex: 'updateTime',
                key: 'updateTime'
            }
        ],
        columns: [],
        dataList: [],
        loading: false,
        total: 0,
        pageSize: 10,
        pageNum: 1,
        showToggle: 1, //1-列表，2-自营处置，3-信息变更，4-查看
        rowData: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (authLocation) => {
        this.setState({showToggle: 1});
        this.initColumns(authLocation);
        this.getList();
    };
    initColumns = (authLocation) => {
        let columns;
        if (this.props.showType !== 'detail') {
            columns = [...this.state.defaultColumns, ...[
                {
                    title: '操作',
                    key: 'action',
                    width: 210,
                    fixed: 'right',
                    render: (text, record) => {
                        return (
                            <Row>
                                {
                                    ishasBtn(authLocation.state, '查看') &&
                                    <Button type="link" className="goldLink" size="small"
                                            onClick={() => this.openModal('detail', record)}>查看</Button>
                                }
                                {
                                    ishasBtn(authLocation.state, '自营处置') &&
                                    <Button type="link" className="goldLink" size="small"
                                            onClick={() => this.openModal('disposal', record)}>自营处置</Button>
                                }
                                {
                                    ishasBtn(authLocation.state, '信息变更') &&
                                    <Button type="link" className="goldLink" size="small"
                                            onClick={() => this.openModal('update', record)}>信息变更</Button>
                                }
                            </Row>
                        );
                    }
                }]];
        } else {
            columns = [...this.state.defaultColumns, ...[
                {
                    title: '操作',
                    key: 'action',
                    width: 80,
                    fixed: 'right',
                    render: (text, record) => {
                        return (
                            <Row>
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('detail', record)}>查看</Button>
                            </Row>
                        );
                    }
                }]];
        }
        this.setState({columns: columns});
    };
    getList = (sortOrder) => {
        this.setState({loading: true});
        let params = Object.assign({
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            isSort: sortOrder || null
        }, this.queryFormRef.current && this.queryFormRef.current.getFieldsValue());
        API.POST(`/${API.ApiPath}/v1/obligor/list`, params).then(res => {
            this.setState({loading: false});
            if (res.code === '000000') {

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
                    applyStatus: '3',
                    applyStatusStr: '不通过',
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
                        applyStatus: '99',
                        applyStatusStr: '退回',
                        amountUnit: '元',
                        investmentAmountUnit: '万元'
                    }];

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
        this.queryFormRef.current.resetFields();
        this.setState({pageNum: 1}, () => this.getList());
    };
    pageChange = page => {
        this.setState({pageNum: page}, () => this.getList());
    };
    getDetail = (record) => {
        let url = `/${API.ApiPath}/v1/obligor/detail`;
        let params = {id: record.id};
        return API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg, 5);
            }
        });
    };
    openModal = (type, record) => {
        //todo
        let detail = record;
        // this.getDetail(record).then((detail) => {
        if (detail) {
            if (type === 'disposal') {
                this.setState({showToggle: 2}, () => {
                    this.$DisposalEdit.init('add', detail);
                });
            } else if (type === 'update') {
                this.setState({showToggle: 3}, () => {
                    this.$ObligatoryRightEdit.init(type, detail);
                });
            } else if (type === 'detail') {
                this.setState({
                    showToggle: 4,
                    rowData: detail
                });
            }
        }
        // });
    };
    tableChange = (pagination, filters, sorter) => {
        this.getList(sorter.order === 'descend' ? 1 : sorter.order === 'ascend' ? 2 : null);
    };
    goBack = () => {
        if (this.props.showType === 'detail') {
            this.props.goBack();
        } else {
            this.setState({showToggle: 1});
        }
    };

    render() {
        let tableStyle = this.props.showType === 'detail' ? {padding: '20px 0'} : {marginBottom: 20, padding: '0 20px'};
        return (
            <div>
                {
                    this.state.showToggle === 1 &&
                    <div>
                        {
                            this.props.showType !== 'detail' &&
                            <Card bordered={false} className="common_cardStyle noHover">
                                <Form layout="inline" ref={this.queryFormRef} name="query"
                                      initialValues={{searchName: '', assetsNo: ''}}>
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
                                        <Col>
                                            <Button className={`goldBtn`}
                                                    onClick={() => this.getList()}>查询</Button>
                                            <Button className={`defaultBtn`}
                                                    onClick={() => this.resets()}>重置</Button>
                                        </Col>
                                    </Row>
                                </Form>
                            </Card>
                        }
                        <Row style={tableStyle}>
                            <Col span={24}>
                                <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                    <Table rowKey={e => e.id} className="common_table"
                                           scroll={{x: 'max-content'}}
                                           rowClassName={(record, index) => tableStyleFun(index)}
                                           columns={this.state.columns}
                                           dataSource={this.state.dataList}
                                           pagination={false}
                                           onChange={this.tableChange}/>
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
                }
                {
                    this.state.showToggle === 2 &&
                    <DisposalEdit onRef={ref => this.$DisposalEdit = ref}
                                  goBack={isQuery => {
                                      this.goBack(isQuery);
                                  }}/>
                }
                {
                    this.state.showToggle === 3 &&
                    <ObligatoryRightEdit onRef={ref => this.$ObligatoryRightEdit = ref}
                                         goBack={isQuery => {
                                             this.goBack(isQuery);
                                         }}/>
                }
                {
                    this.state.showToggle === 4 &&
                    <ObligatoryRightDetail record={this.state.rowData}
                                           goBack={isQuery => {
                                               this.goBack(isQuery);
                                           }}/>
                }
                {
                    this.props.showType === 'detail' &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={this.goBack}>关闭</Button>
                    </div>
                }
            </div>
        );
    }
}

export default ObligatoryRightList;
