import React, {Component} from 'react';
import {Row, Upload, Col, Table, message, Card, Spin, Button, Popconfirm, Modal, Checkbox, Form, Input, Select, DatePicker} from 'antd';
import {PlusCircleOutlined, MinusCircleOutlined, UploadOutlined, CaretDownOutlined, CaretUpOutlined} from '@ant-design/icons';
import * as API from '../../api/index';
import styles from '@assets/css/apply.module.scss';
import '@assets/css/crmapply.scss';
import CrmShow from '@/components/crm/crmShow.jsx';
import {withRouter} from 'react-router-dom';
import {ishasBtn} from '@/utils/verifyBtn.jsx';
import WorkFlowRd from '@/components/workFlow/WorkFlowRecord.jsx';
import {filterQueryString, tableStyleFun, isChinese, authUrl} from '@public/';
import moment from "moment";

const {TextArea} = Input;

class Apply extends Component {
    formRef = React.createRef();
    formRef1 = React.createRef();
    formRef2 = React.createRef();
    state = {
        placeholder: "请输入客户名称进行搜索",
        processId: '',
        list: [
            {
                title: '客户编号',
                dataIndex: 'customerNo',
                key: 'customerNo',
                width: 180
            },
            {
                title: '客户名称',
                dataIndex: 'name',
                key: 'name',
                width: 150
            },
            {
                title: '证件类型',
                width: 120,
                render: (text, record) => (<div>{record.type == 'PERSON' ? '身份证号' : '营业执照'}</div>)
            },
            {
                title: '证件号',
                dataIndex: 'certNumber',
                key: 'certNumber',
                width: 180
            },
            {
                title: '客户类型',
                dataIndex: 'type',
                key: 'type',
                width: 120,
                render: (text, record) => (<div>{this.typeStr(record.type)}</div>)
            },
            {
                title: '联系人姓名',
                dataIndex: 'relatedName',
                key: 'relatedName',
                width: 120
            },
            {
                title: '联系人电话',
                dataIndex: 'relatedNumber',
                key: 'relatedNumber',
                width: 150
            },
            {
                title: '状态',
                dataIndex: 'status',
                key: 'status',
                width: 80,
                render: (text, record) => (<div>{this.statusStr(record.status)}</div>)
            },
            {
                title: '操作',
                key: 'action',
                width: 180,
                fixed: 'right',
                render: (text, record) => {
                    return (
                        <Row>
                            {ishasBtn(this.props.location.state, '编辑') ? <Col>
                                {
                                    record.status == '0' || record.status == '2' || record.status == '3' ?
                                        <a className={`${styles.btnSpace} goldLink`}
                                           onClick={() => this.editItem(record)}>编辑</a> : ''
                                }
                            </Col> : ''}
                            {
                                ishasBtn(this.props.location.state, '删除') ?
                                    <Col>
                                        <Popconfirm
                                            title="请确认是否删除该客户！"
                                            onConfirm={() => this.delt(record.customerNo)}
                                            okText="确 定"
                                            cancelText="取 消"
                                        >
                                            {record.status == '0' ?
                                                <a className={`${styles.btnSpace} goldLink`}>删除</a> : ''}
                                        </Popconfirm>
                                    </Col> : ''
                            }
                            {
                                (record.status == '0' && record.processTaskType != 'START_NODE') && ishasBtn(this.props.location.state, '终止') ?
                                    <Button type="link" className="goldLink" size="small"
                                            onClick={() => this.shutDown(record)}>终止</Button> : null
                            }
                            {ishasBtn(this.props.location.state, '查看') ? <Col>
                                {record.status != '0' ? <a className={`${styles.btnSpace} goldLink`}
                                                           onClick={() => this.show(record)}>查看</a> : ''}
                            </Col> : ''}
                        </Row>
                    );
                }
            }
        ],
        title: '新增',
        loading: false,
        flag: false,
        confirm: false,
        data: [],
        type1: '',
        searchName: '',
        page: 1,
        pageSize: 10,
        total: 1,
        disableds: false,
        nameList: [],
        bankOpList: [],
        rowData: {},
        typeOption: [
            {label: '全部', value: -1},
            {label: '草稿', value: 0},
            {label: '审批中', value: 1},
            {label: '启用', value: 2},
            {label: '失败', value: 3}
        ],
        bankList: [
            {
                bankNo: '',
                bankName: null,
                bankAccountNo: '',
                bankAccountName: ''
            }
        ],
        rdList: [],
        checkIn: {},
        isShow: 1, //1 显示列表 2显示操作 3显示修改记录
        isleagle: false,
        checkTag: '0',
        legalActualConsistent: '0',
        isModalVisible: false,
        type: 'PERSON',
        nature: 'INTERNAL',
        columns: {},
        accountName: '',
        fileList: [],
        fileList1: [],
        legal: {},
        actual: {},
        relate: {},
        idis: false,
        checkAgency: '0',
        lawyerList: [
            {
                name: '',
                phone: '',
                remark: ''
            }
        ]
    };

    componentWillMount() {
        this.getList();
    }

    async componentDidMount() {
        // if(this.getQueryStr()&&this.getQueryStr().visible=='show'&&this.getQueryStr().type==1){//客户申请
        //     await this.addItem(1);
        // }
        if (this.getQueryStr() && this.getQueryStr().visible == 'show' && this.getQueryStr().type == 2) {//客户性质变更
            await this.change();
        }
    }

    getQueryStr = () => {
        let str = this.props.location.search;
        if (str !== '' && str !== undefined) {
            let newUrl = JSON.parse("{" +
                str.replace("?", "\"")
                    .replace(new RegExp(/(&)/g), '\",\"')
                    .replace(new RegExp(/(=)/g), '\":\"')
                + "\"}");
            return newUrl;
        }
    };
    statusStr = (status) => {
        switch (status) {
            case '0':
                return '草稿';
                break;
            case '1':
                return '审批中';
                break;
            case '2':
                return '启用';
                break;
            case '3':
                return '失败';
                break;
        }
    };

    typeStr = (type) => {
        switch (type) {
            case 'PERSON':
                return '个人';
                break;
            case 'COMPANY':
                return '有限公司';
                break;
            case 'PARTNERSHIP':
                return '合伙企业';
                break;
            case 'INDIVIDUAL_BUSINESS':
                return '个体工商户';
                break;
        }
    };

    addItem = async (type) => {
        this.resetdatas();
        this.setState({
            isShow: 2,
            title: '新增客户',
            type: 'PERSON',
            nature: type == 1 ? 'INTERNAL' : 'EXTERNAL',
            idis: false
        });
        //设置默认个人
        this.formRef.current.resetFields();
        await this.formRef.current.setFieldsValue({
            type: 'PERSON'
        });
    };

    editItem = (record) => {
        this.resetdatas();
        this.formRef.current.resetFields();
        this.setState({
            isShow: 2,
            title: '编辑客户',
            type: record.type,
            idis: true
        });
        this.formRef.current.setFieldsValue({
            name: record.name,
            certNumber: record.certNumber,
            customerNo: record.customerNo,
            type: record.type,
            status: record.status
        });
        this.getDetail(record.customerNo, record.type);
        this.$WorkFlowRd1.getList(record.processId);
    };

    resetdatas() {
        this.setState({
            bankList: [
                {
                    bankNo: '',
                    bankName: null,
                    bankAccountNo: '',
                    bankAccountName: ''
                }
            ],
            columns: {},
            accountName: '',
            fileList: [],
            fileList1: [],
            legal: {},
            actual: {},
            checkAgency: '0',
            lawyerList: [
                {
                    name: '',
                    phone: '',
                    remark: ''
                }
            ]
        });
    }

    delt = (customerNo) => {
        API.GET('/znd/v1/customer/apply/delete', {customerNo: customerNo}).then((res) => {
            if (res.code === '000000') {
                message.success(res.msg);
                this.getList();
            } else {
                message.error(res.msg);
            }

        });
    };

