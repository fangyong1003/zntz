/* 担保品管理-查看-担保人信息 */
import React, {Component} from "react";
import {filterThousands} from '@public/';
import '@/assets/css/public.scss';
import {Button, Col, Row, Spin, Table} from "antd";
import GuaranteeDetailModal from "@/components/warrant/detail/guaranteeDetailModal";

class GuaranteeDetail extends Component {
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
                title: '担保人名称',
                dataIndex: 'name',
                key: 'name'
            },
            {
                title: '法人代表',
                dataIndex: 'legalName',
                key: 'legalName'
            },
            {
                title: '法人联系方式',
                dataIndex: 'legalPhone',
                key: 'legalPhone'
            },
            {
                title: '注册地址',
                dataIndex: 'companyAddress',
                key: 'companyAddress'
            },
            {
                title: '实际控制人',
                dataIndex: 'actualName',
                key: 'actualName'
            },
            {
                title: '实际控制人联系方式',
                dataIndex: 'actualPhone',
                key: 'actualPhone'
            },
            {
                title: '企业性质',
                dataIndex: 'companyNature',
                key: 'companyNature'
            },
            {
                title: '企业工商状态',
                dataIndex: 'companyStatus',
                key: 'companyStatus'
            },
            {
                title: '企业注册号/身份证号',
                dataIndex: 'idNo',
                key: 'idNo'
            },
            {
                title: '担保方式',
                dataIndex: 'warrantMethod',
                key: 'warrantMethod'
            },
            {
                title: '最高担保额（元）',
                dataIndex: 'maxAmount',
                key: 'maxAmount',
                render: (text, record) => <div>{filterThousands(record.maxAmount)}</div>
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
        this.$GuaranteeDetailModal.openModal(record);
    };

    render() {
        let record = this.props.record || {};

        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>担保人信息</p>
                <Row>
                    <Col span={24}>
                        <Spin spinning={false} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id} className="common_table common_table_border"
                                   scroll={{x: 'max-content'}}
                                   columns={this.state.defaultColumns}
                                   dataSource={record.guaranteeList || []}
                                   pagination={false} bordered/>
                        </Spin>
                    </Col>
                </Row>

                <GuaranteeDetailModal onRef={ref => this.$GuaranteeDetailModal = ref}/>
            </div>
        );
    }
}

export default GuaranteeDetail;
