import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './styles/base.css'

// 应用入口仅负责注册全局插件并挂载根组件，避免在入口文件中混入业务逻辑。
const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
