import React, {Component} from 'react'
import {Row,Modal,Card,Button,Input,Select,Form,TreeSelect,message} from 'antd';
import './menus.scss'
import '@assets/css/public.scss'
import '@assets/css/crmapply.scss'
import Icon from '@ant-design/icons';
import * as API from '../../api/index'
const { TreeNode } = TreeSelect;
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
};
const MenuIcon = ({imgSrc}) => (
  <Icon
    component={() => (
      <img
        style={{width: '1em', height: '1em',marginBottom:'5px'}}
        src={imgSrc}
        alt="icon"
      />
    )}
  />
)
class Menu extends Component {
	formRef = React.createRef();
	state={
		list: [],
    isPass:true,
		visible:false,
		confirmLoading:false,
		isdis:false,
		treedis:false,
		title:'添加菜单',
    id:'',
    password:''
	}
	componentWillMount(){
		this.getList();
  }

	getList(){
			API.GET('/common/sys/v1/menu/allList').then((res)=>{
				if(res.code === '000000'){
					let pp = res.data;
					pp.map((item) =>{
						item.innner ='+';
						if(item.menuChilds.length>0){
							item.menuChilds.map((items) =>{
									items.innner ='+';
									if(items.menuChilds.length>0){
										items.menuChilds.map((itemss) =>{
												itemss.innner ='+';
										})
									}
							})
						}
					})
					this.setState({
						list:pp
					})
				}else{
					message.error(res.msg);
				}
			})
		}

	//展开菜单
	slideDown = (i)=>{
		var items = this.state.list[i];
		if(items.innner==='+'){
			items.innner = '-';
			this.setState({
						items: items
			});
		}else{
			items.innner = '+';
			this.setState({
						items: items
			});
		}
	}
//展开菜单
	slideDowns =(index,i) =>{
		var items = this.state.list[index].menuChilds[i];
		if(items.innner==='+'){
			items.innner = '-';
			this.setState({
						items: items
			});
		}else{
			items.innner = '+';
			this.setState({
						items: items
			});
		}
	}

	handleCancel =()=>{
		this.resets();
		this.setState({
					visible:false,
					confirmLoading:false
		});
	}

//提交
	onFinish = async(values) => {
		 const fieldsValue = await this.formRef.current.validateFields();
		 if(fieldsValue){
			 this.setState({
						 confirmLoading:true
			 });
       if(this.state.title=="添加菜单"){
         API.POST('/common/sys/v1/menu/save',fieldsValue).then((res)=>{
   				if(res.code === '000000'){
   					this.setState({
   						visible:false,
              confirmLoading:false
   					})
   					message.success('操作成功！');
   					this.getList();
   				}else{
   					message.error(res.msg);
   				}
   			})
       }else{
         API.POST('/common/sys/v1/menu/edit',fieldsValue).then((res)=>{
   				if(res.code === '000000'){
   					this.setState({
   						visible:false,
              			confirmLoading:false
   					})
   					message.success('操作成功！');
   					this.getList();
   				}else{
   					message.error(res.msg);
   				}
   			})

       }
		 }
	};

	resets = async() => {
		 const fieldsValue = await this.formRef.current.resetFields();
	};

	onGenderChange = (value) => {
	    switch (value) {
	      case '1':
				this.setState({
							isdis: false
				});
	        return;
	      case '0':
				this.setState({
							isdis: true
				});
	        return;

	    }
	  }

		adds =async(tag,x,y)=>{
			this.setState({
						visible: true,
			});
      this.resets();
	 		if(tag==1){
        //二级菜单新增
			await	this.formRef.current.setFieldsValue({
					parentPerms:this.state.list[x].perms,
          isMenu:'1'
				});
				this.setState({
					title:'添加菜单',
          treedis:true,
          isdis:false
				})
			}else if(tag==2){
        //三级菜单新增
			await	this.formRef.current.setFieldsValue({
					parentPerms:this.state.list[x].menuChilds[y].perms,
          isMenu:'0'
				});
				this.setState({
					title:'添加菜单',
          treedis:true,
          isdis:true
				})
			}else{
        //一菜单新增
        await	this.formRef.current.setFieldsValue({
            isMenu:'1'
          });
				this.setState({
					title:'添加菜单',
          treedis:false,
          isdis:false
				})
			}
		}

