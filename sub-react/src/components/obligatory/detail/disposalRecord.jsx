/* 单户债权管理-查看-处置记录 */
import React, {Component} from 'react';
import {Button, Col, message, Modal, Pagination, Row, Spin, Table} from 'antd';
import * as API from '@/api/index';
import '@/assets/css/public.scss';
import {filterThousands} from '@public/';
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx';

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
                                    onClick={() => this.openModal(record.processId)}>查看</Button>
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
    openModal = (processId) => {
        if(processId) {
            this.setState({isModalVisible: true}, () => {
                this.$WorkFlowRd.getList(processId);
            });
        } else {
            message.info('该条处置记录不存在审批流程')
        }
    };
    closeModal = () => {
        this.setState({isModalVisible: false});
    };

    render() {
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
                {
                    this.props.showType !== 'assetPackage' &&
                    <div className="FuscreenFooter">
                        <Button className="goldBtn" onClick={() => this.props.goBack()}>关闭</Button>
                    </div>
                }
                <Modal title="审批记录" width={960} visible={this.state.isModalVisible}
                       onCancel={this.closeModal} className="moDalF4bg"
                       footer={[<Button className="goldBtn" onClick={this.closeModal}
                                        maskClosable={false}>关闭</Button>]}>
                    <WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/>
                </Modal>
            </div>
        );
    }
}

export default DisposalRecord;
