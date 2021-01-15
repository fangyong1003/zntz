import Login from '@view/Login.jsx';
import System from '@view/System.js';
import Menu from '@view/auth/menus.js';
import Role from '@view/auth/role.js';
import Dept from '@view/auth/dept.js';
import Staff from '@view/auth/staff.js';
import UBus from '@view/user/Bus.js';
import UBus22 from '@view/user/Bus22.js';

import WorkFlowList from '@view/workflow/WorkFlowList.jsx';
import WorkFlowConfig from '@view/workflow/WorkFlowConfig.jsx';
import Apply from '@view/crm/apply.jsx';
import AccountList from '@view/finance/AccountList.jsx';
import BalanceList from '@view/finance/BalanceList.jsx';
import FinanceApply from '@view/finance/FinanceApply.jsx';
import FinanceDataAccount from '@view/finance/FinanceDataAccount.jsx';
import FinanceList from '@view/finance/FinanceList.jsx';
import FinanceVerify from '@view/finance/FinanceVerify.jsx';
import PayManage from '@view/finance/PayManage.jsx';
import StatementList from '@view/finance/StatementList.jsx';
import WorkBench from '@view/WorkBench.jsx';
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
        path: "/workbench",
        component: WorkBench,
        exact: true,
      },
      {
        path: "/auth/menu",
        component: Menu,
        exact: true,
      },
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
        exact: true,
      },
      {
        path: "/auth/dept",
        component: Dept,
        exact: true,
      },
      {
        path: "/crm/apply",
        component: Apply,
        exact: true,
      },
      {
        path: "/auth/Staff",
        component: Staff,
        exact: true,
      },
      {
        path: "/finance/accountlist",
        component: AccountList,
        exact: true,
      },
      {
        path: "/finance/balancelist",
        component: BalanceList,
        exact: true,
      },
      {
        path: "/finance/financeapply",
        component: FinanceApply,
        exact: true,
      },
      {
        path: "/finance/financedataaccount",
        component: FinanceDataAccount,
        exact: true,
      },
      {
        path: "/finance/financelist",
        component: FinanceList,
        exact: true,
      },
      {
        path: "/finance/financeverify",
        component: FinanceVerify,
        exact: true,
      },
      {
        path: "/finance/paymanage",
        component: PayManage,
        exact: true,
      },
      {
        path: "/finance/statementlist",
        component: StatementList,
        exact: true,
      },
    ]
  }
];


//配置实际结构
const mockroute = [
  {
    path: "/workbench",
    component: WorkBench,
    name:'工作台',
  },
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
  },

  {
    path:'/finance',
    name:'财务管理',
    component:'',
    children:[
      {
        path: "/finance/accountlist",
        component: AccountList,
        name:'账户管理',
      },
      {
        path: "/finance/balancelist",
        component: BalanceList,
        name:'余额查询',
      },
      {
        path: "/finance/financeapply",
        component: FinanceApply,
        name:'财务申请',
      },
      {
        path: "/finance/financedataaccount",
        component: FinanceDataAccount,
        name:'财务数据统计',
      },
      {
        path: "/finance/financelist",
        component: FinanceList,
        name:'财务列表',
      },
      {
        path: "/finance/financeverify",
        component: FinanceVerify,
        name:'财务审批',
      },
      {
        path: "/finance/paymanage",
        component: PayManage,
        name:'支付管理',
      },
      {
        path: "/finance/statementlist",
        component: StatementList,
        name:'流水查询',
      },
    ]
  },
  {
    path: "/crm",
    name:'客户管理',
    component:'',
    children:[
      {
        path: "/crm/apply",
        component: Apply,
        name: '客户申请',
      },
    ]
  }
]


export {routes,mockroute}
