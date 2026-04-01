import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Button, Offcanvas, Nav } from 'react-bootstrap';
import { 
  TruckElectricIcon,
  User,
  LogOut,
  Menu,
  LayoutDashboard,
  FileText,
  Users,
  Truck,
  UserCircle,
  Linkedin,
  Github } from 'lucide-react';
import Cookies from 'js-cookie';
import '../styles/sidebar.css';

const Sidebar = () => {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const user = Cookies.get("user") ? JSON.parse(Cookies.get("user")) : null;

  const handleClose = () => setShow(false);
  const handleToggle = () => setShow((s) => !s);

  const handleLogout = () => {
    Cookies.remove('jwt_token');
    Cookies.remove('user');
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="bg-dark text-white h-100 d-flex flex-column p-3 sidebar-inner">
      <div className="d-flex align-items-center mb-4">
        <TruckElectricIcon className="me-2" size={28} />
        <span className="fs-4 fw-bold">FleetPro</span>
      </div>
      
      
      <Nav className="flex-column flex-grow-1">
        {user?.role === 'USER' ? (
          <>
             <NavLink  to="/user/my-requests" end className={({isActive}) => `text-white py-3 px-3 hover-effect text-decoration-none ${isActive ? 'active-sidebar' : ''}`}>
              <LayoutDashboard size={20} className="me-2" /> My Requests
            </NavLink>
            
            <NavLink  to="/user/request" end className={({isActive}) => `text-white py-3 px-3 hover-effect text-decoration-none ${isActive ? 'active-sidebar' : ''}`}>
              <FileText size={20} className="me-2" /> New Request
            </NavLink>
           
          </>
        ) : (
          <>
            <NavLink  to="/admin/dashboard" end className={({isActive}) => `text-white py-3 px-3 hover-effect text-decoration-none ${isActive ? 'active-sidebar' : ''}`}>
              <LayoutDashboard size={20} className="me-2" /> Dashboard
            </NavLink>
            <NavLink  to="/admin/all-requests" end className={({isActive}) => `text-white py-3 px-3 hover-effect text-decoration-none ${isActive ? 'active-sidebar' : ''}`}>
              <FileText size={20} className="me-2" /> Trip Requests
            </NavLink>
            <NavLink  to="/admin/drivers" end className={({isActive}) => `text-white py-3 px-3 hover-effect text-decoration-none ${isActive ? 'active-sidebar' : ''}`}>
              <UserCircle size={20} className="me-2" /> Drivers
            </NavLink>
            <NavLink to="/admin/vehicles" end className={({isActive}) => `text-white py-3 px-3 hover-effect text-decoration-none ${isActive ? 'active-sidebar' : ''}`}>
              <Truck size={20} className="me-2" /> Vehicles
            </NavLink>
            <NavLink to="/admin/users" className={({isActive}) => `text-white py-3 px-3 hover-effect text-decoration-none ${isActive ? 'active-sidebar' : ''}`}>
              <Users size={20} className="me-2" /> Users
            </NavLink>
          </>
        )}
      </Nav>
        
  
        <div className="mt-auto border-top pt-3 px-3 mb-3">
          <div className="d-flex align-items-center justify-content-center mb-2">
            <User size={30} className="me-2" />
            <div className="d-flex flex-column">
              <span className="small fw-bold">{user?.name}</span>
              <span className="small">{user?.role}</span>
            </div>
          </div>
        
          <Button
            variant="outline-danger"
            size="sm"
            onClick={handleLogout}
            className="w-100"
          >
            <LogOut size={16} className="me-2" /> Logout
          </Button>
        </div>
        <div className="mt-auto text-center border-top pt-3">
            <a href="https://github.com/" className="text-white me-3 fs-4">
              <Github />
            </a>

            <a href="https://linkedin.com" className="text-white fs-4">
              <Linkedin />
            </a>
          </div>
  
     </div>
  );

  return (
    <>
      {/* Small devices */}
      <div className="d-lg-none">
        <Button onClick={handleToggle} variant="light" className="m-2">
          <Menu />
        </Button>
        <Offcanvas show={show} onHide={handleClose} className="bg-dark"  style={{ width: '250px' }}>
          <Offcanvas.Body className="p-0">
            <SidebarContent />
          </Offcanvas.Body>
        </Offcanvas>
      </div>
      {/* Large devices */}
      <div className="d-none d-lg-block fixed-sidebar">
        <SidebarContent />
      </div>
    </>
  );
};

export default Sidebar;