		edit = async(tag,x,y,z)=>{
			this.setState({
						visible: true,
            title:'编辑菜单',
			});
      this.resets();
	 		if(tag==1){
			await	this.formRef.current.setFieldsValue({
					parentPerms:this.state.list[x].parentPerms,
					remark:this.state.list[x].remark,
					href:this.state.list[x].href,
					path:this.state.list[x].path,
					name:this.state.list[x].name,
					sort:this.state.list[x].sort,
					isMenu:this.state.list[x].isMenu,
					perms:this.state.list[x].perms,
          			id:this.state.list[x].id,
          			iconCls:this.state.list[x].iconCls,
				});
				this.setState({
					treedis:true,
          			isdis:this.state.list[x].isMenu==='1'?false:true
				})
			}else if(tag==2){
			await	this.formRef.current.setFieldsValue({
					parentPerms:this.state.list[x].menuChilds[y].parentPerms,
					remark:this.state.list[x].menuChilds[y].remark,
					href:this.state.list[x].menuChilds[y].href,
					path:this.state.list[x].menuChilds[y].path,
					name:this.state.list[x].menuChilds[y].name,
					sort:this.state.list[x].menuChilds[y].sort,
					isMenu:this.state.list[x].menuChilds[y].isMenu,
					perms:this.state.list[x].menuChilds[y].perms,
          id:this.state.list[x].menuChilds[y].id
				});
				this.setState({
					treedis:true,
          isdis:this.state.list[x].menuChilds[y].isMenu==='1'?false:true
				})
			}else if(tag==3){
			await	this.formRef.current.setFieldsValue({
					parentPerms:this.state.list[x].menuChilds[y].menuChilds[z].parentPerms,
					remark:this.state.list[x].menuChilds[y].menuChilds[z].remark,
					href:this.state.list[x].menuChilds[y].menuChilds[z].href,
					path:this.state.list[x].menuChilds[y].menuChilds[z].path,
					name:this.state.list[x].menuChilds[y].menuChilds[z].name,
					sort:this.state.list[x].menuChilds[y].menuChilds[z].sort,
					isMenu:this.state.list[x].menuChilds[y].menuChilds[z].isMenu,
					perms:this.state.list[x].menuChilds[y].menuChilds[z].perms,
          			id:this.state.list[x].menuChilds[y].menuChilds[z].id
				});
				this.setState({
					treedis:true,
          			isdis:this.state.list[x].menuChilds[y].menuChilds[z].isMenu==='1'?false:true
				})
			}
		}

		del =(perms)=>{
			API.POST('/common/sys/v1/menu/delete',{perms:perms}).then((res)=>{
				if(res.code === '000000'){
					message.success('操作成功！');
					this.getList();
				}else{
					message.error(res.msg);
				}
			})
		}

    changePass=(e)=>{
      this.setState({
        password:e.target.value
      })
    }
    adminsub(){
      if(this.state.password=='123890'){
        this.setState({
          isPass:false
        })
      }else{
        message.error('密码错误！');
      }
    }

