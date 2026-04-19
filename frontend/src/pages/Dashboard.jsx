import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Badge, Button, Tabs, Tab, Alert, Modal, Form, Spinner } from 'react-bootstrap';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../api';
import AdvancedSearch from '../components/AdvancedSearch';
import QRScanner from '../components/QRScanner';
import ItemQR from '../components/ItemQR';
import { MapPin, Calendar, Tag, Shield, AlertCircle, Smartphone, Maximize, Award, TrendingUp, Cpu } from 'react-feather';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [items, setItems] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [pendingUsers, setPendingUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [pendingItems, setPendingItems] = useState([]);
    const [matchData, setMatchData] = useState({ lostId: '', foundId: '' });
    const [matchLoading, setMatchLoading] = useState(false);

    // New AI suggestion states
    const [selectedLostItem, setSelectedLostItem] = useState(null);
    const [selectedFoundItem, setSelectedFoundItem] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);

    // PWA & QR states
    const [showScanner, setShowScanner] = useState(false);
    const [showQRModal, setShowQRModal] = useState(false);
    const [activeQRItem, setActiveQRItem] = useState(null);
    // IT Features state
    const [userProfile, setUserProfile] = useState(null);

    useEffect(() => {
        if (!user) return;
        
        // Initial fetch
        const refreshData = () => {
            fetchItems();
            fetchNotifications();
            fetchUserProfile();
            fetchPendingItems();
            if (user.role === 'admin') {
                fetchPendingUsers();
            }
        };

        refreshData();

        // Setup polling interval for data consistency across multiple sessions
        const intervalId = setInterval(refreshData, 10000); // Poll every 10 seconds

        return () => clearInterval(intervalId); // Cleanup on unmount
    }, [user, searchTerm]);

    const fetchUserProfile = async () => {
        if (!user) return;
        try {
            const res = await api.get('/gamification/leaderboard');
            const currentUser = res.data.find(u => u.id === user.id);
            setUserProfile(currentUser || { points: 0 });
        } catch (e) { console.error(e); }
    };

    const fetchItems = async (filterParams = {}) => {
        try {
            const params = { ...filterParams };
            if (searchTerm) params.keyword = searchTerm;

            const res = await api.get('/items/search', { params });
            setItems(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchNotifications = async () => {
        if (!user) return;
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchPendingItems = async () => {
        try {
            const res = await api.get('/admin/pending-items');
            setPendingItems(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchPendingUsers = async () => {
        try {
            const res = await api.get('/admin/pending-users');
            setPendingUsers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleApproveUser = async (id) => {
        if(window.confirm("Approve this user account?")) {
            try {
                await api.put(`/admin/approve-user/${id}`);
                fetchPendingUsers();
            } catch(e) { console.error(e); }
        }
    };

    const handleBlockUser = async (id) => {
        if(window.confirm("Block this user account? This will prevent them from logging in.")) {
            try {
                await api.put(`/admin/block-user/${id}`);
                fetchPendingUsers();
            } catch(e) { console.error(e); }
        }
    };

    const handleRejectUser = async (id) => {
        if(window.confirm("Reject this user? Their account will be deleted.")) {
            try {
                await api.delete(`/admin/reject-user/${id}`);
                fetchPendingUsers();
            } catch(e) { console.error(e); }
        }
    };

    const handleApproveItem = async (id) => {
        try {
            await api.put(`/admin/approve-item/${id}`);
            fetchPendingItems();
            fetchItems();
        } catch (err) {
            alert("Failed to approve item");
        }
    };

    const fetchSuggestions = async (lostId) => {
        if (!lostId) {
            setSuggestions([]);
            return;
        }
        setLoadingSuggestions(true);
        setSuggestions([]); // Clear old suggestions
        try {
            const res = await api.get(`/admin/match-suggestions/${lostId}`);
            setSuggestions(res.data);
        } catch (err) {
            console.error("Failed to fetch match suggestions");
        } finally {
            setLoadingSuggestions(false);
        }
    };

    const handleSelectLost = (item) => {
        setSelectedLostItem(item);
        setSelectedFoundItem(null);
        fetchSuggestions(item.id);
    };

    const handleResolveMatch = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        
        const lostId = selectedLostItem ? selectedLostItem.id : matchData.lostId;
        const foundId = selectedFoundItem ? selectedFoundItem.id : matchData.foundId;

        if (!lostId || !foundId) return alert("Please select both items.");
        setMatchLoading(true);
        try {
            await api.post('/admin/resolve-match', { 
                lostItemId: lostId, 
                foundItemId: foundId 
            });
            alert("Official Match Resolved! Handover instructions have been sent to both owners.");
            setSelectedLostItem(null);
            setSelectedFoundItem(null);
            setSuggestions([]);
            setMatchData({ lostId: '', foundId: '' });
            fetchItems();
        } catch (err) {
            alert(err.response?.data?.error || "Match resolution failed");
        } finally {
            setMatchLoading(true); // Keep it true for success feeling or reset
            setMatchLoading(false);
        }
    };

    const handleQRShow = (e, item) => {
        e.stopPropagation();
        e.preventDefault();
        setActiveQRItem(item);
        setShowQRModal(true);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchItems();
    };

    if (!user) return <Container className="mt-5"><Alert variant="warning">Please log in to view the dashboard.</Alert></Container>;

    return (
        <Container className="py-3 py-md-5">
            <Row className="mb-4 mb-md-5 pb-4 text-start text-white border-bottom border-secondary border-opacity-25">
                <Col md={8} lg={7}>
                    <h1 className="mb-3 mb-md-4 text-white" style={{ fontSize: '2.8rem', fontWeight: 900, lineHeight: 1, letterSpacing: '-1.5px', textShadow: '0 4px 12px rgba(0,0,0,0.6)' }}>
                        SmartMatch<br/><span style={{ fontSize: '1.8rem', opacity: 0.8 }}>Campus Recovery</span>
                    </h1>
                    <div className="p-3 rounded-4 mb-4" style={{ background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', maxWidth: '600px' }}>
                        <p className="mb-0 text-light small opacity-90" style={{ lineHeight: 1.6, letterSpacing: '0.2px' }}>
                            Advanced AI cross-referencing for Metropolitan University. Seamlessly report and reclaim lost belongings with secure verification.
                        </p>
                    </div>
                </Col>
            </Row>

            {/* IT Features Quick Access */}
            <Row className="mb-4 g-3">
                <Col md={user?.role === 'admin' ? 8 : 12}>
                    <div className="glass-card p-4 d-flex align-items-center justify-content-between rounded-5">
                        <div className="d-flex align-items-center">
                            <div className="bg-warning bg-opacity-10 p-3 rounded-circle me-4 border border-warning border-opacity-25">
                                <Award className="text-warning" size={32} />
                            </div>
                            <div>
                                <h4 className="fw-black text-dark mb-1">Your Impact</h4>
                                <p className="text-secondary mb-0 small">Contributing to a safer Metropolitan University</p>
                            </div>
                        </div>
                        <div className="text-end">
                            <h2 className="fw-black text-primary text-gradient-primary mb-0">{userProfile?.points || 0}</h2>
                            <span className="text-secondary small fw-bold text-uppercase tracking-widest">Points earned</span>
                        </div>
                        <Button as={Link} to="/leaderboard" variant="link" className="text-dark text-decoration-none ms-3 p-0">
                            <TrendingUp size={24} />
                        </Button>
                    </div>
                </Col>
                <Col md={4}>
                    <div className="glass-card p-4 d-flex align-items-center justify-content-between rounded-5 border-primary border-opacity-10">
                        <div className="d-flex align-items-center">
                            <div className="bg-primary bg-opacity-10 p-3 rounded-circle me-3">
                                <Cpu className="text-primary" size={24} />
                            </div>
                            <div>
                                <h6 className="fw-bold text-dark mb-0">Operations Hub</h6>
                                <small className="text-secondary">Sim & Analytics</small>
                            </div>
                        </div>
                        <div className="d-flex gap-2">
                            <Button as={Link} to="/analytics" variant="outline-primary" size="sm" className="rounded-pill p-2"><TrendingUp size={16} /></Button>
                            <Button as={Link} to="/iot-sim" variant="outline-primary" size="sm" className="rounded-pill p-2"><Cpu size={16} /></Button>
                        </div>
                    </div>
                </Col>
            </Row>

            <Tabs defaultActiveKey="browse" className="custom-tabs scrolling-tabs mb-4">
                <Tab eventKey="browse" title="Browse">
                    <AdvancedSearch onSearch={fetchItems} />
                    <Row className="g-3 g-md-4">
                        {items.length === 0 && <Col><p className="text-muted p-5 text-center">No reports found.</p></Col>}
                        {items.map(item => (
                            <Col xs={12} md={6} lg={4} key={item.id}>
                                <Card className="glass-card h-100 border-0 overflow-hidden animate-fade">
                                    <div className="position-relative" style={{height: '160px', overflow: 'hidden'}}>
                                        {item.photo_url ? (
                                            <Card.Img variant="top" src={`http://localhost:5001${item.photo_url}`} style={{objectFit: 'cover', width: '100%', height: '100%'}} />
                                        ) : (
                                            <div className="bg-light w-100 h-100 d-flex align-items-center justify-content-center text-muted opacity-50"><Tag size={40} /></div>
                                        )}
                                        <Badge bg={item.type === 'lost' ? 'danger' : 'success'} className="position-absolute top-0 start-0 m-3 px-3 py-2 rounded-pill shadow-sm">
                                            {item.type.toUpperCase()}
                                        </Badge>
                                        <Button 
                                            variant="light" 
                                            className="position-absolute bottom-0 end-0 m-3 rounded-circle p-2 shadow-sm border-0 bg-white bg-opacity-75 transition-all hover-scale"
                                            onClick={(e) => handleQRShow(e, item)}
                                            title="Show QR Code"
                                        >
                                            <Smartphone size={18} className="text-dark" />
                                        </Button>
                                    </div>
                                    <Card.Body className="d-flex flex-column p-3">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <Badge bg="light" text="dark" className="px-2 py-1 rounded-pill small border">{item.category_name || 'Item'}</Badge>
                                            <small className="text-muted"><MapPin size={12} className="me-1" />{item.location}</small>
                                        </div>
                                        <Card.Title className="fw-bold text-dark fs-5 text-truncate mb-2">{item.title}</Card.Title>
                                        <Card.Text className="text-muted small mb-3 flex-grow-1 line-clamp-2">{item.description}</Card.Text>
                                        
                                        <div className="d-flex gap-2">
                                            <Button as={Link} to={`/item/${item.id}`} variant="outline-primary" className="rounded-pill flex-grow-1 border-primary border-opacity-25 small py-2 d-flex align-items-center justify-content-center">
                                                <Maximize size={14} className="me-2" /> View
                                            </Button>
                                            {item.status === 'pending' && (
                                                <Badge bg="warning" text="dark" className="d-flex align-items-center px-3 opacity-75 small rounded-pill">PENDING</Badge>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Tab>

                <Tab eventKey="notifications" title={`Alerts (${notifications.filter(n => !n.is_read).length})`}>
                    <div className="glass-card p-3 p-md-4">
                        {notifications.length === 0 ? (
                            <p className="text-muted py-5 text-center">Your notification tray is empty.</p>
                        ) : (
                            notifications.map(note => (
                                <Alert key={note.id} variant={note.is_read ? 'light' : 'info'} className="mb-3 shadow-sm rounded-4 border-0 p-3">
                                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 text-start">
                                        <span className={note.is_read ? 'text-muted' : 'fw-medium'}>{note.message}</span>
                                        <small className="text-muted text-nowrap">{new Date(note.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
                                    </div>
                                </Alert>
                            ))
                        )}
                    </div>
                </Tab>

                <Tab eventKey="campus-ops" title="Campus Operations">
                        <div className="animate-fade-in">
                            {/* Quick Stats Dashboard */}
                            <Row className="mb-5 g-4 mt-2">
                                {user.role === 'admin' && (
                                    <>
                                        <Col md={3}>
                                            <div className="glass-card p-4 text-center border-0 bg-primary bg-opacity-10 shadow-sm transition-all hover-scale">
                                                <h2 className="fw-black text-primary mb-0">{pendingItems.length}</h2>
                                                <p className="text-glass-muted small fw-bold text-uppercase mb-0 tracking-wider">Pending Reports</p>
                                            </div>
                                        </Col>
                                        <Col md={3}>
                                            <div className="glass-card p-4 text-center border-0 bg-info bg-opacity-10 shadow-sm transition-all hover-scale">
                                                <h2 className="fw-black text-info mb-0">{pendingUsers.length}</h2>
                                                <p className="text-glass-muted small fw-bold text-uppercase mb-0 tracking-wider">Pending Users</p>
                                            </div>
                                        </Col>
                                    </>
                                )}
                                <Col md={user.role === 'admin' ? 3 : 6}>
                                    <div className="glass-card p-4 text-center border-0 bg-warning bg-opacity-10 shadow-sm transition-all hover-scale">
                                        <h2 className="fw-black text-warning mb-0">{items.filter(i => i.status === 'active').length}</h2>
                                        <p className="text-glass-muted small fw-bold text-uppercase mb-0 tracking-wider">Active Items</p>
                                    </div>
                                </Col>
                                <Col md={user.role === 'admin' ? 3 : 6}>
                                    <div className="glass-card p-4 text-center border-0 bg-success bg-opacity-10 shadow-sm transition-all hover-scale">
                                        <h2 className="fw-black text-success mb-0">{items.filter(i => i.status === 'resolved').length}</h2>
                                        <p className="text-glass-muted small fw-bold text-uppercase mb-0 tracking-wider">Total Matches</p>
                                    </div>
                                </Col>
                            </Row>

                            <Row className="gx-5">
                                {user.role === 'admin' && (
                                <Col lg={12} className="mb-5">
                                    <div className="glass-card p-0 overflow-hidden border-0 shadow-lg">
                                        <div className="p-4 bg-white border-bottom border-secondary border-opacity-10">
                                            <h4 className="fw-black mb-0 text-dark d-flex align-items-center">
                                                <i className="bi bi-robot me-3 text-primary"></i>
                                                AI Official Match Console
                                            </h4>
                                            <p className="text-glass-muted small mb-0 mt-1">Intelligent cross-referencing between reported lost and found belongings.</p>
                                        </div>
                                        
                                        <div className="p-4 p-md-5 bg-white bg-opacity-50">
                                            <Row className="g-5">
                                                {/* Left: Lost Item Selection */}
                                                <Col lg={4}>
                                                    <h6 className="fw-bold text-uppercase text-glass-high-contrast mb-3 small tracking-widest text-primary">1. Select Lost Item</h6>
                                                    <div className="match-selector-list pe-2" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                                        {items.filter(i => (i.type === 'lost' && (i.status === 'active' || i.status === 'pending'))).map(i => (
                                                            <div 
                                                                key={i.id} 
                                                                className={`p-3 rounded-4 mb-3 border cursor-pointer transition-all ${selectedLostItem?.id === i.id ? 'bg-primary border-primary shadow-lg text-white' : 'bg-white border-secondary border-opacity-10 text-dark hover-bg-opacity-10'}`}
                                                                onClick={() => handleSelectLost(i)}
                                                            >
                                                                <div className="d-flex align-items-center">
                                                                    {i.photo_url && <img src={`http://localhost:5001${i.photo_url}`} alt="" className="rounded-3 me-3 border border-secondary border-opacity-10" style={{ width: '45px', height: '45px', objectFit: 'cover'}} />}
                                                                    <div className="overflow-hidden text-start">
                                                                        <div className={`fw-bold text-truncate ${selectedLostItem?.id === i.id ? 'text-white' : 'text-dark'}`}>{i.title}</div>
                                                                        <div className={`small ${selectedLostItem?.id === i.id ? 'text-white-50' : 'text-muted'}`}>#{i.id} • {i.category_name}</div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}

                                                        {items.filter(i => i.type === 'lost' && (i.status === 'active' || i.status === 'pending')).length === 0 && <p className="text-secondary opacity-50 small mt-4 text-center">No lost reports available for matching.</p>}
                                                    </div>
                                                </Col>

                                                {/* Middle: AI Suggestions */}
                                                <Col lg={4}>
                                                    <h6 className="fw-bold text-uppercase text-glass-high-contrast mb-3 small tracking-widest d-flex justify-content-between text-success">
                                                        2. Potential Matches
                                                        {loadingSuggestions && <span className="spinner-border spinner-border-sm text-primary"></span>}
                                                    </h6>
                                                    <div className="match-selector-list pe-2" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                                        {!selectedLostItem ? (
                                                            <div className="h-100 d-flex align-items-center justify-content-center border border-dashed border-secondary border-opacity-25 rounded-4 p-5 text-center bg-light bg-opacity-50">
                                                                <p className="text-secondary small">Select a lost item to see AI suggestions.</p>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                {suggestions.length === 0 && !loadingSuggestions ? (
                                                                    <p className="text-muted small">No strong matches found by AI.</p>
                                                                ) : (
                                                                    suggestions.map(s => (
                                                                        <div 
                                                                            key={s.id} 
                                                                            className={`p-3 rounded-4 mb-3 border cursor-pointer transition-all position-relative ${selectedFoundItem?.id === s.id ? 'bg-success border-success shadow-lg text-white' : 'bg-white border-secondary border-opacity-10 text-dark hover-bg-opacity-10'}`}
                                                                            onClick={() => setSelectedFoundItem(s)}
                                                                        >
                                                                            <div className="d-flex align-items-center">
                                                                                {s.photo_url && <img src={`http://localhost:5001${s.photo_url}`} alt="" className="rounded-3 me-3 border border-secondary border-opacity-10" style={{ width: '45px', height: '45px', objectFit: 'cover'}} />}
                                                                                <div className="overflow-hidden text-start">
                                                                                    <div className={`fw-bold text-truncate ${selectedFoundItem?.id === s.id ? 'text-white' : 'text-dark'}`}>{s.title}</div>
                                                                                    <div className="d-flex gap-1 mt-1 flex-wrap">
                                                                                        <Badge bg={selectedFoundItem?.id === s.id ? 'white' : 'light'} text="dark" style={{fontSize: '0.6rem'}}>Img: {Math.round(s.image_sim || 0)}%</Badge>
                                                                                        <Badge bg={selectedFoundItem?.id === s.id ? 'white' : 'light'} text="dark" style={{fontSize: '0.6rem'}}>Text: {Math.round(s.text_sim || 0)}%</Badge>
                                                                                    </div>
                                                                                </div>
                                                                                {s.similarity_score > 0 && (
                                                                                    <div className="ms-auto ps-2">
                                                                                        <Badge bg={selectedFoundItem?.id === s.id ? 'white' : 'success'} text={selectedFoundItem?.id === s.id ? 'success' : 'white'} className="rounded-pill shadow-sm">{Math.round(s.similarity_score)}%</Badge>
                                                                                    </div>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    ))
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </Col>

                                                {/* Right: Confirmation Preview */}
                                                <Col lg={4}>
                                                    <h6 className="fw-bold text-uppercase text-glass-high-contrast mb-3 small tracking-widest text-info">3. Verification & Resolution</h6>
                                                    <div className="p-4 rounded-4 bg-white border border-secondary border-opacity-10 h-100 d-flex flex-column shadow-sm">
                                                        {selectedLostItem && selectedFoundItem ? (
                                                            <div className="flex-grow-1">
                                                                <div className="alert alert-success border-0 bg-success bg-opacity-10 text-success small mb-4 py-2 text-center fw-bold">
                                                                    <i className="bi bi-check-circle-fill me-2"></i> Match Comparison Ready
                                                                </div>
                                                                <div className="d-flex gap-2 justify-content-between mb-4">
                                                                    <div className="text-center flex-fill">
                                                                        <div className="small text-muted mb-2 uppercase tracking-tighter fw-bold">LOST</div>
                                                                        {selectedLostItem.photo_url ? (
                                                                            <img src={`http://localhost:5001${selectedLostItem.photo_url}`} alt="Lost" className="rounded-3 shadow-sm border border-secondary border-opacity-10 w-100" style={{ height: '80px', objectFit: 'cover'}} />
                                                                        ) : <div className="bg-light rounded-3 d-flex align-items-center justify-content-center text-muted" style={{ height: '80px'}}>None</div>}
                                                                    </div>
                                                                    <div className="d-flex align-items-center text-primary pt-4">
                                                                        <i className="bi bi-link-45deg fs-2"></i>
                                                                    </div>
                                                                    <div className="text-center flex-fill">
                                                                        <div className="small text-muted mb-2 uppercase tracking-tighter fw-bold">FOUND</div>
                                                                        {selectedFoundItem.photo_url ? (
                                                                            <img src={`http://localhost:5001${selectedFoundItem.photo_url}`} alt="Found" className="rounded-3 shadow-sm border border-secondary border-opacity-10 w-100" style={{ height: '80px', objectFit: 'cover'}} />
                                                                        ) : <div className="bg-light rounded-3 d-flex align-items-center justify-content-center text-muted" style={{ height: '80px'}}>None</div>}
                                                                    </div>
                                                                </div>
                                                                
                                                                <div className="mb-4 text-dark small border-top border-secondary border-opacity-10 pt-3 text-start">
                                                                    <p className="mb-1"><span className="text-muted">Match Score:</span> <strong className="text-success">{Math.round(selectedFoundItem.similarity_score) || 0}%</strong></p>
                                                                    <p className="mb-0 overflow-hidden text-truncate"><span className="text-muted">Owners:</span> {selectedLostItem.user_name} & {selectedFoundItem.user_name}</p>
                                                                </div>

                                                                <Button 
                                                                    onClick={() => handleResolveMatch({ preventDefault: () => {}, target: { value: '' } })} 
                                                                    className="w-100 btn-primary-custom py-3 shadow-lg fw-black text-uppercase mt-auto"
                                                                    disabled={matchLoading}
                                                                    style={{ letterSpacing: '1px'}}
                                                                >
                                                                    {matchLoading ? 'Sending Alerts...' : 'Verify & Send Emails'}
                                                                </Button>
                                                            </div>
                                                        ) : (
                                                            <div className="h-100 d-flex align-items-center justify-content-center text-center p-4">
                                                                <p className="text-muted small mb-0">Select items to generate official match resolution.</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </Col>

                                            </Row>
                                        </div>
                                    </div>
                                </Col>
                                )}

                                {user.role === 'admin' && (
                                    <Col lg={6} className="mb-4">
                                        <div className="glass-card p-0 border-0 overflow-hidden shadow-lg h-100">
                                            <div className="p-4 bg-white border-bottom border-secondary border-opacity-10 d-flex justify-content-between align-items-center">
                                                <h5 className="fw-bold mb-0 text-dark">Item Clearances</h5>
                                                <Badge bg="primary" className="rounded-pill p-2 px-3">PENDING REVIEW</Badge>
                                            </div>
                                            <div className="p-4 bg-white bg-opacity-50" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                                {pendingItems.length === 0 ? <p className="text-muted small py-4 text-center">No items pending review.</p> : (
                                                    pendingItems.map(pi => (
                                                        <div key={pi.id} className="d-flex justify-content-between align-items-center mb-4 p-3 bg-white border border-secondary border-opacity-10 rounded-4 shadow-sm transition-all hover-scale cursor-default text-start">
                                                            <div className="d-flex align-items-center overflow-hidden">
                                                                <div className="position-relative me-3">
                                                                    {pi.photo_url ? (
                                                                        <img src={`http://localhost:5001${pi.photo_url}`} alt="" className="rounded-3 border border-secondary border-opacity-20 shadow-sm" style={{ width: '60px', height: '60px', objectFit: 'cover'}} />
                                                                    ) : (
                                                                        <div className="rounded-3 bg-light d-flex align-items-center justify-content-center" style={{ width: '60px', height: '60px'}}><i className="bi bi-image text-muted"></i></div>
                                                                    )}
                                                                    <Badge bg={pi.type === 'lost' ? 'danger' : 'success'} className="position-absolute bottom-0 end-0 p-1 border border-white" style={{ fontSize: '0.6rem'}}>{pi.type.toUpperCase()}</Badge>
                                                                </div>
                                                                <div className="overflow-hidden">
                                                                    <div className="fw-bold text-dark text-truncate">{pi.title}</div>
                                                                    <div className="small text-muted">BY: {pi.user_name}</div>
                                                                </div>
                                                            </div>
                                                            <Button size="sm" variant="success" className="rounded-pill px-4 py-2 fw-bold shadow-sm" onClick={() => handleApproveItem(pi.id)}>Publish</Button>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    </Col>
                                )}
                                {user.role === 'admin' && (
                                    <Col lg={6} className="mb-4">
                                        <div className="glass-card p-0 border-0 overflow-hidden shadow-lg h-100">
                                            <div className="p-4 bg-white border-bottom border-secondary border-opacity-10 d-flex justify-content-between align-items-center">
                                                <h5 className="fw-bold mb-0 text-dark">Pending User Approvals</h5>
                                                <Badge bg="info" className="rounded-pill p-2 px-3">REQUIRED</Badge>
                                            </div>
                                            <div className="p-4 bg-white bg-opacity-50" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                                {pendingUsers.length === 0 ? <p className="text-muted small py-4 text-center">No pending user registrations.</p> : (
                                                    pendingUsers.map(pu => (
                                                        <div key={pu.id} className="d-flex justify-content-between align-items-center mb-4 p-3 bg-white border border-secondary border-opacity-10 rounded-4 shadow-sm transition-all hover-scale cursor-default text-start">
                                                            <div className="d-flex align-items-center overflow-hidden">
                                                                <div className="rounded-circle d-flex justify-content-center align-items-center text-info bg-info bg-opacity-10 me-3 border border-info border-opacity-25 shadow-sm" style={{ width: '60px', height: '60px', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                                                    {pu.name.charAt(0).toUpperCase()}
                                                                </div>
                                                                <div className="overflow-hidden">
                                                                    <div className="fw-bold text-dark text-truncate">{pu.name}</div>
                                                                    <div className="small text-muted">{pu.email}</div>
                                                                    <Badge bg="secondary" className="mt-1 small shadow-none opacity-75 text-uppercase">{pu.role}</Badge>
                                                                </div>
                                                            </div>
                                                            <div className="d-flex flex-column gap-2">
                                                                <Button size="sm" variant="success" className="rounded-pill px-3 fw-bold shadow-sm" onClick={() => handleApproveUser(pu.id)} style={{fontSize: '0.7rem'}}>
                                                                    APPROVE
                                                                </Button>
                                                                <div className="d-flex gap-2">
                                                                    <Button size="sm" variant="outline-warning" className="rounded-pill px-2 fw-bold shadow-sm flex-grow-1" onClick={() => handleBlockUser(pu.id)} style={{fontSize: '0.65rem'}}>
                                                                        BLOCK
                                                                    </Button>
                                                                    <Button size="sm" variant="outline-danger" className="rounded-pill px-2 fw-bold shadow-sm flex-grow-1" onClick={() => handleRejectUser(pu.id)} style={{fontSize: '0.65rem'}}>
                                                                        REJECT
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    </Col>
                                )}
                            </Row>
                        </div>
                    </Tab>
                </Tabs>

            {/* Mobile QR Scanner FAB */}
            <Button 
                className="position-fixed bottom-0 end-0 m-4 rounded-circle p-3 shadow-lg btn-primary-custom d-flex align-items-center justify-content-center z-3 animate-fade"
                style={{ width: '64px', height: '64px' }}
                onClick={() => setShowScanner(true)}
                title="Scan QR Code"
            >
                <Maximize size={32} />
            </Button>

            {/* Modals */}
            <QRScanner show={showScanner} onHide={() => setShowScanner(false)} />
            
            {activeQRItem && (
                <ItemQR 
                    item={activeQRItem} 
                    show={showQRModal} 
                    onHide={() => setShowQRModal(false)} 
                />
            )}
        </Container>
    );
};

export default Dashboard;
