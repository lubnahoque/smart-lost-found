import React, { useState, useEffect } from 'react';
import { Dropdown, Badge, ListGroup, Spinner } from 'react-bootstrap';
import { Bell, CheckCircle, Info, AlertTriangle } from 'react-feather';
import api from '../api';

const NotificationCenter = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
            setUnreadCount(res.data.filter(n => !n.is_read).length);
        } catch (err) {
            console.error("Failed to fetch notifications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // Poll every 30 seconds
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error("Failed to mark as read");
        }
    };

    const getIcon = (message) => {
        if (message.toLowerCase().includes('success') || message.toLowerCase().includes('approved')) 
            return <CheckCircle size={16} className="text-success me-2" />;
        if (message.toLowerCase().includes('match')) 
            return <AlertTriangle size={16} className="text-warning me-2" />;
        return <Info size={16} className="text-primary me-2" />;
    };

    return (
        <Dropdown align="end" className="notification-dropdown">
            <Dropdown.Toggle as="div" className="position-relative cursor-pointer p-2">
                <Bell size={24} className="text-white" />
                {unreadCount > 0 && (
                    <Badge pill bg="danger" className="position-absolute top-0 start-100 translate-middle" style={{ fontSize: '0.6rem' }}>
                        {unreadCount}
                    </Badge>
                )}
            </Dropdown.Toggle>

            <Dropdown.Menu className="shadow-lg border-0 rounded-4" style={{ width: '320px', maxHeight: '450px', overflowY: 'auto' }}>
                <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                    <h6 className="mb-0 fw-bold">Notifications</h6>
                    {unreadCount > 0 && <span className="small text-muted">{unreadCount} unread</span>}
                </div>
                
                {loading && notifications.length === 0 ? (
                    <div className="p-4 text-center"><Spinner animation="border" size="sm" /></div>
                ) : notifications.length === 0 ? (
                    <div className="p-4 text-center text-muted">No notifications yet</div>
                ) : (
                    <ListGroup variant="flush">
                        {notifications.map(n => (
                            <ListGroup.Item 
                                key={n.id} 
                                className={`p-3 d-flex align-items-start border-0 ${!n.is_read ? 'bg-light' : ''}`}
                                onClick={() => !n.is_read && markAsRead(n.id)}
                                style={{ cursor: 'pointer' }}
                            >
                                {getIcon(n.message)}
                                <div className="flex-grow-1">
                                    <p className={`mb-1 small ${!n.is_read ? 'fw-bold' : ''}`}>{n.message}</p>
                                    <span className="text-muted" style={{ fontSize: '0.7rem' }}>
                                        {new Date(n.created_at).toLocaleString()}
                                    </span>
                                </div>
                                {!n.is_read && <div className="ms-2 mt-1 rounded-circle bg-primary" style={{ width: '8px', height: '8px' }}></div>}
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                )}
            </Dropdown.Menu>
        </Dropdown>
    );
};

export default NotificationCenter;