	render(){
    const { stage } = this.state.list;
    let strust =[];
    let stageList = [];
		let tree = [];

    if(this.state.isPass){
      strust.push(
        <Form className="common_formStyle" style={{padding:'20px'}}>
          <Form.Item label="准入密码：">
              <Input type='password' placeholder="请输入" onChange={this.changePass} style={{width:'300px'}}/>
          </Form.Item>
          <Button className='goldBtn' onClick={() =>this.adminsub()}>确定</Button>
        </Form>
      )
    }else{
      strust.push(
        <div>
          <Card bordered={false}   className="common_cardStyle">
            <Row >
                <Button className='goldBorderBtn' onClick={() =>this.adds(0)}>新增</Button>
            </Row>
          </Card>
          <Row style={{margin:20}}>
          <ul className="menuList">
              <li className="title">
                <span>菜单名称</span>
                <span style={{width:'150px'}}>排序</span>
                <span style={{width:'300px'}}>链接地址</span>
                <span>备注</span>
                <span>操作</span>
              </li>
              {stageList}
            </ul>
          </Row>
        </div>
      )

    }
		//列表
    if ( this.state.list &&  this.state.list.length > 0) {
            this.state.list.map((item, index) => (
               stageList.push(
                 <li className="content" key={index}>
                   <span>
                     <span className="openMenu" onClick={() =>this.slideDown(index)}>{item.innner}</span>
                     <span>{item.name}</span>
                   </span>
                   <span style={{width:'150px'}}>{item.sort}</span>
                   <span style={{width:'300px'}}>{item.href}</span>
                   <span>{item.remark}</span>
                   <span className="btns">
                    <a className="goldLink" onClick={() =>this.edit(1,index)}>编辑</a>
                    <a className="goldLink" onClick={() =>this.adds(1,index)}>添加</a>
                    <a className="goldLink" onClick={() =>this.del(item.perms)}>删除</a>
                   </span>
                   {
                       item.menuChilds.map((secondItem, i) =>
                       <ul className="secondMenu" key={i} style={{display: (item.innner==='-') ? "block" : "none"}}>
                         <li >
                             <span>
                               <span className="openMenu" onClick={() =>this.slideDowns(index,i)}>{secondItem.innner}</span>
                               <span>{secondItem.name}</span>
                             </span>
                             <span style={{width:'150px'}}>{secondItem.sort}</span>
                             <span style={{width:'300px'}}>{secondItem.href}</span>
                             <span>{secondItem.remark}</span>
                             <span className="btns">
							 	<a className="goldLink"  onClick={() =>this.edit(2,index,i)}>编辑</a>
								<a className="goldLink" onClick={() =>this.adds(2,index,i)}>添加</a>
								<a className="goldLink"  onClick={() =>this.del(secondItem.perms)}>删除</a>							 
                             </span>

                             {
                                 secondItem.menuChilds.map((thirdItem, j) =>
                                 <ul className="thirdMenu" key={j}  style={{display: (secondItem.innner==='-') ? "block" : "none"}}>
                                   <li >
                                       <span>
                                         <span>{thirdItem.name}</span>
                                       </span>
                                       <span style={{width:'150px'}}>{thirdItem.sort}</span>
                                       <span style={{width:'300px'}}>{thirdItem.href}</span>
                                       <span>{thirdItem.remark}</span>
                                       <span className="btns">
											<a className="goldLink" onClick={() =>this.edit(3,index,i,j)}>编辑</a>
											<a  className="goldLink" onClick={() =>this.del(thirdItem.perms)}>删除</a>
                                       </span>
                                   </li>
                                </ul>
                                 )
                             }

                         </li>
                      </ul>
                       )
                   }
                 </li>
               )
           ))
       }

			 if ( this.state.list &&  this.state.list.length > 0) {
	             this.state.list.map((item, x) => (
	                tree.push(
											<TreeNode value={item.id} title={item.name} key={item.id}>
												{
														item.menuChilds.map((secondItem, y) =>(
															<TreeNode value={secondItem.id} title={secondItem.name} key={secondItem.id}></TreeNode>
														)
													)
												}
											</TreeNode>
									)
								)
							)
					}



  		return (
  			<div >
					<Modal
		        title={this.state.title}
						forceRender
            className="moDalF4bg"
		        visible={this.state.visible}
		        onOk={this.onFinish}
						confirmLoading={this.state.confirmLoading}
		        onCancel={this.handleCancel}
            footer={[
              <Button className="defaultBtn" onClick={this.handleCancel}>
                取消
              </Button>,
              <Button className="goldBtn" onClick={this.onFinish}>
                确定
              </Button>,
            ]}
						maskClosable={false}
						width={960}
		      >
					<Form
							{...layout}
              className="common_cardsStyle paddingR"
							ref={this.formRef}
							onFinish={this.onFinish}
						>
              <div className='FromRow'>
								<Form.Item
										className="columns"
										label="选择是否菜单"
										name="isMenu"
										rules={[
											{
												required: true,
												message: '请选择是否菜单',
											},
										]}
										>
									<Select  onChange={this.onGenderChange}>
										<Select.Option  value="1">是</Select.Option>
										<Select.Option  value="0">否</Select.Option>
									</Select>
								</Form.Item>
								<Form.Item
									className="columns"
									label="父级菜单"
									name="parentPerms"
									rules={[
										{
											required: true,
											message: '请选择父级菜单',
										},
									]}
								>
								<TreeSelect
										disabled={this.state.treedis}
										dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
										placeholder="请选择"
										allowClear
										treeDefaultExpandAll
									>
										{tree}
									</TreeSelect>
								</Form.Item>
              </div>
              <div className='FromRow'>
								<Form.Item
									className="columns"
									label="图标"
									name="iconCls"
								>
								<Select disabled={this.state.isdis}>
									<Select.Option  value="1.png"><MenuIcon  imgSrc={require('@/assets/image/1.png')}  />财务管理</Select.Option>
									<Select.Option  value="2.png"><MenuIcon  imgSrc={require('@/assets/image/2.png')}  />担保品管理</Select.Option>
									<Select.Option  value="3.png"><MenuIcon  imgSrc={require('@/assets/image/3.png')}  />风险管理</Select.Option>
									<Select.Option  value="4.png"><MenuIcon  imgSrc={require('@/assets/image/4.png')}  />工作流管理</Select.Option>
									<Select.Option  value="5.png"><MenuIcon  imgSrc={require('@/assets/image/5.png')}  />工作台Icon</Select.Option>
									<Select.Option  value="6.png"><MenuIcon  imgSrc={require('@/assets/image/6.png')}  />合同管理</Select.Option>
									<Select.Option  value="7.png"><MenuIcon  imgSrc={require('@/assets/image/7.png')}  />客户管理</Select.Option>
									<Select.Option  value="8.png"><MenuIcon  imgSrc={require('@/assets/image/8.png')}  />我的事项</Select.Option>
									<Select.Option  value="9.png"><MenuIcon  imgSrc={require('@/assets/image/9.png')}  />系统设置</Select.Option>
									<Select.Option  value="10.png"><MenuIcon  imgSrc={require('@/assets/image/10.png')}  />项目管理</Select.Option>
									<Select.Option  value="11.png"><MenuIcon  imgSrc={require('@/assets/image/11.png')}  />资产管理</Select.Option>
									<Select.Option  value="12.png"><MenuIcon  imgSrc={require('@/assets/image/12.png')}  />日志管理</Select.Option>
								</Select>
							</Form.Item>
							<Form.Item
								className="columns"
								label="排序号"
								name="sort"
								rules={[
									{
										required: true,
										message: '请输入排序号',
									},
								]}
							>
							<Input />
							</Form.Item>
            </div>
            <div className='FromRow'>
              <Form.Item
								className="columns"
								label="id"
								name="id"
                style={{display:'none'}}
							>
							<Input />
							</Form.Item>
							<Form.Item
								className="columns"
								label="菜单名称"
								name="name"
								rules={[
									{
										required: true,
										message: '请输入菜单名称',
									},
								]}
							>
								<Input />
							</Form.Item>
            </div>
            <div className='FromRow'>
							<Form.Item
								className="columns"
								label="权限"
								name="perms"
								rules={[
									{
										required: true,
										message: '请输入权限',
									},
								]}
							>
								<Input />
							</Form.Item>
							<Form.Item
								className="columns"
								label="链接地址"
								name="href"
								rules={[
									{
										required: !this.state.isdis,
										message: '请输入链接地址',
									},
								]}
							>
								<Input disabled={this.state.isdis} />
							</Form.Item>
            </div>
            <div className='FromRow'>
							<Form.Item
								className="columns"
								label="目录地址"
								name="path"
								rules={[
									{
										required: !this.state.isdis,
										message: '请输入目录地址',
									},
								]}
							>
								<Input disabled={this.state.isdis} />
							</Form.Item>
							<Form.Item
								className="columns"
								label="备注"
								name="remark"
								rules={[
									{
										required: true,
										message: '请输入备注',
									},
								]}
							>
								<Input />
							</Form.Item>
          </div>
						</Form>
		      </Modal>
          <div>
            {strust}
          </div>
  			</div>
  		)
  }
}

export default Menu
