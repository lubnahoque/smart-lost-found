import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { Radio, MapPin, Send, Cpu } from 'react-feather';
import api from '../api';

const KioskSimulator = () => {
    const [items, setItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState('');
    const [selectedKiosk, setSelectedKiosk] = useState('library_entrance');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        api.get('/items').then(res => setItems(res.data)).catch(err => console.error(err));
    }, []);

    const handleSimulate = async () => {
        if (!selectedItem) {
            setStatus({ type: 'danger', message: 'Please select an item to simulate.' });
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/iot/kiosk/scan', {
                itemId: selectedItem,
                kioskId: selectedKiosk,
                eventType: 'detected'
            });
            setStatus({ type: 'success', message: `IoT Detection Successful: Item tracked at ${selectedKiosk.replace('_', ' ')}.` });
        } catch (err) {
            setStatus({ type: 'danger', message: 'Failed to simulate IoT event.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="py-5">
            <Card className="glass-card border-0 shadow-lg p-4 p-md-5 rounded-5 mx-auto" style={{ maxWidth: '800px' }}>
                <div className="text-center mb-5">
                    <div className="bg-primary bg-opacity-10 rounded-circle p-4 d-inline-block mb-3 border border-primary border-opacity-25 shadow-glow">
                        <Cpu size={48} className="text-primary" />
                    </div>
                    <h1 className="fw-black text-white">IT-Sim: Smart Kiosk</h1>
                    <p className="text-white-50">Experimental tool to simulate campus-wide hardware Item Tracking (RFID/IoT).</p>
                </div>

                {status && <Alert variant={status.type} className="rounded-4 mb-4">{status.message}</Alert>}

                <Form>
                    <Row className="g-4">
                        <Col md={12}>
                            <Form.Group>
                                <Form.Label className="text-secondary small fw-bold text-uppercase tracking-widest">Target Item (Active Database)</Form.Label>
                                <Form.Select 
                                    className="glass-input rounded-4 py-3" 
                                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                                    value={selectedItem}
                                    onChange={(e) => setSelectedItem(e.target.value)}
                                >
                                    <option value="">-- Choose an item to track --</option>
                                    {items.map(item => (
                                        <option key={item.id} value={item.id}>{item.title} (ID: {item.id})</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        
                        <Col md={12}>
                            <Form.Label className="text-secondary small fw-bold text-uppercase tracking-widest">Kiosk Location</Form.Label>
                            <div className="d-flex flex-wrap gap-2">
                                {['library_entrance', 'cafeteria_main', 'it_building_hall', 'admin_reception', 'sports_complex'].map(k => (
                                    <Button 
                                        key={k} 
                                        variant={selectedKiosk === k ? 'primary' : 'outline-secondary'} 
                                        className="rounded-pill px-3 py-2 text-capitalize border-opacity-25"
                                        onClick={() => setSelectedKiosk(k)}
                                    >
                                        <MapPin size={14} className="me-2" />
                                        {k.replace('_', ' ')}
                                    </Button>
                                ))}
                            </div>
                        </Col>

                        <Col md={12} className="mt-5">
                            <Button 
                                variant="primary" 
                                className="w-100 py-3 rounded-pill fw-black btn-primary-custom shadow-lg d-flex align-items-center justify-content-center"
                                onClick={handleSimulate}
                                disabled={loading}
                            >
                                {loading ? <Spinner size="sm" /> : (
                                    <>
                                        <Send size={20} className="me-2" /> BROADCAST IoT EVENT
                                    </>
                                )}
                            </Button>
                        </Col>
                    </Row>
                </Form>
            </Card>

            <div className="mt-4 text-center">
                <p className="text-white-50 small">
                    Note: This simulation updates the items location field and logs an immutable entry into the IoT database and blockchain ledger if configured.
                </p>
            </div>
        </Container>
    );
};

export default KioskSimulator;
