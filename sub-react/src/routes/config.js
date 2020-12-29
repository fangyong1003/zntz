import Login from '../view/Login.js';
import System from '../view/System.js';
import Bus from '../view/Bus.js';
import Bus22 from '../view/Bus22.js';

const routes = [
  {
    path: "/",
    component: Login,
    exact: true,
  },
  {
    path: "/system",
    component: System,
    auth:false,
    routes: [
      {
        path: "/system/bus",
        component: Bus,
        exact: true,
        auth:false,
      },
      {
        path: "/system/bus22",
        component: Bus22,
        exact: true,
        auth:false,
      },
    ]
  }
];
export default routes;
