import React, { useState } from 'react';
import { Container, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');
    const [rollNumber, setRollNumber] = useState('');
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const res = await api.post('/auth/register', { name, email, password, role, roll_number: role === 'student' ? rollNumber : null });
            if (res.data.pending) {
                setSuccessMsg(res.data.message + " Redirecting to login...");
                setTimeout(() => navigate('/login'), 4000);
            } else {
                setSuccessMsg('Registration successful! Redirecting to login...');
                setTimeout(() => navigate('/login'), 2000);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <Container className="d-flex align-items-center justify-content-center pt-5">
            <Row className="w-100 justify-content-center">
                <Col md={6} lg={5}>
                    <div className="glass-card p-5 animate-fade">
                        <h2 className="fw-bold mb-4 text-center">Create Account</h2>
                        {error && <Alert variant="danger">{error}</Alert>}
                        {successMsg && <Alert variant="success">{successMsg}</Alert>}
                        <Form onSubmit={handleSubmit}>
                            <Form.Group className="mb-3">
                                <Form.Label>Full Name</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    required 
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </Form.Group>
                            {role === 'student' && (
                                <Form.Group className="mb-3 animate-fade-in">
                                    <Form.Label>Student ID / Roll Number</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        required 
                                        placeholder="e.g. 211011001"
                                        value={rollNumber}
                                        onChange={(e) => setRollNumber(e.target.value)}
                                    />
                                </Form.Group>
                            )}
                            <Form.Group className="mb-3">
                                <Form.Label>Email address</Form.Label>
                                <Form.Control 
                                    type="email" 
                                    placeholder="student@metropolitan.edu.bd" 
                                    required 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                {role === 'student' && <Form.Text className="text-muted">Must use @metropolitan.edu.bd</Form.Text>}
                            </Form.Group>
                            <Form.Group className="mb-3">
                                <Form.Label>Password</Form.Label>
                                <Form.Control 
                                    type="password" 
                                    required 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </Form.Group>
                            <Form.Group className="mb-4">
                                <Form.Label>Role</Form.Label>
                                <Form.Select value={role} onChange={(e) => setRole(e.target.value)}>
                                    <option value="student">Student</option>
                                    <option value="teacher">Teacher</option>
                                    <option value="staff">Staff</option>
                                    <option value="admin">Admin</option>
                                </Form.Select>
                            </Form.Group>
                            <Button className="w-100 btn-primary-custom py-2" type="submit">
                                Register
                            </Button>
                        </Form>
                        <div className="mt-4 text-center">
                            <p className="text-muted">Already have an account? <Link to="/login" className="text-decoration-none">Login here</Link></p>
                        </div>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default Register;
