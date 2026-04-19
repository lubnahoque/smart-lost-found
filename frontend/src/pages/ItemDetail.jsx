import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Row, Col, Badge, Card, Button, Spinner } from 'react-bootstrap';
import { ArrowLeft, MapPin, Calendar, User, Tag, Shield } from 'react-feather';
import api from '../api';

const ItemDetail = () => {
    const { id } = useParams();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const res = await api.get(`/items/${id}`);
                setItem(res.data);
            } catch (err) {
                console.error("Failed to fetch item details", err);
            } finally {
                setLoading(false);
            }
        };
        fetchItem();
    }, [id]);

    if (loading) return <Container className="py-5 text-center"><Spinner animation="border" /></Container>;
    if (!item) return <Container className="py-5 text-center"><h3>Item Not Found</h3><Link to="/dashboard">Go back to Dashboard</Link></Container>;

    return (
        <Container className="py-4 py-md-5">
            <Link to="/dashboard" className="text-decoration-none text-white-50 d-inline-flex align-items-center mb-4 hover-white transition-all">
                <ArrowLeft size={18} className="me-2" /> Back to Dashboard
            </Link>

            <Card className="glass-card border-0 overflow-hidden shadow-lg animate-fade">
                <Row className="g-0">
                    <Col lg={6}>
                        <div className="position-relative h-100" style={{ minHeight: '350px' }}>
                            {item.photo_url ? (
                                <img 
                                    src={`http://localhost:5001${item.photo_url}`} 
                                    className="w-100 h-100" 
                                    style={{ objectFit: 'cover' }} 
                                    alt={item.title}
                                />
                            ) : (
                                <div className="bg-light w-100 h-100 d-flex align-items-center justify-content-center text-muted">
                                    <Tag size={64} />
                                </div>
                            )}
                            <Badge 
                                bg={item.type === 'lost' ? 'danger' : 'success'} 
                                className="position-absolute top-0 start-0 m-4 px-4 py-2 rounded-pill fs-6 shadow-sm"
                            >
                                {item.type.toUpperCase()}
                            </Badge>
                        </div>
                    </Col>
                    <Col lg={6}>
                        <Card.Body className="p-4 p-md-5">
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h1 className="fw-black text-dark mb-1">{item.title}</h1>
                                    <Badge bg="secondary" className="px-3 py-2 rounded-pill opacity-75">{item.category_name}</Badge>
                                </div>
                                <div className="text-end">
                                    <div className="text-muted small uppercase fw-bold tracking-widest mb-1">Status</div>
                                    <Badge 
                                        bg={item.status === 'resolved' ? 'primary' : 'warning'} 
                                        className="rounded-pill p-2 px-3 shadow-none border border-white"
                                    >
                                        {item.status.toUpperCase()}
                                    </Badge>
                                </div>
                            </div>

                            <p className="text-dark opacity-75 mb-5 fs-5 leading-relaxed">{item.description}</p>

                            <div className="mb-5 grid gap-4 d-grid">
                                <div className="d-flex align-items-center gap-3">
                                    <MapPin size={24} className="text-primary opacity-50" />
                                    <div>
                                        <div className="small text-muted fw-bold text-uppercase">Discovery Location</div>
                                        <div className="fw-medium">{item.location}</div>
                                    </div>
                                </div>

                                <div className="d-flex align-items-center gap-3">
                                    <Calendar size={24} className="text-warning opacity-50" />
                                    <div>
                                        <div className="small text-muted fw-bold text-uppercase">Reported On</div>
                                        <div className="fw-medium">{new Date(item.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</div>
                                    </div>
                                </div>

                                <div className="d-flex align-items-center gap-3">
                                    <User size={24} className="text-info opacity-50" />
                                    <div>
                                        <div className="small text-muted fw-bold text-uppercase">Reporter</div>
                                        <div className="fw-medium">{item.user_name}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-10 shadow-sm transition-all hover-scale-sm">
                                <div className="d-flex align-items-center mb-3">
                                    <Shield size={20} className="text-primary me-2" />
                                    <span className="fw-bold text-primary">Secure Verification Point</span>
                                </div>
                                <p className="small text-dark mb-0 opacity-75">
                                    Official identification can be completed at the main campus reception. If this item belongs to you, please have your official university ID ready for verification.
                                </p>
                            </div>
                        </Card.Body>
                    </Col>
                </Row>
            </Card>
        </Container>
    );
};

export default ItemDetail;
