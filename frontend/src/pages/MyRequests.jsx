import Sidebar from "../components/Sidebar";
import {Table,Card , Button , Modal ,Form,Badge,Row,Col} from "react-bootstrap";
import { History, MapPin } from "lucide-react";
import { useEffect,useState } from "react";
import Cookies from "js-cookie";


const statusBadges = {
  CONFIRMED: "success",
  CANCELLED: "danger",
  PRICE_PROPOSED: "warning",
  NEGOTIATION: "info",
  ASSIGNED: "success"
};

const MyRequests = () => {
  
    const [requests, setRequest] = useState([])
    const [showModal , setShowModal] = useState(false)
    const [selectedTripId, setSelectedTripId] = useState(null)
    const [counterAmount,setCounterAmount] = useState('')
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [tripDetails, setTripDetails] = useState(null)
    
     const fetchRequests = async () => {

            const user = JSON.parse(Cookies.get('user') || '{}')

            const response = await fetch(`http://localhost:5000/api/my-requests?userId=${user?.id}`)
            const data = await response.json()

            if (response.ok) {
              setRequest(data)
            } else {
              console.error("Error fetching requests:", data.err_msg)
            }
          }

    useEffect(() => {
          fetchRequests()
        }, [])
    
    const closeCounterModal = () => {
      setShowModal(false)
    }

    const openModal = (tripId) => {
       setSelectedTripId(tripId)
       setShowModal(true)
       setCounterAmount('')
    }

    const submitCounteredPrice = async(e)=> {
      if (!selectedTripId || !counterAmount) {
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/counter-price", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId: selectedTripId,
          userCounterAmount: Number(counterAmount),
        }),
      });

      if (response.ok) {
        closeCounterModal();
        fetchRequests();
      } else {
        console.error("Failed to propose price");
      }
    } catch (error) {
      console.error("Error proposing price:", error);
    }
    }
    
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

   const openDetailsModal = async (tripId) => {
    setShowDetailsModal(true)
    try {
        const res = await fetch(`http://localhost:5000/api/trip-details/${tripId}`)
        const data = await res.json()

        setTripDetails(data)
        console.log(data)
    } catch (err) {
        console.error(err)
    }
}

    return(
      <div className="d-flex">
      
           <Sidebar />

      <div className="main-content flex-grow-1 p-3 p-lg-4">
        <div className="d-flex align-items-center mb-3">
          <History size={20} className="me-2" />
          <h5 className="mb-0 fw-semibold">My Trip Requests</h5>
        </div>

      <Card className="shadow-sm border-0">
        <Table responsive hover className="mb-0">
          <thead className="bg-light">
            <tr>
              <th>Date & Time</th>
              <th>Route</th>
              <th>Weight</th>
              <th className="text-center d-none d-md-table-cell">Description</th>
              <th className="text-center">Status</th>
              <th className="text-center">Price</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(req => (
              <tr key={req.id}  className={req.status?.toUpperCase() === 'CANCELLED' ? 'table-danger' : ''}>
                <td>
                  <div className="fw-bold">{req.date}</div>
                  <small className="text-muted">{req.time}</small>
                </td>
                <td>
                  <div className="d-flex align-items-center">
                    <MapPin size={14} className="text-danger me-1" /> {req.source}
                  </div>
                  <div className="ms-3 text-muted">↓</div>
                  <div className="d-flex align-items-center">
                    <MapPin size={14} className="text-success me-1" /> {req.destination}
                  </div>
                </td>
                <td>{`${req.weight} Tons`}</td>
                <td className="d-none d-md-table-cell">{req.description}</td>
                <td className="text-center">
                 {(() => {
                    const badgeVariant = statusBadges[req.status?.toUpperCase()] || 'secondary';
                    return <Badge bg={badgeVariant}>{req.status}</Badge>;
                  })()}
                  </td>
                <td>{req.proposedAmount || req.proposed_amount || '-'}</td>
                
                <td> 
                  {req.status?.toUpperCase() === 'PENDING' && (
                    <div className="d-flex justify-content-center">
                      <Button
                        size="sm"
                        variant="danger"
                        className="me-1"
                         onClick={() => rejectTrip(req.id)}
                      >
                        cancel
                      </Button> 
                      </div>)}

                  {req.status?.toUpperCase() === 'PRICE_PROPOSED' && (
              <div className="d-flex justify-content-center">                     
                     <Button
                      size='sm'
                      variant='success'
                      className='me-1'
                      onClick={() => acceptTrip(req.id)}>
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        className="me-1"
                        onClick={() => openModal(req.id)}
                      >
                        Counter
                      </Button>

                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => rejectTrip(req.id)}
                      >
                        cancel
                      </Button>
                    </div>
                  )}
                  
                  {req.status?.toUpperCase() === 'NEGOTIATION' && (
                    <>
                     <Button
                        size="sm"
                        variant="danger"
                        onClick={() => rejectTrip(req.id)}
                      >
                        cancel
                      </Button>
                    </>
                  )}

                  {req.status?.toUpperCase() === 'CONFIRMED' && (
                    <span className="text-center">Waiting For Assignment</span>
                  )}

                  {req.status?.toUpperCase() === "ASSIGNED" && (
                    <Button
                    size="sm"
                    variant = "primary"
                    className="text-center"
                    onClick={() => openDetailsModal(req.id)}>
                      View Details
                    </Button>
                  )}

                </td>
              </tr>
            ))}
            {requests.length === 0 && (
              <tr><td colSpan="5" className="text-center py-4">No requests found.</td></tr>
            )}
          </tbody>
        </Table>
      </Card>
      </div>
       <Modal show={showModal} onHide={closeCounterModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Counter Price</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group controlId="CounterAmount">
            <Form.Label>Amount</Form.Label>
            <Form.Control
              type="number"
              value={counterAmount}
              onChange={(e) => setCounterAmount(e.target.value)}
              placeholder="Enter counter amount"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={closeCounterModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submitCounteredPrice}>
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showDetailsModal} onHide={() => setShowDetailsModal(false)} centered>
    <Modal.Header closeButton>
        <Modal.Title>Trip Details</Modal.Title>
    </Modal.Header>

    <Modal.Body>
        {tripDetails ? (
            <>
               <Row>
                  <Col><strong>Vehicle:</strong></Col>
                  <Col>{tripDetails?.vehicle_number}</Col>
                </Row>

                <Row>
                  <Col><strong>Driver:</strong></Col>
                  <Col>{tripDetails?.driver_name}</Col>
                </Row>

                <Row>
                  <Col><strong>Mobile:</strong></Col>
                  <Col>{tripDetails?.phone}</Col>
                </Row>

                <Row>
                  <Col><strong>License:</strong></Col>
                  <Col>{tripDetails?.license_number}</Col>
                </Row>
            </>
        ) : (
            <p>Loading...</p>
        )}
      </Modal.Body>

      <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailsModal(false)}>
              Close
          </Button>
      </Modal.Footer>
      </Modal>
      </div>
      
    )
}

export default MyRequests