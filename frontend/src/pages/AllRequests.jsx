import Sidebar from "../components/Sidebar";
import { Container, Card, Table, Button, Badge, InputGroup, Form, Modal } from "react-bootstrap";
import { useEffect, useState } from "react";
import { Search } from 'lucide-react'

const statusBadges = {
  CONFIRMED: "success",
  CANCELLED: "danger",
  PRICE_PROPOSED: "warning",
  NEGOTIATION: "info",
  ASSIGNED: "success",
  COMPLETED: "success"
};


const AllRequests = () => {
  const [requests, setRequests] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [proposedAmount, setProposedAmount] = useState("");
  const [searchUser, setSearchUser] = useState("");
  const [vehicles,setVehicles] = useState([])
  const [drivers,setDrivers] = useState([])
  const [vehicleId,setVehicleId] = useState(null)
  const [driverId,setDriverId] = useState(null)
  const [expenses, setExpenses] = useState({ fuel: '', toll: '', maintenance: '', other: '' });
  const [profit, setProfit] = useState(0);


  useEffect(() => {
    fetchRequests();
    fetchVehicles();
    fetchDrivers();
  }, []);
   
  const fetchRequests = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/all-requests")
      if (response.ok) {
        const data = await response.json();
        setRequests(data);
      }
      else{
        console.error("Failed to fetch trip requests");
      }
    } catch (error) {
      console.error("Error fetching trip requests:", error);
    }
  } 
  
  const fetchVehicles = async () => {
    try{
      const response = await fetch('http://localhost:5000/api/vehicles')
      if(response.ok){
        const data = await response.json()
        setVehicles(data)
        console.log(data)
      }
      else{
        console.log('Cannot fetch Vehicles')
      }
    }
    catch(e){
      console.error('cannot fetch vehicles',e)
    }
  }

   const fetchDrivers = async () => {
    try{
      const response = await fetch('http://localhost:5000/api/drivers')
      if(response.ok){
        const data = await response.json()
        setDrivers(data)
        console.log(data)
      }
      else{
        console.log('Cannot fetch Drivers')
      }
    }
    catch(e){
      console.e('cannot fetch drivers',e)
    }
  }

  const handleSearchChange = (e) => {
     setSearchUser(e.target.value);
  }
  
  const handleSearch = async () => {
   
    const url =  `http://localhost:5000/api/trips-by-user?userName=${searchUser}` 

    const response = await fetch(url)
    
    const filteredData = await response.json()

    console.log(filteredData)
    
    if(response.ok){
      setRequests(filteredData)
    }
    else{
      console.error("Failed to fetch filtered trip requests");
    }
  }

  const openProposeModal = ( tripId) => {
    setSelectedTripId(tripId);
    setProposedAmount("");
    setShowModal(true);
  };

  const closeProposeModal = () => {
    setShowModal(false);
    setSelectedTripId(null);
    setProposedAmount("");
  };
  
  const openAssignmentModal = (tripId) => {
    setSelectedTripId(tripId)
    setShowAssignmentModal(true)
  }
  const closeAssignmentModal = () => {
    setSelectedTripId(null)
    setShowAssignmentModal(false)
  }

  const openCompleteModal = (tripId) => {
    setSelectedTripId(tripId);
    setShowCompleteModal(true);
    setExpenses({ fuel: '', toll: '', maintenance: '', other: '' });
    setProfit(0);
  };

  const closeCompleteModal = () => {
    setShowCompleteModal(false);
    setSelectedTripId(null);
    setExpenses({ fuel: '', toll: '', maintenance: '', other: '' });
    setProfit(0);
  };

  const handleExpenseChange = (e) => {
    const { name, value } = e.target;
    const updatedExpenses = { ...expenses, [name]: value };
    setExpenses(updatedExpenses);
    calculateProfit(updatedExpenses);
  };

  const calculateProfit = (exp) => {
    const totalExpenses = Object.values(exp).reduce((sum, val) => sum + Number(val || 0), 0);
    const trip = requests.find(req => req.id === selectedTripId);
    const finalAmount = trip ? trip.finalAmount : 0;
    setProfit(finalAmount - totalExpenses);
  };

  const submitComplete = async () => {
    if (!selectedTripId) return;

    try {
      const response = await fetch("http://localhost:5000/api/mark-complete", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId: selectedTripId,
          expenses,
          profit,
        }),
      });

      if (response.ok) {
        closeCompleteModal();
        fetchRequests();
      } else {
        console.error("Failed to mark complete");
      }
    } catch (error) {
      console.error("Error marking complete:", error);
    }
  };

  const submitProposedPrice = async () => {
      if (!selectedTripId || proposedAmount === "" || proposedAmount === null) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/propose-price", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId: Number(selectedTripId),
          proposedAmount: Number(proposedAmount),
        }),
      });

      if (response.ok) {
        closeProposeModal();
        fetchRequests();
      } else {
        const errorData = await response.json();
        console.error("Failed to propose price:", response.status, errorData);
        alert(`Failed to propose price: ${errorData.err_msg || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error proposing price:", error);
      alert(`Error proposing price: ${error.message}`);
    }
  };

  const acceptTrip = async(tripId) => {
    const response = await fetch("http://localhost:5000/api/accept", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId:tripId,
        }),
      });
    
    if(response.ok){
      fetchRequests()
    }
    else{
      console.log('Cannot accept trip')
    }
  }

  const rejectTrip = async (tripId) => {
    console.log("Reject clicked:", tripId)
    const response = await fetch("http://localhost:5000/api/reject", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId:tripId,
        }),
      });
    
    if(response.ok){
      fetchRequests()
    }
    else{
      console.log('Cannot reject trip')
    }
  }
  
  const assignTrip = async(tripId) => {
    if (!vehicleId || !driverId) {
      alert("Please select both a vehicle and a driver");
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/assign', {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId:tripId,
          vehicleId:Number(vehicleId),
          driverId:Number(driverId)
        }),
      });
      
      if(response.ok){
        closeAssignmentModal();
        setVehicleId(null);
        setDriverId(null);
        fetchRequests();
      }
      else{
        const errorData = await response.json();
        alert(`${errorData.err_msg || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error assigning trip:', error);
      alert('Network error occurred while assigning vehicle');
    }
  }

  

 console.log(requests)
  return (
    <Container fluid className="bg-light vh-100">
      <Sidebar />
      <div className= "main-content p-4">
      <div className="d-flex justify-content-between align-items-center">
      <h3 className="mb-4">Manage Trip Requests</h3>
        
         <InputGroup className="mb-3" style={{ maxWidth: "250px" }}>
                <Form.Control
                placeholder="Search by user"
                aria-label="Search"
                size="sm"
                className="border-0"
                onChange={handleSearchChange}
                />
                <Button variant="outline-light" className="text-center bg-white" onClick={handleSearch}><Search className='text-dark' size={25}/></Button>
            </InputGroup>
       
          
      </div>

      <Card className="shadow-sm border-rounded">
        <Table responsive striped bordered className="mb-0">
          <thead className="bg-light">
            <tr>
              <th className="text-center">User</th>
              <th className="text-center">Route</th>
              <th className="text-center">Schedule</th>
              <th className="text-center">Weight</th>
              <th className="d-none d-lg-table-cell text-center">Description</th>
              <th className="text-center">Price</th>
              <th className="text-center">Status</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {requests.map(req => (
              <tr key={req.id}  className={req.status?.toUpperCase() === 'CANCELLED' ? 'table-danger' : ''}>
                <td className="text-center">{req.userName}</td>

                <td className="text-center">
                  {req.source} → {req.destination}
                </td>

                <td className="text-center">
                  {req.date} {req.time}
                </td>

                <td className="text-center">
                  {req.weight} tons
                </td>

                <td className="d-none d-lg-table-cell text-center">
                  {req.description || '-'}
                </td>

                <td className="text-center">
                  {req.finalAmount || req.userCounterAmount || req.proposedAmount || '-'}
                </td>

                <td className="text-center">
                  {(() => {
                    const badgeVariant = statusBadges[req.status?.toUpperCase()] || 'secondary';
                    return <Badge bg={badgeVariant}>{req.status}</Badge>;
                  })()}
                </td>

                <td className="text-center">

                  {/* PENDING */}
                  {req.status?.toUpperCase() === 'PENDING' && (
                    <div className="d-flex justify-content-center">
                      <Button
                        size="sm"
                        variant="primary"
                        className="me-1"
                        onClick={() => openProposeModal(Number(req.id))}
                      >
                        Propose
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => rejectTrip(Number(req.id))}
                      >
                        Reject
                      </Button> 
  
                    </div>
                  )}
                  {/* PRICE PROPOSED*/}
                  {req.status?.toUpperCase() === 'PRICE_PROPOSED' && (
                    <span className="text-muted">No Actions</span>
                  )}

                  {/* USER COUNTERED */}
                  {req.status?.toUpperCase() === 'NEGOTIATION' && (
                    <div className="d-flex justify-content-center">
                      <Button
                        size="sm"
                        variant="success"
                        className="me-1"
                        onClick={() => acceptTrip(Number(req.id))}
                      >
                        Accept
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => rejectTrip(Number(req.id))}
                      >
                        Reject
                      </Button>
                    </div>
                  )}

                  {/* ACCEPTED → ASSIGN */}
                  {req.status?.toUpperCase() === 'CONFIRMED' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={()=> openAssignmentModal(Number(req.id))}
                    >
                      Assign
                    </Button>
                  )}

                  {/* ASSIGNED */}
                  {req.status === 'ASSIGNED' && (
                    <Button
                      size="sm"
                      variant="outline-info"
                      onClick={() => openCompleteModal(Number(req.id))}
                    >
                      Mark Complete
                    </Button>
                  )}
                   {/*COMPLETED*/}
                  {req.status?.toUpperCase() === 'COMPLETED' && (
                    <span className="text-muted">Completed</span>
                  )}
                   {/*CANCELLED*/}
                  {req.status?.toUpperCase() === 'CANCELLED' && (
                    <span className="text-muted">No Actions</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Modal show={showModal} onHide={closeProposeModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Propose Price</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group controlId="proposedAmount">
            <Form.Label>Amount</Form.Label>
            <Form.Control
              type="number"
              value={proposedAmount}
              onChange={(e) => setProposedAmount(e.target.value)}
              placeholder="Enter proposed amount"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeProposeModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submitProposedPrice}>
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showAssignmentModal} onHide={closeAssignmentModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Assign vehicle</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group >
            <Form.Label>Vehicle</Form.Label>
            <Form.Select onChange={(e) => setVehicleId(e.target.value)} value={vehicleId || ""}>
              <option value="">Select a vehicle</option>
              {vehicles.map(each => (
                <option key={each.vehicleId} value={each.vehicleId}>{each.vehicleNumber}</option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group>
            <Form.Label>Driver</Form.Label>
            <Form.Select onChange={(e) => setDriverId(e.target.value)} value={driverId || ""}>
              <option value="">Select a driver</option>
              {drivers.map(each => (
                <option key={each.driverId} value={each.driverId}>{each.driverName}</option>
              ))}
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeAssignmentModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => assignTrip(selectedTripId)}>
            Assign
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showCompleteModal} onHide={closeCompleteModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Mark Trip as Complete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Fuel Cost</Form.Label>
            <Form.Control
              type="number"
              name="fuel"
              value={expenses.fuel}
              onChange={handleExpenseChange}
              placeholder="Enter fuel cost"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Toll Cost</Form.Label>
            <Form.Control
              type="number"
              name="toll"
              value={expenses.toll}
              onChange={handleExpenseChange}
              placeholder="Enter toll cost"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Maintenance Cost</Form.Label>
            <Form.Control
              type="number"
              name="maintenance"
              value={expenses.maintenance}
              onChange={handleExpenseChange}
              placeholder="Enter maintenance cost"
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Other Expenses</Form.Label>
            <Form.Control
              type="number"
              name="other"
              value={expenses.other}
              onChange={handleExpenseChange}
              placeholder="Enter other expenses"
            />
          </Form.Group>
          <div className="mt-3">
            <strong>Total Expenses: {Object.values(expenses).reduce((sum, val) => sum + Number(val || 0), 0)}</strong>
          </div>
          <div className="mt-2">
            <strong>Profit: {profit}</strong>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeCompleteModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submitComplete}>
            Mark Complete
          </Button>
        </Modal.Footer>
      </Modal>

     </div>
    </Container>
  );

}


export default AllRequests;