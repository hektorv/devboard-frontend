import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './styles.css'

import ProjectsView from '@/views/ProjectsView.vue'
import BoardView from '@/views/BoardView.vue'
import TasksView from '@/views/TasksView.vue'
import UsersView from '@/views/UsersView.vue'

const routes = [
	{ path: '/', redirect: '/projects' },
	{ path: '/projects', component: ProjectsView },
	{ path: '/board', component: BoardView },
	{ path: '/tasks', component: TasksView },
	{ path: '/users', component: UsersView }
]

const router = createRouter({ history: createWebHistory(), routes })

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
