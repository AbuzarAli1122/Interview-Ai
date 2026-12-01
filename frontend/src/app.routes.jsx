import { createBrowserRouter } from 'react-router'
import Login from './features/auth/pages/Login'
import Register from './features/auth/pages/Register'
import HomePage from '../src/features/interview/pages/HomePage'
import Protected from './features/auth/components/Protected'
import Interview from './features/interview/pages/Interview'


export const router = createBrowserRouter([
    

    {
        path:'/login',
        element:<Login/>
    },
    {
        path:'/register',
        element:<Register/>
    },
        {
        path:'/',
        element:   <Protected> <HomePage/> </Protected>
    },
        {
        path:'/interview/:interviewId',
        element:   <Protected> <Interview/> </Protected>
    },
])