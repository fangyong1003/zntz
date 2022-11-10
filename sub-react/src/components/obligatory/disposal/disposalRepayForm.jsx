/* 单户债权管理-自营处置申请-回款确认 */
import React, {Component} from 'react';
import {Form, Col, Row} from 'antd';
import '@/assets/css/public.scss';
import UploadFile from "@/components/common/uploadFile";

class DisposalRepayForm extends Component {
    materialsFormRef = React.createRef();

    state = {
        uploadFileArray: [
            {key: '1', formLabel: '回款凭证', formName: 'repayVoucher', refName: '$RepayVoucher'},
            {key: '2', formLabel: '其他资料', formName: 'otherDebtFile', refName: '$OtherDebtFile'}
        ]
    };

    componentDidMount() {
        this.props.onRef && this.props.onRef(this);
    }

    uploadCallBack = (fileList, formName) => {
        this.materialsFormRef.current.setFieldsValue({[formName]: fileList});
    };

    render() {
        return (
            <div>
                <p className="fullScreenTitle" style={{margin: '20px 0'}}>材料附件</p>
                <Form ref={this.materialsFormRef} labelWrap className="common_formStyle"
                      labelCol={{flex: '140px'}}>
                    <Row>
                        {
                            this.state.uploadFileArray.map(item => (
                                <Col xl={{span: 8}} lg={{span: 12}} key={item.key}>
                                    <Form.Item label={item.formLabel} name={item.formName}>
                                        <UploadFile onRef={ref => this[`${item.refName}`] = ref}
                                                    maxCount={item.maxCount || 10}
                                                    uploadCallBack={fileList => {
                                                        this.uploadCallBack(fileList, item.formName);
                                                    }}/>
                                    </Form.Item>
                                </Col>
                            ))
                        }
                    </Row>
                </Form>
            </div>
        );
    }
}

export default DisposalRepayForm;
