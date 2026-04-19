import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Navbar, Container, Nav, Button } from 'react-bootstrap';
import NotificationCenter from './NotificationCenter';
import { Target } from 'react-feather';

const NavigationBar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Navbar expand="lg" className="navbar-custom sticky-top py-2 py-md-3">
            <Container>
                <Navbar.Brand as={Link} to="/dashboard" className="fw-black d-flex align-items-center text-white">
                    <Target className="me-2" size={24} />
                    <span className="brand-text" style={{ fontSize: '1.2rem', letterSpacing: '0.5px' }}>SmartMatch</span>
                </Navbar.Brand>
                
                <div className="d-flex align-items-center gap-2 d-lg-none">
                    <NotificationCenter />
                    <Navbar.Toggle aria-controls="basic-navbar-nav" className="border-0 p-0 ms-2">
                        <div className="rounded-circle bg-white bg-opacity-10 p-2 border border-white border-opacity-20 shadow-sm">
                            <div className="navbar-toggler-icon" style={{ width: '20px', height: '20px' }}></div>
                        </div>
                    </Navbar.Toggle>
                </div>

                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto mt-3 mt-lg-0">
                        {user && (
                            <>
                                <Nav.Link as={Link} to="/dashboard" className="px-lg-3 py-2">Dashboard</Nav.Link>
                                <Nav.Link as={Link} to="/upload" className="px-lg-3 py-2">Report Item</Nav.Link>
                            </>
                        )}
                    </Nav>
                    <Nav className="mt-2 mt-lg-0">
                        {user ? (
                            <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-3 gap-lg-4">
                                <div className="d-none d-lg-block">
                                    <NotificationCenter />
                                </div>
                                <div className="d-flex align-items-center px-3 py-2 rounded-pill shadow-sm bg-white bg-opacity-10 border border-white border-opacity-10">
                                    <div className="rounded-circle d-flex justify-content-center align-items-center text-white me-2 shadow" style={{ width: '28px', height: '28px', fontSize: '0.8rem', fontWeight: 'bold', background: 'linear-gradient(135deg, #6366f1, #4f46e5)' }}>
                                        {user.name ? user.name.charAt(0).toUpperCase() : user.role.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-white fw-medium small text-truncate" style={{ maxWidth: '120px' }}>
                                        {user.name || (user.role.charAt(0).toUpperCase() + user.role.slice(1))}
                                    </span>
                                </div>
                                <Button className="rounded-pill px-4 py-2 shadow-sm fw-bold border-0 text-uppercase transition-all text-white" onClick={handleLogout} style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)', letterSpacing: '1px', fontSize: '0.75rem' }}>
                                    Logout
                                </Button>
                            </div>
                        ) : (
                            <div className="d-flex gap-2">
                                <Nav.Link as={Link} to="/login" className="px-3">Login</Nav.Link>
                                <Button as={Link} to="/register" variant="primary" className="btn-primary-custom rounded-pill px-4 btn-sm">Register</Button>
                            </div>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default NavigationBar;
