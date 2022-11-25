/* 担保品管理-担保人信息-编辑/查看 */
import React, {Component} from "react";
import {filterThousands} from '@/public';
import '@/assets/css/public.scss';
import {Button, Col, Input, Row, Spin, Table} from "antd";
import GuaranteeDetailModal from "@/components/warrant/detail/guaranteeDetailModal";
import GuaranteeFormModal from "@/components/warrant/guaranteeFormModal";
import {FormOutlined, MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";

let {TextArea} = Input;

class GuaranteeList extends Component {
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
                key: 'remark',
                render: (text, record) => <TextArea value={record.remark} readOnly bordered={false} autoSize
                                                    style={{paddingLeft: '0'}}/>
            }
        ],
        columns: [],
        dataList: [],
        modalType: '',
        editIndex: ''
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
        this.initColumns();
    }

    init = (rowData) => {
        this.initColumns();
        this.setState({dataList: rowData.guaranteeList || []});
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
            this.$GuaranteeFormModal.openModal(type);
        } else if (type === 'edit') {
            this.setState({modalType: type, editIndex: index});
            this.$GuaranteeFormModal.openModal(type, record);
        } else if (type === 'detail') {
            this.$GuaranteeDetailModal.openModal(record);
        }
    };
    addGuarantee = (item) => {
        let dataList = [...this.state.dataList];
        if (this.state.modalType === 'add') {
            dataList.push(item);
        } else {
            dataList[this.state.editIndex] = item;
        }
        this.setState({dataList: dataList});
    };
    delSelectedRow = (i) => {
        let dataList = [...this.state.dataList];
        if (dataList.length > 0) {
            dataList.splice(i, 1);
            this.setState({dataList: dataList});
        }
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>担保人信息</p>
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
                <GuaranteeFormModal onRef={ref => this.$GuaranteeFormModal = ref}
                                    addGuarantee={item => this.addGuarantee(item)}/>
                <GuaranteeDetailModal onRef={ref => this.$GuaranteeDetailModal = ref}/>
            </div>
        );
    }
}

export default GuaranteeList;
