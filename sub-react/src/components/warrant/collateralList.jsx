/* 担保品管理-抵质押信息-编辑/查看 */
import React, {Component} from "react";
import '@/assets/css/public.scss';
import {Button, Col, Form, Input, Row, Spin, Table} from "antd";
import {PlusCircleOutlined, FormOutlined, MinusCircleOutlined} from "@ant-design/icons";
import {filterThousands} from '@public/';
import CollateralDetailModal from "@/components/warrant/detail/collateralDetailModal";
import CollateralFormModal from "@/components/warrant/collateralFormModal";
import Big from "big.js";

let {TextArea} = Input;

class CollateralList extends Component {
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
                dataIndex: 'seqCode',
                key: 'seqCode'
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
                key: 'remark',
                render: (text, record) => <TextArea value={record.remark} readOnly bordered={false} autoSize
                                                    style={{paddingLeft: '0'}}/>
            }
        ],
        columns: [],
        dataList: [],
        totalNewAmount: '',
        totalDisposalAmount: '',
        modalType: '',
        editIndex: ''
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
        this.initColumns();
    }

    init = (rowData) => {
        this.initColumns();
        let warrantWrapper = rowData.mainApplyWrapper || rowData.warrantWrapper || {};
        this.setState({
            dataList: rowData.collateralList || [],
            totalNewAmount: warrantWrapper.totalNewAmount || 0,
            totalDisposalAmount: warrantWrapper.totalDisposalAmount || 0
        });
    };
    initColumns = () => {
        let columns;
        if (this.props.showType !== 'detail') {
            columns = [...this.state.defaultColumns, ...[
                {
                    title: () => {
                        return (<PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                    onClick={() => this.openModal('add')}/>);
                    },
                    align: 'center',
                    key: 'action',
                    width: 100,
                    fixed: 'right',
                    render: (text, record, index) => {
                        return (
                            <Row>
                                <FormOutlined style={{color: '#ba9152', fontSize: 20, paddingRight: '20px'}}
                                              onClick={() => this.openModal('edit', record, index)}/>
                                <MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                     onClick={() => this.delSelectedRow(index)}/>
                            </Row>
                        );
                    }
                }]];
        } else {
            columns = [...this.state.defaultColumns, ...[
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
                }]];
        }
        this.setState({columns: columns});
    };
    openModal = (type, record, index) => {
        if (type === 'add') {
            this.setState({modalType: type});
            this.$CollateralFormModal.openModal(type);
        } else if (type === 'edit') {
            this.setState({modalType: type, editIndex: index});
            this.$CollateralFormModal.openModal(type, record);
        } else if (type === 'detail') {
            this.$CollateralDetailModal.openModal(record);
        }
    };
    addCollateral = (item) => {
        let dataList = [...this.state.dataList];
        if (this.state.modalType === 'add') {
            dataList.push(item);
        } else {
            dataList[this.state.editIndex] = item;
        }
        this.setState({dataList: dataList}, () => {
            this.calAmount();
        });
    };
    delSelectedRow = (i) => {
        let dataList = [...this.state.dataList];
        if (dataList.length > 0) {
            dataList.splice(i, 1);
            this.setState({dataList: dataList}, () => {
                this.calAmount();
            });
        }
    };
    calAmount = () => {
        let totalNewAmount = 0, totalDisposalAmount = 0;
        this.state.dataList.forEach(item => {
            totalNewAmount = new Big(totalNewAmount).plus(new Big(item.newAmount));
            totalDisposalAmount = new Big(totalDisposalAmount).plus(new Big(item.disposalAmount));
        });
        this.setState({
            totalNewAmount: totalNewAmount || 0,
            totalDisposalAmount: totalDisposalAmount || 0
        });
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle"
                   style={this.props.showType === 'detail' ? {margin: '20px 0'} : {}}>抵质押信息</p>
                {
                    this.props.showType === 'detail' ?
                        <div style={{marginBottom: '20px'}}>
                            <table className="commonTable">
                                <tbody>
                                <tr>
                                    <td>最新估值合计（元）</td>
                                    <td>{filterThousands(this.state.totalNewAmount)}</td>
                                    <td>处置价值合计（元）</td>
                                    <td>{filterThousands(this.state.totalDisposalAmount)}</td>
                                </tr>
                                </tbody>
                            </table>
                        </div> :
                        <div>
                            <Form labelWrap className="common_formStyle" labelCol={{flex: '100px'}}>
                                <Row>
                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                        <Form.Item label="最新估值合计：">
                                            <Input suffix="元" value={filterThousands(this.state.totalNewAmount)}
                                                   disabled/>
                                        </Form.Item>
                                    </Col>
                                    <Col xl={{span: 8}} lg={{span: 12}}>
                                        <Form.Item label="处置价值合计：">
                                            <Input suffix="元" value={filterThousands(this.state.totalDisposalAmount)}
                                                   disabled/>
                                        </Form.Item>
                                    </Col>
                                </Row>
                            </Form>
                        </div>
                }
                <Row>
                    <Col span={24}>
                        <Spin spinning={false} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.id || Math.random()} className="common_table common_table_border"
                                   scroll={{x: 'max-content'}}
                                   columns={this.state.columns}
                                   dataSource={this.state.dataList}
                                   pagination={false} bordered/>
                        </Spin>
                    </Col>
                </Row>
                <CollateralFormModal onRef={ref => this.$CollateralFormModal = ref}
                                     addCollateral={item => this.addCollateral(item)}/>
                <CollateralDetailModal onRef={ref => this.$CollateralDetailModal = ref}/>
            </div>
        );
    }
}

export default CollateralList;
