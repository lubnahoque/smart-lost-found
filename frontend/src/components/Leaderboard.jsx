import React, { useState, useEffect } from 'react';
import { Card, Table, Container, Badge, Spinner } from 'react-bootstrap';
import { Award, Star, User } from 'react-feather';
import api from '../api';

const Leaderboard = () => {
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const res = await api.get('/gamification/leaderboard');
            setPlayers(res.data);
        } catch (err) {
            console.error("Failed to load leaderboard");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center py-5"><Spinner animation="border" /></div>;

    return (
        <Container className="py-4">
            <div className="text-center mb-5">
                <h1 className="fw-black text-white" style={{ fontSize: '2.5rem' }}>Campus Heroes</h1>
                <p className="text-white-50 opacity-75">Top contributors making Metropolitan University a better place.</p>
            </div>

            <Card className="glass-card border-0 shadow-lg overflow-hidden rounded-5">
                <Card.Body className="p-0">
                    <Table hover responsive className="mb-0 text-white-table">
                        <thead className="bg-white bg-opacity-10 border-bottom border-secondary border-opacity-10">
                            <tr>
                                <th className="px-4 py-4 text-uppercase small tracking-widest text-dark fw-bold">Rank</th>
                                <th className="px-4 py-4 text-uppercase small tracking-widest text-dark fw-bold">Contributor</th>
                                <th className="px-4 py-4 text-uppercase small tracking-widest text-dark fw-bold">Role</th>
                                <th className="px-4 py-4 text-uppercase small tracking-widest text-dark fw-bold text-end">Points</th>
                            </tr>
                        </thead>
                        <tbody>
                            {players.map((p, index) => (
                                <tr key={p.id} className="transition-all hover-white-5">
                                    <td className="px-4 py-4 align-middle">
                                        <div className="d-flex align-items-center">
                                            {index === 0 && <Award size={24} className="text-warning me-2" />}
                                            {index === 1 && <Award size={24} className="text-secondary me-2" />}
                                            {index === 2 && <Award size={24} className="text-brown me-2" style={{ color: '#CD7F32' }} />}
                                            <span className={`fw-black fs-5 ${index < 3 ? 'text-dark' : 'text-secondary'}`}>#{index + 1}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 align-middle">
                                        <div className="d-flex align-items-center">
                                            <div className="rounded-circle d-flex justify-content-center align-items-center text-white me-3 shadow-sm border border-secondary border-opacity-25" style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.05)', fontSize: '1rem', fontWeight: 'bold' }}>
                                                {p.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="fw-bold text-dark fs-6">{p.name}</div>
                                                <div className="small text-secondary fw-medium">Active Member</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 align-middle text-secondary text-uppercase fw-bold small">
                                        <Badge bg="secondary" className="opacity-50">{p.role}</Badge>
                                    </td>
                                    <td className="px-4 py-4 align-middle text-end">
                                        <span className="fw-black fs-4 text-primary text-gradient-primary">{p.points}</span>
                                        <Star size={14} className="ms-2 text-warning mb-1" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card.Body>
            </Card>

            <div className="mt-5 p-4 rounded-5 text-center bg-white bg-opacity-10 border border-white border-opacity-20 shadow-sm">
                <h5 className="fw-bold text-white mb-2">How to earn points?</h5>
                <p className="text-white-50 small mb-0 fw-medium">Help your fellow students! Get <b>10 pts</b> for reporting an item and <b>50 pts</b> for returning an item after successful verification.</p>
            </div>
        </Container>
    );
};

export default Leaderboard;
