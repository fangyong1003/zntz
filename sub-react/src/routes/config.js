import Login from '../view/Login.jsx';
import System from '../view/System.js';
import Menu from '../view/auth/menus.js';
import Role from '../view/auth/role.js';
import Dept from '../view/auth/dept.js';
import Staff from '../view/auth/staff.js';
import UBus from '../view/user/Bus.js';
import UBus22 from '../view/user/Bus22.js';
import WorkFlowList from '../view/workflow/WorkFlowList.jsx';
import WorkFlowConfig from '../view/workflow/WorkFlowConfig.jsx';
//工作态路由结构
const routes = [
  {
    path: "/login",
    component: Login,
    exact: true,
  },
  {
    path: "/",
    component: System,
    routes: [
      {
        path: "/auth/menu",
        component: Menu,
        exact: true,
      },
      {
        path: "/auth/role",
        component: Role,
        exact: true,
      },
      {
        path: "/user/bus",
        component: UBus,
        exact: true,
      },
      {
        path: "/user/bus22",
        component: UBus22,
        exact: true,
      },
      {
        path: "/workflow/list",
        component: WorkFlowList,
        exact: true,
      },
      {
        path: "/workflow/congfig",
        component: WorkFlowConfig,
        name:'自定义配置',
      },
      {
        path: "/auth/dept",
        component: Dept,
        exact: true,
      },
      {
        path: "/auth/Staff",
        component: Staff,
        exact: true,
      },
    ]
  }
];


//配置实际结构
const mockroute = [
  {
    path:'/auth',
    name:'权限管理',
    component:'',
    children:[
      {
        path: "/auth/menu",
        component: Menu,
        name:'菜单管理',
      },
      {
        path: "/auth/role",
        component: Role,
        name:'角色管理',
      },
      {
        path: "/auth/dept",
        component: Dept,
        name:'部门管理',
      },
      {
        path: "/auth/Staff",
        component: Staff,
        name:'员工管理',
      },
    ]
  },
  {
    path:'/user',
    name:'客户管理',
    component:'',
    children:[
      {
        path: "/user/bus22",
        component: UBus,
        name:'菜单管理',
      },
      {
        path: "/user/bus",
        component: UBus22,
        name:'用户管理',
      },
    ]
  },
  {
    path:'/workflow',
    name:'工作流管理',
    component:'',
    children:[
      {
        path: "/workflow/list",
        component: WorkFlowList,
        name:'工作流列表',
      },
      {
        path: "/workflow/congfig",
        component: WorkFlowConfig,
        name:'自定义配置',
      },
    ]
  }
]


export {routes,mockroute}
