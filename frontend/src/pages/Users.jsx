
import { useState, useEffect } from "react"
import Sidebar from "../components/Sidebar"
import {Container,Table,Card} from "react-bootstrap"


const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchUsers = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/all-users");
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            } else {
                setError("Failed to fetch users");
            }
        } catch (error) {
            console.error("Error fetching users:", error);
            setError("Error fetching users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

   

    return(
        <Container fluid className='bg-light vh-100'>
           
          <Sidebar/>
          
          <div className='main-content p-4'>
          
            <div className="d-flex justify-content-between mb-3">
            <h3>Users</h3>
            </div>
            
            {loading && <div className="text-center">Loading users...</div>}
            {error && <div className="alert alert-danger">{error}</div>}
            
            {!loading && !error && (
            <Card className="shadow-sm border-rounded">
            <Table striped bordered hover>

            <thead>
            <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Status</th>
            <th>Pending Requests</th>
            </tr>
            </thead>

            <tbody>

            {users.map(user=> (

            <tr key={user.id}>
            <td>{user.id}</td>
            <td>{user.name}</td>
            <td>{user.phone}</td>
            <td>{user.email}</td>
            <td>{user.status}</td>
            <td>{user.pendingRequests}</td>

            </tr>

            ))}

            </tbody>

            </Table>
            </Card>
            )}

          </div>
        </Container>
            )
            }

export default Users