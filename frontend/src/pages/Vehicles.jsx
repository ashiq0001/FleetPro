import {useState,useEffect} from "react"
import Sidebar from "../components/Sidebar"
import {Table,Button,Form,Modal,Container,Card} from "react-bootstrap"
import { PlusCircle,RotateCcwIcon } from "lucide-react"
import { ThreeDots } from 'react-loader-spinner'

const requestStatus = {
    pending:"Pending",
    success:"Success",
    failure:"Failure",
    initial:"Initial"
}

const Vehicles = () => {

    const [vehicles,setVehicles] = useState([])
    const [requestState,setRequestState] = useState(requestStatus.initial)
    const [show,setShow] = useState(false)
    const [drivers,setDrivers] = useState([])
    const [isEditMode, setIsEditMode] = useState(false)
    const [editingVehicleId, setEditingVehicleId] = useState(null)
 
    const [formData,setFormData] = useState({
        vehicleNumber:"",
        type:"",
        model:"",
        capacity:"",
        status:"Available"
    })
    
    useEffect(()=>{
        fetchVehicles();  
        fetchDrivers();
    },[])

    const fetchVehicles = async () => {
        setRequestState(requestStatus.loading)
        try{
        const response = await fetch('http://localhost:5000/api/vehicles')
        const data = await response.json()
        if(response.ok){
        setRequestState(requestStatus.success)
        setVehicles(data)
        }
        else{
            setRequestState(requestStatus.failure)
            console.log('failed to fetch vehicles')
        } 
       }
       catch(error){
        console.error('Error fetching vehicles:',error)
       }
    }

    const fetchDrivers = async () => {
        try{
        const response = await fetch('http://localhost:5000/api/drivers')
        const data = await response.json()  
        if(response.ok){
        setDrivers(data)
        }
        else{
            console.log('failed to fetch drivers')
        }
    }
    catch(error){
        console.error('Error fetching drivers:',error)
    }
    }

    const handleChange = (e)=>{
    setFormData({...formData,[e.target.name]:e.target.value})
    }

    const addVehicle = async () =>{
    setVehicles([...vehicles,formData])

    const url = 'http://localhost:5000/api/vehicles'
    const options = {
        method:'POST',
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify(formData)
    }
    const response = await fetch(url,options)
    if(response.ok){
    setShow(false)
    fetchVehicles()
    setFormData({
        vehicleNumber:"",
        capacity:"",
        driver:"",
        status:"Available"
    })}
    else{
        console.error('Failed to add vehicle')
    }
    }

    const editVehicle = (vehicle) => {
        setFormData({
            vehicleNumber: vehicle.vehicleNumber,
            capacity: vehicle.capacity,
            driverId: vehicle.driverId,
            status: vehicle.status
        })
        setEditingVehicleId(vehicle.vehicleId)
        setIsEditMode(true)
        setShow(true)
    }

    const updateVehicle = async () => {
        const url = `http://localhost:5000/api/vehicles/${editingVehicleId}`
        const options = {
            method:'PUT',
            headers:{
                'Content-Type':'application/json'
            },
            body:JSON.stringify(formData)
        }
        const response = await fetch(url,options)
        if(response.ok){
            setShow(false)
            fetchVehicles()
            resetForm()
        }
        else{
            console.error('Failed to update vehicle')
        }
    }

    const deleteVehicle = async (vehicleId) => {
        if(window.confirm('Are you sure you want to delete this vehicle?')) {
            const url = `http://localhost:5000/api/vehicles/${vehicleId}`
            const options = {
                method:'DELETE'
            }
            const response = await fetch(url,options)
            if(response.ok){
                fetchVehicles()
            }
            else{
                console.error('Failed to delete vehicle')
            }
        }
    }

    const resetForm = () => {
        setFormData({
            vehicleNumber:"",
            capacity:"",
            driverId:"",
            status:"Available"
        })
        setIsEditMode(false)
        setEditingVehicleId(null)
    }

    const handleSubmit = () => {
        if(isEditMode) {
            updateVehicle()
        } else {
            addVehicle()
        }
    }
    
    const successView = () => (
            <Table striped bordered hover>

            <thead>
            <tr>
            <th>ID</th>
            <th>Vehicle No</th>
            <th>Driver</th>
            <th>Capacity</th>
            <th>Status</th>
            <th>Actions</th>
            </tr>
            </thead>

            <tbody>

            {vehicles.map(vehicle => (

            <tr key={vehicle.vehicleId}>
            <td>{vehicle.vehicleId}</td>
            <td>{vehicle.vehicleNumber}</td>
            <td>{vehicle.driverName || "Not Assigned"}</td>
            <td>{vehicle.capacity}</td>
            <td>{vehicle.status}</td>

            <td>
            <Button size="sm" onClick={() => editVehicle(vehicle)}>Edit</Button>{" "}
            <Button size="sm" variant="danger" onClick={() => deleteVehicle(vehicle.vehicleId)}>Delete</Button>
            </td>

            </tr>

            ))}

            </tbody>

            </Table>
        )

    const loadingView = () => (
            <div className="d-flex justify-content-center align-items-center" style={{height:"200px"}}>
                <ThreeDots color="#000000" height={50} width={50} />
            </div>
        )
    
    const failureView = () => (
            <div className="d-flex flex-column justify-content-center align-items-center" style={{height:"200px"}}>
                <h4 className="text-secondary">Failed to load vehicles. Please try again.</h4>
                <Button onClick={fetchVehicles} className="mt-3" variant='outline-dark'><RotateCcwIcon /></Button>
            </div>
        )

    console.log(vehicles)
    console.log(drivers)
    return(
        
        <Container fluid className="bg-light vh-100">
            <Sidebar/>
            <div className="main-content p-4">
            <div className="d-flex justify-content-between mb-3 mt-3">
            <h3>Vehicles</h3>
            <Button onClick={()=>setShow(true)} className="text-center"><PlusCircle size={20} className="me-2 mb-1"/>Add Vehicle</Button>
            </div>
            
            <Card className="shadow-sm border-rounder">
            {requestState === requestStatus.failure && failureView()}
            {requestState === requestStatus.loading && loadingView()}
            {requestState === requestStatus.success && successView()}
            </Card>

            <Modal show={show} onHide={() => {setShow(false); resetForm()}}>

            <Modal.Header closeButton>
            <Modal.Title>{isEditMode ? 'Edit Vehicle' : 'Add Vehicle'}</Modal.Title>
            </Modal.Header>

            <Modal.Body>

            <Form>

            <Form.Group className="mb-2">
            <Form.Label>Vehicle Number</Form.Label>
            <Form.Control
            name="vehicleNumber"
            value={formData.vehicleNumber}
            onChange={handleChange}
            />
            </Form.Group>

            <Form.Group className="mb-2">
            <Form.Label>Capacity</Form.Label>
            <Form.Control
            type="number"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            />
            </Form.Group>

            <Form.Group className="mb-2">
            <Form.Label>Driver</Form.Label>
            <Form.Select
            name="driverId"
            value={formData.driverId}
            onChange={handleChange}
            >

            {drivers.length > 0 ? (drivers.map(driver => (
                <option key={driver.driverId} value={driver.driverId}>
                    {driver.driverName}
                </option>
            ))) : (
                <option value="">No drivers available</option>
            )}
            </Form.Select>
            </Form.Group>

            <Form.Group className="mb-2">
            <Form.Label>Status</Form.Label>
            <Form.Select
            name="status"
            value={formData.status}
            onChange={handleChange}
            >
            <option value="Available">Available</option>
            <option value="In Use">In Use</option>
            <option value="Maintenance">Maintenance</option>
            </Form.Select>
            </Form.Group>

            </Form>

            </Modal.Body>

            <Modal.Footer>

            <Button variant="secondary" onClick={() => {setShow(false); resetForm()}}>
            Cancel
            </Button>

            <Button onClick={handleSubmit}>
            {isEditMode ? 'Update Vehicle' : 'Add Vehicle'}
            </Button>

            </Modal.Footer>

            </Modal>
            </div>
            </Container>
)
}

export default Vehicles