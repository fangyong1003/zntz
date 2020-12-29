import React,{Component} from 'react';
import {SystemRouter} from '../routes/index';
import {withRouter} from "react-router-dom";
import 'antd/dist/antd.css';
import '../style/index.css';
import { Layout, Menu, Breadcrumb } from 'antd';
import {
  DesktopOutlined,
  PieChartOutlined,
  FileOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';

const { Header, Content, Footer, Sider } = Layout;
const { SubMenu } = Menu;
class System extends Component  {
  state = {
    collapsed: false,
  };

  onCollapse = collapsed => {

    this.setState({ collapsed });
  };

  handleClick = e => {
    console.log(this.props);
    this.props.history.push(e.key)
  };
  render() {
     const { collapsed } = this.state;
    return (

      // const elements=[];
      //     this.props.routes.forEach((item)=>{
      //     elements.push(
      //       <div>
      //         {item.name}&nbsp;
      //         <a>{item.address}</a>
      //         <hr/>
      //       </div>
      //     )
      //   });

      <Layout style={{ minHeight: '100vh' }}>
        <Sider collapsible collapsed={collapsed} onCollapse={this.onCollapse}>
          <div className="logo" />
          <Menu theme="dark" defaultSelectedKeys={['1']} mode="inline"   onClick={this.handleClick}>
            <Menu.Item key="/11" icon={<PieChartOutlined />}>
              首页
            </Menu.Item>
            <SubMenu key="sub1" icon={<UserOutlined />} title="菜单">
              <Menu.Item key="/bus">yonghu</Menu.Item>
             <Menu.Item key="/bus22">bus22</Menu.Item>
            </SubMenu>
            <SubMenu key="sub2" icon={<UserOutlined />} title="用户">
              <Menu.Item key="/user/bus">bus</Menu.Item>
             <Menu.Item key="/user/bus22">bus22</Menu.Item>
            </SubMenu>
          </Menu>
           // 渲染菜单是需要树状路由结构
        </Sider>
        <Layout className="site-layout">
          <Header className="site-layout-background" style={{ padding: 0 }} />
          <Content style={{ margin: '0 16px' }}>
            <div className="site-layout-background" style={{ padding: 24, minHeight: 360 }}>
              <SystemRouter  style={{ float:'left' }}/>
              // 渲染systemRouter是需要平级路由结构的
            </div>
          </Content>
          <Footer style={{ textAlign: 'center' }}>Ant Design ©2018 Created by Ant UED</Footer>
        </Layout>
      </Layout>
    );
  }
}
export default withRouter(System);
