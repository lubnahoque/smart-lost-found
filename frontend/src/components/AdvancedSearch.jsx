import React, { useState, useEffect } from 'react';
import { Form, Row, Col, Button, Card, FloatingLabel } from 'react-bootstrap';
import { Search, Filter, MapPin, Calendar, Tag } from 'react-feather';
import api from '../api';

const AdvancedSearch = ({ onSearch }) => {
    const [categories, setCategories] = useState([]);
    const [filters, setFilters] = useState({
        keyword: '',
        category: '',
        type: '',
        startDate: '',
        endDate: '',
        radius: 10,
        sort: 'latest',
        latitude: '',
        longitude: ''
    });

    const [locationStatus, setLocationStatus] = useState('');

    useEffect(() => {
        const fetchCategories = async () => {
            const res = await api.get('/categories');
            setCategories(res.data);
        };
        fetchCategories();
    }, []);

    const handleChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        onSearch(filters);
    };

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            setLocationStatus('Geolocation is not supported by your browser');
            return;
        }
        setLocationStatus('Locating...');
        navigator.geolocation.getCurrentPosition((position) => {
            setFilters(prev => ({
                ...prev,
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            }));
            setLocationStatus('Location acquired!');
        }, () => {
            setLocationStatus('Unable to retrieve location');
        });
    };

    return (
        <Card className="glass-card border-0 shadow-sm mb-4 p-4 animate-fade rounded-4">
            <Form onSubmit={handleSearch}>
                <Row className="g-3">
                    <Col md={12}>
                        <div className="position-relative">
                            <Search className="position-absolute translate-middle-y top-50 start-0 ms-3 text-muted" size={18} />
                            <Form.Control 
                                name="keyword"
                                value={filters.keyword}
                                onChange={handleChange}
                                placeholder="Search by description or keywords (e.g., 'black wallet')..." 
                                className="ps-5 py-3 rounded-pill border-0 shadow-sm"
                                style={{ background: 'rgba(255,255,255,0.9)' }}
                            />
                        </div>
                    </Col>
                    
                    <Col md={3}>
                        <FloatingLabel label="Category">
                            <Form.Select name="category" value={filters.category} onChange={handleChange} className="rounded-4 border-0 shadow-sm">
                                <option value="">All Categories</option>
                                {Array.isArray(categories) && categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </Form.Select>
                        </FloatingLabel>
                    </Col>

                    <Col md={3}>
                        <FloatingLabel label="Item Type">
                            <Form.Select name="type" value={filters.type} onChange={handleChange} className="rounded-4 border-0 shadow-sm">
                                <option value="">All Types</option>
                                <option value="lost">Lost</option>
                                <option value="found">Found</option>
                            </Form.Select>
                        </FloatingLabel>
                    </Col>

                    <Col md={3}>
                        <FloatingLabel label="Sort By">
                            <Form.Select name="sort" value={filters.sort} onChange={handleChange} className="rounded-4 border-0 shadow-sm">
                                <option value="latest">Latest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="closest">Nearest to Library</option>
                            </Form.Select>
                        </FloatingLabel>
                    </Col>

                    <Col md={3}>
                        <Button type="button" onClick={handleSearch} className="w-100 h-100 btn-primary-custom rounded-pill shadow d-flex align-items-center justify-content-center gap-2">
                            <Filter size={18} />
                            Apply Filters
                        </Button>
                    </Col>

                    <Col md={6}>
                        <Row className="g-2">
                             <Col>
                                <Form.Control name="startDate" type="date" value={filters.startDate} onChange={handleChange} className="rounded-4 border-0 shadow-sm" />
                             </Col>
                             <Col className="d-flex align-items-center justify-content-center text-muted">to</Col>
                             <Col>
                                <Form.Control name="endDate" type="date" value={filters.endDate} onChange={handleChange} className="rounded-4 border-0 shadow-sm" />
                             </Col>
                        </Row>
                    </Col>

                    <Col md={6}>
                        <div className="d-flex flex-column gap-2 px-3 py-3 bg-white bg-opacity-50 rounded-4 shadow-sm border border-white h-100">
                            <div className="d-flex justify-content-between align-items-center">
                                <label className="small fw-bolder text-secondary text-uppercase opacity-75 mb-0">Distance Filter</label>
                                <Button variant="outline-primary" size="sm" onClick={handleGetLocation} className="rounded-pill px-3 py-1 fw-bold fs-7 d-flex align-items-center mb-1">
                                    <MapPin size={12} className="me-1" /> Use My Location
                                </Button>
                            </div>
                            
                            {locationStatus && <small className="text-primary fw-medium">{locationStatus}</small>}
                            
                            <div className="d-flex align-items-center gap-3 mt-1">
                                <div className="flex-grow-1">
                                    <div className="d-flex justify-content-between mb-1">
                                        <small className="text-muted fw-medium">Max Distance</small>
                                        <small className="text-primary fw-bold">{filters.radius} km</small>
                                    </div>
                                    <Form.Range 
                                        name="radius" 
                                        min="1" 
                                        max="50" 
                                        value={filters.radius} 
                                        onChange={handleChange}
                                        disabled={!filters.latitude}
                                    />
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Form>
        </Card>
    );
};

export default AdvancedSearch;
