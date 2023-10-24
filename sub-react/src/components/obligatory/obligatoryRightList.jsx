/* 债权列表 */
import React, {Component} from 'react';
import {Button, Card, Col, Form, Input, message, Pagination, Row, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun, filterThousands} from '@public/';
import DisposalEdit from "@/components/obligatory/disposalEdit";
import ObligatoryRightEdit from "@/components/obligatory/obligatoryRightEdit";
import ObligatoryRightDetail from "@/components/obligatory/detail/obligatoryRightDetail";
import DisposalDetail from '@/components/obligatory/disposal/detail/disposalDetail';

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
                dataIndex: 'judicialStatus',
                key: 'judicialStatus'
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
        showToggle: 1, //1-列表，2-自营处置，3-信息变更，4-申请查看，5-自营处置查看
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
        if (this.props.showType !== 'assetPackage') {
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
                                    ishasBtn(authLocation.state, '自营处置') && record.applyStatus !== '1' && record.disposalStatus === '0' &&
                                    <Button type="link" className="goldLink" size="small"
                                            onClick={() => this.openModal('disposal', record)}>自营处置</Button>
                                }
                                {
                                    ishasBtn(authLocation.state, '信息变更') && record.applyStatus !== '1' && record.disposalStatus !== '2' &&record.disposalStatus !== '1'&&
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
        if (this.props.showType === 'assetPackage') {
            params.assetsNo = this.props.record.assetsNo;
        }
        API.POST(`/${API.ApiPath}/v1/obligor/list`, params).then(res => {
            this.setState({loading: false});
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
                message.error(res.msg);
            }
        });
    };
    getProjectByAssets = (record) => {
        return API.GET(`/${API.ApiPath}/v1/project/get/by/assets`, {assetsNo: record.assetsNo}).then((res) => {
            if (res.code === '000000') {
                if (res.data) {
                    let typeDetail = res.data.typeDetail;
                    if (typeDetail === 'ALLOTMENT_BUYBACK' || typeDetail === 'ALLOTMENT_REAL_RIGHT' || typeDetail === 'ALLOTMENT_MANAGEMENT' || typeDetail === 'ALLOTMENT_OTHER') {
                        message.error('该项目为配资项目，请到项目申请中处置');
                    } else {
                        return true;
                    }
                }
            } else {
                message.error('该债权未有匹配项目，请查看该项目是否申请通过');
            }
        });
    };
    openModal = async (type, record) => {
        if (type === 'disposal') {
            if (record.disposalStatus === '2') {
                //处置状态为“销账”，不可进行自营处置操作
                message.info('该债权已处置完成，不可操作');
                return;
            }
            let project = await this.getProjectByAssets(record);
            if (!project) {
                return;
            }
        }
        this.getDetail(record).then((detail) => {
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
                    this.props.showDetail(record, detail);
                    // let obligorApplyWrapper = detail.obligorApplyWrapper || detail.obligorWrapper || {};
                    // if (obligorApplyWrapper.operationType === 'ADD' || obligorApplyWrapper.operationType === 'UPDATE') {
                    //     this.props.showDetail(record, detail);
                    // } else {
                    //     this.setState({showToggle: 5, rowData: detail}, () => {
                    //         this.$DisposalDetail.init(record);
                    //     });
                    // }
                }
            }
        });
    };
    tableChange = (pagination, filters, sorter) => {
        this.getList(sorter.order === 'descend' ? 1 : sorter.order === 'ascend' ? 2 : null);
    };
    goBack = (isQuery) => {
        if (this.state.showToggle === 1) {
            this.props.goBack();
        } else {
            this.setState({showToggle: 1, pageNum: 1}, () => {
                if (isQuery) {
                    this.getList();
                }
            });
        }
    };

    render() {
        let tableStyle = this.props.showType === 'assetPackage' ? {padding: '20px 0'} : {
            marginBottom: 20,
            padding: '0 20px'
        };
        return (
            <div>
                {
                    this.state.showToggle === 1 &&
                    <div>
                        {
                            this.props.showType !== 'assetPackage' &&
                            <Card bordered={false} className="common_cardStyle noHover">
                                <Form layout="inline" ref={this.queryFormRef} name="query"
                                      initialValues={{searchName: ''}}>
                                    <Row style={{width: '100%'}}>
                                        <Form.Item name="searchName" label="名称">
                                            <Input placeholder="请输入资产包/债务人/所在地名称查询"/>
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
                {/*{*/}
                {/*    this.state.showToggle === 4 &&*/}
                {/*    <ObligatoryRightDetail onRef={ref => this.$ObligatoryRightDetail = ref}*/}
                {/*                           record={this.state.rowData}*/}
                {/*                           showType={this.props.showType}*/}
                {/*                           goBack={isQuery => {*/}
                {/*                               this.goBack(isQuery);*/}
                {/*                           }}/>*/}
                {/*}*/}
                {
                    this.state.showToggle === 5 &&
                    <DisposalDetail onRef={ref => this.$DisposalDetail = ref}
                                    record={this.state.rowData}
                                    goBack={isQuery => {
                                        this.goBack(isQuery);
                                    }}/>
                }
                {
                    this.props.showType !== 'obligatory' &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={() => this.goBack()}>关闭</Button>
                    </div>
                }
            </div>
        );
    }
}

export default ObligatoryRightList;
