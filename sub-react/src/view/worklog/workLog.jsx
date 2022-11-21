/*我的日志*/
import React, {Component} from 'react';
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, message, Popconfirm, Select} from 'antd';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import WorkLogDetail from "@/components/worklog/workLogDetail";
import ApplyStop from "@/components/common/applyStop";
import WorkLogEdit from "@/components/worklog/workLogEdit";

class WorkLog extends Component {
    queryFormRef = React.createRef();
    state = {
        defaultColumns: [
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
                title: '类型',
                dataIndex: 'operationTypeStr',
                key: 'operationTypeStr'
            },
            {
                title: '更新人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName'
            },
            {
                title: '更新日期',
                dataIndex: 'updateTime',
                key: 'updateTime'
            },
            {
                title: '备注',
                dataIndex: 'remark',
                key: 'remark'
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
                                        onClick={() => this.openModal('detail', record)}>查看</Button>
                            }
                            {
                                //草稿、退回、不通过
                                ishasBtn(this.props.location.state, '编辑') && (record.applyStatus === '0' || record.applyStatus === '3' || record.applyStatus === '99') &&
                                <Button type="link" className="goldLink" size="small"
                                        onClick={() => this.edit('edit', record)}>编辑</Button>
                            }
                            {
                                //退回
                                ishasBtn(this.props.location.state, '终止') && record.applyStatus === '99' &&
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
        applyStatusOptions: [//状态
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
        pageNum: 1,
        showToggle: 1, //1-列表，2-编辑，3-查看，4-终止
        rowData: {}
    };

    componentDidMount() {
        this.getList();
    }

    getList = () => {
        this.setState({
            loading: true
        });
        let params = Object.assign({
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize
        }, this.queryFormRef.current && this.queryFormRef.current.getFieldsValue());
        API.POST(`/${API.ApiPath}/v1/work/log/apply/list`, params).then(res => {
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
        this.queryFormRef.current.resetFields();
        this.setState({pageNum: 1}, () => this.getList());
    };
    pageChange = page => {
        this.setState({pageNum: page}, () => this.getList());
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
    edit = (type, record) => {
        if (type === 'add') {
            this.setState({showToggle: 2}, () => {
                this.$WorkLogEdit.init(type);
            });
        } else {
            this.getDetail(record).then((detail) => {
                if (detail) {
                    this.setState({showToggle: 2}, () => {
                        this.$WorkLogEdit.init(type, detail);
                    });
                }
            });
        }
    };
    openModal = (type, record) => {
        if (type === 'stop') {
            this.setState({
                showToggle: 4
            }, () => {
                this.$ApplyStop.init(record, {url: `/${API.ApiPath}/v1/work/log/approval/stop`, method: 'GET'});
            });
        } else if (type === 'detail') {
            this.getDetail(record).then((detail) => {
                if (detail) {
                    this.setState({
                        showToggle: 3,
                        rowData: detail
                    }, () => {
                        this.$WorkLogDetail.init('workDetail');
                    });
                }
            });
        }
    };
    delete = (record) => {
        API.GET(`/${API.ApiPath}/v1/work/log/apply/delete`, {applyId: record.id}).then((res) => {
            if (res.code === '000000') {
                message.success(res.msg);
                this.getList();
            } else {
                message.error(res.msg);
            }
        });
    };
    goBack = (isQuery) => {
        this.setState({showToggle: 1, pageNum: 1}, () => {
            if (isQuery) {
                this.getList();
            }
        });
    };

    render() {
        return (
            <div>
                <div style={{display: `${this.state.showToggle === 1 ? '' : 'none'}`}}>
                    <Card bordered={false} className="common_cardStyle noHover">
                        <Form layout="inline" ref={this.queryFormRef} name="query"
                              initialValues={{searchName: '', applyStatus: ''}}>
                            <Row style={{width: '100%'}}>
                                <Form.Item name="searchName" label="名称">
                                    <Input placeholder="请输入资产包/债务人/更新人名称"/>
                                </Form.Item>
                                <Form.Item label="状态：" name="applyStatus">
                                    <Select options={this.state.applyStatusOptions}
                                            defaultValue=""/>
                                </Form.Item>
                                <Col>
                                    <Button className={`goldBtn`}
                                            onClick={() => this.getList()}>查询</Button>
                                    <Button className={`defaultBtn`}
                                            onClick={() => this.resets()}>重置</Button>
                                </Col>
                                <Col style={{marginLeft: 'auto'}}>
                                    {
                                        ishasBtn(this.props.location.state, '新增') &&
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
                                       columns={this.state.defaultColumns}
                                       dataSource={this.state.dataList}
                                       pagination={false}/>
                            </Spin>
                        </Col>
                    </Row>
                    <Row style={{textAlign: 'right', padding: '0 20px'}}>
                        <Col span={24}>
                            <Pagination showTotal={total => `共${total}条`} defaultCurrent={1}
                                        current={this.state.pageNum}
                                        total={this.state.total}
                                        pageSize={this.state.pageSize} showSizeChanger={false}
                                        onChange={this.pageChange}/>
                        </Col>
                    </Row>
                </div>
                {
                    this.state.showToggle === 2 &&
                    <WorkLogEdit onRef={ref => this.$WorkLogEdit = ref}
                                      goBack={isQuery => {
                                          this.goBack(isQuery);
                                      }}/>
                }
                {
                    this.state.showToggle === 3 &&
                    <WorkLogDetail onRef={ref => this.$WorkLogDetail = ref}
                                        record={this.state.rowData}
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

export default withRouter(WorkLog);
