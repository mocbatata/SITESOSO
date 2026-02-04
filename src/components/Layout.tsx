import React, { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

const Layout: React.FC = () => {
    const location = useLocation();

    // Scroll to section when hash changes
    useEffect(() => {
        if (location.hash) {
            const element = document.querySelector(location.hash);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, [location]);

    // Helper to determine if link is active
    const isHomeActive = location.pathname === '/' && !location.hash;
    const isServicesActive = location.hash === '#servicos';
    const isBookingActive = location.hash === '#agendamento';
    const isChatActive = location.pathname === '/chat';

    return (
        <div className="container-principal">
            <aside className="sidebar">
                <div className="sidebar-top">
                    <div className="logo">Sofia <span>Unhas</span></div>
                    <ul className="side-links">
                        <li>
                            <NavLink to="/" end className={({ isActive }) => isHomeActive ? 'active-link' : ''}>
                                <span className="material-icons">home</span>Início
                            </NavLink>
                        </li>
                        <li>
                            {/* Using NavLink with state or just string to home with hash */}
                            <NavLink to="/#servicos" className={isServicesActive ? 'active-link' : ''}>
                                <span className="material-icons">spa</span>Serviços
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/#agendamento" className={isBookingActive ? 'active-link' : ''}>
                                <span className="material-icons">event</span>Agendar
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/chat" className={({ isActive }) => isActive ? 'active-link' : ''}>
                                <span className="material-icons">smart_toy</span>Assistente IA
                            </NavLink>
                        </li>
                    </ul>
                </div>

                <div className="user-profile">
                    <div className="avatar">C</div>
                    <div className="info">
                        <span className="name">Cliente</span>
                        <span className="role">Bem-vindo(a)</span>
                    </div>
                    <span className="material-icons logout-icon">logout</span>
                </div>
            </aside>

            <main className={`main-content ${location.pathname === '/chat' ? 'chat-page' : ''}`}>
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;