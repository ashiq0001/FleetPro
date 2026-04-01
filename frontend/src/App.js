import AllRequests from './pages/AllRequests';
import Dashboard from './pages/Dashboard';
import NewRequest from './pages/NewRequest'
import MyRequests from './pages/MyRequests'
import Login from './pages/Login'
import Drivers from './pages/Drivers';
import Vehicles from './pages/Vehicles';
import Users from './pages/Users'
import ProtectedRoute from './protectedRoute/protectedRoute';
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom'

const App = () => {
   return(
    <BrowserRouter>
    <Routes>
    <Route path='/' element={<Navigate to='/login'/>}/>
    <Route path='/login'  element={<Login/>}/>
    <Route path='/admin/dashboard' element={
      <ProtectedRoute allowedRole="ADMIN">
        <Dashboard/>
      </ProtectedRoute>
    }/>
    <Route path='/admin/all-requests' element={
      <ProtectedRoute allowedRole="ADMIN">
        <AllRequests/>
      </ProtectedRoute>
    }/>
    <Route path='/admin/drivers' element={
      <ProtectedRoute allowedRole="ADMIN">
        <Drivers/>
      </ProtectedRoute>
    }/>
    <Route path='/admin/vehicles' element={
      <ProtectedRoute allowedRole="ADMIN">
        <Vehicles/>
      </ProtectedRoute>
    }/>

    <Route path='/admin/users' element={
      <ProtectedRoute allowedRole="ADMIN">
        <Users/>
      </ProtectedRoute>}
    />

    <Route path='/user/my-requests' element={
      <ProtectedRoute allowedRole="USER">
        <MyRequests/>
      </ProtectedRoute>}/>
    <Route path='/user/request' element={
      <ProtectedRoute allowedRole="USER">
        <NewRequest/>
      </ProtectedRoute>
    }/>
    </Routes>
    </BrowserRouter>
   )
}

export default App;
