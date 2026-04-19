import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Modal, Button } from 'react-bootstrap';
import { Download, Share2 } from 'react-feather';

const ItemQR = ({ item, show, onHide }) => {
    // Generate URL based on current host + item ID
    const itemUrl = `${window.location.origin}/item/${item.id}`;

    const downloadQR = () => {
        const svg = document.getElementById(`qr-svg-${item.id}`);
        const svgData = new XMLSerializer().serializeToString(svg);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const img = new Image();
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            const pngFile = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.download = `QR_Item_${item.id}.png`;
            downloadLink.href = pngFile;
            downloadLink.click();
        };
        img.src = "data:image/svg+xml;base64," + btoa(svgData);
    };

    return (
        <Modal show={show} onHide={onHide} centered className="qr-modal">
            <Modal.Header closeButton className="border-0 pb-0">
                <Modal.Title className="fw-bold text-center w-100">Item Identification QR</Modal.Title>
            </Modal.Header>
            <Modal.Body className="text-center p-5">
                <div className="bg-white p-4 rounded-4 shadow-sm inline-block mb-4 border" style={{ display: 'inline-block' }}>
                    <QRCodeSVG 
                        id={`qr-svg-${item.id}`}
                        value={itemUrl} 
                        size={256}
                        level="H"
                        includeMargin={true}
                        imageSettings={{
                            src: "/favicon.svg",
                            x: undefined,
                            y: undefined,
                            height: 48,
                            width: 48,
                            excavate: true,
                        }}
                    />
                </div>
                <h5 className="fw-bold mb-1 text-dark">{item.title}</h5>
                <p className="text-muted small mb-4">Scan this code to instantly view item details or report a match.</p>
                
                <div className="d-flex gap-3 justify-content-center">
                    <Button variant="light" className="rounded-pill px-4 shadow-sm border" onClick={downloadQR}>
                        <Download size={18} className="me-2" /> Download
                    </Button>
                    <Button variant="primary" className="btn-primary-custom rounded-pill px-4 shadow">
                        <Share2 size={18} className="me-2" /> Share
                    </Button>
                </div>
            </Modal.Body>
        </Modal>
    );
};

export default ItemQR;
