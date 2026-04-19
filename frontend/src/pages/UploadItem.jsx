import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import CameraCapture from '../components/CameraCapture';
import { Camera, Image as ImageIcon, MapPin } from 'react-feather';

const UploadItem = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('lost');
    const [location, setLocation] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [categories, setCategories] = useState([]);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [lat, setLat] = useState('');
    const [lng, setLng] = useState('');
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
            if(res.data.length > 0) setCategoryId(res.data[0].id);
        } catch (err) {
            console.error("Failed to load categories");
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleCameraCapture = (dataUrl) => {
        const capturedFile = dataURLtoFile(dataUrl, `capture_${Date.now()}.jpg`);
        setFile(capturedFile);
        setPreview(dataUrl);
    };

    const dataURLtoFile = (dataurl, filename) => {
        let arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
            bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
        while(n--){
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new File([u8arr], filename, {type:mime});
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('type', type);
        formData.append('location', location);
        formData.append('category_id', categoryId);
        formData.append('latitude', lat);
        formData.append('longitude', lng);
        if (file) {
            formData.append('photo', file);
        }

        try {
            await api.post('/items', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setSuccess(true);
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to upload item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="py-2 py-md-5" style={{ minHeight: '85vh' }}>
            <Row className="justify-content-center align-items-center h-100">
                <Col md={10} lg={8} xl={7}>
                    <div className="glass-card shadow-lg border-0 p-3 p-md-5 animate-fade rounded-5">
                        <div className="text-center mb-4 mb-md-5">
                            <h2 className="mb-2 text-gradient-dark fw-black" style={{ fontSize: '2.5rem', letterSpacing: '-1px' }}>Report Item</h2>
                            <p className="text-secondary opacity-75">AI match-making will begin instantly after submission.</p>
                        </div>
                        
                        {error && <Alert variant="danger" className="rounded-4 border-0 shadow-sm">{error}</Alert>}
                        {success && <Alert variant="success" className="rounded-4 border-0 shadow-sm">Report submitted successfully! Redirecting...</Alert>}
                        
                        <Form onSubmit={handleSubmit}>
                            <div className="d-flex p-1 bg-white bg-opacity-50 rounded-pill shadow-sm mb-4 mb-md-5 border border-white">
                                <div 
                                    className={`flex-fill text-center py-2 py-md-3 rounded-pill transition-all ${type === 'lost' ? 'bg-danger text-white shadow' : 'text-secondary cursor-pointer'}`}
                                    onClick={() => setType('lost')}
                                >
                                    <span className="fw-bold small" style={{ letterSpacing: '1px' }}>LOST</span>
                                </div>
                                <div 
                                    className={`flex-fill text-center py-2 py-md-3 rounded-pill transition-all ${type === 'found' ? 'bg-success text-white shadow' : 'text-secondary cursor-pointer'}`}
                                    onClick={() => setType('found')}
                                >
                                    <span className="fw-bold small" style={{ letterSpacing: '1px' }}>FOUND</span>
                                </div>
                            </div>

                            <Form.Group className="mb-3 mb-md-4">
                                <Form.Label className="small text-uppercase fw-bolder text-secondary opacity-75">Item Title</Form.Label>
                                <Form.Control required type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Black Leather Wallet" className="py-2 py-md-3 px-4 rounded-4 shadow-sm border-0 fs-5" />
                            </Form.Group>

                            <Row className="mb-3 mb-md-4 g-3 g-md-4">
                                <Col md={6}>
                                    <Form.Group>
                                        <Form.Label className="small text-uppercase fw-bolder text-secondary opacity-75">Category</Form.Label>
                                        <Form.Select value={categoryId} onChange={e => setCategoryId(e.target.value)} required className="py-2 py-md-3 px-4 rounded-4 shadow-sm border-0 cursor-pointer">
                                            {categories.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                                <Col md={6}>
                                    <Form.Group>
                                        <Form.Label className="small text-uppercase fw-bolder text-secondary opacity-75">Discovery Area</Form.Label>
                                        <Form.Control required type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Library 3rd Floor" className="py-2 py-md-3 px-4 rounded-4 shadow-sm border-0" />
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row className="mb-4 g-2 align-items-end">
                                <Col xs={5} md={5}>
                                    <Form.Group>
                                        <Form.Label className="small text-uppercase fw-bolder text-secondary opacity-75">Lat</Form.Label>
                                        <Form.Control type="number" step="any" value={lat} onChange={e => setLat(e.target.value)} placeholder="0.000" className="py-2 py-md-2 px-3 rounded-4 shadow-sm border-0" />
                                    </Form.Group>
                                </Col>
                                <Col xs={5} md={5}>
                                    <Form.Group>
                                        <Form.Label className="small text-uppercase fw-bolder text-secondary opacity-75">Lng</Form.Label>
                                        <Form.Control type="number" step="any" value={lng} onChange={e => setLng(e.target.value)} placeholder="0.000" className="py-2 py-md-2 px-3 rounded-4 shadow-sm border-0" />
                                    </Form.Group>
                                </Col>
                                <Col xs={2} md={2}>
                                    <Button 
                                        variant="outline-primary" 
                                        className="w-100 py-2 rounded-4 shadow-sm border-0 bg-white"
                                        onClick={() => { setLat('24.8949'); setLng('91.8687'); }}
                                    >
                                        <MapPin size={18} />
                                    </Button>
                                </Col>
                            </Row>

                            <Form.Group className="mb-4">
                                <Form.Label className="small text-uppercase fw-bolder text-secondary opacity-75">Description</Form.Label>
                                <Form.Control as="textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Color, brand, unique marks..." className="p-3 p-md-4 rounded-4 shadow-sm border-0" style={{ resize: 'none' }} />
                            </Form.Group>

                            <div className="mb-5">
                                <Form.Label className="small text-uppercase fw-bolder text-secondary opacity-75 block mb-3">Item Photo</Form.Label>
                                <div className="d-flex flex-column flex-md-row gap-3">
                                    <div 
                                        className="flex-fill p-4 rounded-4 border-2 border-dashed border-secondary border-opacity-25 d-flex flex-column align-items-center justify-content-center bg-white bg-opacity-50 transition-all hover-bg-opacity-80"
                                        style={{ cursor: 'pointer', minHeight: '150px' }}
                                        onClick={() => document.getElementById('fileInput').click()}
                                    >
                                        {preview ? (
                                            <img src={preview} alt="Preview" className="w-100 h-100 rounded-3 shadow-sm" style={{ objectFit: 'cover' }} />
                                        ) : (
                                            <>
                                                <ImageIcon size={32} className="text-secondary mb-2" />
                                                <span className="text-muted small">Choose from Gallery</span>
                                            </>
                                        )}
                                        <input type="file" id="fileInput" hidden onChange={handleFileChange} accept="image/*" />
                                    </div>
                                    
                                    <div 
                                        className="flex-fill p-4 rounded-4 border-2 border-dashed border-primary border-opacity-25 d-flex flex-column align-items-center justify-content-center bg-primary bg-opacity-5 transition-all hover-bg-opacity-10"
                                        style={{ cursor: 'pointer', minHeight: '150px' }}
                                        onClick={() => setShowCamera(true)}
                                    >
                                        <Camera size={32} className="text-primary mb-2" />
                                        <span className="text-primary small fw-bold">Capture with Camera</span>
                                    </div>
                                </div>
                            </div>

                            <Button 
                                className="w-100 btn-primary-custom py-3 shadow-lg rounded-pill fw-black text-uppercase border-0 mt-2" 
                                type="submit" 
                                disabled={loading}
                                style={{ letterSpacing: '1.5px' }}
                            >
                                {loading ? 'Submitting...' : 'Identify Item'}
                            </Button>
                        </Form>
                    </div>
                </Col>
            </Row>

            {showCamera && (
                <CameraCapture 
                    onCapture={handleCameraCapture} 
                    onClose={() => setShowCamera(false)} 
                />
            )}
        </Container>
    );
};

export default UploadItem;
