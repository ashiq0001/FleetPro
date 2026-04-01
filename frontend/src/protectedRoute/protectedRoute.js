import {Navigate} from 'react-router-dom'
import Cookies from 'js-cookie'


const ProtectedRoute = ({children,allowedRole}) => {
   const jwtToken = Cookies.get("jwt_token")
   const user = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : null

   if(!jwtToken){
    return <Navigate to='/login'/>
   }

    if(allowedRole && user?.role !== allowedRole){
        return <Navigate to='/login'/>
    }

    return children
}

export default ProtectedRoute;