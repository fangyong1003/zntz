/* 单户债权管理-新增/编辑-债务人基本信息 */
import React, {Component} from 'react';
import {Form, Row, Col, Input, Select, message} from 'antd';
import {MinusCircleOutlined, PlusCircleOutlined} from "@ant-design/icons";
import '@/assets/css/public.scss';
import styles from '@assets/css/apply.module.scss';

let {TextArea} = Input;

class ObligorForm extends Component {
    editFormRef = React.createRef();
    state = {
        companyNatureOptions: [//企业性质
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
        companyStatusOptions: [//企业工商状态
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
            {label: 'ENSURE', value: '保证'},
            {label: 'MORTGAGE', value: '抵押'},
            {label: 'PLEDGE', value: '质押'},
            {label: 'LIEN', value: '留置'},
            {label: 'DEPOSIT', value: '定金'},
            {label: 'CREDIT', value: '信用'},
            {label: 'OTHER', value: '其他'}
        ],
        isFlag: [
            {label: '是', value: '1'},
            {label: '否', value: '0'}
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
        showInvestTag: false,
        investApplyBasic: {
            companyName: '',
            companyNature: '',
            companyAddress: '',
            registerAmount: '',
            investProportion: '',
            remark: ''
        },
        investApplyList: [{
            companyName: '',
            companyNature: '',
            companyAddress: '',
            registerAmount: '',
            investProportion: '',
            remark: ''
        }],
        showOtherAssetsTag: false,
        assetsApplyBasic: {
            assetsType: '',
            assetsAddress: '',
            ownerName: '',
            certificateNo: '',
            areaNum: '',
            remark: ''
        },
        assetsApplyList: [{
            assetsType: '',
            assetsAddress: '',
            ownerName: '',
            certificateNo: '',
            areaNum: '',
            remark: ''
        }]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    init = (record) => {
        let obligorApplyWrapper = record.obligorApplyWrapper || {};
        let investApplyList = record.investApplyList || [];
        let assetsApplyList = record.assetsApplyList || [];
        if (obligorApplyWrapper.investTag === '1') {
            this.setState({investApplyList: investApplyList});
        }
        if (obligorApplyWrapper.otherAssetsTag === '1') {
            this.setState({assetsApplyList: assetsApplyList});
        }
        this.editFormRef.current.setFieldsValue(obligorApplyWrapper);
    };
    getFormValue = () => {
        let values = this.editFormRef.current.getFieldsValue(true);
        return {
            obligor: values,
            investApplyList: this.state.investApplyList,
            assetsApplyList: this.state.assetsApplyList
        };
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
    investTagChange = (value) => {
        this.setState({showInvestTag: value === '1', investApplyList: [this.state.investApplyBasic]});
    };
    otherAssetsTagChange = (value) => {
        this.setState({showOtherAssetsTag: value === '1', assetsApplyList: [this.state.assetsApplyBasic]});
    };
    setSelectedRow = (e, i, type, field) => {
        let item = this.state[`${type}`];
        item[i][field] = e.target ? e.target.value : e.value;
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
        let investApplyList = [];
        this.state.investApplyList.map((item, i) => investApplyList.push(
            <tr key={i}>
                <td>{i + 1}</td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.companyName}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investApplyList', 'companyName')}/>
                </td>
                <td><Select options={this.state.companyNatureOptions}
                            value={item.companyNature}
                            style={{marginTop: '3px'}}
                            className={`${styles.noneBorder} table-td-select`}
                            placeholder="请选择"
                            onChange={(value, option) => this.setSelectedRow(option, i, 'investApplyList', 'companyNature')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.companyAddress}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investApplyList', 'companyAddress')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.registerAmount}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investApplyList', 'registerAmount')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入"
                           value={item.investProportion}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investApplyList', 'investProportion')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.remark}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'investApplyList', 'remark')}/></td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delSelectedRow(i, 'investApplyList')}/></span>
                    {i == 0 ?
                        <span style={{marginLeft: 10}}><PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                                           onClick={() => this.addTableRow(i, 'investApply')}/></span> : ''}
                </td>
            </tr>
        ));

        let assetsApplyList = [];
        this.state.assetsApplyList.map((item, i) => assetsApplyList.push(
            <tr key={i}>
                <td>{i + 1}</td>
                <td><Select options={this.state.assetsTypeOptions}
                            value={item.assetsType}
                            style={{marginTop: '3px'}}
                            className={`${styles.noneBorder} table-td-select`}
                            placeholder="请选择"
                            onChange={(value, option) => this.setSelectedRow(option, i, 'assetsApplyList', 'assetsType')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.assetsAddress}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'assetsApplyList', 'assetsAddress')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入"
                           value={item.ownerName}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'assetsApplyList', 'ownerName')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.certificateNo}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'assetsApplyList', 'certificateNo')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.areaNum}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'assetsApplyList', 'areaNum')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入" value={item.remark}
                           onChange={(...arg) => this.setSelectedRow(...arg, i, 'assetsApplyList', 'remark')}/></td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delSelectedRow(i, 'assetsApplyList')}/></span>
                    {i == 0 ?
                        <span style={{marginLeft: 10}}><PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                                           onClick={() => this.addTableRow(i, 'assetsApply')}/></span> : ''}
                </td>
            </tr>
        ));

        return (
            <div>
                <p className="fullScreenTitle">债务人基本信息</p>
                <Form ref={this.editFormRef} labelWrap className="common_formStyle" labelCol={{flex: '140px'}}>
                    <Row>
                        {
                            this.props.modalType !== 'add' &&
                            <Col xl={{span: 8}} lg={{span: 12}}>
                                <Form.Item label="债务人编号：" name="obligorNo" rules={[{required: true, message: '不能为空'}]}>
                                    <Input placeholder="请输入" disabled/>
                                </Form.Item>
                            </Col>
                        }
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="债务人名称：" name="obligorName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="曾用名：" name="obligorBeforeName">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="法人代表：" name="legalName" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="法人代表联系方式：" name="legalPhone">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="企业性质：" name="companyNature" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.companyNatureOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际控制人：" name="actualName">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际控制人联系方式：" name="actualPhone">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="企业工商状态：" name="companyStatus"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.companyStatusOptions}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="注册地址：" name="companyAddress" rules={[{required: true, message: '不能为空'}]}>
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="实际经营地址：" name="companyRealAddress">
                                <Input placeholder="请输入"/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="注册资金：" name="companyRegisterCapital"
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
                            <Form.Item label="是否对外投资：" name="investTag" rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.isFlag} onChange={this.investTagChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="有无其他资产：" name="otherAssetsTag"
                                       rules={[{required: true, message: '不能为空'}]}>
                                <Select options={this.state.isFlag} onChange={this.otherAssetsTagChange}/>
                            </Form.Item>
                        </Col>
                        <Col xl={{span: 8}} lg={{span: 12}}>
                            <Form.Item label="所在地：" name="packageName">
                                <Input placeholder="请输入,多个所在地用,分开"/>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <Form.Item label="备注：" name="remarks" className="textareaForm">
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入" maxLength={1000}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
                {
                    this.state.showInvestTag &&
                    <div>
                        <p className="fullScreenTitle">对外投资信息</p>
                        <table className={styles.tableStyle}>
                            <tbody>
                            <tr className={styles.titleLine}>
                                <td className={styles.leftBord} style={{width: '70px'}}>序号</td>
                                <td className={styles.leftBord}>企业名称</td>
                                <td className={styles.leftBord}>企业性质</td>
                                <td className={styles.leftBord}>注册地址</td>
                                <td className={styles.leftBord}>注册资金</td>
                                <td className={styles.leftBord}>投资比例（%）</td>
                                <td className={styles.leftBord}>备注</td>
                                <td>操作</td>
                            </tr>
                            {investApplyList}
                            </tbody>
                        </table>
                    </div>
                }
                {
                    this.state.showOtherAssetsTag &&
                    <div>
                        <p className="fullScreenTitle">主债务人其他资产信息</p>
                        <table className={styles.tableStyle}>
                            <tbody>
                            <tr className={styles.titleLine}>
                                <td className={styles.leftBord} style={{width: '70px'}}>序号</td>
                                <td className={styles.leftBord}>资产类型</td>
                                <td className={styles.leftBord}>资产位置</td>
                                <td className={styles.leftBord}>所有权人</td>
                                <td className={styles.leftBord}>权证号</td>
                                <td className={styles.leftBord}>面积（平方米）</td>
                                <td className={styles.leftBord}>备注</td>
                                <td>操作</td>
                            </tr>
                            {assetsApplyList}
                            </tbody>
                        </table>
                    </div>
                }
            </div>
        );
    }
}

export default ObligorForm;
