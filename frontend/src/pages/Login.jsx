import React, { useState, useContext } from 'react';
import { Container, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import api from '../api';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const res = await api.post('/auth/login', { email, password });
            const token = res.data.token;
            const decoded = jwtDecode(token);
            login(token, decoded);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        }
    };

    return (
        <Container className="py-5 my-lg-4">
            <Row className="w-100 align-items-center">
                <Col md={12} lg={6} className="mb-5 mb-lg-0 text-start text-white pe-lg-5">
                    <h1 className="mb-4" style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-1.5px', textShadow: '2px 3px 6px rgba(0,0,0,0.8)' }}>
                        Metropolitan Smart Lost & Found
                    </h1>
                    <div className="p-3 rounded-4" style={{ background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(5px)', display: 'inline-block' }}>
                        <p className="mb-0 text-light" style={{ fontSize: '1.2rem', lineHeight: 1.6, textShadow: '1px 2px 4px rgba(0,0,0,0.8)' }}>
                            AI-powered campus solution for Metropolitan University — seamlessly report, track, and reclaim lost items with secure verification and instant notifications. Ensuring every belonging is accounted for and campus life stays organized.
                        </p>
                    </div>
                </Col>
                <Col md={12} lg={6} className="d-flex justify-content-center justify-content-lg-end">
                    <div className="glass-card p-5 animate-fade text-start w-100 shadow-lg" style={{ maxWidth: '450px' }}>
                        <h3 className="fw-bold mb-4 text-center">Welcome Back</h3>
                        {error && <Alert variant="danger">{error}</Alert>}
                        <Form onSubmit={handleSubmit}>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-medium">Email address</Form.Label>
                                <Form.Control 
                                    type="email" 
                                    placeholder="Enter your email" 
                                    required 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="py-2"
                                />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                    <Form.Label className="fw-medium mb-0">Password</Form.Label>
                                    <Link to="/forgot-password" className="text-decoration-none small text-primary fw-medium"> Forgot Password?</Link>
                                </div>
                                <Form.Control 
                                    type="password" 
                                    placeholder="Password" 
                                    required 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="py-2"
                                />
                            </Form.Group>
                            <Button className="w-100 btn-primary-custom py-2 shadow-sm" type="submit">
                                Login
                            </Button>
                        </Form>
                        <div className="mt-4 text-center">
                            <p className="text-muted mb-0">Don't have an account? <Link to="/register" className="text-decoration-none fw-medium">Register here</Link></p>
                        </div>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default Login;
