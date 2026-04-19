import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Table, ProgressBar, Spinner, Button, Tabs, Tab } from 'react-bootstrap';
import { TrendingUp, Package, CheckCircle, Radio, Shield, List, RefreshCw } from 'react-feather';
import api from '../api';

const Analytics = () => {
    const [stats, setStats] = useState(null);
    const [iotLogs, setIotLogs] = useState([]);
    const [ledger, setLedger] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [sRes, iRes, lRes] = await Promise.all([
                api.get('/admin/analytics'),
                api.get('/iot/logs'),
                api.get('/admin/ledger')
            ]);
            setStats(sRes.data);
            setIotLogs(iRes.data);
            setLedger(lRes.data);
        } catch (err) {
            console.error("Failed to fetch analytics data");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>;

    return (
        <Container className="py-4 py-md-5">
            <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
                <div>
                    <h1 className="fw-black text-white display-5 mb-1">Campus Intelligence</h1>
                    <p className="text-white-50">Advanced tracking, ledger integrity, and performance metrics.</p>
                </div>
                <Button variant="outline-primary" className="rounded-pill px-4 border-primary border-opacity-25" onClick={fetchAllData}>
                    <RefreshCw size={18} className="me-2" /> Sync Data
                </Button>
            </div>

            <Row className="g-4 mb-5">
                <Col md={3}>
                    <Card className="glass-card border-0 shadow-sm p-4 h-100 dark-bg-glow">
                        <Package className="text-primary mb-3" size={32} />
                        <h6 className="text-uppercase small tracking-widest text-dark fw-black opacity-75">Total Items</h6>
                        <h2 className="fw-black text-dark mb-0">{(stats?.lost || 0) + (stats?.found || 0)}</h2>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="glass-card border-0 shadow-sm p-4 h-100">
                        <CheckCircle className="text-success mb-3" size={32} />
                        <h6 className="text-uppercase small tracking-widest text-dark fw-black opacity-75">Resolved Matches</h6>
                        <h2 className="fw-black text-success mb-0">{stats?.resolved || 0}</h2>
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="glass-card border-0 shadow-sm p-4 h-100">
                        <TrendingUp className="text-warning mb-3" size={32} />
                        <h6 className="text-uppercase small tracking-widest text-dark fw-black opacity-75">Success Rate</h6>
                        <h2 className="fw-black text-warning mb-2">{stats?.successRate}%</h2>
                        <ProgressBar now={parseFloat(stats?.successRate)} variant="warning" className="rounded-pill" style={{ height: '6px' }} />
                    </Card>
                </Col>
                <Col md={3}>
                    <Card className="glass-card border-0 shadow-sm p-4 h-100">
                        <Shield className="text-info mb-3" size={32} />
                        <h6 className="text-uppercase small tracking-widest text-dark fw-black opacity-75">Verified Ledger</h6>
                        <h2 className="fw-black text-dark mb-0">{ledger.length} <span className="fs-6 fw-normal text-secondary">Blocks</span></h2>
                    </Card>
                </Col>
            </Row>

            <Tabs defaultActiveKey="blockchain" className="custom-tabs scrolling-tabs mb-4">
                <Tab eventKey="blockchain" title={<span><Shield size={16} className="me-2" /> Blockchain Ledger</span>}>
                    <Card className="glass-card border-0 shadow-lg overflow-hidden rounded-5 mt-3">
                        <Card.Body className="p-0">
                            <Table hover responsive className="mb-0 text-white-table">
                                <thead className="bg-white bg-opacity-5">
                                    <tr>
                                        <th className="px-4 py-3">Block #</th>
                                        <th className="px-4 py-3">Timestamp</th>
                                        <th className="px-4 py-3">Event Data</th>
                                        <th className="px-4 py-3">Hash Integrity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ledger.slice().reverse().map(block => (
                                        <tr key={block.index}>
                                            <td className="px-4 py-4 align-middle fw-bold text-primary">BLK-{block.index}</td>
                                            <td className="px-4 py-4 align-middle small text-dark fw-medium">{new Date(block.timestamp).toLocaleString()}</td>
                                            <td className="px-4 py-4 align-middle">
                                                {typeof block.data === 'string' ? block.data : (
                                                    <Badge bg="success" className="px-3 py-2 rounded-pill opacity-75">
                                                        {block.data.type}: {block.data.found_item}
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="px-4 py-4 align-middle">
                                                <code className="small text-warning fw-bold text-truncate d-block" style={{ maxWidth: '200px' }}>{block.hash}</code>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </Card.Body>
                    </Card>
                </Tab>

                <Tab eventKey="iot" title={<span><Radio size={16} className="me-2" /> IoT Kiosk Activity</span>}>
                    <Card className="glass-card border-0 shadow-lg overflow-hidden rounded-5 mt-3">
                        <Card.Body className="p-4">
                            {iotLogs.length === 0 ? <p className="text-center py-5 text-muted">No IoT sensor activity detected yet.</p> : (
                                <div className="timeline-iot">
                                    {iotLogs.map(log => (
                                        <div key={log.id} className="d-flex mb-4 gap-3 position-relative">
                                            <div className="bg-primary bg-opacity-25 rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                                <Radio size={20} className="text-primary" />
                                            </div>
                                            <div className="flex-grow-1 border-bottom border-secondary border-opacity-10 pb-3">
                                                <div className="d-flex justify-content-between">
                                                    <h6 className="fw-bold text-dark mb-1">Item Detected: <span className="text-primary">{log.item_title}</span></h6>
                                                    <small className="text-secondary fw-bold">{new Date(log.timestamp).toLocaleTimeString()}</small>
                                                </div>
                                                <div className="d-flex gap-2 align-items-center">
                                                    <Badge bg="light" text="dark" className="small border border-secondary border-opacity-25">Kiosk: {log.kiosk_id}</Badge>
                                                    <Badge bg="info" className="small opacity-50">{log.event_type.toUpperCase()}</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Tab>
            </Tabs>
        </Container>
    );
};

export default Analytics;
