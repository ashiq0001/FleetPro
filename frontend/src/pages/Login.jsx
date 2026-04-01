import { useState } from "react";
import Button from "react-bootstrap/Button";
import AdminLogin from "../components/AdminLogin";
import UserLogin from "../components/UserLogin";
import {CircleUser,Users} from 'lucide-react'
import {Navigate} from 'react-router-dom'
import Cookies from "js-cookie";

const roles = {
  ADMIN: "ADMIN",
  USER: "USER",
};

const Login = () => {
  const [tab, setTab] = useState(roles.USER);

  const jwtToken = Cookies.get("jwt_token");
  const userCookie = Cookies.get("user");

    if (jwtToken !== undefined) {
      const user = userCookie ? JSON.parse(userCookie) : null;
      const targetPath = user?.role === "ADMIN" ? "/admin" : `/user/my-requests?userId=${user?.id}`;
      return <Navigate to={targetPath} replace={true} />
    }

  return (
    <div className="d-flex flex-column align-items-center justify-content-center vh-100">
      
      <div className="mb-3">
        <Button
          variant={tab === roles.ADMIN ? "dark" : "light"}
          onClick={() => setTab(roles.ADMIN)}
          className="fs-6 text-center"

        >
          <CircleUser className="me-2" size={18}/>
          Admin
        </Button>

        <Button
          variant={tab === roles.USER ? "primary" : "light"}
          onClick={() => setTab(roles.USER)}
          className="fs-6 text-center" 
        > 
          <Users className = "me-2" size={18}/>
          User
        </Button>
      </div>

      <div style={{ width: "350px" }}>
        {tab === roles.ADMIN && <AdminLogin />}
        {tab === roles.USER && <UserLogin />}
      </div>
    </div>
  );
};

export default Login;