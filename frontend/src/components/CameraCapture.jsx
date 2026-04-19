import React, { useState, useRef, useEffect } from 'react';
import { Button, Modal, Spinner } from 'react-bootstrap';
import { Camera, RefreshCw, X, Check } from 'react-feather';

const CameraCapture = ({ onCapture, onClose }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [hasVideo, setHasVideo] = useState(false);
    const [loading, setLoading] = useState(true);
    const [capturedImage, setCapturedImage] = useState(null);
    const [facingMode, setFacingMode] = useState('environment'); // 'user' for front, 'environment' for back

    useEffect(() => {
        let stream = null;
        
        async function setupCamera() {
            setLoading(true);
            try {
                if (stream) {
                    stream.getTracks().forEach(track => track.stop());
                }
                
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: facingMode },
                    audio: false
                });
                
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setHasVideo(true);
                }
            } catch (err) {
                console.error("Camera access error:", err);
                setHasVideo(false);
            } finally {
                setLoading(false);
            }
        }

        setupCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [facingMode]);

    const handleCapture = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            const context = canvas.getContext('2d');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            setCapturedImage(dataUrl);
        }
    };

    const handleConfirm = () => {
        onCapture(capturedImage);
        onClose();
    };

    const toggleCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
        setCapturedImage(null);
    };

    return (
        <Modal show={true} onHide={onClose} size="lg" centered className="camera-modal">
            <Modal.Header closeButton className="border-0">
                <Modal.Title className="fw-bold">Capture Item Image</Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-0 bg-dark overflow-hidden position-relative" style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {loading && (
                    <div className="position-absolute top-50 start-50 translate-middle text-center z-3">
                        <Spinner animation="border" variant="primary" />
                        <p className="text-white mt-2">Initializing Camera...</p>
                    </div>
                )}

                {!hasVideo && !loading && (
                    <div className="p-5 text-center text-white">
                        <p>Unable to access camera. Please ensure permissions are granted.</p>
                        <Button variant="outline-light" onClick={onClose}>Close</Button>
                    </div>
                )}

                {!capturedImage ? (
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        muted 
                        className={`w-100 h-100 ${loading ? 'opacity-0' : 'opacity-100'}`}
                        style={{ objectFit: 'cover', transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
                    />
                ) : (
                    <img src={capturedImage} alt="Captured" className="w-100 h-100" style={{ objectFit: 'cover' }} />
                )}

                <canvas ref={canvasRef} style={{ display: 'none' }} />
            </Modal.Body>
            <Modal.Footer className="border-0 justify-content-center gap-3 p-4">
                {!capturedImage ? (
                    <>
                        <Button variant="light" className="rounded-circle p-3 shadow" onClick={toggleCamera} title="Switch Camera">
                            <RefreshCw size={24} />
                        </Button>
                        <Button variant="primary" className="rounded-circle p-4 shadow-lg border-4 border-white" onClick={handleCapture}>
                            <Camera size={28} />
                        </Button>
                        <Button variant="light" className="rounded-circle p-3 shadow" onClick={onClose}>
                            <X size={24} />
                        </Button>
                    </>
                ) : (
                    <>
                        <Button variant="danger" className="rounded-pill px-4" onClick={() => setCapturedImage(null)}>
                            Retake
                        </Button>
                        <Button variant="success" className="rounded-pill px-4 py-2 fw-bold" onClick={handleConfirm}>
                            <Check size={20} className="me-2" />
                            Use This Photo
                        </Button>
                    </>
                )}
            </Modal.Footer>
        </Modal>
    );
};

export default CameraCapture;
