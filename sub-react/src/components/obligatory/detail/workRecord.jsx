/* 单户债权管理-查看-工作日志 */
import React, {Component} from 'react';
import {Button, Col, message, Pagination, Row, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import WorkLogDetail from "@/components/worklog/workLogDetail";
import {dateTime} from '@public/';

class WorkRecord extends Component {
    state = {
        defaultColumns: [
            {
                title: '债务人名称',
                dataIndex: 'obligorName',
                key: 'obligorName'
            },
            {
                title: '更新人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName'
            },
            {
                title: '更新日期',
                dataIndex: 'updateTime',
                key: 'updateTime',
                render: (text, record) => dateTime(record.updateTime)
            },
            {
                title: '备注',
                dataIndex: 'remark',
                key: 'remark'
            },
            {
                title: '操作',
                key: 'action',
                width: 80,
                fixed: 'right',
                render: (text, record) => {
                    return (
                        <Row>
                            <Button type="link" className="goldLink" size="small"
                                    onClick={() => this.openModal(record)}>查看</Button>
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
        showToggle: 1, //1-列表，2-查看
        rowData: {}
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (rowData) => {
        this.setState({rowData: rowData || {}}, () => {
            this.getList();
        });
    };
    getList = () => {
        this.setState({loading: true});
        let rowData = this.state.rowData.obligorApplyWrapper || this.state.rowData.obligorWrapper || this.state.rowData || {};
        let obligorNo = rowData.obligorNo;
        let params = {
            obligorNo: obligorNo,
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize
        };
        API.POST(`/${API.ApiPath}/v1/work/log/list`, params).then(res => {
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
    openModal = (record) => {
        this.getDetail(record).then((detail) => {
            if (detail) {
                this.setState({
                    showToggle: 2,
                    rowData: detail
                }, () => {
                    this.$WorkLogDetail.init('obligatoryWorkDetail');
                });
            }
        });
    };
    goBack = () => {
        this.setState({showToggle: 1, pageNum: 1});
    };

    render() {
        return (
            <div>
                {
                    this.state.showToggle === 1 &&
                    <div>
                        <Row style={{padding: '20px 0'}}>
                            <Col span={24}>
                                <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                                    <Table rowKey={e => e.id} className="common_table common_table_border"
                                           scroll={{x: 'max-content'}}
                                           columns={this.state.defaultColumns}
                                           dataSource={this.state.dataList}
                                           pagination={false} bordered/>
                                </Spin>
                            </Col>
                        </Row>
                        <Row style={{textAlign: 'right', padding: '0 20px'}}>
                            <Col span={24}>
                                <Pagination showTotal={total => `共${total}条`} defaultCurrent={1}
                                            current={this.state.pageNum} total={this.state.total}
                                            pageSize={this.state.pageSize} showSizeChanger={false}
                                            onChange={this.pageChange} bordered/>
                            </Col>
                        </Row>
                        <div className="FuscreenFooter">
                            <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                        </div>
                    </div>
                }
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

export default WorkRecord;