    getDetail = async (customerNo, type) => {
        API.GET('/znd/v1/customer/apply/view', {customerNo: customerNo}).then((res) => {
            if (res.code === '000000') {
                let datas = res.data;
                console.log(datas);
                if (type == 'PERSON') {
                    //个人

                    for (var i in datas.recordViewWrappers) {
                        datas.recordViewWrappers[i].flag = false;
                    }

                    let fileNewArr = [];
                    let fileNewArr1 = [];
                    if (datas.certPath) {
                        (datas.certPath.split(',') || []).forEach(element => {
                            fileNewArr.push({
                                name: `身份证(${datas.name})`,
                                response: {
                                    data: {
                                        url: element
                                    }
                                }
                            });
                        });
                    }
                    if (datas.otherPath) {
                        (datas.otherPath.split(',') || []).forEach(element => {
                            fileNewArr1.push({
                                name: filterQueryString(element),
                                response: {
                                    data: {
                                        url: element
                                    }
                                }
                            });
                        });
                    }
                    this.formRef.current.setFieldsValue({
                        certPath: datas.certPath,
                        nature: datas.nature,
                        otherPath: datas.otherPath,
                        phoneNumber: datas.phoneNumber,
                        seatNumber: datas.seatNumber,
                        remark: datas.remark,
                        customerBankFormList: datas.customerBankApplyWrappers || []
                    });


                    this.setState({
                        bankList: datas.customerBankApplyWrappers || [{
                            bankNo: '',
                            bankName: null,
                            bankAccountNo: '',
                            bankAccountName: ''
                        }],
                        nature: datas.nature,
                        rdList: datas.recordViewWrappers || [],
                        checkTag: datas.checkTag || '0',
                        columns: datas,
                        accountName: datas.name,
                        fileList: fileNewArr,
                        fileList1: fileNewArr1
                    });
                } else {
                    //企业

                    for (var i in datas.recordViewWrappers) {
                        datas.recordViewWrappers[i].flag = false;
                    }

                    let fileNewArr = [];
                    let fileNewArr1 = [];
                    if (datas.certPath) {
                        (datas.certPath.split(',') || []).forEach(element => {
                            fileNewArr.push({
                                name: `营业执照(${datas.name})`,
                                response: {
                                    data: {
                                        url: element
                                    }
                                }
                            });
                        });
                    }
                    if (datas.otherPath) {
                        (datas.otherPath.split(',') || []).forEach(element => {
                            fileNewArr1.push({
                                name: filterQueryString(element),
                                response: {
                                    data: {
                                        url: element
                                    }
                                }
                            });
                        });
                    }

                    this.formRef.current.setFieldsValue({
                        actualIdNo: datas.actualIdNo,
                        actualName: datas.actualName,
                        actualPath: datas.actualPath,
                        certPath: datas.certPath,
                        customerBankFormList: datas.customerBankApplyWrappers || [],
                        legalIdNo: datas.legalIdNo,
                        legalName: datas.legalName,
                        legalPath: datas.legalPath,
                        relatedName: datas.relatedName,
                        nature: datas.nature,
                        otherPath: datas.otherPath,
                        phoneNumber: datas.phoneNumber,
                        seatNumber: datas.seatNumber,
                        remark: datas.remark
                    });

                    this.setState({
                        bankList: datas.customerBankApplyWrappers || [{
                            bankNo: '',
                            bankName: null,
                            bankAccountNo: '',
                            bankAccountName: ''
                        }],
                        nature: datas.nature,
                        checkTag: datas.checkTag || '0',
                        legalActualConsistent: datas.legalActualConsistent || '0',
                        isleagle: datas.legalActualConsistent == '1' ? true : false,
                        rdList: datas.recordViewWrappers || [],
                        columns: datas,
                        accountName: datas.name,
                        fileList: fileNewArr,
                        fileList1: fileNewArr1,
                        legal: {
                            legalCustomerNo: datas.legalCustomerNo,
                            legalIdNo: datas.legalIdNo,
                            legalName: datas.legalName,
                            certPath: datas.legalPath
                        },
                        relate: {
                            relatedCustomerNo: datas.relatedCustomerNo,
                            relatedNumber: datas.relatedNumber,
                            relatedName: datas.relatedName
                        },
                        actual: {
                            actualCustomerNo: datas.actualCustomerNo,
                            actualIdNo: datas.actualIdNo,
                            actualName: datas.actualName,
                            certPath: datas.actualPath
                        }
                    });

                    if (type === 'COMPANY' || type === 'PARTNERSHIP') {//有限公司,合伙企业
                        this.setState({
                            checkAgency: datas.agencyTag,
                            lawyerList: datas.customerLawyerWrappers || [{
                                name: '',
                                phone: '',
                                remark: ''
                            }]
                        });
                        let customerLawWrapper = datas.customerLawWrapper || {}
                        this.formRef.current.setFieldsValue({
                            agencyTag: datas.agencyTag,
                            address: customerLawWrapper.address,
                            establishTime: customerLawWrapper.establishTime ? moment(customerLawWrapper.establishTime, 'YYYY-MM-DD') : '',
                            lawyerNum: customerLawWrapper.lawyerNum,
                            majorRange: customerLawWrapper.majorRange,
                            agencyArea: customerLawWrapper.agencyArea,
                            lawyerRemark: customerLawWrapper.remark
                        });
                    }
                }
            } else {
                message.error(res.msg);
                this.setState({
                    loading: false
                });
            }
        });
    };

    change = async () => {
        this.formRef2.current.resetFields();
        this.setState({
            title: '变更客户性质',
            isShow: 4,
            checkIn: {}
        });
    };

    del = (customerNo) => {
        API.POST('/znd/v1/customer/apply/delete', {customerNo: customerNo}).then((res) => {
            console.log(res);
            if (res.code === '000000') {
                this.getList();
            } else {
                message.error(res.msg);
                this.setState({
                    loading: false
                });
            }
        });
    };

    show = (obj) => {
        this.getDetail(obj.customerNo, obj.type);
        this.$WorkFlowRd.getList(obj.processId);
        this.setState({
            isShow: 5,
            title: '查看客户'
        });
    };

