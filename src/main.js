import { createApp }  from 'vue'
import { createPinia } from 'pinia'
import Toast           from 'vue-toastification'
import router          from '@/router'
import App             from '@/App.vue'

import 'vue-toastification/dist/index.css'
import '@/assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Toast, {
  position:       'top-right',
  timeout:        3500,
  closeOnClick:   true,
  pauseOnHover:   true,
  draggable:      false,
  hideProgressBar: false,
})

app.mount('#app')
