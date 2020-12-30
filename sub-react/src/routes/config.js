import Login from '../view/Login.jsx';
import System from '../view/System.js';
import Bus from '../view/Bus.js';
import Bus22 from '../view/Bus22.js';
import UBus from '../view/user/Bus.js';
import UBus22 from '../view/user/Bus22.js';
import Dashboard from '../view/dashboard.js';
const routes = [
  {
    path: "/login",
    component: Login,
    exact: true,
  },
  {
    path: "/",
    component: System,
    auth:false,
    routes: [
      {
        path: "/dashboard",
        component: Dashboard,
        exact: true,
        auth:false,
      },
      {
        path: "/bus",
        component: Bus,
        exact: true,
        auth:false,
      },
      {
        path: "/bus22",
        component: Bus22,
        exact: true,
        auth:false,
      },
      {
        path: "/user/bus",
        component: UBus,
        exact: true,
        auth:false,
      },
      {
        path: "/user/bus22",
        component: UBus22,
        exact: true,
        auth:false,
      },
    ]
  }
];
export default routes;
