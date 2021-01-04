import React, {Component} from 'react'
import {Row,Modal,Space,Button,Input,Select,Form,TreeSelect} from 'antd';
import {observer} from 'mobx-react'
import './menus.scss'
const { TreeNode } = TreeSelect;
const layout = {
  labelCol: {
    span: 8,
  },
  wrapperCol: {
    span: 16,
  },
};
class Menu extends Component {
	formRef = React.createRef();
	state={
		list: [
      {
        id:'1',
        name: '菜单名称x',
        sort: '1',
        herf: '/',
        remark:'备注1',
				innner:'+',
        menuChilds:[
          {
            id:'2',
            name: '菜单名称x-1',
            sort: '1',
            herf: '/',
            remark:'备注2',
							innner:'+',
            menuChilds:[
              {
                id:'3',
                name: '菜单名称z',
                sort: '1',
                herf: '/',
                remark:'备注3-1',
									innner:'+',
              },
              {
                id:'4',
                name: '菜单名称z-1',
                sort: '1',
                herf: '/',
                remark:'备注3-2',
									innner:'+',
              }
            ]
          }
        ]
      },
			{
				id:'5',
        name: '菜单名称y',
        sort: '1',
        herf: '/',
        remark:'备注1',
				innner:'+',
				menuChilds:[
					{
						id:'6',
						name: '菜单名称y-1',
						sort: '1',
						herf: '/',
						remark:'备注2',
							innner:'+',
						menuChilds:[]
					}
				]
			}
    ],
		visible:false,
		confirmLoading:false,
		isdis:false,
		detailValue:{
			name:"",
			remark:'',
			parentId:[],
			href:'',
			iconCls:'',
			sort:0,
			isMenu:'',
			perms:'',
			path:'',
		},
		treedis:false
	}
	componentWillMount(){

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


	onFinish = async(values) => {
		 const fieldsValue = await this.formRef.current.validateFields();
		 if(fieldsValue){
			 this.setState({
						 confirmLoading:true
			 });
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
						visible: true
			});
	 		if(tag==1){
			await	this.formRef.current.setFieldsValue({
					parentId:this.state.list[x].id,
				});
			}else if(tag==2){
			await	this.formRef.current.setFieldsValue({
					parentId:this.state.list[x].menuChilds[y].id,
				});
			}
		}

		edit = async(tag,x,y,z)=>{
			this.setState({
						visible: true
			});
	 		if(tag==1){
			await	this.formRef.current.setFieldsValue({
					parentId:this.state.list[x].id,
					remark:this.state.list[x].remark,
					href:this.state.list[x].href,
					username:this.state.list[x].name,
					sort:this.state.list[x].sort,
				});
				this.setState({
					treedis:true
				})
			}else if(tag==2){
			await	this.formRef.current.setFieldsValue({
					parentId:this.state.list[x].menuChilds[y].id,
					remark:this.state.list[x].menuChilds[y].remark,
					href:this.state.list[x].menuChilds[y].href,
					username:this.state.list[x].menuChilds[y].name,
					sort:this.state.list[x].menuChilds[y].sort
				});
				this.setState({
					treedis:true
				})
			}else if(tag==3){
			await	this.formRef.current.setFieldsValue({
					parentId:this.state.list[x].menuChilds[y].menuChilds[z].id,
					remark:this.state.list[x].menuChilds[y].menuChilds[z].remark,
					href:this.state.list[x].menuChilds[y].menuChilds[z].href,
					username:this.state.list[x].menuChilds[y].menuChilds[z].name,
					sort:this.state.list[x].menuChilds[y].menuChilds[z].sort
				});
				this.setState({
					treedis:true
				})
			}
		}

		del =(tag,x,y,z)=>{

		}

	render(){
    const { stage } = this.state.list;
    let stageList = [];
		let tree = [];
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
                   <span>
                    <Button type="link"  onClick={() =>this.edit(1,index)}>编辑</Button>
                    <Button type="link" onClick={() =>this.adds(1,index)}>添加</Button>
                    <Button type="link"  onClick={() =>this.del(1,index)}>删除</Button>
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
                             <span>
															 <Button type="link"  onClick={() =>this.edit(2,index,i)}>编辑</Button>
															 <Button type="link" onClick={() =>this.adds(2,index,i)}>添加</Button>
															 <Button type="link"  onClick={() =>this.del(2,index,i)}>删除</Button>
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
                                       <span>
																				 <Button type="link"  onClick={() =>this.edit(3,index,i,j)}>编辑</Button>
																				 <Button type="link"  onClick={() =>this.del(3,index,i,j)}>删除</Button>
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
  			<div>
					<Modal
		        title="编辑菜单"
						forceRender
		        visible={this.state.visible}
		        onOk={this.onFinish}
						confirmLoading={this.state.confirmLoading}
		        onCancel={this.handleCancel}
						okText="确认"
						maskClosable={false}
				 		cancelText="取消"
						width={800}
		      >
					<Form
							{...layout}
							ref={this.formRef}
							onFinish={this.onFinish}
						>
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
									name="parentId"
									rules={[
										{
											required: true,
											message: '请选择父级菜单',
										},
									]}
								>
								<TreeSelect
										style={{ width: '100%' }}
										disabled={this.state.treedis}
										dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
										placeholder="请选择"
										allowClear
										treeDefaultExpandAll
									>
										{tree}
									</TreeSelect>
								</Form.Item>
								<Form.Item
									className="columns"
									label="图标"
									name="iconCls"
								>
								<Select disabled={this.state.isdis}>
									<Select.Option  value="1">是</Select.Option>
									<Select.Option  value="0">否</Select.Option>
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
							<Form.Item
								className="columns"
								label="菜单名称"
								name="username"
								rules={[
									{
										required: true,
										message: '请输入菜单名称',
									},
								]}
							>
								<Input />
							</Form.Item>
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
										required: true,
										message: '请输入链接地址',
									},
								]}
							>
								<Input disabled={this.state.isdis} />
							</Form.Item>
							<Form.Item
								className="columns"
								label="目录地址"
								name="path"
								rules={[
									{
										required: true,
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
						</Form>
		      </Modal>
  			<Row style={{marginBottom:20}}>
  					<Button type="primary" onClick={() =>this.adds(0)}>新增</Button>
  			</Row>
  				<Row style={{marginBottom:20}}>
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
}

export default Menu
