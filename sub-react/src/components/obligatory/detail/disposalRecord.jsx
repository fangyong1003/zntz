/* 单户债权管理-查看-处置记录 */
import React, {Component} from 'react';
import {Button, Col, message, Modal, Pagination, Row, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx';
import ObligatoryRightDetailBasic from "@/components/obligatory/detail/obligatoryRightDetailBasic";
import DisposalRepayDetail from "@/components/obligatory/disposal/detail/disposalRepayDetail";
import DisposalLiquidateDetail from "@/components/obligatory/disposal/detail/disposaLiquidateDetail";
import DisposalWriteOffDetail from "@/components/obligatory/disposal/detail/disposalWriteOffDetail";
import TransDetail from "@/components/obligatory/trans/detail/transDetail";
class DisposalRecord extends Component {
    state = {
        defaultColumns: [
            {
                title: '处置资产包',
                dataIndex: 'assetsName',
                key: 'assetsName'
            },
            {
                title: '债务人名称',
                dataIndex: 'obligorName',
                key: 'obligorName'
            },
            {
                title: '处置类型',
                dataIndex: 'operationTypeStr',
                key: 'operationTypeStr'
            },
            {
                title: '处置金额（元）',
                dataIndex: 'disposalAmount',
                key: 'disposalAmount',
                render: (text, record) => <div>{filterThousands(record.disposalAmount)}</div>
            },
            {
                title: '主办人',
                dataIndex: 'applyOperatorName',
                key: 'applyOperatorName'
            },
            {
                title: '申请时间',
                dataIndex: 'applyTime',
                key: 'applyTime'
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
        rowData: {},
        record:{},
        detail:{},
        isModalVisible: false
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
        let rowData = this.state.rowData.obligorApplyWrapper || this.state.rowData.obligorWrapper || this.state.rowData || {};
        let obligorNo = rowData.obligorNo;
        this.setState({loading: true});
        let params = {
            obligorNo: obligorNo,
            pageNum: this.state.pageNum || 1,
            pageSize: this.state.pageSize
        };
        API.POST(`/${API.ApiPath}/v1/obligor/disposal/record`, params).then(res => {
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
    openModal = (obj) => {
        if(obj.processId) {
            this.setState({isModalVisible: true}, () => {
                this.$WorkFlowRd.getList(obj.processId);
            });
        } else {
            message.info('该条处置记录不存在审批流程')
        }

        this.getDetail(obj).then((detail) => {
            this.setState({record:obj})
            if (detail) {
                // OBLIGOR_
                if (obj.operationType === 'ADD' || obj.operationType === 'UPDATE' || obj.operationType === 'REPAY_CONFIRM' || obj.operationType === 'SINGLE_LIQUIDATE' || obj.operationType === 'WRITE_OFF') {
                    //资产包新建/信息变更、单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
                    this.setState({detail: detail});
                } else if (obj.operationType === 'TRANS') {//单户债权转让
                    this.$TransDetail.init(detail);
                }
            }
        });

    };
    getDetail = (record) => {
        let url = '';
        let params = {applyId: record.id};
         if (record.operationType === 'ADD' || record.operationType === 'UPDATE' || record.operationType === 'REPAY_CONFIRM' || record.operationType === 'SINGLE_LIQUIDATE' || record.operationType === 'WRITE_OFF') {
            //单户债权新建/修改、单户债权回款确认、单户债权单户清收、单户债权销账
            url = `/${API.ApiPath}/v1/obligor/apply/detail`;
        } else if (record.operationType === 'TRANS') {//单户债权转让
            url = `/${API.ApiPath}/v1/obligor/trans/apply/detail`;
        }
        return API.GET(url, params).then((res) => {
            if (res.code === '000000') {
                return res.data;
            } else {
                message.error(res.msg);
            }
        });
    };
    closeModal = () => {
        this.setState({isModalVisible: false});
    };

    render() {
        let record = this.state.record || {};
        let detail = this.state.detail || {};
        return (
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
                                    onChange={this.pageChange}/>
                    </Col>
                </Row>
                <div className="FuscreenFooter">
                    <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                </div>
                <Modal title="审批记录" width={960} visible={this.state.isModalVisible}
                       onCancel={this.closeModal} className="moDalF4bg"
                       footer={[<Button className="goldBtn" onClick={this.closeModal}
                                        maskClosable={false}>关闭</Button>]}>
                      <div style={{background:'#fff',padding:'20px'}}>
                        {/*单户债权新建/修改*/
                            (record.operationType === 'ADD' || record.operationType === 'UPDATE') &&
                            <ObligatoryRightDetailBasic record={detail}/>
                        }                       
                        {/*单户债权回款确认*/
                            record.operationType === 'REPAY_CONFIRM' &&
                            <DisposalRepayDetail record={detail}/>
                        }
                        {/*单户债权单户清收*/
                            record.operationType === 'SINGLE_LIQUIDATE' &&
                            <DisposalLiquidateDetail record={detail}/>
                        }
                        {/*单户债权销账*/
                            record.operationType === 'WRITE_OFF' &&
                            <DisposalWriteOffDetail record={detail}/>
                        }
                        {/*单户债权转让*/
                            record.operationType === 'TRANS' &&
                            <TransDetail onRef={ref => this.$TransDetail = ref} showType="approval"/>
                        }
                        </div>
                    <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                </Modal>
            </div>
        );
    }
}

export default DisposalRecord;
