/* 项目申请-不良资产-查看-补充信息 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import * as API from '@api/index';
import {Col, Pagination, Row, Table} from "antd";
import {filterQueryString} from '@public/';

class SupplementBasic extends Component {
    state = {
        columns: [
            {
                title: '补充日期',
                dataIndex: 'updateTime',
                key: 'updateTime',
                width: 280
            },
            {
                title: '补充人',
                dataIndex: 'operatorName',
                key: 'operatorName'
            },
            {
                title: '补充说明',
                dataIndex: 'remark',
                key: 'remark'
            },
            {
                title: '补充附件',
                dataIndex: 'supplementReport',
                key: 'supplementReport',
                render: (text, record) => (
                    <div>
                        {record.supplementReport && (record.supplementReport.split(',').map((it, i) =>
                            <a key={i} target="_blank" style={{display: 'block'}} className="goldLink"
                               href={it}>{filterQueryString(it)}</a>))
                        }
                    </div>
                )
            }
        ],
        dataList: [],
        total: 0,
        pageSize: 10,
        pageNum: 1
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = () => {
        this.setState({dataList: [], total: 0, pageNum: 1}, () => {
            this.getList();
        });
    };
    getList = () => {
        API.POST(`/${API.ApiPath}/v1/project/details/supplement`, {
            projectNo: this.props.record.projectNo,
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize
        }).then(res => {
            if (res.code === '000000') {
                let data = res.data || {};
                this.setState({
                    dataList: data.list || [],
                    total: data.total || 0
                });
            } else {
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
                <Row style={{margin: '20px 0'}}>
                    <Col span={24}>
                        <Table rowKey={e => e.id} className="common_table common_table_border"
                               scroll={{x: 'max-content'}}
                               columns={this.state.columns}
                               dataSource={this.state.dataList}
                               pagination={false} bordered/>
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
            </div>
        );
    }
}

export default SupplementBasic;
