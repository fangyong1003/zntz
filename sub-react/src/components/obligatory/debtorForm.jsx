/* 单户债权管理-新增/编辑-债务人基本信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select, message} from 'antd';
import {MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";
import '@/assets/css/public.scss';
import styles from '@assets/css/apply.module.scss';

let {TextArea} = Input;

class DebtorForm extends Component {
    editFormRef = React.createRef();
    state = {
        companyTypeOptions: [//企业性质
            {label: '有限责任公司', value: '有限责任公司'},
            {label: '国有企业', value: '国有企业'},
            {label: '国企控股', value: '国企控股'},
            {label: '其他有限责任公司', value: '其他有限责任公司'},
            {label: '全民所有制', value: '全民所有制'},
            {label: '集体所有制', value: '集体所有制'},
            {label: '股份公司', value: '股份公司'},
            {label: '有限合伙', value: '有限合伙'},
            {label: '联营', value: '联营'},
            {label: '其他', value: '其他'}
        ],
        industryStatusOptions: [//企业工商状态
            {label: '存续', value: '存续'},
            {label: '在业', value: '在业'},
            {label: '吊销', value: '吊销'},
            {label: '注销', value: '注销'},
            {label: '迁入', value: '迁入'},
            {label: '迁出', value: '迁出'},
            {label: '停业', value: '停业'},
            {label: '清算', value: '清算'}
        ],
        warrantTypeOptions: [//担保方式
            {label: '保证', value: '保证'},
            {label: '抵押', value: '抵押'},
            {label: '质押', value: '质押'},
            {label: '留置', value: '留置'},
            {label: '定金', value: '定金'},
            {label: '信用', value: '信用'},
            {label: '其他', value: '其他'}
        ],
        isFlag: [
            {label: '是', value: '是'},
            {label: '否', value: '否'}
        ],
        assetsTypeOptions: [//资产类型
            {label: '普通住宅', value: '普通住宅'},
            {label: '商业及办公', value: '商业及办公'},
            {label: '商业用地', value: '商业用地'},
            {label: '工业用地', value: '工业用地'},
            {label: '综合用地', value: '综合用地'},
            {label: '设备', value: '设备'},
            {label: '其他', value: '其他'}
        ],
        showInvestment: false,
        showOtherAssets: false,
        investmentBasic: {
            index: '1',
            companyName: '',
            companyType: '',
            address: '',
            money: '',
            rate: '',
            remark: ''
        },
        investmentList: [{
            index: '1',
            companyName: '',
            companyType: '',
            address: '',
            money: '',
            rate: '',
            remark: ''
        }],
        otherAssetsBasic: {
            index: '1',
            assetType: '',
            address: '',
            ownerCustomerName: '',
            pledgeNo: '',
            area: '',
            remark: ''
        },
        otherAssetsList: [{
            index: '1',
            assetType: '',
            address: '',
            ownerCustomerName: '',
            pledgeNo: '',
            area: '',
            remark: ''
        }]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        if (record.investment === '是') {
            this.setState({
                investmentList: record.customerBankApplyWrappers || [this.state.investmentBasic]
            });
        }
        if (record.otherAssets === '是') {
            this.setState({
                otherAssetsList: record.customerBankApplyWrappers || [this.state.otherAssetsBasic]
            });
        }
        this.editFormRef.current.setFieldsValue(record);
    };
    getFormValue = () => {
        let values = this.editFormRef.current.getFieldsValue(true);
        if (values.investment === '是') {
            values.investmentList = this.state.investmentList;
        }
        if (values.otherAssets === '是') {
            values.otherAssetsList = this.state.otherAssetsList;
        }
        return values;
    };
    validatorNumber = (rule, value, callback) => {
        let reg = /^\d*(\.\d*)?$/;
        if (value === '' || value === undefined) {
            if (rule.required) {
                callback('不能为空');
            } else {
                callback();
            }
        } else if (reg.test(value)) {
            callback();
        } else {
            callback('仅支持数字格式');
        }
    };
    investmentChange = (value) => {
        this.setState({showInvestment: value === '是'});
        this.setState({
            investmentList: [this.state.investmentBasic]
        });
    };
    otherAssetsChange = (value) => {
        this.setState({showOtherAssets: value === '是'});
        this.setState({
            otherAssetsList: [this.state.otherAssetsBasic]
        });
    };
    setSelectedRow = (e, i, type, field) => {
        let item = this.state[`${type}`];
        item[i][field] = e.target.value;
        this.setState({[`${type}`]: item});
    };
    delSelectedRow = (i, type) => {
        let items = this.state[`${type}`];
        if (items.length !== 1) {
            items.splice(i, 1);
            this.setState({[`${type}`]: items});
        } else {
            message.error('至少保留一项');
        }
    };
    addTableRow = (i, type) => {
        let item = this.state[`${type}List`];
        item.push(this.state[`${type}Basic`]);
        this.setState({[`${type}List`]: item});
    };

    render() {
        let investmentList = [];
        this.state.investmentList.map((item, i) => investmentList.push(
            <tr key={i}>
                <td>{i}</td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.companyName}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investmentList', 'companyName')}/></td>
                <td><Select options={this.state.companyTypeOptions}
                            value={item.companyType}
                            style={{marginTop: '3px'}}
                            className={`${styles.noneBorder} bankIndos`}
                            placeholder="请选择"
                            onChange={(...arg) => this.setSelectedRow(...arg, i, 'investmentList', 'companyType')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.address}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investmentList', 'address')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.money}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investmentList', 'money')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.rate}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investmentList', 'rate')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.remark}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investmentList', 'remark')}/></td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delSelectedRow(i, 'investmentList')}/></span>
                    {i == 0 ?
                        <span style={{marginLeft: 10}}><PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                                           onClick={() => this.addTableRow(i, 'investment')}/></span> : ''}
                </td>
            </tr>
        ));

        let otherAssetsList = [];
        this.state.otherAssetsList.map((item, i) => otherAssetsList.push(
            <tr key={i}>
                <td>{i}</td>
                <td><Select options={this.state.assetsTypeOptions}
                            value={item.assetType}
                            style={{marginTop: '3px'}}
                            className={`${styles.noneBorder} bankIndos`}
                            placeholder="请选择"
                            onChange={(...arg) => this.setSelectedRow(...arg, i, 'otherAssetsList', 'assetType')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.address}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'otherAssetsList', 'address')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入"
                           value={item.ownerCustomerName}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'otherAssetsList', 'ownerCustomerName')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.pledgeNo}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'otherAssetsList', 'pledgeNo')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.area}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'otherAssetsList', 'area')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.remark}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'otherAssetsList', 'remark')}/></td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delSelectedRow(i, 'otherAssetsList')}/></span>
                    {i == 0 ?
                        <span style={{marginLeft: 10}}><PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                                           onClick={() => this.addTableRow(i, 'otherAssets')}/></span> : ''}
                </td>
            </tr>
        ));

        return (
            <div className="fullScreenModal">
                <p className="fullScreenTitle">债务人基本信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        {
                            this.state.modalType !== 'add' &&
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="债务人编号：" name="packageNo" rules={[{required: true, message: '不能为空'}]}>
                                    <Input placeholder="请输入" disabled/>
                                </Form.Item>
                            </Col>
                        }
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债务人名称：" name="packageName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="曾用名：" name="packageName">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="法人代表：" name="packageName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="法人代表联系方式：" name="packageName">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="企业性质：" name="companyType" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.companyTypeOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际控制人：" name="packageName">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际控制人联系方式：" name="packageName">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="企业工商状态：" name="industryStatus"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.industryStatusOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="注册地址：" name="packageName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际经营地址：" name="packageName">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="注册资金：" name="amount"
                                       rules={[{required: false, validator: this.validatorNumber}]}
                                       validateTrigger={['onChange']}>
                                <Input placeholder="请输入" suffix="元"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="担保方式：" name="warrantType" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.warrantTypeOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="是否对外投资：" name="investment" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.isFlag} onChange={this.investmentChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="有无其他资产：" name="otherAssets" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.isFlag} onChange={this.otherAssetsChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所在地：" name="packageName">
                                <Input placeholder="请输入,多个所在地用,分开"/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="备注：" name="remarks" className="textareaForm marginC">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}
                                          showCount/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {
                    this.state.showInvestment &&
                    <div>
                        <p className="fullScreenTitle">对外投资信息</p>
                        <table className={styles.tableStyle}>
                            <tbody>
                            <tr className={styles.titleLine}>
                                <td className={styles.leftBord}>序号</td>
                                <td className={styles.leftBord}>企业名称</td>
                                <td className={styles.leftBord}>企业性质</td>
                                <td className={styles.leftBord}>注册地址</td>
                                <td className={styles.leftBord}>注册资金</td>
                                <td className={styles.leftBord}>投资比例（%）</td>
                                <td className={styles.leftBord}>备注</td>
                                <td>操作</td>
                            </tr>
                            {investmentList}
                            </tbody>
                        </table>
                    </div>
                }
                {
                    this.state.showOtherAssets &&
                    <div>
                        <p className="fullScreenTitle">主债务人其他资产信息</p>
                        <table className={styles.tableStyle}>
                            <tbody>
                            <tr className={styles.titleLine}>
                                <td className={styles.leftBord}>序号</td>
                                <td className={styles.leftBord}>资产类型</td>
                                <td className={styles.leftBord}>资产位置</td>
                                <td className={styles.leftBord}>所有权人</td>
                                <td className={styles.leftBord}>权证号</td>
                                <td className={styles.leftBord}>面积（平方米）</td>
                                <td className={styles.leftBord}>备注</td>
                                <td>操作</td>
                            </tr>
                            {otherAssetsList}
                            </tbody>
                        </table>
                    </div>
                }
            </div>
        );
    }
}

export default DebtorForm;
