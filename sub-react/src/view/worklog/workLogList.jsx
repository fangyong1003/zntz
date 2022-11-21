/*日志列表*/
import React, {Component} from 'react';
import {Row, Col, Table, Spin, Button, Form, Input, Pagination, Card, message} from 'antd';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import {tableStyleFun} from '@public/';
import * as API from '@api/index';
import '@assets/css/public.scss';
import WorkLogDetail from "@/components/worklog/workLogDetail";

class WorkLogList extends Component {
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
                title: '备注',
                dataIndex: 'remark',
                key: 'remark'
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
                        </Row>
                    );
                }
            }
        ],
        loading: false,
        dataList: [],
        total: 0,
        pageSize: 10,
        pageNum: 1,
        showToggle: 1, //1-列表，2-查看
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
        API.POST(`/${API.ApiPath}/v1/work/log/list`, params).then(res => {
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
        let url = `/${API.ApiPath}/v1/work/log/detail`;
        let params = {id: record.id};
        return API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        });
    };
    openModal = (type, record) => {
        if (type === 'detail') {
            this.getDetail(record).then((detail) => {
                if (detail) {
                    this.setState({
                        showToggle: 2,
                        rowData: detail
                    }, () => {
                        this.$WorkLogDetail.init('workDetail');
                    });
                }
            });
        }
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
                              initialValues={{searchName: ''}}>
                            <Row style={{width: '100%'}}>
                                <Form.Item name="searchName" label="名称">
                                    <Input placeholder="请输入资产包/债务人/更新人名称"/>
                                </Form.Item>
                                <Col>
                                    <Button className={`goldBtn`} onClick={() => this.getList()}>查询</Button>
                                    <Button className={`defaultBtn`} onClick={() => this.resets()}>重置</Button>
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

export default withRouter(WorkLogList);
