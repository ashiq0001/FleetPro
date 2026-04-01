import {useState,useEffect} from "react"
import Sidebar from "../components/Sidebar"
import { PlusCircle } from "lucide-react"
import {Container,Table,Button,Form,Modal,Card} from "react-bootstrap"




const Drivers = () => {
  const [drivers,setDrivers] = useState([])
  
  const [show,setShow] = useState(false)
   
  const [vehicles,setVehicles] = useState([])
  const [isEditMode, setIsEditMode] = useState(false)
  const [editingDriverId, setEditingDriverId] = useState(null)

  useEffect(()=>{
    fetchDrivers()
    fetchVehicles()
  },[])

  const fetchDrivers = async () =>{
    try {
      const response = await fetch("http://localhost:5000/api/drivers")
      if(response.ok){
        const data = await response.json()
        setDrivers(data)
      }
      else{
        console.error("Failed to fetch drivers")
      }
    } catch (error) {
      console.error("Error fetching drivers:",error)
    }
  }

  const fetchVehicles = async () => {
    try{
      const response = await fetch("http://localhost:5000/api/vehicles")
      if(response.ok){
        const data = await response.json()
        setVehicles(data)
      }
      else{
        console.error("Failed to fetch vehicles")
      }
    }
    catch(error){
      console.error("Error fetching vehicles:",error)
    }
  }

  const [formData,setFormData] = useState({
      name:"",
      phone:"",
      licenseNumber:"",
      vehicleId:"",
      status:"Available"
    })

   const handleChange = (e) =>{
      setFormData({...formData,[e.target.name]:e.target.value})
    }

    const addDriver = () =>{

       setDrivers([...drivers,formData])
       
       const url = 'http://localhost:5000/api/drivers'
       const options = {
        method:"POST",
        headers:{
          "Content-Type":"application/json"
        },
        body:JSON.stringify(formData)
      } 

      const response = fetch(url,options)
      if(response.ok){
        setShow(false)
        
        fetchDrivers();

        setFormData({
            name:"",
            phone:"",
            licenseNumber:"",
            vehicleId:"",
            status:"Available"
          })
    }
    else{
      console.error("Failed to add driver")
    }
  }

    const editDriver = (driver) => {
        setFormData({
            name: driver.driverName,
            phone: driver.contact,
            licenseNumber: driver.licenseNumber,
            vehicleId: driver.vehicleId,
            status: driver.status
        })
        setEditingDriverId(driver.driverId)
        setIsEditMode(true)
        setShow(true)
    }

    const updateDriver = async () => {
        const url = `http://localhost:5000/api/drivers/${editingDriverId}`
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
            fetchDrivers()
            resetForm()
        }
        else{
            console.error('Failed to update driver')
        }
    }

    const deleteDriver = async (driverId) => {
        if(window.confirm('Are you sure you want to delete this driver?')) {
            const url = `http://localhost:5000/api/drivers/${driverId}`
            const options = {
                method:'DELETE'
            }
            const response = await fetch(url,options)
            if(response.ok){
                fetchDrivers()
            }
            else{
                console.error('Failed to delete driver')
            }
        }
    }

    const resetForm = () => {
        setFormData({
            name:"",
            phone:"",
            licenseNumber:"",
            vehicleId:"",
            status:"Available"
        })
        setIsEditMode(false)
        setEditingDriverId(null)
    }

    const handleSubmit = () => {
        if(isEditMode) {
            updateDriver()
        } else {
            addDriver()
        }
    }
    
  console.log(drivers)

    return(
        <Container fluid className='bg-light vh-100'>
           
          <Sidebar/>
          
          <div className='main-content p-4'>
          
            <div className="d-flex justify-content-between mb-3">
            <h3>Drivers</h3>
            <Button className="text-center" onClick={()=>setShow(true)}><PlusCircle size={20} className="me-2 mb-1"/> Add Driver</Button>
            </div>
            
            <Card className="shadow-sm border-rounded">
            <Table striped bordered hover>

            <thead>
            <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Phone</th>
            <th>License</th>
            <th>Vehicle</th>
            <th>Status</th>
            <th>Actions</th>
            </tr>
            </thead>

            <tbody>

            {drivers.map(driver => (

            <tr key={driver.driverId}>
            <td>{driver.driverId}</td>
            <td>{driver.driverName}</td>
            <td>{driver.contact}</td>
            <td>{driver.licenseNumber}</td>
            <td>{driver.vehicleId ? vehicles.find(v => v.vehicleId === driver.vehicleId)?.vehicleNumber || "Not Assigned" : "Not Assigned"}</td>
            <td>{driver.status}</td>

            <td>
            <Button size="sm" onClick={() => editDriver(driver)}>Edit</Button>{" "}
            <Button size="sm" variant="danger" onClick={() => deleteDriver(driver.driverId)}>Delete</Button>
            </td>

            </tr>

            ))}

            </tbody>

            </Table>
            </Card>

            <Modal show={show} onHide={() => {setShow(false); resetForm()}}>

            <Modal.Header closeButton>
            <Modal.Title>{isEditMode ? 'Edit Driver' : 'Add Driver'}</Modal.Title>
            </Modal.Header>

            <Modal.Body>

            <Form>

            <Form.Group className="mb-2">
            <Form.Label>Name</Form.Label>
            <Form.Control
            name="name"
            value={formData.name}
            onChange={handleChange}
            />
            </Form.Group>

            <Form.Group className="mb-2">
            <Form.Label>Phone</Form.Label>
            <Form.Control
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            />
            </Form.Group>

            <Form.Group className="mb-2">
            <Form.Label>License</Form.Label>
            <Form.Control
            name="licenseNumber"
            value={formData.licenseNumber}
            onChange={handleChange}
            />
            </Form.Group>


            <Form.Group className="mb-2">
            <Form.Label>Vehicle</Form.Label>
            <Form.Select
            name="vehicleId"
            value={formData.vehicleId}
            onChange={handleChange}
            >
            <option value="">No vehicle assigned</option>
            {vehicles.length > 0 ? (
              vehicles.map(vehicle => (
                <option key={vehicle.vehicleId} value={vehicle.vehicleId}>{vehicle.vehicleNumber}</option>
              ))
            ) : (
              <option value="">No vehicles available</option>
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
            <option value="On Duty">On Duty</option>
            <option value="Off Duty">Off Duty</option>
            </Form.Select>
            </Form.Group>

            </Form>

            </Modal.Body>

            <Modal.Footer>
            <Button variant="secondary" onClick={() => {setShow(false); resetForm()}}>
            Cancel
            </Button>

            <Button onClick={handleSubmit}>
            {isEditMode ? 'Update Driver' : 'Add Driver'}
            </Button>
            </Modal.Footer>

            </Modal>
          </div>
        </Container>
            )
            }

export default Drivers