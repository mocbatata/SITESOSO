import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Home: React.FC = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    // --- CAROUSEL LOGIC ---
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    
    const slides = [
        {
            img: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=80",
            title: "Design Único",
            subtitle: "QUALIDADE & ARTE",
            btn: "Agendar Agora",
            alt: "Unhas Artísticas"
        },
        {
            img: "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?auto=format&fit=crop&w=1200&q=80",
            title: "Spa dos Pés",
            subtitle: "RELAXAMENTO",
            btn: "Agendar Agora",
            alt: "Manicure Spa"
        },
        {
            img: "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=1200&q=80",
            title: "Esmaltação em Gel",
            subtitle: "DURABILIDADE",
            btn: "Agendar Agora",
            alt: "Esmaltação em Gel"
        }
    ];

    useEffect(() => {
        if (isPaused) return;
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
        }, 5000);
        return () => clearInterval(interval);
    }, [isPaused, slides.length]);

    const changeSlide = (n: number) => {
        let newIndex = currentSlide + n;
        if (newIndex >= slides.length) newIndex = 0;
        if (newIndex < 0) newIndex = slides.length - 1;
        setCurrentSlide(newIndex);
    };

    // --- CALENDAR LOGIC ---
    const [date, setDate] = useState(new Date());
    const [currYear, setCurrYear] = useState(date.getFullYear());
    const [currMonth, setCurrMonth] = useState(date.getMonth());
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

    const renderCalendarDays = () => {
        const firstDayOfMonth = new Date(currYear, currMonth, 1).getDay();
        const lastDateOfMonth = new Date(currYear, currMonth + 1, 0).getDate();
        const lastDateOfLastMonth = new Date(currYear, currMonth, 0).getDate();
        const lastDayOfMonth = new Date(currYear, currMonth, lastDateOfMonth).getDay();

        let days = [];

        // Previous month last days
        for (let i = firstDayOfMonth; i > 0; i--) {
            days.push({ type: 'inactive', val: lastDateOfLastMonth - i + 1 });
        }
        // Current month days
        for (let i = 1; i <= lastDateOfMonth; i++) {
            const isToday = i === new Date().getDate() && currMonth === new Date().getMonth() && currYear === new Date().getFullYear();
            const isSelected = i === selectedDay;
            days.push({ 
                type: isSelected ? 'active' : isToday ? 'today-marker' : 'normal', 
                val: i 
            });
        }
        // Next month first days
        for (let i = lastDayOfMonth; i < 6; i++) {
            days.push({ type: 'inactive', val: i - lastDayOfMonth + 1 });
        }
        return days;
    };

    const changeMonth = (dir: 'prev' | 'next') => {
        let newMonth = dir === 'prev' ? currMonth - 1 : currMonth + 1;
        let newYear = currYear;

        if (newMonth < 0) {
            newMonth = 11;
            newYear -= 1;
        } else if (newMonth > 11) {
            newMonth = 0;
            newYear += 1;
        }

        setCurrMonth(newMonth);
        setCurrYear(newYear);
        setDate(new Date(newYear, newMonth, new Date().getDate())); // Update main date reference
    };

    // --- FORM HANDLING ---
    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/chat?msg=${encodeURIComponent(searchTerm)}`);
        }
    };

    const handleBookingSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedDay || !selectedTime) {
            alert("Selecione data e horário!");
            return;
        }
        const formData = new FormData(e.currentTarget);
        const nome = formData.get('nome') as string;
        const servico = formData.get('servico') as string;
        const dataStr = `${selectedDay} de ${months[currMonth]} de ${currYear}`;

        const telefoneUnhas = "5511999999999"; 
        const msg = `*Agendamento Sofia Unhas*\n NOME: ${nome}\n DATA: ${dataStr} às ${selectedTime}\n SERVIÇO: ${servico}`;
        window.open(`https://wa.me/${telefoneUnhas}?text=${encodeURIComponent(msg)}`, '_blank');
    };

    return (
        <>
            <header className="top-header">
                <form id="search-form" className="search-wrapper" onSubmit={handleSearchSubmit}>
                    <span className="material-icons">smart_toy</span>
                    <input 
                        type="text" 
                        name="msg" 
                        placeholder="Pergunte sobre preços, serviços ou horários..." 
                        autoComplete="off"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button type="submit" style={{ display: 'none' }}></button>
                </form>
            </header>

            <div className="content-wrapper">
                {/* CAROUSEL */}
                <section 
                    id="home" 
                    className="carousel-container"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    {slides.map((slide, index) => (
                        <div key={index} className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}>
                            <img src={slide.img} alt={slide.alt} />
                            <div className="text">
                                <small>{slide.subtitle}</small>
                                <h2>{slide.title}</h2>
                                <button className="btn-banner">{slide.btn}</button>
                            </div>
                        </div>
                    ))}
                    
                    <a className="prev" onClick={() => changeSlide(-1)}>&#10094;</a>
                    <a className="next" onClick={() => changeSlide(1)}>&#10095;</a>
                </section>

                {/* SERVIÇOS */}
                <section id="servicos" className="section-area">
                    <h2 className="section-title">Nossos Serviços</h2>
                    <div className="services-grid">
                        <div className="card">
                            <div className="card-icon"><span className="material-icons">brush</span></div>
                            <h3>Manicure Simples</h3>
                            <p>Cutilagem perfeita e esmaltação tradicional.</p>
                            <span className="price">R$ 35,00</span>
                        </div>
                        <div className="card">
                            <div className="card-icon"><span className="material-icons">water_drop</span></div>
                            <h3>Spa dos Pés</h3>
                            <p>Esfoliação profunda, hidratação e massagem.</p>
                            <span className="price">R$ 50,00</span>
                        </div>
                        <div className="card">
                            <div className="card-icon"><span className="material-icons">extension</span></div>
                            <h3>Alongamento Gel</h3>
                            <p>Fibra de vidro ou Gel moldado.</p>
                            <span className="price">R$ 120,00</span>
                        </div>
                    </div>
                </section>

                {/* AGENDAMENTO */}
                <section id="agendamento" className="section-area">
                    <h2 className="section-title">Agende seu Horário</h2>
                    <div className="booking-container">
                        <div className="calendar-wrapper">
                            <header>
                                <p className="current-date">{months[currMonth]} {currYear}</p>
                                <div className="icons">
                                    <span id="prev" className="material-icons" onClick={() => changeMonth('prev')}>chevron_left</span>
                                    <span id="next" className="material-icons" onClick={() => changeMonth('next')}>chevron_right</span>
                                </div>
                            </header>
                            <div className="calendar">
                                <ul className="weeks">
                                    <li>Dom</li><li>Seg</li><li>Ter</li><li>Qua</li><li>Qui</li><li>Sex</li><li>Sab</li>
                                </ul>
                                <ul className="days">
                                    {renderCalendarDays().map((d, i) => (
                                        <li 
                                            key={i} 
                                            className={d.type} 
                                            onClick={() => d.type !== 'inactive' && setSelectedDay(d.val)}
                                        >
                                            {d.val}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="booking-form">
                            <h3>Detalhes do Agendamento</h3>
                            <form id="agendarForm" onSubmit={handleBookingSubmit}>
                                <div className="input-group">
                                    <label>Data Selecionada:</label>
                                    <input 
                                        type="text" 
                                        id="selected-date" 
                                        disabled 
                                        placeholder="Selecione no calendário"
                                        value={selectedDay ? `${selectedDay} de ${months[currMonth]} de ${currYear}` : ''}
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Horários Disponíveis:</label>
                                    <div className="time-slots" id="time-slots">
                                        {["09:00", "10:30", "13:00", "14:30", "16:00"].map(time => (
                                            <div 
                                                key={time} 
                                                className={`slot ${selectedTime === time ? 'selected' : ''}`} 
                                                onClick={() => setSelectedTime(time)}
                                            >
                                                {time}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label htmlFor="nome">Seu Nome:</label>
                                    <input type="text" id="nome" name="nome" required placeholder="Digite seu nome" />
                                </div>
                                <div className="input-group">
                                    <label htmlFor="servico">Serviço:</label>
                                    <select id="servico" name="servico">
                                        <option>Manicure Simples</option>
                                        <option>Spa dos Pés</option>
                                        <option>Alongamento Gel</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn-submit">Confirmar Agendamento</button>
                            </form>
                        </div>
                    </div>
                </section>
                
                <footer>
                    <p>&copy; 2026 Sofia Unhas .</p>
                </footer>
            </div>
        </>
    );
};

export default Home;
