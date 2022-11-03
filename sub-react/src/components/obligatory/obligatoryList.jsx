/* 债权列表 */
import React, {Component} from 'react';
import {Button, Card, Col, Form, Input, message, Pagination, Row, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterThousands} from '@public/';

class ObligatoryList extends Component {
    queryFormRef = React.createRef();
    state = {
        defaultColumns: [
            {
                title: '债务人名称',
                dataIndex: 'packageNo',
                key: 'packageNo'
            },
            {
                title: '所属资产包',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '所在地',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '企业工商状态',
                dataIndex: 'businessType',
                key: 'businessType'
            },
            {
                title: '担保方式',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '司法状态',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '时效时间（天）',
                dataIndex: 'applyOperatorId',
                key: 'applyOperatorId',
                sorter: true,
                showSorterTooltip: false
            },
            {
                title: '处置状态',
                dataIndex: 'packageName',
                key: 'packageName'
            },
            {
                title: '债权本金（元）',
                dataIndex: 'amount',
                key: 'amount',
                render: (text, record) => <div>{filterThousands(record.amount)}</div>
            },
            {
                title: '本息合计（元）',
                dataIndex: 'investmentAmount',
                key: 'investmentAmount',
                render: (text, record) => <div>{filterThousands(record.investmentAmount)}</div>
            },
            {
                title: '剩余本金（元）',
                dataIndex: 'investmentAmount',
                key: 'investmentAmount',
                render: (text, record) => <div>{filterThousands(record.investmentAmount)}</div>
            },
            {
                title: '剩余本息合计（元）',
                dataIndex: 'investmentAmount',
                key: 'investmentAmount',
                render: (text, record) => <div>{filterThousands(record.investmentAmount)}</div>
            },
            {
                title: '最新估值（元）',
                dataIndex: 'investmentAmount',
                key: 'investmentAmount',
                render: (text, record) => <div>{filterThousands(record.investmentAmount)}</div>
            },
            {
                title: '更新日期',
                dataIndex: 'establishTime',
                key: 'establishTime'
            }
        ],
        columns: [],
        dataList: [],
        loading: false,
        total: 0,
        pageSize: 10,
        pageNum: 1,
        showToggle: 1, //1-列表，2-自营处置，3-信息变更，4-查看
        record: {},
        rowData: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        this.setState({record:record})
        this.initColumns();
        this.getList();
    };
    initColumns = () => {
        let listColumns = [...this.state.defaultColumns, ...[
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
                                ishasBtn(this.props.location.state, '自营处置') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('dispose', record)}>自营处置</Button>
                            }
                            {
                                ishasBtn(this.props.location.state, '信息变更') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.openModal('change', record)}>信息变更</Button>
                            }
                        </Row>
                    );
                }
            }]];
        let detailColumns = [...this.state.defaultColumns, ...[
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
        let columns = [];
        if (this.props.showType === 'detail') {
            columns = detailColumns;
        } else {
            columns = listColumns;
        }
        this.setState({columns: columns});
    };
    getList = (sortOrder) => {
        this.setState({loading: true});
        let params = Object.assign({
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            order: sortOrder || 'ascend'
        }, this.queryFormRef.current && this.queryFormRef.current.getFieldsValue());
        API.POST(`/${API.ApiPath}/v1/project/list`, params).then(res => {
            this.setState({loading: false});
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
        this.queryFormRef.current.resetFields();
        this.setState({
            pageNum: 1
        }, () => this.getList());
    };
    pageChange = page => {
        this.setState({pageNum: page}, () => this.getList());
    };
    openModal = (type, record) => {
        if (type === 'dispose') {
            this.setState({
                showToggle: 2,
                rowData: record
            });
        } else if (type === 'change') {
            this.setState({
                showToggle: 3,
                rowData: record
            });
        } else if (type === 'detail') {
            this.setState({
                showToggle: 4,
                rowData: record
            });
        }
    };
    tableChange = (pagination, filters, sorter) => {
        this.getList(sorter.order);
    };
    goBack = () => {
        if(this.state.showToggle !== 4) {
            this.props.goBack();
        } else {
            this.setState({showToggle:1})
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
                                      initialValues={{customerName: '', creditName: ''}}
                                      onFinish={this.search}>
                                    <Row style={{width: '100%'}}>
                                        <Form.Item name="customerName" label="名称:">
                                            <Input placeholder="请输入债权人名称/所在地名称查询"/>
                                        </Form.Item>
                                        <Form.Item name="creditName" label="授信业务名称:">
                                            <Input placeholder="请输入"/>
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
                    this.state.showToggle === 4 &&
                    <div>单户债权信息查看</div>
                }
                <div className="FuscreenFooter">
                    <Button className="goldBtn" onClick={this.goBack}>关闭</Button>
                </div>
            </div>
        );
    }
}

export default ObligatoryList;
