import { useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Card from "react-bootstrap/Card"
import InputGroup from "react-bootstrap/InputGroup";
import { EyeOff,Eye} from "lucide-react";
import Cookies from "js-cookie"
import {useNavigate} from 'react-router-dom'
import Toast from "react-bootstrap/Toast";
import ToastContainer from "react-bootstrap/ToastContainer";


const UserLogin = () => {

  const [isRegister, setIsRegister] = useState(false);
  
  const [toastMsg,setToast] = useState('')
  
  const [showToast,setShowToast] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    contact : ""
  });

  const [showPassword, toggleShowPassword] = useState(false)

  const [error,setError] = useState("")
  
  const redirect = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isRegister?"http://localhost:5000/api/register" : "http://localhost:5000/api/login"
    
    const payload = isRegister
    ? { ...formData, role: "USER" }
    : formData;

    const options = {
      method:"POST",
      headers:{
        "Content-Type":"application/json"},
      body:JSON.stringify(payload)
    }

    const response = await fetch(url,options)

    const data = await response.json()
    
    if (response.ok) {

        if (isRegister) {
          setToast("Registration Successful!");
          setShowToast(true);
          setIsRegister(false);
          setFormData({
            name: "",
            email: "",
            password: "",
            contact: ""
          });
        } 
        
        else {
          Cookies.set("jwt_token", data.jwtToken);
          Cookies.set("user",JSON.stringify(data.user))
          setFormData({
            name: "",
            email: "",
            password: "",
            contact: ""
          });
          redirect("/user/request");
        }

      } else {
        setError(data.err_msg);
      }
   }

    return (
    
    <div>
      <Card className="shadow p-3 mb-5 rounded h-100">
      <h4 className="text-center mb-3">
        {isRegister ? "User Register" : "User Login"}
      </h4>

      <Form onSubmit={handleSubmit}>
        {isRegister && (
          <Form.Group className="mb-3">
            <Form.Label>Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              placeholder="enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </Form.Group>
        )}

        <Form.Group className="mb-3">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            name="email"
            placeholder="enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </Form.Group>
        
          {isRegister && (<Form.Group className="mb-3">
          <Form.Label>Contact</Form.Label>
          <Form.Control
            type="tel"
            name="contact"
            placeholder="enter your contact"
            value={formData.contact}
            onChange={handleChange}
            required
          />
        </Form.Group>)}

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

        <Button type="submit" variant="primary" className="w-100">
          {isRegister ? "Register" : "Login"}
        </Button>
      </Form>

      <div className="text-center mt-3">
        {isRegister ? (
          <p>
            Already have an account?{" "}
            <span
              style={{ cursor: "pointer", color: "blue" }}
              onClick={() => setIsRegister(false)}
            >
              Login
            </span>
          </p>
        ) : (
          <p>
            Don’t have an account?{" "}
            <span
              style={{ cursor: "pointer", color: "blue" }}
              onClick={() => setIsRegister(true)}
            >
              Register
            </span>
          </p>
        )}
      </div>
      {error.length !== 0?(<p className="text-danger">{error}</p>):""}
      </Card>
      <ToastContainer position="top-center" className="p-3">
                    <Toast
                      bg="success"
                      onClose={() => setShowToast(false)}
                      show={showToast}
                      delay={3000}
                      autohide
                    >
                      <Toast.Body className="text-white">{toastMsg}</Toast.Body>
                    </Toast>
      </ToastContainer>
    </div>
  );
};

export default UserLogin;