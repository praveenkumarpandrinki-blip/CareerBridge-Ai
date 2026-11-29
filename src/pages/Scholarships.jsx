import React, { useState, useEffect } from 'react';

import {
    Search,
    GraduationCap,
    MapPin,
    CalendarDays,
    ArrowUpRight,
    Globe,
    Award,
    Wallet,
    CheckCircle,
    Sparkles,
    BookOpen,
    ShieldCheck,
    Clock,
    SlidersHorizontal
} from 'lucide-react';

import './Scholarships.css';

export default function Scholarships() {
    const [scholarships, setScholarships] = useState([]);
    const [search, setSearch] = useState('');
    const [country, setCountry] = useState('All');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [appliedScholarships, setAppliedScholarships] = useState([]);
    const [applyingId, setApplyingId] = useState(null);
    const [message, setMessage] = useState('');

    // Fetch scholarships and previous applications
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    'http://localhost:5000/api/scholarships'
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'Unable to fetch scholarships.'
                    );
                }

                setScholarships(data.scholarships || []);

                const token = localStorage.getItem('token');

                if (token) {
                    const appResponse = await fetch(
                        'http://localhost:5000/api/applications',
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    const appData = await appResponse.json();

                    if (!appResponse.ok || !appData.success) {
                        throw new Error(
                            appData.message || 'Unable to fetch applications.'
                        );
                    }

                    const previousNames = (appData.applications || [])
                        .filter(
                            application =>
                                application.application_type === 'scholarship'
                        )
                        .map(application =>
                            application.company?.toLowerCase()
                        );

                    const previouslyApplied = (data.scholarships || [])
                        .filter(item =>
                            previousNames.includes(item.name?.toLowerCase())
                        )
                        .map(item => item.id);

                    setAppliedScholarships(previouslyApplied);
                }

            } catch (err) {
                console.error('Scholarship fetching error:', err);
                setError(err.message || 'Unable to load scholarships.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Country filter options
    const countries = [
        'All',
        ...new Set(
            scholarships
                .map(item => item.country)
                .filter(Boolean)
        )
    ];

    // Search and filter scholarships
    const filteredScholarships = scholarships.filter(item => {
        const searchText =
            `${item.name} ${item.country} ${item.description} ${item.funding_type}`
                .toLowerCase();

        const matchesSearch = searchText.includes(search.toLowerCase());

        const matchesCountry =
            country === 'All' || item.country === country;

        return matchesSearch && matchesCountry;
    });

    // Save scholarship application
    const handleApply = async (item) => {
        const token = localStorage.getItem('token');

        if (!token) {
            alert('Please log in before applying.');
            return;
        }

        if (appliedScholarships.includes(item.id)) {
            setMessage('You have already saved this scholarship.');
            return;
        }

        try {
            setApplyingId(item.id);
            setMessage('');

            const response = await fetch(
                'http://localhost:5000/api/applications',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        application_type: 'scholarship',
                        scholarship_id: item.id
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to save scholarship application.'
                );
            }

            setAppliedScholarships(previous => [
                ...previous,
                item.id
            ]);

            setMessage(
                `Your application for ${item.name} was saved successfully!`
            );

        } catch (err) {
            console.error('Scholarship application error:', err);
            setMessage(err.message);
        } finally {
            setApplyingId(null);
        }
    };

    // Open official scholarship website
    const handleExplore = (url) => {
        if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
        } else {
            alert('Application link is not available.');
        }
    };

    // Convert benefits into an array
    const getBenefits = (benefits) => {
        if (Array.isArray(benefits)) {
            return benefits;
        }

        if (typeof benefits === 'string') {
            try {
                const parsed = JSON.parse(benefits);

                if (Array.isArray(parsed)) {
                    return parsed;
                }
            } catch {
                return benefits.split(',').map(item => item.trim());
            }
        }

        return [];
    };

    // Format deadline
    const formatDeadline = (deadline) => {
        if (!deadline) return 'Not specified';

        const date = new Date(deadline);

        if (Number.isNaN(date.getTime())) {
            return 'Not specified';
        }

        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="page-content scholarship-page">

            {/* HERO SECTION */}
            <section className="scholarship-hero">

                <div className="scholarship-hero-content">

                    <div className="scholarship-eyebrow">
                        <Sparkles size={15} />
                        GLOBAL EDUCATION OPPORTUNITIES
                    </div>

                    <h1>
                        Turn Your Dreams Into
                        <span> Global Opportunities.</span>
                    </h1>

                    <p>
                        Discover international scholarships, explore
                        fully funded programmes, and take the next
                        step towards your master's degree.
                    </p>

                    <div className="scholarship-hero-points">

                        <span>
                            <CheckCircle size={16} />
                            Global opportunities
                        </span>

                        <span>
                            <CheckCircle size={16} />
                            Funding information
                        </span>

                        <span>
                            <CheckCircle size={16} />
                            Application tracking
                        </span>

                    </div>

                </div>

                <div className="scholarship-hero-art">

                    <div className="scholarship-art-circle">
                        <GraduationCap size={85} strokeWidth={1.4} />
                    </div>

                    <div className="scholarship-art-label">
                        <Globe size={17} />
                        Study Around the World
                    </div>

                </div>

            </section>

            {/* STATISTICS */}
            <div className="scholarship-stats">

                <div className="scholarship-stat-card">
                    <div className="scholarship-stat-icon purple">
                        <GraduationCap size={23} />
                    </div>

                    <div>
                        <span>Scholarships Listed</span>
                        <h2>{scholarships.length}</h2>
                        <small>Available opportunities</small>
                    </div>
                </div>

                <div className="scholarship-stat-card">
                    <div className="scholarship-stat-icon green">
                        <Wallet size={23} />
                    </div>

                    <div>
                        <span>Fully Funded</span>
                        <h2>
                            {scholarships.filter(item =>
                                item.funding_type?.toLowerCase().includes('fully funded')
                            ).length}
                        </h2>
                        <small>Funding opportunities</small>
                    </div>
                </div>

                <div className="scholarship-stat-card">
                    <div className="scholarship-stat-icon blue">
                        <Globe size={23} />
                    </div>

                    <div>
                        <span>Destinations</span>
                        <h2>
                            {new Set(
                                scholarships.map(item => item.country)
                            ).size}
                        </h2>
                        <small>Countries and regions</small>
                    </div>
                </div>

                <div className="scholarship-stat-card">
                    <div className="scholarship-stat-icon orange">
                        <Award size={23} />
                    </div>

                    <div>
                        <span>Study Opportunities</span>
                        <h2>Master's</h2>
                        <small>Postgraduate education</small>
                    </div>
                </div>

            </div>

            {/* EXPLORE SCHOLARSHIPS */}
            <section className="scholarship-explore">

                <div className="scholarship-section-title">

                    <div>
                        <span className="scholarship-small-label">
                            FIND YOUR OPPORTUNITY
                        </span>

                        <h2>Explore Scholarships</h2>

                        <p>
                            Discover programmes that can help fund your
                            international education.
                        </p>
                    </div>

                    <div className="scholarship-title-icon">
                        <BookOpen size={27} />
                    </div>

                </div>

                {/* SEARCH */}
                <div className="scholarship-search-row">

                    <div className="scholarship-search">
                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search by scholarship, country or funding..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="scholarship-result-count">
                        <SlidersHorizontal size={17} />
                        {filteredScholarships.length} opportunities
                    </div>

                </div>

                {/* COUNTRY FILTERS */}
                <div className="scholarship-country-filters">

                    {countries.map(item => (

                        <button
                            key={item}
                            className={
                                country === item
                                    ? 'scholarship-country-active'
                                    : 'scholarship-country-button'
                            }
                            onClick={() => setCountry(item)}
                        >
                            {item === 'All' && <Globe size={15} />}
                            {item}
                        </button>

                    ))}

                </div>
                {/* SUCCESS / ERROR MESSAGE */}
                {message && (
                    <div className="scholarship-message">
                        <CheckCircle size={18} />
                        {message}
                    </div>
                )}

                {/* LOADING */}
                {loading && (
                    <div className="scholarship-state">
                        <GraduationCap size={35} />
                        <h3>Finding opportunities...</h3>
                        <p>Loading scholarships from the database.</p>
                    </div>
                )}

                {/* ERROR */}
                {!loading && error && (
                    <div className="scholarship-state scholarship-error">
                        <p>{error}</p>
                    </div>
                )}

                {/* SCHOLARSHIP CARDS */}
                {!loading && !error && (
                    <div className="scholarship-grid">
                        {filteredScholarships.length > 0 ? (
                            filteredScholarships.map(item => {
                                const benefits = getBenefits(item.benefits);
                                const isApplied = appliedScholarships.includes(item.id);
                                const fullyFunded = item.funding_type?.toLowerCase().includes('fully funded');

                                return (
                                    <article className="scholarship-modern-card" key={item.id}>
                                        <div className="scholarship-card-top">
                                            <div className="scholarship-card-logo">
                                                <GraduationCap size={27} />
                                            </div>

                                            <span className={fullyFunded ? 'scholarship-funding-badge funded' : 'scholarship-funding-badge'}>
                                                {item.funding_type || 'Funding details'}
                                            </span>
                                        </div>

                                        <h3>{item.name}</h3>

                                        <div className="scholarship-card-meta">
                                            <span>
                                                <MapPin size={15} />
                                                {item.country}
                                            </span>

                                            <span>
                                                <BookOpen size={15} />
                                                {item.degree_level}
                                            </span>
                                        </div>

                                        <p className="scholarship-card-description">
                                            {item.description}
                                        </p>

                                        <div className="scholarship-benefits-box">
                                            <h4>
                                                <Award size={17} />
                                                Programme Benefits
                                            </h4>

                                            {benefits.length > 0 ? (
                                                <ul>
                                                    {benefits.map((benefit, index) => (
                                                        <li key={index}>
                                                            <CheckCircle size={14} />
                                                            {benefit}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p>
                                                    Check the official programme website for benefit details.
                                                </p>
                                            )}
                                        </div>

                                        <div className="scholarship-deadline">
                                            <div>
                                                <CalendarDays size={19} />

                                                <div>
                                                    <small>Application deadline</small>
                                                    <strong>{formatDeadline(item.deadline)}</strong>
                                                </div>
                                            </div>

                                            <Clock size={18} />
                                        </div>

                                        <div className="scholarship-card-actions">
                                            <button
                                                className="scholarship-explore-button"
                                                onClick={() => handleExplore(item.application_url)}
                                            >
                                                Explore Details
                                                <ArrowUpRight size={17} />
                                            </button>

                                            <button
                                                className="scholarship-save-button"
                                                disabled={applyingId === item.id || isApplied}
                                                onClick={() => handleApply(item)}
                                            >
                                                {isApplied ? (
                                                    <>
                                                        Saved
                                                        <CheckCircle size={16} />
                                                    </>
                                                ) : applyingId === item.id ? (
                                                    'Saving...'
                                                ) : (
                                                    'Save Opportunity'
                                                )}
                                            </button>
                                        </div>
                                    </article>
                                );
                            })
                        ) : (
                            <div className="scholarship-empty">
                                <Search size={40} />

                                <h3>No scholarships found</h3>

                                <p>
                                    Try another search term or select a different country.
                                </p>

                                <button
                                    onClick={() => {
                                        setSearch('');
                                        setCountry('All');
                                    }}
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                )}

            </section>

            {/* IMPORTANT NOTICE */}
            <div className="scholarship-important-note">
                <ShieldCheck size={23} />

                <div>
                    <strong>Important Scholarship Information</strong>

                    <p>
                        These are demonstration database listings.
                        Funding, eligibility, deadlines and benefits
                        may change. Always verify the latest details
                        on the official scholarship website.
                    </p>
                </div>
            </div>

        </div>
    );
}