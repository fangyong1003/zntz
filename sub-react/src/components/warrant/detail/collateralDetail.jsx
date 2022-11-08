/* 担保品管理-查看-抵质押信息 */
import React, {Component} from "react";
import {filterThousands} from '@public/';
import '@/assets/css/public.scss';
import {Button, Col, Row, Spin, Table} from "antd";
import CollateralDetailModal from "@/components/warrant/detail/collateralDetailModal";

class CollateralDetail extends Component {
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
                title: '所有权人名称',
                dataIndex: 'ownerName',
                key: 'ownerName'
            },
            {
                title: '资产编号',
                dataIndex: 'collateralNo',
                key: 'collateralNo'
            },
            {
                title: '抵押物地址',
                dataIndex: 'address',
                key: 'address'
            },
            {
                title: '抵押物类型',
                dataIndex: 'type',
                key: 'type'
            },
            {
                title: '抵押物性质',
                dataIndex: 'nature',
                key: 'nature'
            },
            {
                title: '权证号',
                dataIndex: 'certificateNo',
                key: 'certificateNo'
            },
            {
                title: '面积（㎡）',
                dataIndex: 'area',
                key: 'area'
            },
            {
                title: '抵押顺位',
                dataIndex: 'seqCodeStr',
                key: 'seqCodeStr'
            },
            {
                title: '最高抵押额（元）',
                dataIndex: 'maxAmount',
                key: 'maxAmount',
                render: (text, record) => <div>{filterThousands(record.maxAmount)}</div>
            },
            {
                title: '最新估值（元）',
                dataIndex: 'newAmount',
                key: 'newAmount',
                render: (text, record) => <div>{filterThousands(record.newAmount)}</div>
            },
            {
                title: '处置价值（元）',
                dataIndex: 'disposalAmount',
                key: 'disposalAmount',
                render: (text, record) => <div>{filterThousands(record.disposalAmount)}</div>
            },
            {
                title: '备注',
                dataIndex: 'remark',
                key: 'remark'
            },
            {
                title: '操作',
                key: 'action',
                width: 100,
                fixed: 'right',
                render: (text, record) => {
                    return (
                        <Row>
                            <Button type="link" className="goldLink" size="small"
                                    onClick={() => this.openModal('detail', record)}>查看</Button>
                        </Row>
                    );
                }
            }
        ]
    };
    openModal = (type, record) => {
        this.$CollateralDetailModal.openModal(record);
    };

    render() {
        let record = this.props.record || {};
        let mainApplyWrapper = record.mainApplyWrapper || {};

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>抵质押信息</p>
                <Row style={{lineHeight: '20px', margin: '20px'}}>
                    <Col span={12}>
                        <Col span={12}>最新估值合计（元）</Col>
                        <Col span={12}>{filterThousands(mainApplyWrapper.totalNewAmount)}</Col>
                    </Col>
                    <Col span={12}>
                        <Col span={12}>处置价值合计（元）</Col>
                        <Col span={12}>{filterThousands(mainApplyWrapper.totalDisposalAmount)}</Col>
                    </Col>
                </Row>
                <Row>
                    <Col span={24}>
                        <Spin spinning={false} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id} className="common_table common_table_border"
                                   scroll={{x: 'max-content'}}
                                   columns={this.state.defaultColumns}
                                   dataSource={record.collateralList || []}
                                   pagination={false} bordered/>
                        </Spin>
                    </Col>
                </Row>
                <CollateralDetailModal onRef={ref => this.$CollateralDetailModal = ref}/>
            </div>
        );
    }
}

export default CollateralDetail;
