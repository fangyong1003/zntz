/* 资产列表-工作简报查看 */
import React, {Component} from 'react';
import {Button, Col, message, Pagination, Row, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {tableStyleFun, filterQueryString, dateTime} from '@public/';

class WorkReportsList extends Component {
    state = {
        defaultColumns: [
            {
                title: '提交人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName'
            },
            {
                title: '提交部门',
                dataIndex: 'applyOperatorDeptName',
                key: 'applyOperatorDeptName'
            },
            {
                title: '提交日期',
                dataIndex: 'applyTime',
                key: 'applyTime',
                render: (text, record) => dateTime(record.applyTime)
            },
            {
                title: '所属资产包',
                dataIndex: 'assetsName',
                key: 'assetsName'
            },
            {
                title: '工作简报',
                dataIndex: 'workFile',
                key: 'workFile',
                render: (text, record) => {
                    return (
                        record.workFile && (record.workFile.split(',').map((it, i) =>
                            <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                               href={it}>{filterQueryString(it)}</a>))
                    );
                }
            },
            {
                title: '备注',
                dataIndex: 'remark',
                key: 'remark'
            },
            {
                title: '更新日期',
                dataIndex: 'updateTime',
                key: 'updateTime',
                render: (text, record) => dateTime(record.updateTime)
            }
        ],
        dataList: [],
        loading: false,
        total: 0,
        pageSize: 10,
        pageNum: 1
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = () => {
        this.getList();
    };
    getList = () => {
        this.setState({loading: true});
        let params = {
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize,
            operationType: 'BRIEFING',
            searchName: this.props.record.assetsName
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

    render() {
        return (
            <div>
                <Row style={{padding: '20px 0'}}>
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
                                    current={this.state.pageNum} total={this.state.total}
                                    pageSize={this.state.pageSize} showSizeChanger={false}
                                    onChange={this.pageChange}/>
                    </Col>
                </Row>
            </div>
        );
    }
}

export default WorkReportsList;
