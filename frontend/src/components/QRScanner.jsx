import React, { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Modal, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const QRScanner = ({ show, onHide }) => {
    const navigate = useNavigate();

    useEffect(() => {
        if (!show) return;

        const scanner = new Html5QrcodeScanner(
            "reader", 
            { 
                fps: 10, 
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0
            }, 
            /* verbose= */ false
        );

        const onScanSuccess = (decodedText, decodedResult) => {
            console.log(`Scan result: ${decodedText}`, decodedResult);
            scanner.clear(); // Stop scanning
            // URL format expected: http://localhost:5173/item/123
            try {
                const url = new URL(decodedText);
                if (url.origin === window.location.origin && url.pathname.startsWith('/item/')) {
                    const itemId = url.pathname.split('/item/')[1];
                    navigate(`/item/${itemId}`);
                    onHide();
                } else {
                    alert("Not a valid SmartMatch QR code or from a different environment.");
                }
            } catch (e) {
                alert("Invalid QR format. Could not navigate.");
            }
        };

        const onScanFailure = (error) => {
            // handle scan failure, usually better to ignore and keep scanning
            // console.warn(`Code scan error = ${error}`);
        };

        scanner.render(onScanSuccess, onScanFailure);

        return () => {
            scanner.clear().catch(error => {
                console.error("Failed to clear html5QrcodeScanner. ", error);
            });
        };
    }, [show, navigate, onHide]);

    return (
        <Modal show={show} onHide={onHide} centered size="md" className="qr-scanner-modal">
            <Modal.Header closeButton className="border-0">
                <Modal.Title className="fw-bold">Scan Item QR Code</Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4">
                <div id="reader" style={{ width: '100%', borderRadius: '15px', overflow: 'hidden' }}></div>
                <div className="mt-4 text-center">
                    <p className="text-muted small">Align the QR code within the frame to automatically view item details.</p>
                </div>
            </Modal.Body>
            <Modal.Footer className="border-0 justify-content-center">
                <Button variant="secondary" onClick={onHide} className="rounded-pill px-4">Cancel</Button>
            </Modal.Footer>
        </Modal>
    );
};

export default QRScanner;
