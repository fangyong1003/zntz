/* 项目申请-不良资产-查看-交易记录 */
import React, {Component} from 'react';
import '@/assets/css/public.scss';
import * as API from '@api/index';
import {filterThousands, dateTime} from '@public/';
import Big from "big.js";
import {message, Table} from "antd";

class TransBasic extends Component {
    state = {
        financeColumns: [
            {
                title: '序号',
                key: 'index',
                width: 70,
                render: (text, record, index) => {
                    return `${index + 1}`;
                }
            },
            {
                title: '用款日期',
                dataIndex: 'paymentTime',
                key: 'paymentTime',
                render: (text, record) => <div>{dateTime(record.paymentTime)}</div>
            },
            {
                title: '用款类别',
                dataIndex: 'typeStr',
                key: 'typeStr'
            },
            {
                title: '发起人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName'
            },
            {
                title: '用款金额（元）',
                dataIndex: 'amount',
                key: 'amount',
                render: (text, record) => <div>{filterThousands(record.amount)}</div>
            },
            {
                title: '付款方式',
                dataIndex: 'payType',
                key: 'payType'
            }
        ],
        financeDataList: [],
        repaymentColumns: [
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
        repaymentDataList: [],
        obligorRepaymentColumns: [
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
                title: '清收债务名称',
                dataIndex: 'obligorName',
                key: 'obligorName'
            },
            {
                title: '清收责任人',
                dataIndex: 'managerName',
                key: 'managerName'
            },
            {
                title: '回款方式',
                dataIndex: 'repayMethod',
                key: 'repayMethod'
            }
        ],
        obligorRepaymentDataList: []
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        let {projectBaseDTO = {}, projectRepaymentZgDetailsDTOS = []} = record;
        this.getFinanceDetail(projectBaseDTO);
        if (this.getAllotment(projectBaseDTO.typeDetail)) {
            this.setState({repaymentDataList: projectRepaymentZgDetailsDTOS});
        } else {
            let projectDetails = this.getProjectBase(record) || {};
            this.getObligorRepayment(projectDetails);
        }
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
    getFinanceDetail = (record) => {//用款记录
        API.POST(`/${API.ApiPath}/v1/finance/expense/related/list`, {
            relatedType: 'PROJECT',
            relatedInfoNo: record.projectNo,
            enablePaging: false,
            pageNum: 0,
            pageSize: 100
        }).then(res => {
            if (res.code === '000000') {
                let dataList = (res.data || {}).list || [];
                let financeDataList = [];
                dataList.forEach(item => {
                    (item.detailList || []).forEach(detail => {
                        financeDataList.push({
                            id: item.id,
                            paymentTime: item.paymentTime,
                            typeStr: item.typeStr,
                            applyOperatorName: item.applyOperatorName,
                            payType: item.payType,
                            amount: detail.amount
                        });
                    });
                });
                this.setState({financeDataList: financeDataList});
            } else {
                this.setState({financeDataList: []});
            }
        });
    };
    getObligorRepayment = (record) => {
        API.GET(`/${API.ApiPath}/v1/obligor/repay/record/assets`, {assetsNo: record.assetsNo}).then(res => {
            this.setState({loading: false});
            if (res.code === '000000') {
                this.setState({obligorRepaymentDataList: res.data ? res.data : []});
            } else {
                message.error(res.msg);
                this.setState({obligorRepaymentDataList: []});
            }
        });
    };
    getAllotment = (typeDetail) => {
        return typeDetail === 'ALLOTMENT_BUYBACK' || typeDetail === 'ALLOTMENT_REAL_RIGHT' || typeDetail === 'ALLOTMENT_MANAGEMENT' || typeDetail === 'ALLOTMENT_OTHER';
    };
    getProjectBase = (record) => {
        let projectBaseDTO = record.projectBaseDTO || {};
        if (this.getAllotment(projectBaseDTO.typeDetail)) {
            return record.projectAllotmentDetailsDTO;
        } else if (projectBaseDTO.typeDetail === 'PA_ACQUISITION') {
            return record.projectAcquisitionDetailsDTO;
        } else if (projectBaseDTO.typeDetail === 'PA_SUBORDINATED_BOND') {
            return record.projectSecuritiesAcquisitionDetailsDTO;
        } else if (projectBaseDTO.typeDetail === 'PA_ADMINISTRATION' || projectBaseDTO.typeDetail === 'PA_PASSAGEWAY') {
            return record.projectManageDetailsDTO;
        }
    };

    render() {
        let record = this.props.details || {};
        let projectBaseDTO = record.projectBaseDTO || {};
        let repaymentSummary = (currentData) => {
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
        let obligorSummary = (currentData) => {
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
                    <Table.Summary.Cell index={5}/>
                    <Table.Summary.Cell index={6}/>
                    <Table.Summary.Cell index={7}/>
                </Table.Summary.Row>
            );
        };

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>用款记录</p>
                <Table rowKey={e => e.id} className="common_table common_table_border"
                       scroll={{x: 'max-content'}}
                       columns={this.state.financeColumns}
                       dataSource={this.state.financeDataList}
                       pagination={false} bordered/>
                {
                    this.getAllotment(projectBaseDTO.typeDetail) ?
                        <div>
                            <p className="fullScreenTitle" style={{margin: '20px 0'}}>实还记录</p>
                            <Table rowKey={e => e.id || Math.random()} className="common_table common_table_border"
                                   scroll={{x: 'max-content'}}
                                   columns={this.state.repaymentColumns}
                                   dataSource={this.state.repaymentDataList}
                                   pagination={false} bordered
                                   summary={repaymentSummary}/>
                        </div> :
                        <div>
                            <p className="fullScreenTitle" style={{margin: '20px 0'}}>回款记录</p>
                            <Table rowKey={e => e.id || Math.random()} className="common_table common_table_border"
                                   scroll={{x: 'max-content'}}
                                   columns={this.state.obligorRepaymentColumns}
                                   dataSource={this.state.obligorRepaymentDataList}
                                   pagination={false} bordered
                                   summary={obligorSummary}/>
                        </div>
                }
            </div>
        );
    }
}

export default TransBasic;