    getList = (obj) => {
        this.setState({
            loading: true
        });
        API.POST('/znd/v1/customer/apply/list', {
            searchName: this.state.searchName,
            type: this.state.type1,
            pageNum: obj ? obj : this.state.page,
            pageSize: 10
        }).then((res) => {
            console.log(res);
            if (res.code === '000000') {
                this.setState({
                    data: res.data.applySearchDTOList || [],
                    loading: false,
                    total: res.data.totalCount
                });
            } else {
                message.error(res.msg);
                this.setState({
                    loading: false
                });
            }
        });
    };
    pageChange = (pagination) => {
        this.setState({
            page: pagination
        });
        console.log(this.state.page);
        setTimeout(() => {
            this.getList();
        }, 0);
    };
    handleCancel = () => {
        this.setState({
            isShow: 1
        });
    };
    handleChange = (e, value) => {
        console.log(e.target.value);
        this.setState({
            searchName: e.target.value
        });
    };
    handleChange1 = (e) => {
        this.setState({
            type1: e
        });
    };
    resets = () => {
        this.setState({
            searchName: '',
            type1: ''
        });
        setTimeout(() => {
            this.getList();
        }, 0);
    };
    onGenderChange = (value) => {
        this.setState({
            type: value
        });
        this.setState({
            checkAgency: '0',
            lawyerList: [{
                name: '',
                phone: '',
                remark: ''
            }]
        });
        this.formRef.current.setFieldsValue({
            legalActualConsistent: false,
            agencyTag: '0',
            address: '',
            establishTime: '',
            lawyerNum: '',
            majorRange: '',
            agencyArea: '',
            lawyerRemark: ''
        });
    };
    onFinish = (index) => {
        if (index == 2) {
            //校验提交
            const fieldsValue = this.formRef.current.validateFields();
            console.log(fieldsValue);
            if (this.formRef.current.getFieldsValue().remark != undefined && this.state.checkTag == '1') {
                this.checkCusm({
                    ...this.formRef.current.getFieldsValue(),
                    legalIdNo: this.state.legal.legalIdNo,
                    legalName: this.state.legal.legalName,
                    checkTag: this.state.checkTag,
                    companyName: this.formRef.current.getFieldsValue().name
                }, index);
            } else if (this.formRef.current.getFieldsValue().remark != undefined && this.state.checkTag == '0') {
                this.submits(index);
            } else {
                //do nothing
            }
        } else {
            //不校验提交或者保存
            this.submits(index);
        }
        if (this.getQueryStr()) {
            authUrl('/backlog/createworkflow', this.props);
        }
    };
    checkCusm = (obj, index) => {
        API.POST('/znd/v1/customer/apply/check', obj).then((res) => {
            console.log(res);
            if (res.code === '000000') {
                if (!res.data.result) {
                    //校验不通过
                    this.setState({
                        confirm: true,
                        checkFlag: res.data.result,
                        index: index
                    });
                } else {
                    //校验通过
                    this.setState({
                        checkFlag: res.data.result
                    });
                    this.submits(index);
                }
            } else {
                message.error(res.msg);
            }
        });
    };
    forceSub = () => {
        this.setState({
            mustSubmit: true,
            confirm: false
        });
        setTimeout(() => {
            this.submits(this.state.index);
        }, 0);
    };
    submits = (index) => {
        let params;
        //个人
        if (this.formRef.current.getFieldsValue().type == 'PERSON') {
            params = {
                ...this.formRef.current.getFieldsValue(),
                processModelId: '',
                nature: this.state.nature,
                operType: index,
                email: '',
                checkTag: this.state.checkTag,
                checkFlag: this.state.checkFlag,
                mustSubmit: this.state.mustSubmit,
                customerBankFormList: this.state.bankList
            };
            let certPath = [];
            if (this.state.fileList) {
                for (var i in this.state.fileList) {
                    certPath.push(this.state.fileList[i].response.data.url);
                }
                params.certPath = certPath.join(',');
            }

            let otherPath = [];
            if (this.state.fileList1) {
                for (var i in this.state.fileList1) {
                    otherPath.push(this.state.fileList1[i].response.data.url);
                }
                params.otherPath = otherPath.join(',');
            }
            console.log(params);
            API.POST('/znd/v1/customer/apply/person', params).then((res) => {
                console.log(res);
                if (res.code === '000000') {
                    message.success(res.msg);
                    this.setState({
                        isShow: 1
                    });
                    this.getList(1);
                } else {
                    message.error(res.msg);
                    this.setState({
                        loading: false
                    });
                }
            });
        } else {
            params = {
                ...this.formRef.current.getFieldsValue(),
                processModelId: '',
                nature: this.state.nature,
                operType: index,
                email: '',
                checkTag: this.state.checkTag,
                checkFlag: this.state.checkFlag,
                mustSubmit: this.state.mustSubmit,
                customerBankFormList: this.state.bankList,
                customerEntRelateForm: {
                    actualCustomerNo: this.state.legalActualConsistent == '0' ? this.state.actual.actualCustomerNo : this.state.legal.legalCustomerNo,
                    actualIdNo: this.state.legalActualConsistent == '0' ? this.state.actual.actualIdNo : this.state.legal.legalIdNo,
                    actualName: this.state.legalActualConsistent == '0' ? this.state.actual.actualName : this.state.legal.legalName,
                    legalActualConsistent: this.state.legalActualConsistent,
                    legalCustomerNo: this.state.legal.legalCustomerNo,
                    legalIdNo: this.state.legal.legalIdNo,
                    legalName: this.state.legal.legalName,
                    relatedCustomerNo: this.state.relate.relatedCustomerNo,
                    relatedNumber: this.state.relate.relatedNumber,
                    relatedName: this.state.relate.relatedName,
                    agencyTag:this.state.checkAgency
                }
            };
            let certPath = [];
            if (this.state.fileList) {
                for (var i in this.state.fileList) {
                    certPath.push(this.state.fileList[i].response.data.url);
                }
                params.certPath = certPath.join(',');
            }

            let otherPath = [];
            if (this.state.fileList1) {
                for (var i in this.state.fileList1) {
                    otherPath.push(this.state.fileList1[i].response.data.url);
                }
                params.otherPath = otherPath.join(',');
            }
            if (this.formRef.current.getFieldsValue().type === 'COMPANY' || this.formRef.current.getFieldsValue().type === 'PARTNERSHIP') {
                params.customerLawyerForms = this.state.lawyerList;
                params.customerLawForm = {
                    address:params.address,
                    agencyArea:params.agencyArea,
                    establishTime:params.establishTime ? moment(params.establishTime).format('YYYY-MM-DD') : '',
                    lawyerNum:params.lawyerNum,
                    majorRange:params.majorRange,
                    remark:params.lawyerRemark
                };
            }
            console.log(params);
            API.POST('/znd/v1/customer/apply/ent', params).then((res) => {
                console.log(res);
                if (res.code === '000000') {
                    message.success(res.msg);
                    this.setState({
                        isShow: 1
                    });
                    this.getList(1);
                } else {
                    message.error(res.msg);
                    this.setState({
                        loading: false
                    });
                }
            });
        }
    };
    changeleagl = (e) => {
        if (e.target.checked) {
            //是
            this.setState({
                isleagle: true,
                legalActualConsistent: '1',
                actual: {}
            });
            this.formRef.current.setFieldsValue({
                legalActualConsistents: true
            });
        } else {
            //否
            this.setState({
                isleagle: false,
                legalActualConsistent: '0',
                actual: {}
            });
            this.formRef.current.setFieldsValue({
                actualName: null,
                legalActualConsistents: false
            });
        }
    };
    isvalidate = (e) => {
        if (e.target.checked) {
            //是
            this.setState({checkTag: '1'});
            this.formRef.current.setFieldsValue({checktags: true});
        } else {
            //否
            this.setState({checkTag: '0'});
            this.formRef.current.setFieldsValue({checktags: false});
        }
    };
    delColumn = (i) => {
        var items = this.state.bankList;
        if (items.length != 1) {
            items.splice(i, 1);
            this.setState({
                bankList: items
            });
        } else {
            message.error('至少保留一项');
        }
    };
    addColumn = (i) => {
        let oo = this.state.bankList;
        oo.push({
            bankAccountName: this.state.accountName,
            bankNo: '',
            bankName: null,
            bankAccountNo: ''
        });
        this.setState({
            bankList: oo
        });
    };
    setBankAccountNo = (e, i) => {
        let item = this.state.bankList;
        item[i].bankAccountNo = e.target.value;
        this.setState({
            bankList: item
        });
    };
    setbankAccountName = (e, i) => {
        let item = this.state.bankList;
        item[i].bankAccountName = e.target.value;
        this.setState({
            bankList: item
        });
    };
    setBankNo = (e, i) => {
        let item = this.state.bankList;
        item[i].bankNo = e.target.value;
        this.setState({
            bankList: item
        });
    };
    showRecord = (flag) => {
        this.setState({
            title: '修订记录',
            isShow: 3,
            flag: flag
        });
    };
    cancelRecord = () => {
        if (this.state.flag) {
            //编辑返回
            this.setState({
                title: '编辑',
                isShow: 2
            });
        } else {
            //查看返回
            this.setState({
                title: '查看客户',
                isShow: 5
            });
        }
    };
    getWorkFlow = (processId) => {
        API.GET('/znd/v1/approval/common/use/apply/process', {processId: processId}).then((res) => {
            if (res.code === '000000') {
                let datas = res.data;
                this.setState({
                    workFlow: datas
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    changeType = () => {
        const fieldsValue = this.formRef2.current.validateFields();
        let params = {
            ...this.state.checkIn,
            remark: this.formRef2.current.getFieldsValue().remark,
            operType: 4
        };
        if (params.type == 'PERSON') {
            API.POST('/znd/v1/customer/apply/person', params).then((res) => {
                console.log(res);
                if (res.code === '000000') {
                    message.success(res.msg);
                    this.setState({
                        isShow: 1
                    });
                    this.getList(1);
                } else {
                    message.error(res.msg);
                    this.setState({
                        loading: false
                    });
                }
            });
        } else {
            API.POST('/znd/v1/customer/apply/ent', params).then((res) => {
                console.log(res);
                if (res.code === '000000') {
                    message.success(res.msg);
                    this.setState({
                        isShow: 1
                    });
                } else {
                    message.error(res.msg);
                    this.setState({
                        loading: false
                    });
                }
            });
        }
        if (this.getQueryStr()) {
            authUrl('/backlog/createworkflow', this.props);
        }
    };
    changeName = (e) => {
        this.setState({
            accountName: e.target.value
        });
    };
    changeBlock = (j) => {
        let pp = this.state.columns.recordViewWrappers;
        pp[j].flag = !pp[j].flag;
        this.setState({
            rdList: pp
        });
    };
    checkFile = (rule, value, callback) => {
        console.log(value);
        if (value.length) {
            callback();
            return;
        }
        callback('必填项');
    };
    fileChange1 = (info) => {
        if (info.file.status === 'done' && info.file.response.code == '000000') {
            message.success(`${info.file.name}上传成功`);
        } else if (info.file.status === 'error') {
            message.error(`${info.file.name} 上传失败`);
            info.fileList.pop();
        } else if (info.file.status === "removed") {
            message.warning(`${info.file.name}已删除`);
        }
        this.setState({
            fileList1: info.fileList
        });
    };
    fileChange = (info) => {
        console.log(info);
        if (info.file.status === 'done' && info.file.response.code == '000000') {
            message.success(`${info.file.name}上传成功`);
            for (var i in info.fileList) {
                if (this.state.type == 'COMPANY' || this.state.type == 'INDIVIDUAL_BUSINESS' || this.state.type == 'PARTNERSHIP') {
                    info.fileList[i].name = `营业执照(${this.state.accountName})`;
                } else {
                    info.fileList[i].name = `身份证(${this.state.accountName})`;
                }
            }
        } else if (info.file.status === 'error') {
            message.error(`${info.file.name} 上传失败`);
            info.fileList.pop();
        } else if (info.file.status === "removed") {
            message.warning(`${info.file.name}已删除`);
        }
        this.setState({
            fileList: info.fileList
        });
    };
    dels = (file) => {
        this.setState({
            fileList: this.state.fileList.splice(2, 1)
        });
    };
    cancels = () => {
        this.setState({
            confirm: false
        });
    };
    handleSearch = value => {
        if (value) {
            API.GET('/znd/v1/customer/get', {name: value}).then((res) => {
                if (res.code === '000000') {
                    let item = res.data || [];
                    this.setState({
                        nameList: item
                    });
                } else {
                    message.error(res.msg);
                }
            });
        } else {
            this.setState({nameList: []});
        }
    };
    handleSearchBank = value => {
        if (isChinese(value)) return;
        if (value) {
            API.GET('/znd/v1/customer/bank/list', {fullName: value}).then((res) => {
                if (res.code === '000000') {
                    let item = res.data || [];
                    this.setState({
                        bankOpList: item
                    });
                } else {
                    message.error(res.msg);
                }
            });
        } else {
            this.setState({bankOpList: []});
        }
    };
    handleBank = (value, j, a) => {
        for (var i in this.state.bankOpList) {
            if (value == this.state.bankOpList[i].bankNo) {
                let pp = this.state.bankList;
                pp[a].bankNo = this.state.bankOpList[i].bankNo;
                pp[a].bankName = this.state.bankOpList[i].subbranch;
                this.setState({
                    bankList: pp
                });
            }
        }
    };
    handleChangeName = value => {
        for (var i in this.state.nameList) {
            if (value == this.state.nameList[i].customerNo) {
                this.setState({
                    checkIn: this.state.nameList[i]
                });
            }
        }
    };
    handleLegal = value => {
        for (var i in this.state.nameList) {
            if (value == this.state.nameList[i].customerNo) {
                let pp = {
                    legalCustomerNo: this.state.nameList[i].customerNo,
                    legalIdNo: this.state.nameList[i].certNumber,
                    legalName: this.state.nameList[i].name,
                    certPath: this.state.nameList[i].certPath
                };
                this.setState({
                    legal: pp
                });
            }
        }
    };
    clearLegal = () => {
        this.setState({
            legal: {}
        });
    };
    handlePreview = async file => {
        window.open(file.response.data.url);
    };
    handleActual = value => {
        for (var i in this.state.nameList) {
            if (value == this.state.nameList[i].customerNo) {
                let pp = {
                    actualCustomerNo: this.state.nameList[i].customerNo,
                    actualIdNo: this.state.nameList[i].certNumber,
                    actualName: this.state.nameList[i].name,
                    certPath: this.state.nameList[i].certPath
                };
                this.setState({
                    actual: pp
                });
            }
        }
    };
    clearActual = () => {
        this.setState({
            actual: {}
        });
    };
    handleRelate = value => {
        for (var i in this.state.nameList) {
            if (value == this.state.nameList[i].customerNo) {
                let pp = {
                    relatedCustomerNo: this.state.nameList[i].customerNo,
                    relatedNumber: this.state.nameList[i].phoneNumber,
                    relatedName: this.state.nameList[i].name
                };
                this.setState({
                    relate: pp
                });
            }
        }
    };
    clearRelate = () => {
        this.setState({
            relate: {}
        });
    };
    hdCancel = () => {
        this.setState({
            isModalVisible: false
        });
    };
    changeBlock = (j) => {
        let pp = this.state.columns.recordViewWrappers;
        pp[j].flag = !pp[j].flag;
        this.setState({
            rdList: pp
        });
    };
    showDetail = (processId) => {
        this.setState({
            isModalVisible: true,
            processId: processId
        });
        this.$WorkFlowRd2.getList(processId);
    };
    shutDown = async record => {
        await this.shutFormRef.current.resetFields();
        this.setState({
            showToggle: 7,
            rowData: record
        });
    };
    submitShut = async () => {
        const values = await this.shutFormRef.current.validateFields();
        API.GET(`/${API.ApiPath}/customer/approval/stop`, {
            applyId: this.state.rowData.id,
            remark: values.remark
        }).then(res => {
            if (res.code == '000000') {
                message.success(res.msg);
                this.getList();
                this.setState({
                    showToggle: 1
                });
            } else {
                message.error(res.msg);
            }
        });
    };
    isAgencyValidate = (e) => {
        if (e.target.checked) {
            this.setState({checkAgency: '1'});
            this.formRef.current.setFieldsValue({agencyTag: '1'});
        } else {
            this.setState({
                checkAgency: '0',
                lawyerList: [{
                    name: '',
                    phone: '',
                    remark: ''
                }]
            });
            this.formRef.current.setFieldsValue({
                agencyTag: '0',
                address: '',
                establishTime: '',
                lawyerNum: '',
                majorRange: '',
                agencyArea: '',
                lawyerRemark: ''
            });

        }
    };
    setLawyerInfo = (e, i, type) => {
        let item = this.state.lawyerList;
        item[i][type] = e.target.value;
        this.setState({lawyerList: item});
    };
    delLawyer = (i) => {
        let items = this.state.lawyerList;
        if (items.length !== 1) {
            items.splice(i, 1);
            this.setState({lawyerList: items});
        } else {
            message.error('至少保留一项');
        }
    };
    addLawyer = (i) => {
        let lawyerList = this.state.lawyerList;
        lawyerList.push({
            name: '',
            phone: '',
            remark: ''
        });
        this.setState({lawyerList: lawyerList});
    };

    render() {
        //分页
        const paginationProps = {
            showSizeChanger: false,//设置每页显示数据条数
            showQuickJumper: false,
            showTotal: () => `共${this.state.total}条`,
            pageSize: this.state.pageSize,
            total: this.state.total,  //数据的总的条数
            onChange: (current) => this.pageChange(current) //点击当前页码
        };
        const props = {};

        let banKoP = [];
        if (this.state.bankOpList) {
            this.state.bankOpList.map((d, i) => banKoP.push(
                <Select.Option key={d.bankNo}>{d.subbranch}</Select.Option>
            ));
        }

        //银行
        let tt = [];
        this.state.bankList.map((item, i) => tt.push(
            <tr key={i}>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入户名"
                           value={item.bankAccountName} onChange={(...arg) => this.setbankAccountName(...arg, i)}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入银行账号"
                           value={item.bankAccountNo} onChange={(...arg) => this.setBankAccountNo(...arg, i)}/></td>
                <td>
                    <Select
                        showSearch
                        value={item.bankName}
                        defaultActiveFirstOption={false}
                        showArrow={false}
                        filterOption={false}
                        style={{marginTop: '3px'}}
                        className={`${styles.noneBorder} bankIndos`}
                        placeholder="请输入搜索开户行"
                        onSearch={this.handleSearchBank}
                        onChange={(...arg) => this.handleBank(...arg, i)}
                    >
                        {banKoP}
                    </Select>
                </td>
                <td><Input bordered={false} placeholder="请输入开户行行号" className={styles.noneBorder} value={item.bankNo}
                           onChange={(...arg) => this.setBankNo(...arg, i)}/></td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delColumn(i)}/></span>
                    {i == 0 ?
                        <span style={{marginLeft: 10}}><PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                                           onClick={() => this.addColumn(i)}/></span> : ''}
                </td>
            </tr>
        ));

        let options = [];
        if (this.state.nameList.length > 0) {
            this.state.nameList.map((d, i) => options.push(
                <Select.Option key={d.customerNo}>{d.name}</Select.Option>
            ));
        }


        //记录
        //记录
        let recordList = [];
        if (this.state.columns.recordViewWrappers) {
            this.state.columns.recordViewWrappers.map((items, j) => recordList.push(
                <table className={styles.tableStyle} key={j}>
                    <tbody>
                    <tr>
                        <td className={styles.oddNum} onClick={() => this.changeBlock(j)}>修订人
                            <span className={`${items.flag ? styles.is_showInline : styles.is_hide}`}>
                   <CaretUpOutlined style={{color: '#ba9152'}}/>
                 </span>
                            <span className={`${!items.flag ? styles.is_showInline : styles.is_hide}`}>
                 <CaretDownOutlined style={{color: '#ba9152'}}/>
               </span>
                        </td>
                        <td>{items.applyOperatorName}</td>
                        <td className={styles.oddNum}>修订时间</td>
                        <td>{items.updateTime}</td>
                        <td className={styles.oddNum}>审批记录</td>
                        <td><a className={styles.shows} onClick={() => this.showDetail(items.processId)}>查看</a></td>
                    </tr>
                    </tbody>
                    <tfoot className={`${items.flag ? '' : styles.is_hide}`}>
                    <tr>
                        <td className={styles.tdtitle} colSpan={2}>修订字段</td>
                        <td className={styles.tdtitle} colSpan={2}>更新前</td>
                        <td className={styles.tdtitle} colSpan={2}>更新后</td>
                    </tr>
                    {
                        items.modifyRecordViewWrappers.map((secondItem, y) => (
                                <tr key={y}>
                                    <td colSpan={2}>{secondItem.fieldTitle}</td>
                                    <td colSpan={2}>
                                        {secondItem.fieldBefore == 'INTERNAL' ? '内部客户' : secondItem.fieldBefore == 'EXTERNAL' ? '外部客户' : secondItem.fieldBefore}
                                    </td>
                                    <td colSpan={2}>
                                        {secondItem.fieldAfter == 'INTERNAL' ? '内部客户' : secondItem.fieldAfter == 'EXTERNAL' ? '外部客户' : secondItem.fieldAfter}
                                    </td>
                                </tr>
                            )
                        )
                    }
                    </tfoot>
                </table>
            ));
        } else {
            recordList.push(<div style={{textAlign: 'center'}}>暂无数据</div>);
        }

        let legalPath = [];
        if (this.state.legal.certPath) {
            this.state.legal.certPath.split(',').map((item, i) => {
                legalPath.push(<div key={i}><a className="goldLink" target="_blank" href={item}>证件</a></div>);
            });
        }

        let actualPath = [];
        if (this.state.actual.certPath) {
            this.state.actual.certPath.split(',').map((item, j) => {
                actualPath.push(<div key={j}><a className="goldLink" target="_blank" href={item}>证件</a></div>);
            });
        }

        let qq = [];
        if (this.state.type == 'PERSON') {
            qq.push(
                <Row>
                    <Form.Item label="customerNo" name="customerNo" style={{display: 'none'}}><Input/></Form.Item>
                    <div className="FromRow">
                        <Form.Item label="客户名称" className="labelWidth" name="name"
                                   rules={[{required: true, message: '请填写客户名称'}]}>
                            <Input onChange={this.changeName}/>
                        </Form.Item>
                        <Form.Item label="客户类型" className="labelWidth" name="type"
                                   rules={[{required: true, message: '请选择客户类型'}]}>
                            <Select disabled={this.state.idis} className={styles.selrt} onChange={this.onGenderChange}>
                                <Select.Option value="PERSON">个人</Select.Option>
                                <Select.Option value="COMPANY">有限公司</Select.Option>
                                <Select.Option value="PARTNERSHIP">合伙企业</Select.Option>
                                <Select.Option value="INDIVIDUAL_BUSINESS">个体工商户</Select.Option>
                            </Select>
                        </Form.Item>
                        <Form.Item label="客户性质"
                                   className="labelWidth">{this.state.nature == 'INTERNAL' ? '内部客户' : '外部客户'}</Form.Item>
                    </div>
                    <div className="FromRow">
                        <Form.Item label="证件类型" className="labelWidth">
                            <div className="disInp">{this.state.type == 'PERSON' ? '身份证' : '营业执照'}</div>
                        </Form.Item>

                        <Form.Item label="证件号" className="labelWidth" name="certNumber"
                                   rules={[{required: true, message: '请填写证件号'}]}>
                            <Input/>
                        </Form.Item>

                        <Form.Item label="手机号" className="labelWidth" name="phoneNumber">
                            <Input/>
                        </Form.Item>
                    </div>
                    <div className="FromRows">
                        <Form.Item label="座机号" className="labelWidth" name="seatNumber">
                            <Input/>
                        </Form.Item>
                        <Form.Item label="校验身份信息" className="labelWidth" name="checktags">
                            <Checkbox onChange={this.isvalidate} checked={this.state.checkTag == '1'}>是</Checkbox>
                        </Form.Item>
                        <Form.Item label="身份证(附件)" className="labelWidth" name="certPath">
                            <Upload action={`/${API.ApiPath}/v1/upload/file`} multiple="true"
                                    fileList={this.state.fileList} onChange={this.fileChange}
                                    onPreview={this.handlePreview}>
                                <Button className="defaultBtn"
                                        style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                            </Upload>
                        </Form.Item>
                    </div>
                    <Form.Item label="其他资料" className="labelWidth" name="otherPath">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} multiple="true"
                                fileList={this.state.fileList1} onChange={this.fileChange1}
                                onPreview={this.handlePreview}>
                            <Button className="defaultBtn"
                                    style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                </Row>
            );
        } else if (this.state.type == 'COMPANY') {
            qq.push(<Row>
                <div className="FromRow">
                    <Form.Item label="customerNo" name="customerNo" style={{display: 'none'}}><Input/></Form.Item>
                    <Form.Item label="客户名称" className="labelWidth" name="name"
                               rules={[{required: true, message: '请填写客户名称'}]}>
                        <Input onChange={this.changeName}/>
                    </Form.Item>
                    <Form.Item label="客户类型" className="labelWidth" name="type"
                               rules={[{required: true, message: '请选择客户类型'}]}>
                        <Select disabled={this.state.idis} className={styles.selrt} onChange={this.onGenderChange}>
                            <Select.Option value="PERSON">个人</Select.Option>
                            <Select.Option value="COMPANY">有限公司</Select.Option>
                            <Select.Option value="PARTNERSHIP">合伙企业</Select.Option>
                            <Select.Option value="INDIVIDUAL_BUSINESS">个体工商户</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item label="客户性质"
                               className="labelWidth">{this.state.nature == 'INTERNAL' ? '内部客户' : '外部客户'}</Form.Item>
                </div>
                <div className="FromRow">
                    <Form.Item label="证件类型" className="labelWidth">
                        <div className="disInp"> {this.state.type == 'PERSON' ? '身份证' : '营业执照'}</div>
                    </Form.Item>

                    <Form.Item label="证件号" className="labelWidth" name="certNumber"
                               rules={[{required: true, message: '请填写客户名称'}]}>
                        <Input/>
                    </Form.Item>

                    <Form.Item label="法人是否实控人" className="labelWidth" name="legalActualConsistents">
                        <Checkbox onChange={this.changeleagl}
                                  checked={this.state.legalActualConsistent == '1'}>是</Checkbox>
                    </Form.Item>
                </div>
                <div className="FromRow">
                    <Form.Item label="法人姓名" className="labelWidth" name="legalName"
                                rules={[{required: true, message: '请填写法人名称'}]}>
                        <Select
                            showSearch
                            allowClear
                            className="martop"
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleLegal}
                            onClear={this.clearLegal}
                        >
                            {options}
                        </Select>
                    </Form.Item>

                    <Form.Item label="法人身份证号" className="labelWidth">
                        <div className="disInp">{this.state.legal ? this.state.legal.legalIdNo : ''}</div>
                    </Form.Item>
                    <Form.Item label="法人身份证附件" className="labelWidth">
                        {legalPath != '' ? legalPath : '暂无附件'}
                    </Form.Item>

                </div>
                <div className="FromRow">
                    {this.state.isleagle ? '' :
                        <Form.Item label="实控人姓名" className="labelWidth" name="actualName">
                            <Select
                                showSearch
                                allowClear
                                className="martop"
                                placeholder={this.state.placeholder}
                                defaultActiveFirstOption={false}
                                filterOption={false}
                                onSearch={this.handleSearch}
                                onChange={this.handleActual}
                                onClear={this.clearActual}
                            >
                                {options}
                            </Select>
                        </Form.Item>
                    }
                    {this.state.isleagle ? '' :
                        <Form.Item className="labelWidth" label="实控人身份证号">
                            <div className="disInp">{this.state.actual ? this.state.actual.actualIdNo : ''}</div>
                        </Form.Item>
                    }

                    {this.state.isleagle ? '' :
                        <Form.Item label="实控人身份证附件" className="labelWidth">
                            {actualPath != '' ? actualPath : '暂无附件'}
                        </Form.Item>
                    }
                </div>
                <div className="FromRow">
                    <Form.Item label="联系人姓名" className="labelWidth" name="relatedName">
                        <Select
                            showSearch
                            allowClear
                            className="martop"
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleRelate}
                            onClear={this.clearRelate}
                        >
                            {options}
                        </Select>
                    </Form.Item>

                    <Form.Item label="联系人电话" className="labelWidth">
                        <div className="disInp">{this.state.relate ? this.state.relate.relatedNumber : ''}</div>
                    </Form.Item>
                    <Form.Item label="校验身份信息" className="labelWidth" name="checktags">
                        <Checkbox onChange={this.isvalidate} checked={this.state.checkTag == '1'}>是</Checkbox>
                    </Form.Item>

                </div>
                <div className="FromRows">
                    {
                        this.state.nature === 'EXTERNAL' &&
                        <Form.Item label="是否为代理机构" className="labelWidth" name="agencyTag">
                            <Checkbox onChange={this.isAgencyValidate}
                                      checked={this.state.checkAgency === '1'}>是</Checkbox>
                        </Form.Item>
                    }
                    <Form.Item label="营业执照" className="labelWidth" name="certPath">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList}
                                onChange={this.fileChange} onPreview={this.handlePreview}>
                            <Button className="defaultBtn"
                                    style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                    <Form.Item label="其他资料" name="otherPath" className="labelWidth">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} multiple="true"
                                fileList={this.state.fileList1} onChange={this.fileChange1}
                                onPreview={this.handlePreview}>
                            <Button className="defaultBtn"
                                    style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                    {
                        this.state.nature === 'INTERNAL' && <div className="labelWidth"></div>
                    }
                </div>
            </Row>);
        } else if (this.state.type == 'PARTNERSHIP') {
            qq.push(<Row>
                <div className="FromRow">
                    <Form.Item label="customerNo" name="customerNo" style={{display: 'none'}}><Input/></Form.Item>
                    <Form.Item label="客户名称" className="labelWidth" name="name"
                               rules={[{required: true, message: '请填写客户名称'}]}>
                        <Input onChange={this.changeName}/>
                    </Form.Item>
                    <Form.Item label="客户类型" className="labelWidth" name="type"
                               rules={[{required: true, message: '请选择客户类型'}]}>
                        <Select disabled={this.state.idis} className={styles.selrt} onChange={this.onGenderChange}>
                            <Select.Option value="PERSON">个人</Select.Option>
                            <Select.Option value="COMPANY">有限公司</Select.Option>
                            <Select.Option value="PARTNERSHIP">合伙企业</Select.Option>
                            <Select.Option value="INDIVIDUAL_BUSINESS">个体工商户</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item label="客户性质"
                               className="labelWidth">{this.state.nature == 'INTERNAL' ? '内部客户' : '外部客户'}</Form.Item>
                </div>
                <div className="FromRow">
                    <Form.Item label="证件类型" className="labelWidth">
                        {this.state.type == 'PERSON' ? '身份证' : '营业执照'}
                    </Form.Item>
                    <Form.Item label="证件号" className="labelWidth" name="certNumber"
                               rules={[{required: true, message: '请填写客户名称'}]}>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="执行事务合伙人是委派代表" className="labelWidth" name="legalActualConsistents">
                        <Checkbox onChange={this.changeleagl}
                                  checked={this.state.legalActualConsistent == '1'}>是</Checkbox>
                    </Form.Item>
                </div>
                <div className="FromRow">
                    <Form.Item label="执行事务合伙人" className="labelWidth" name="legalName">
                        <Select
                            showSearch
                            allowClear
                            className="martop"
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleLegal}
                            onClear={this.clearLegal}
                        >
                            {options}
                        </Select>
                    </Form.Item>
                    <Form.Item label="执行事务合伙人证件号" className="labelWidth">
                        <div className="disInp">{this.state.legal ? this.state.legal.legalIdNo : ''}</div>
                    </Form.Item>
                    <Form.Item label="执行事务合伙人证件附件" className="labelWidth">
                        {legalPath != '' ? legalPath : '暂无附件'}
                    </Form.Item>

                </div>
                <div className="FromRow">
                    {this.state.isleagle ? '' :
                        <Form.Item label="委派代表" className="labelWidth" name="actualName">
                            <Select
                                showSearch
                                allowClear
                                className="martop"
                                placeholder={this.state.placeholder}
                                defaultActiveFirstOption={false}
                                filterOption={false}
                                onSearch={this.handleSearch}
                                onChange={this.handleActual}
                                onClear={this.clearActual}
                            >
                                {options}
                            </Select>
                        </Form.Item>
                    }
                    {this.state.isleagle ? '' :
                        <Form.Item className="labelWidth" label="委派代表证件号">
                            <div className="disInp">{this.state.actual ? this.state.actual.actualIdNo : ''}</div>
                        </Form.Item>
                    }

                    {this.state.isleagle ? '' :
                        <Form.Item label="委派代表证件附件" className="labelWidth">
                            {actualPath != '' ? actualPath : '暂无附件'}
                        </Form.Item>
                    }
                </div>
                <div className="FromRow">
                    <Form.Item label="联系人姓名" className="labelWidth" name="relatedName">
                        <Select
                            showSearch
                            allowClear
                            className="martop"
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleRelate}
                            onClear={this.clearRelate}
                        >
                            {options}
                        </Select>
                    </Form.Item>

                    <Form.Item label="联系人电话" className="labelWidth">
                        <div className="disInp">{this.state.relate ? this.state.relate.relatedNumber : ''}</div>
                    </Form.Item>
                    <Form.Item label="校验身份信息" className="labelWidth" name="checktags">
                        <Checkbox onChange={this.isvalidate} checked={this.state.checkTag == '1'}>是</Checkbox>
                    </Form.Item>

                </div>
                <div className="FromRows">
                    {
                        this.state.nature === 'EXTERNAL' &&
                        <Form.Item label="是否为代理机构" className="labelWidth" name="agencyTag">
                            <Checkbox onChange={this.isAgencyValidate}
                                      checked={this.state.checkAgency === '1'}>是</Checkbox>
                        </Form.Item>
                    }
                    <Form.Item label="营业执照" className="labelWidth" name="certPath">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList}
                                onChange={this.fileChange} onPreview={this.handlePreview}>
                            <Button className="defaultBtn"
                                    style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                    <Form.Item label="其他资料" name="otherPath" className="labelWidth">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} multiple="true"
                                fileList={this.state.fileList1} onChange={this.fileChange1}
                                onPreview={this.handlePreview}>
                            <Button className="defaultBtn"
                                    style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                    {
                        this.state.nature === 'INTERNAL' && <div className="labelWidth"></div>
                    }
                </div>
            </Row>);
        } else {
            qq.push(<Row>
                <div className="FromRow">
                    <Form.Item label="customerNo" name="customerNo" style={{display: 'none'}}><Input/></Form.Item>
                    <Form.Item label="客户名称" className="labelWidth" name="name"
                               rules={[{required: true, message: '请填写客户名称'}]}>
                        <Input onChange={this.changeName}/>
                    </Form.Item>
                    <Form.Item label="客户类型" className="labelWidth" name="type"
                               rules={[{required: true, message: '请选择客户类型'}]}>
                        <Select disabled={this.state.idis} className={styles.selrt} onChange={this.onGenderChange}>
                            <Select.Option value="PERSON">个人</Select.Option>
                            <Select.Option value="COMPANY">有限公司</Select.Option>
                            <Select.Option value="PARTNERSHIP">合伙企业</Select.Option>
                            <Select.Option value="INDIVIDUAL_BUSINESS">个体工商户</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item label="客户性质"
                               className="labelWidth">{this.state.nature == 'INTERNAL' ? '内部客户' : '外部客户'}</Form.Item>
                </div>
                <div className="FromRow">
                    <Form.Item label="证件类型" className="labelWidth">
                        {this.state.type == 'PERSON' ? '身份证' : '营业执照'}
                    </Form.Item>
                    <Form.Item label="证件号" className="labelWidth" name="certNumber"
                               rules={[{required: true, message: '请填写客户名称'}]}>
                        <Input/>
                    </Form.Item>
                    <Form.Item label="证件号" className="labelWidth" style={{visibility: 'hidden'}}>
                        <Input/>
                    </Form.Item>
                </div>
                <div className="FromRow">
                    <Form.Item label="经营者" className="labelWidth" name="legalName">
                        <Select
                            showSearch
                            allowClear
                            className="martop"
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleLegal}
                            onClear={this.clearLegal}
                        >
                            {options}
                        </Select>
                    </Form.Item>
                    <Form.Item label="经营者证件号" className="labelWidth">
                        <div className="disInp"> {this.state.legal ? this.state.legal.legalIdNo : ''}</div>
                    </Form.Item>
                    <Form.Item label="经营者附件" className="labelWidth">
                        {legalPath != '' ? legalPath : '暂无附件'}
                    </Form.Item>

                </div>
                <div className="FromRow">
                    <Form.Item label="联系人姓名" className="labelWidth" name="relatedName">
                        <Select
                            showSearch
                            allowClear
                            className="martop"
                            placeholder={this.state.placeholder}
                            defaultActiveFirstOption={false}
                            filterOption={false}
                            onSearch={this.handleSearch}
                            onChange={this.handleRelate}
                            onClear={this.clearRelate}
                        >
                            {options}
                        </Select>
                    </Form.Item>

                    <Form.Item label="联系人电话" className="labelWidth">
                        <div className="disInp">{this.state.relate ? this.state.relate.relatedNumber : ''}</div>
                    </Form.Item>
                    <Form.Item label="校验身份信息" className="labelWidth" name="checktags">
                        <Checkbox onChange={this.isvalidate} checked={this.state.checkTag == '1'}>是</Checkbox>
                    </Form.Item>

                </div>
                <div className="FromRows">
                    <Form.Item label="营业执照" className="labelWidth" name="certPath">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} fileList={this.state.fileList}
                                onChange={this.fileChange} onPreview={this.handlePreview}>
                            <Button className="defaultBtn"
                                    style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                    <Form.Item label="其他资料" name="otherPath" className="labelWidth">
                        <Upload action={`/${API.ApiPath}/v1/upload/file`} multiple="true"
                                fileList={this.state.fileList1} onChange={this.fileChange1}
                                onPreview={this.handlePreview}>
                            <Button className="defaultBtn"
                                    style={{height: '30px', lineHeight: '20px'}}><UploadOutlined/>上传文件</Button>
                        </Upload>
                    </Form.Item>
                    <div className="labelWidth"></div>
                </div>
            </Row>);
        }

        let lawyerList = [];
        this.state.lawyerList.map((item, i) => lawyerList.push(
            <tr key={i}>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入律师名称"
                           value={item.name} onChange={(...arg) => this.setLawyerInfo(...arg, i, 'name')}/>
                </td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入联系电话"
                           value={item.phone} onChange={(...arg) => this.setLawyerInfo(...arg, i, 'phone')}/></td>
                <td><Input bordered={false} className={styles.noneBorder} placeholder="请输入备注" value={item.remark}
                           onChange={(...arg) => this.setLawyerInfo(...arg, i, 'remark')}/></td>
                <td style={{width: '150px'}}>
                    <span><MinusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                               onClick={() => this.delLawyer(i)}/></span>
                    {i == 0 ?
                        <span style={{marginLeft: 10}}><PlusCircleOutlined style={{color: '#ba9152', fontSize: 20}}
                                                                           onClick={() => this.addLawyer(i)}/></span> : ''}
                </td>
            </tr>
        ));

        let lawInfo = <Row>
            <div className={`FromRow ${styles.titles}`}>律所信息</div>
            <div className="FromRow">
                <Form.Item label="办公地址" className="labelWidth" name="address">
                    <Input/>
                </Form.Item>
                <Form.Item label="成立时间" className="labelWidth" name="establishTime">
                    <DatePicker format="YYYY-MM-DD"/>
                </Form.Item>
                <Form.Item label="执业律师人数" className="labelWidth" name="lawyerNum">
                    <Input/>
                </Form.Item>
            </div>
            <div className="FromRow">
                <Form.Item label="代理区域" className="labelWidth" name="agencyArea">
                    <Input/>
                </Form.Item>
            </div>
            <div className="ppt">
                <Form.Item label="专业领域" name="majorRange">
                    <TextArea autoSize={{minRows: 5, maxRows: 10}} className={styles.textAreaLabelWidth}
                              style={{width: '100%', borderRadius: '4px'}} maxLength={500} showCount/>
                </Form.Item>
            </div>
            <div className="ppt">
                <Form.Item label="备注" name="lawyerRemark">
                    <TextArea autoSize={{minRows: 5, maxRows: 10}} className={styles.textAreaLabelWidth}
                              style={{width: '100%', borderRadius: '4px'}} maxLength={500} showCount/>
                </Form.Item>
            </div>
            <Row>
                <table className={styles.tableStyle}>
                    <tbody>
                    <tr>
                        <td colSpan={4} className={styles.tabTitle}>主办律师信息</td>
                    </tr>
                    <tr className={styles.titleLine}>
                        <td className={styles.leftBord}>律师名称</td>
                        <td className={styles.leftBord}>联系电话</td>
                        <td className={styles.leftBord}>备注</td>
                        <td>操作</td>
                    </tr>
                    {lawyerList}
                    </tbody>
                </table>
            </Row>
        </Row>;

        return (

            <div className={`${styles.applyList} common_cardsStyleForApply`}>
                <Modal title="温馨提示" visible={this.state.confirm} onCancel={this.cancels} footer={null} width={440}>
                    <div style={{textAlign: 'center', marginBottom: 20}}>信息校验不通过，是否强制提交</div>
                    <Col style={{textAlign: 'center'}}><Button className="defaultBtn" onClick={this.cancels}>取消</Button>
                        <Button className="goldBtn" onClick={this.forceSub}>确定</Button></Col>
                </Modal>
                <div className={`${styles.addOredit} ${this.state.isShow == 2 ? styles.is_show : styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    <Form
                        ref={this.formRef}
                        labelAlign="left"
                        labelWrap
                        wrapperCol={{flex: 1}}
                        className="common_formStyle1 accountForm"
                        onFinish={this.onFinish}
                    >
                        {qq}

                        {this.state.nature === 'EXTERNAL' && this.state.checkAgency === '1' && lawInfo}

                        <Row>
                            <table className={styles.tableStyle}>
                                <tbody>
                                <tr>
                                    <td colSpan={5} className={styles.tabTitle}>银行账户信息</td>
                                </tr>
                                <tr className={styles.titleLine}>
                                    <td className={styles.leftBord}>户名</td>
                                    <td className={styles.leftBord}>银行账号</td>
                                    <td className={styles.leftBord}>开户行名称</td>
                                    <td className={styles.leftBord}>开户行号</td>
                                    <td>操作</td>
                                </tr>
                                {tt}
                                </tbody>
                            </table>
                        </Row>
                        <Col span={24} className="singleForm">
                            <Form.Item label="申请说明" name="remark" rules={[{required: true, message: '请填写申请说明'}]}>
                                <TextArea autoSize={{minRows: 5, maxRows: 10}} className="remarks" placeholder="请输入申请说明"
                                          style={{width: '100%', borderRadius: '4px'}} maxLength={500} showCount/>
                            </Form.Item>
                        </Col>
                        <Col span={24}
                             className={`${this.state.title != '新增客户' ? styles.is_show : styles.is_hide}`}><Button
                            className="goldBorderBtn" onClick={() => this.showRecord(true)}>修订记录</Button></Col>
                        <div
                            className={`${this.state.title != '新增客户' ? styles.is_show : styles.is_hide} ${styles.titles}`}
                            style={{marginTop: 20}}>审批记录
                        </div>
                        <Col className={`${this.state.title != '新增客户' ? styles.is_show : styles.is_hide}`}
                             span={24}><WorkFlowRd onRef={ref => this.$WorkFlowRd1 = ref}/></Col>
                        <Col span={24} className={styles.btns}>
                            <Button className="defaultBtn" onClick={() => {
                                this.setState({isShow: true}, () => {
                                    if (this.getQueryStr()) {
                                        authUrl('/backlog/createworkflow', this.props);
                                    }
                                });
                            }}>取消</Button>
                            <Button className="goldBtn" onClick={() => this.onFinish(1)}>保存</Button>
                            <Button className="goldBtn" onClick={() => this.onFinish(2)}>提交</Button>
                        </Col>
                    </Form>
                </div>
                <div className={`${this.state.isShow == 1 ? styles.is_show : styles.is_hide}`}>
                    <Card bordered={false} className="common_cardStyle">
                        <Form layout="inline" initialValues={{type: 'PERSON'}} ref={this.formRef1}
                              className={styles.filterForm}>
                            <Row style={{width: '100%'}}>
                                <Col>
                                    <Form.Item>
                                        <Input placeholder="请输入客户名称/证件号查询" value={this.state.searchName}
                                               onChange={this.handleChange}/>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Form.Item label="客户类型：">
                                        <Select onChange={this.handleChange1} value={this.state.type1}>
                                            <Select.Option value="">全部</Select.Option>
                                            <Select.Option value="PERSON">个人</Select.Option>
                                            <Select.Option value="COMPANY">有限公司</Select.Option>
                                            <Select.Option value="PARTNERSHIP">合伙企业</Select.Option>
                                            <Select.Option value="INDIVIDUAL_BUSINESS">个体工商户</Select.Option>
                                        </Select>
                                    </Form.Item>
                                </Col>
                                <Col>
                                    <Button className={`goldBtn`} onClick={() => this.getList(1)}>查询</Button>
                                    <Button className={`defaultBtn`} onClick={() => this.resets()}>重置</Button>
                                </Col>
                                <Col className="rightBtn">
                                    {ishasBtn(this.props.location.state, '变更客户性质') ?
                                        <Button className={`${styles.tt} goldBorderBtn`} onClick={() => {
                                            this.change();
                                        }}>变更客户性质</Button> : ''}
                                    {ishasBtn(this.props.location.state, '新增内部单位') ?
                                        <Button className={`${styles.tt} goldBorderBtn`} onClick={() => {
                                            this.addItem(1);
                                        }}>新增内部单位</Button> : ''}
                                    {ishasBtn(this.props.location.state, '新增外部客户') ?
                                        <Button className={`${styles.tt} goldBorderBtn`} onClick={() => {
                                            this.addItem(2);
                                        }}>新增外部客户</Button> : ''}
                                </Col>
                                {ishasBtn(this.props.location.state, '变更客户性质') ?
                                    <Button className={`${styles.tt} leftBtn goldBorderBtn`} onClick={() => {
                                        this.change();
                                    }}>变更客户性质</Button> : ''}
                                {ishasBtn(this.props.location.state, '新增内部单位') ?
                                    <Button className={`${styles.tt} leftBtn goldBorderBtn`} onClick={() => {
                                        this.addItem(1);
                                    }}>新增内部单位</Button> : ''}
                                {ishasBtn(this.props.location.state, '新增外部客户') ?
                                    <Button className={`${styles.tt} leftBtn goldBorderBtn`} onClick={() => {
                                        this.addItem(2);
                                    }}>新增外部客户</Button> : ''}
                            </Row>
                        </Form>
                    </Card>
                    <Row className="DeptList" style={{margin: 20}}>
                        <Spin spinning={this.state.loading} size="large" tip="努力加载中...">
                            <Table rowKey={e => e.customerNo} className="common_table"
                                   rowClassName={(record, index) => tableStyleFun(index)} scroll={{x: 1500}}
                                   columns={this.state.list} dataSource={this.state.data} pagination={paginationProps}/>
                        </Spin>
                    </Row>
                </div>
                <div className={`${styles.addOredit} ${this.state.isShow == 3 ? styles.is_show : styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    {recordList}
                    <Col style={{textAlign: 'center', margin: '40px'}}><Button className="goldBtn"
                                                                               onClick={this.cancelRecord}>关闭</Button></Col>
                </div>
                <Modal title="审批记录" className="moDalF4bg" forceRender width={960} visible={this.state.isModalVisible}
                       onCancel={this.hdCancel} footer={[
                    <Button className="goldBtn" onClick={this.hdCancel}>关闭</Button>
                ]}>
                    <WorkFlowRd onRef={ref => this.$WorkFlowRd2 = ref}/>
                </Modal>
                <div className={`${styles.addOredit} ${this.state.isShow == 4 ? styles.is_show : styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    <Form
                        ref={this.formRef2}
                        className="common_formStyle1 accountForm"
                    >
                        <Row gutter={24} key={2}>
                            <Col span={8}>
                                <Form.Item label="客户名称" name="name" rules={[{required: true, message: '客户名称为必填项'}]}>
                                    <Select
                                        showSearch
                                        placeholder={this.state.placeholder}
                                        defaultActiveFirstOption={false}
                                        showArrow={false}
                                        filterOption={false}
                                        onSearch={this.handleSearch}
                                        onChange={this.handleChangeName}
                                        notFoundContent={null}
                                    >
                                        {options}
                                    </Select>
                                </Form.Item>
                            </Col>
                            <Col span={8}></Col>
                            <Col span={8}></Col>
                            <Col span={8}>
                                <Form.Item label="客户类型">
                                    <div
                                        style={{lineHeight: '40px'}}> {this.state.checkIn.type == null ? '' : this.typeStr(this.state.checkIn.type)}</div>
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="客户性质">
                                    <div
                                        style={{lineHeight: '40px'}}>{this.state.checkIn.nature == null ? '' : this.state.checkIn.nature == 'INTERNAL' ? '内部' : '外部'}</div>
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="证件类型">
                                    <div
                                        style={{lineHeight: '40px'}}> {this.state.checkIn.type == null ? '' : this.state.checkIn.type == 'PERSON' ? '身份证' : '营业执照'}</div>
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="证件号">
                                    <div style={{lineHeight: '40px'}}> {this.state.checkIn.certNumber}</div>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row>
                            <Col span={24}>
                                <Form.Item className="remarks" label="变更原因" name="remark"
                                           rules={[{required: true, message: '变更原因为必填项'}]}>
                                    <TextArea autoSize={{minRows: 2, maxRows: 6}} className="remarks"
                                              placeholder="请输入变更原因" style={{width: '100%', borderRadius: '4px'}}
                                              maxLength={500} showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                        <Col span={24} className={styles.btns}>
                            <Button className="defaultBtn" onClick={() => {
                                this.setState({isShow: 1}, () => {
                                    if (this.getQueryStr()) {
                                        authUrl('/backlog/createworkflow', this.props);
                                    }
                                });
                            }}>取消</Button>
                            <Button className="goldBtn" onClick={this.changeType}>确定</Button>
                        </Col>
                    </Form>
                </div>
                <div className={`${styles.addOredit} ${this.state.isShow == 5 ? styles.is_show : styles.is_hide}`}>
                    <div className={styles.titles}>{this.state.title}</div>
                    <CrmShow column={this.state.columns}/>
                    <Col span={24}><Button className="goldBorderBtn"
                                           onClick={() => this.showRecord(false)}>修订记录</Button></Col>
                    <div className={styles.titles} style={{marginTop: 20}}>审批记录</div>
                    <Col span={24}><WorkFlowRd onRef={ref => this.$WorkFlowRd = ref}/></Col>
                    <Col style={{textAlign: 'center'}}><Button className="goldBtn" onClick={() => {
                        this.setState({isShow: 1});
                    }}>关闭</Button></Col>
                </div>

                <div className="fullScreenModal" style={{display: `${this.state.showToggle == 7 ? '' : 'none'}`}}>
                    <p className="fullScreenTitle">终止</p>
                    <Form ref={this.shutFormRef} name="shutForm" onFinish={this.submitShut}
                          className="common_formStyle accountForm">
                        <Row>
                            <Col span={24}>
                                <Form.Item label="申请说明：" name="remark" rules={[{required: true, message: '不能为空'}]}
                                           className="textareaForm">
                                    <TextArea autoSize={{minRows: 5, maxRows: 10}} placeholder="请输入申请说明" maxLength={500}
                                              showCount/>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                    <div className="FuscreenFooter">
                        <Button className="defaultBtn" onClick={() => {
                            this.setState({isShow: 1});
                        }}>关 闭</Button>
                        <Button className="goldBtn" onClick={this.submitShut}>提 交</Button>
                    </div>
                </div>
            </div>
        );
    }
}

export default withRouter(Apply);
