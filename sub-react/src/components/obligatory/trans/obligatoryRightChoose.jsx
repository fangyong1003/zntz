/* 单户债权转让-债权选择 */
import React, {Component} from 'react';
import {Button, Col, message, Pagination, Row, Spin, Table, Modal, Form, Input, Card} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {tableStyleFun, filterThousands} from '@public/';

class ObligatoryRightChoose extends Component {
    queryFormRef = React.createRef();
    state = {
        modalVisible: false,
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
            },
            {
                title: '状态',
                dataIndex: 'applyStatus',
                key: 'applyStatus'
            },
            {
                title: '操作',
                key: 'action',
                width: 80,
                fixed: 'right',
                render: (text, record, index) => {
                    return (
                        <Row>
                            {
                                (record.applyStatus === '2' && record.disposalStatus === '0') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.onSelectedChange(record, index)}>
                                    {record.isChoose ? '取消选择' : '选择'}
                                </Button>
                            }
                        </Row>
                    );
                }
            }
        ],
        dataList: [],
        loading: false,
        total: 0,
        pageSize: 10,
        pageNum: 1,
        selectedRows: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (obligorList) => {
        let selectedRows = {};
        obligorList.forEach(item => {
            selectedRows[item.id] = item;
        });
        this.setState({modalVisible: true, selectedRows: selectedRows || {}}, () => {
            this.getList();
        });
    };
    getList = () => {
        this.setState({loading: true});
        let params = Object.assign({
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize
        }, this.queryFormRef.current && this.queryFormRef.current.getFieldsValue());
        API.POST(`/${API.ApiPath}/v1/obligor/list`, params).then(res => {
            this.setState({loading: false});
            if (res.code === '000000') {
                let dataList = res.data ? res.data.list : [];
                dataList = this.getSelectedRows([...dataList]);
                this.setState({
                    dataList: dataList,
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
    pageChange = page => {
        this.setState({pageNum: page}, () => this.getList());
    };
    closeModal = () => {
        let obligorList = Object.values(this.state.selectedRows);
        obligorList = obligorList.filter(item => item.isChoose === true);
        this.props.callback(obligorList);
        this.setState({modalVisible: false, selectedRows: {}});
    };
    onSelectedChange = (record, index) => {
        let isChoose = !record.isChoose;
        let selectedRows = this.state.selectedRows;
        record.isChoose = isChoose;
        selectedRows[record.id] = record;
        let dataList = [...this.state.dataList];
        dataList[index].isChoose = isChoose;
        this.setState({selectedRows: selectedRows, dataList: dataList});
    };
    getSelectedRows = (dataList) => {
        Object.values(this.state.selectedRows).forEach(item => {
            for (let i = 0; i < dataList.length; i++) {
                if (item.id === dataList[i].id) {
                    dataList[i].isChoose = true;
                    break;
                }
            }
        });
        return dataList;
    };

    render() {
        return (
            <Modal title="选择债权" width={960} visible={this.state.modalVisible} onCancel={this.closeModal}
                   maskClosable={false} className="moDalF4bg"
                   footer={[
                       <Button className="goldBtn" onClick={this.closeModal}>完成</Button>
                   ]}>
                <Card bordered={false} className="common_cardStyle noHover">
                    <Form layout="inline" ref={this.queryFormRef} name="query"
                          initialValues={{searchName: ''}} style={{padding: '0'}}>
                        <Row style={{width: '100%'}}>
                            <Form.Item name="searchName" label="名称">
                                <Input placeholder="请输入债权名称"/>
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
                <Row style={{marginBottom: 20}}>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id + Date.now()} className="common_table"
                                   scroll={{x: 'max-content'}}
                                   rowClassName={(record, index) => tableStyleFun(index)}
                                   columns={this.state.defaultColumns}
                                   dataSource={this.state.dataList}
                                   pagination={false}
                                   title={() => `已选${Object.keys(this.state.selectedRows).length}户转让债权`}/>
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
            </Modal>
        );
    }
}

export default ObligatoryRightChoose;
