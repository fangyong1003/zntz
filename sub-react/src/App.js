import React from 'react';
import './App.css';
import {First} from './routes/index';
import { ConfigProvider } from 'antd';
import zh_CN from 'antd/lib/locale-provider/zh_CN';

function App() {
  return (
    <ConfigProvider locale={zh_CN}>
         <First/>
      </ConfigProvider>
  );
}

export default App;
