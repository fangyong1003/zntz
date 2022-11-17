/* 单户债权管理-自营处置-回款记录 */
import React, {Component} from 'react';
import {Button, Col, message, Modal, Row, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import Big from "big.js";

class RepayRecord extends Component {
    state = {
        defaultColumns: [
            {
                title: '序号',
                key: 'index',
                width: 70,
                render: (text, record, index) => {
                    return `${index + 1}`;
                }
            },
            {
                title: '回款日期',
                dataIndex: 'repayTime',
                key: 'repayTime'
            },
            {
                title: '回款本息和（元）',
                dataIndex: 'realPrincipalInterest',
                key: 'realPrincipalInterest',
                render: (text, record) => <div>{filterThousands(record.realPrincipalInterest)}</div>
            },
            {
                title: '回款本金（元）',
                dataIndex: 'realPrincipal',
                key: 'realPrincipal',
                render: (text, record) => <div>{filterThousands(record.realPrincipal)}</div>
            },
            {
                title: '回款利息（元）',
                dataIndex: 'realInterest',
                key: 'realInterest',
                render: (text, record) => <div>{filterThousands(record.realInterest)}</div>
            },
            {
                title: '清收责任人',
                dataIndex: 'managerName',
                key: 'managerName'
            }
        ],
        dataList: [],
        loading: false,
        rowData: {},
        modalVisible: false
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    getList = () => {
        this.setState({loading: true});
        let rowData = this.state.rowData.obligorApplyWrapper || this.state.rowData.obligorWrapper || this.state.rowData || {};
        let obligorNo = rowData.obligorNo;
        let params = {
            obligorNo: obligorNo
        };
        API.GET(`/${API.ApiPath}/v1/obligor/repay/record`, params).then(res => {
            this.setState({loading: false});
            if (res.code === '000000') {
                this.setState({
                    dataList: res.data ? res.data : []
                });
            } else {
                message.error(res.msg, 5);
                this.setState({
                    dataList: []
                });
            }
        });
    };
    openModal = (record) => {
        this.setState({modalVisible: true, rowData: record || {}}, () => {
            this.getList();
        });
    };
    closeModal = () => {
        this.setState({modalVisible: false});
    };

    render() {
        let summary = (currentData) => {
            let totalRealPrincipalInterest = 0;
            let totalRealPrincipal = 0;
            let totalRealInterest = 0;
            currentData.forEach(({realPrincipalInterest, realPrincipal, realInterest}) => {
                totalRealPrincipalInterest = new Big(totalRealPrincipalInterest).plus(new Big(realPrincipalInterest || 0)).toFixed(2);
                totalRealPrincipal = new Big(totalRealPrincipal).plus(new Big(realPrincipal || 0)).toFixed(2);
                totalRealInterest = new Big(totalRealInterest).plus(new Big(realInterest || 0)).toFixed(2);
            });
            return (
                <Table.Summary.Row>
                    <Table.Summary.Cell index={0} colSpan={2}>合计</Table.Summary.Cell>
                    <Table.Summary.Cell index={2}>
                        {filterThousands(totalRealPrincipalInterest)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3}>
                        {filterThousands(totalRealPrincipal)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4}>
                        {filterThousands(totalRealInterest)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5} />
                </Table.Summary.Row>
            );
        };

        return (
            <Modal title="回款记录" width={960} visible={this.state.modalVisible} onCancel={this.closeModal}
                   maskClosable={false} className="moDalF4bg"
                   footer={[
                       <Button className="goldBtn" onClick={this.closeModal}>关闭</Button>
                   ]}>
                <Row>
                    <Col span={24}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id} className="common_table common_table_border"
                                   scroll={{x: 'max-content'}}
                                   columns={this.state.defaultColumns}
                                   dataSource={this.state.dataList}
                                   pagination={false} bordered
                                   summary={summary}/>
                        </Spin>
                    </Col>
                </Row>
            </Modal>
        );
    }
}

export default RepayRecord;
