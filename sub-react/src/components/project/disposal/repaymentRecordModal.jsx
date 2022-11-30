/* 项目申请-不良资产-实还记录 */
import React, {Component} from 'react';
import {Button, Col, Modal, Row, Table} from 'antd';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import Big from "big.js";

class RepaymentRecordModal extends Component {
    state = {
        defaultColumns: [
            {
                title: '期数',
                dataIndex: 'planPeriod',
                key: 'planPeriod'
            },
            {
                title: '还款方式',
                dataIndex: 'repaymentMethod',
                key: 'repaymentMethod'
            },
            {
                title: '实还时间',
                dataIndex: 'repayTime',
                key: 'repayTime'
            },
            {
                title: '实还总额（元）',
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                render: (text, record) => <div>{filterThousands(this.calAmount(record, 'total'))}</div>
            },
            {
                title: '实还本金（元）',
                dataIndex: 'principal',
                key: 'principal',
                render: (text, record) => <div>{filterThousands(record.principal)}</div>
            },
            {
                title: '实还利息（元）',
                dataIndex: 'interest',
                key: 'interest',
                render: (text, record) => <div>{filterThousands(record.interest)}</div>
            },
            {
                title: '实还服务费（元）',
                dataIndex: 'managementAmount',
                key: 'managementAmount',
                render: (text, record) => <div>{filterThousands(record.managementAmount)}</div>
            },
            {
                title: '打款金额（元）',
                dataIndex: 'repayTotalAmount',
                key: 'repayTotalAmount',
                render: (text, record) => <div>{filterThousands(record.repayTotalAmount)}</div>
            },
            {
                title: '剩余金额（元）',
                dataIndex: 'remainAmount',
                key: 'remainAmount',
                render: (text, record) => <div>{filterThousands(this.calAmount(record, 'remain'))}</div>
            },
            {
                title: '备注',
                dataIndex: 'remark',
                key: 'remark'
            }
        ],
        dataList: [],
        modalVisible: false
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    openModal = (repaymentDataList) => {
        this.setState({modalVisible: true, dataList: repaymentDataList});
    };
    closeModal = () => {
        this.setState({modalVisible: false, dataList: []});
    };
    calAmount = (record, type) => {
        //实还总额 = 还款本金 + 还款利息 + 还款服务费
        let totalAmount = new Big(record.principal || 0).plus(new Big(record.interest || 0)).plus(new Big(record.managementAmount || 0)).toFixed(2);
        if (type === 'total') {
            return totalAmount;
        } else if (type === 'remain') {
            //剩余金额 = 打款金额 - 实还总额
            return new Big(record.repayTotalAmount || 0).minus(new Big(totalAmount || 0)).toFixed(2);
        }
    };

    render() {
        let summary = (currentData) => {
            let totalRealAmount = 0;
            let totalRealPrincipal = 0;
            let totalRealInterest = 0;
            let totalManagementAmount = 0;
            currentData.forEach(({principal, interest, managementAmount}) => {
                let totalAmount = this.calAmount({principal, interest, managementAmount}, 'total');
                totalRealAmount = new Big(totalRealAmount).plus(new Big(totalAmount || 0)).toFixed(2);
                totalRealPrincipal = new Big(totalRealPrincipal).plus(new Big(principal || 0)).toFixed(2);
                totalRealInterest = new Big(totalRealInterest).plus(new Big(interest || 0)).toFixed(2);
                totalManagementAmount = new Big(totalManagementAmount).plus(new Big(managementAmount || 0)).toFixed(2);
            });
            return (
                <Table.Summary.Row>
                    <Table.Summary.Cell index={0} colSpan={3}>合计</Table.Summary.Cell>
                    <Table.Summary.Cell index={2}>
                        {filterThousands(totalRealAmount)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3}>
                        {filterThousands(totalRealPrincipal)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4}>
                        {filterThousands(totalRealInterest)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5}>
                        {filterThousands(totalManagementAmount)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={6}/>
                    <Table.Summary.Cell index={7}/>
                    <Table.Summary.Cell index={8}/>
                </Table.Summary.Row>
            );
        };

        return (
            <Modal title="实还记录" width={960} visible={this.state.modalVisible} onCancel={this.closeModal}
                   maskClosable={false} className="moDalF4bg"
                   footer={[
                       <Button className="goldBtn" onClick={this.closeModal}>关闭</Button>
                   ]}>
                <Row>
                    <Col span={24}>
                        <Table rowKey={e => e.id || Math.random()} className="common_table common_table_border"
                               scroll={{x: 'max-content'}}
                               columns={this.state.defaultColumns}
                               dataSource={this.state.dataList}
                               pagination={false} bordered
                               summary={summary}/>
                    </Col>
                </Row>
            </Modal>
        );
    }
}

export default RepaymentRecordModal;
