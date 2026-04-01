import { useState} from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Card from "react-bootstrap/Card"
import InputGroup from 'react-bootstrap/InputGroup'
import {EyeOff,Eye} from 'lucide-react'
import Cookies from 'js-cookie'
import {useNavigate} from 'react-router-dom'


const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, toggleShowPassword] = useState(false)

  const [error , setError] = useState("")
  
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url='http://localhost:5000/api/login'
    
    const options =  
    {method:"POST",
    headers:{
      "Content-Type":"application/json"
    },
    body:JSON.stringify(formData)
   }

    const response = await fetch(url,options)
    const data = await response.json()

    if(response.ok){
       Cookies.set("jwt_token", data.jwtToken)

       Cookies.set("user", JSON.stringify(data.user))

      navigate("/admin/all-requests",{replace:true})
    }
    else{
      setError(data.err_msg)
    }

  };
  

  
  return (
    <Card className="shadow p-3 mb-5 rounded h-100">
    <h4 className="text-center mb-3">Admin Login</h4> 
    <Form onSubmit={handleSubmit} className="mt-3">
      <Form.Group className="mb-3">
        <Form.Label>Admin Email</Form.Label>
        <Form.Control
          type="email"
          name="email"
          value={formData.email}
          placeholder="enter your e-mail"
          onChange={handleChange}
          required
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Password</Form.Label>
        <InputGroup>
        <Form.Control
          type={showPassword ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          placeholder="enter your password"
          className="border-end-0"
        />

        <Button
          type="button"
          variant="light"
          className="border-start-0"
          onClick={() => toggleShowPassword(prev => !prev)}
        >
          {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
        </Button>
      </InputGroup>
        
      </Form.Group>

      <Button type="submit" variant="dark" className="w-100">
        Login
      </Button>
    </Form>
    {error.length !== 0 ? (<p className="text-danger">{error}</p>):""}
    </Card>
  );
};

export default AdminLogin;