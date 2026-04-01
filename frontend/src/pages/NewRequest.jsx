import Sidebar from "../components/Sidebar"
import { useState } from "react";
import{Card,Form,Container,Row,Col,Toast,ToastContainer} from 'react-bootstrap'
import { PlusCircle , CircleCheck , CircleX} from "lucide-react"
import  Cookies from "js-cookie";



const NewRequest = () => {
    
    const[formData,setFormData] = useState({
        source: "",
        destination: "",
        date: "",
        time: "",
        weightage: "",
        description: ""
    }) 
    
    const [toastMsg,setToastMsg] = useState('')

    const [showToast,setShowToast] = useState(false)

    const [toastBg,setToastBg] = useState('')

    const handleInput = (e) => {
        setFormData({
        ...formData,
        [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const url = 'http://localhost:5000/api/new-request'
        
        const userCookie = Cookies.get('user')

        const user = userCookie ? JSON.parse(userCookie):null
        
        console.log("Cookie:", userCookie) 
        
        console.log("User:", user)

        const payload = {
         userId: user?.id,
        ...formData
        }
        
        console.log(payload)
        
    const options = {
      method:"POST",
      headers:{
        "Content-Type":"application/json"},
      body:JSON.stringify(payload)
    }
    
    const response = await fetch(url,options)

    const data = await response.json()

    if(response.ok){
       setToastBg('success')
       setToastMsg(data.msg)
       setShowToast(true)
       setFormData({
        source: "",
        destination: "",
        date: "",
        time: "",
        weightage: "",
        description: ""
       })
    }
    else{
        setToastBg('danger')
        setToastMsg(data.err_msg)
        setShowToast(true)
        setFormData(
            {
            source: "",
            destination: "",
            date: "",
            time: "",
            weightage: "",
            description: ""
            }
        )
    }
   
}
    return(
         <Container fluid className="vh-100">        
            <Sidebar/>
            <div className="d-flex justify-content-center justify-content-lg-end align-items-center">
            <Card className="shadow p-3 mb-5 rounded h-100 w-75">
            <Card.Header className="bg-white">
                <div className="d-flex justify-content-center align-items-center">
                < PlusCircle size={25} className="me-2 text-dark justify-self-start"/>
                <h1 className="text-semi-bold text-dark fs-4">Request Your Trip</h1>
                </div>
            </Card.Header>
            <Card.Body>
            <Form>
            <Row>
            <Col md={6}>
            <Form.Group className="mb-3">
                <Form.Label>Source</Form.Label>
                <Form.Control type="text" name="source" required value={formData.source} onChange={handleInput} placeholder="Enter pickup location" />
            </Form.Group>
            </Col>
            <Col md={6}>
            <Form.Group className="mb-3">
                <Form.Label>Destination</Form.Label>
                <Form.Control type="text" name="destination" required value={formData.destination} onChange={handleInput} placeholder="Enter destination" />
            </Form.Group>
            </Col>
            </Row>
            <Row>
            <Col md={6}>
            <Form.Group className="mb-3">
                <Form.Label>Date</Form.Label>
                <Form.Control type="date" name="date" required value={formData.date} onChange={handleInput} placeholder="Select Date" />
            </Form.Group>
            </Col>     
            
            <Col md={6}>
            <Form.Group className="mb-3">
                <Form.Label>Time</Form.Label>
                <Form.Control type="time" name="time" required value={formData.time} onChange={handleInput} placeholder="Select Time" />
            </Form.Group>      
            </Col>
            </Row> 
            <Form.Group className="mb-3">
                 <Form.Label>Weightage</Form.Label>
                 <Form.Control type="number" name="weightage" required value={formData.weightage} onChange={handleInput}  placeholder="Enter weightage in tons" />
            </Form.Group>

            <Form.Group className="mb-3">
                 <Form.Label>Description</Form.Label>
                 <Form.Control as="textarea" name="description" value={formData.description} onChange={handleInput} rows={3} placeholder="Specify Type of goods or Special Requirements Here" />
            </Form.Group>
            </Form>
            </Card.Body>

            <Card.Footer className="bg-white">
                <div className="d-flex justify-content-end">
                <button className="btn btn-primary" onClick={handleSubmit}>Submit Request</button>
                </div>
            </Card.Footer>
            </Card>
            </div>
            <ToastContainer position="top-center" className="p-3">
                    <Toast
                      bg={toastBg}
                      onClose={() => setShowToast(false)}
                      show={showToast}
                      delay={3000}
                      autohide
                    > 
                      <Toast.Body className="text-white">
                        {toastBg === 'success'?<CircleCheck color="#ffffff" className="me-3" />:<CircleX color="#ffffff" className="me-3" />}
                        {toastMsg}
                    </Toast.Body>
                    </Toast>
      </ToastContainer>
        </Container>
    )
}

export default NewRequest