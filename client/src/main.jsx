import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const API = "http://localhost:5000/api";

function token() {
  return localStorage.getItem("token");
}

function savedUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token()) {
    headers.Authorization = `Bearer ${token()}`;
  }

  const response = await fetch(API + path, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

function currentRoute() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [path, query = ""] = raw.split("?");
  return {
    path: path || "/",
    query: new URLSearchParams(query),
  };
}

function navigate(path) {
  window.location.hash = path;
}

function Header({ user, onLogout }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#/">
          Talent<span>Board</span>
        </a>

        <nav className="nav">
          <a href="#/jobs">Find Jobs</a>
          {user?.role === "employer" && <a href="#/employer">Employer Dashboard</a>}
          {user?.role === "candidate" && <a href="#/candidate">My Applications</a>}
          {user ? (
            <button className="nav-button" onClick={onLogout}>
              Logout
            </button>
          ) : (
            <a className="button button-small" href="#/login">
              Sign in
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>TalentBoard</strong>
          <p>Find opportunities. Hire great people. Build better teams.</p>
        </div>
        <p>© 2026 TalentBoard</p>
      </div>
    </footer>
  );
}

function Home({ jobs }) {
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");

  function search(event) {
    event.preventDefault();
    navigate(
      `/jobs?q=${encodeURIComponent(q)}&location=${encodeURIComponent(location)}`
    );
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-copy">
            <div className="eyebrow">CAREERS, SIMPLIFIED</div>
            <h1>Find work that moves your career forward.</h1>
            <p>
              Discover opportunities from ambitious companies and take the
              next step in your career.
            </p>

            <form className="hero-search" onSubmit={search}>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Job title, skill or company"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
              />
              <button className="button" type="submit">
                Search jobs
              </button>
            </form>

            <div className="quick-links">
              <span>Popular:</span>
              <button onClick={() => navigate("/jobs?q=React")}>React</button>
              <button onClick={() => navigate("/jobs?q=Java")}>Java</button>
              <button onClick={() => navigate("/jobs?q=Python")}>Python</button>
              <button onClick={() => navigate("/jobs?q=Designer")}>
                Designer
              </button>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-stat">
              <strong>{jobs.length}+</strong>
              <span>featured opportunities</span>
            </div>
            <div className="hero-stat">
              <strong>2 ways</strong>
              <span>to grow: hire or get hired</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">FEATURED</div>
              <h2>Featured opportunities</h2>
            </div>
            <a href="#/jobs" className="text-link">
              View all jobs →
            </a>
          </div>

          {jobs.length === 0 ? (
            <EmptyState
              title="No featured jobs yet"
              text="Employers can publish the first opportunity from the employer dashboard."
            />
          ) : (
            <div className="job-grid">
              {jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-muted">
        <div className="container feature-grid">
          <Feature
            number="01"
            title="Search smarter"
            text="Find jobs by title, skills, company, location and employment type."
          />
          <Feature
            number="02"
            title="Apply faster"
            text="Upload your resume and submit applications directly from the job page."
          />
          <Feature
            number="03"
            title="Hire better"
            text="Employers can publish openings and manage candidate applications."
          />
        </div>
      </section>
    </>
  );
}

function Feature({ number, title, text }) {
  return (
    <div className="feature">
      <span>{number}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function JobCard({ job }) {
  const initials = (job.company || "C").slice(0, 1).toUpperCase();

  return (
    <a className="job-card" href={`#/jobs/${job.id}`}>
      <div className="company-logo">{initials}</div>
      <div className="job-card-content">
        <div className="job-card-top">
          <span className="job-type">{job.employment_type}</span>
          {job.featured && <span className="featured-pill">Featured</span>}
        </div>
        <h3>{job.title}</h3>
        <p className="company">{job.company}</p>
        <p className="job-meta">📍 {job.location}</p>
        {job.salary && <p className="salary">{job.salary}</p>}
      </div>
    </a>
  );
}

function Jobs() {
  const route = currentRoute();
  const [q, setQ] = useState(route.query.get("q") || "");
  const [location, setLocation] = useState(route.query.get("location") || "");
  const [type, setType] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (location) params.set("location", location);
      if (type) params.set("type", type);

      const data = await api(`/jobs?${params.toString()}`);
      setJobs(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function submit(event) {
    event.preventDefault();
    load();
  }

  return (
    <section className="section">
      <div className="container">
        <div className="page-heading">
          <div>
            <div className="eyebrow">OPPORTUNITIES</div>
            <h1>Browse jobs</h1>
            <p>Search open positions from companies hiring now.</p>
          </div>
        </div>

        <form className="filters" onSubmit={submit}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Job title, skill or company"
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location"
          />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All employment types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
          </select>
          <button className="button" type="submit">
            Search
          </button>
        </form>

        <div className="results-bar">
          <strong>{loading ? "Searching..." : `${jobs.length} jobs found`}</strong>
        </div>

        {error && <Alert message={error} />}

        {!loading && !error && jobs.length === 0 ? (
          <EmptyState
            title="No jobs found"
            text="Try another keyword, location or employment type."
          />
        ) : (
          <div className="job-list">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function JobDetail({ user }) {
  const id = currentRoute().path.split("/")[2];
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [applyOpen, setApplyOpen] = useState(false);

  useEffect(() => {
    api(`/jobs/${id}`)
      .then(setJob)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <Alert message={error} />
        </div>
      </section>
    );
  }

  if (!job) {
    return (
      <section className="section">
        <div className="container">
          <div className="loading">Loading job...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container detail-layout">
        <main>
          <a className="back-link" href="#/jobs">
            ← Back to jobs
          </a>

          <div className="detail-header">
            <div className="company-logo large">
              {(job.company || "C").slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="eyebrow">JOB OPENING</div>
              <h1>{job.title}</h1>
              <p className="detail-company">{job.company}</p>
              <div className="detail-meta">
                <span>📍 {job.location}</span>
                <span>💼 {job.employment_type}</span>
                {job.salary && <span>💰 {job.salary}</span>}
              </div>
            </div>
          </div>

          <div className="content-card">
            <h2>About the role</h2>
            <p className="preline">{job.description}</p>

            <h2>Requirements</h2>
            <p className="preline">
              {job.requirements || "See the job description for details."}
            </p>

            <h2>Skills</h2>
            <p className="preline">{job.skills || "Not specified."}</p>
          </div>
        </main>

        <aside className="apply-sidebar">
          <div className="apply-card">
            <h3>{job.salary || "Competitive compensation"}</h3>
            <p>Ready to take the next step?</p>

            {user?.role === "candidate" ? (
              <button className="button full" onClick={() => setApplyOpen(true)}>
                Apply now
              </button>
            ) : user?.role === "employer" ? (
              <p className="hint">Employers cannot apply to jobs.</p>
            ) : (
              <button className="button full" onClick={() => navigate("/login")}>
                Sign in to apply
              </button>
            )}
          </div>
        </aside>
      </div>

      {applyOpen && (
        <ApplicationModal
          jobId={job.id}
          jobTitle={job.title}
          onClose={() => setApplyOpen(false)}
        />
      )}
    </section>
  );
}

function ApplicationModal({ jobId, jobTitle, onClose }) {
  const [resume, setResume] = useState(null);
  const [cover, setCover] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    if (!resume) {
      setMessage("Please select a resume.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const form = new FormData();
      form.append("resume", resume);
      form.append("cover_letter", cover);

      await api(`/jobs/${jobId}/apply`, {
        method: "POST",
        body: form,
      });

      setMessage("Application submitted successfully.");
      setTimeout(onClose, 900);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <div className="eyebrow">APPLICATION</div>
        <h2>Apply for {jobTitle}</h2>
        <p className="muted">
          Upload a PDF, DOC or DOCX resume. Maximum file size: 5 MB.
        </p>

        <form onSubmit={submit}>
          <label className="field-label">Resume *</label>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={(e) => setResume(e.target.files?.[0] || null)}
          />

          <label className="field-label">Cover letter</label>
          <textarea
            value={cover}
            onChange={(e) => setCover(e.target.value)}
            placeholder="Tell the employer why you're a strong fit..."
            rows="7"
          />

          {message && (
            <div className={message.includes("successfully") ? "success" : "error"}>
              {message}
            </div>
          )}

          <button className="button full" disabled={busy}>
            {busy ? "Submitting..." : "Submit application"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "candidate",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const data = await api(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form),
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
      navigate(data.user.role === "employer" ? "/employer" : "/candidate");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-section">
      <div className="auth-card">
        <div className="eyebrow">{mode === "login" ? "WELCOME BACK" : "JOIN TALENTBOARD"}</div>
        <h1>{mode === "login" ? "Sign in" : "Create your account"}</h1>
        <p className="muted">
          {mode === "login"
            ? "Access your applications and hiring workspace."
            : "Choose a job seeker or employer account."}
        </p>

        <form onSubmit={submit}>
          {mode === "register" && (
            <div>
              <label className="field-label">Full name</label>
              <input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Your full name"
                required
              />
            </div>
          )}

          <label className="field-label">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="you@example.com"
            required
          />

          <label className="field-label">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            placeholder="Minimum 8 characters"
            required
          />

          {mode === "register" && (
            <div>
              <label className="field-label">Account type</label>
              <select
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
              >
                <option value="candidate">Job seeker</option>
                <option value="employer">Employer</option>
              </select>
            </div>
          )}

          {error && <Alert message={error} />}

          <button className="button full" disabled={busy}>
            {busy
              ? "Please wait..."
              : mode === "login"
              ? "Sign in"
              : "Create account"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}
          <button
            className="text-button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create one" : "Sign in"}
          </button>
        </div>
      </div>
    </section>
  );
}

function EmployerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [jobData, applicationData] = await Promise.all([
        api("/employer/jobs"),
        api("/employer/applications"),
      ]);
      setJobs(jobData);
      setApplications(applicationData);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function changeStatus(id, status) {
    try {
      await api(`/applications/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="section">
      <div className="container">
        <div className="dashboard-heading">
          <div>
            <div className="eyebrow">EMPLOYER DASHBOARD</div>
            <h1>Manage your hiring</h1>
            <p>Publish jobs and review candidate applications.</p>
          </div>
          <button className="button" onClick={() => setShowForm(!showForm)}>
            + Post a job
          </button>
        </div>

        {error && <Alert message={error} />}

        {showForm && (
          <JobForm
            onClose={() => setShowForm(false)}
            onCreated={() => {
              setShowForm(false);
              load();
            }}
          />
        )}

        <div className="dashboard-grid">
          <div>
            <h2>Your jobs</h2>
            {jobs.length === 0 ? (
              <EmptyState
                title="No jobs posted"
                text="Create your first opening to start receiving applications."
              />
            ) : (
              <div className="dashboard-list">
                {jobs.map((job) => (
                  <div className="dashboard-item" key={job.id}>
                    <div>
                      <h3>{job.title}</h3>
                      <p>
                        {job.company} · {job.location} · {job.employment_type}
                      </p>
                    </div>
                    <span>{new Date(job.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2>Applications</h2>
            {applications.length === 0 ? (
              <EmptyState
                title="No applications yet"
                text="Applications will appear here when candidates apply."
              />
            ) : (
              <div className="dashboard-list">
                {applications.map((application) => (
                  <div className="dashboard-item" key={application.id}>
                    <div>
                      <h3>{application.candidate_name}</h3>
                      <p>
                        {application.title} · {application.candidate_email}
                      </p>
                    </div>
                    <select
                      value={application.status}
                      onChange={(e) =>
                        changeStatus(application.id, e.target.value)
                      }
                    >
                      <option value="submitted">Submitted</option>
                      <option value="reviewing">Reviewing</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="rejected">Rejected</option>
                      <option value="hired">Hired</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function JobForm({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    employment_type: "Full-time",
    salary: "",
    description: "",
    requirements: "",
    skills: "",
    featured: false,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      await api("/jobs", {
        method: "POST",
        body: JSON.stringify(form),
      });
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-card">
      <div className="section-heading">
        <div>
          <div className="eyebrow">NEW OPENING</div>
          <h2>Publish a job</h2>
        </div>
        <button className="icon-button" onClick={onClose}>
          ×
        </button>
      </div>

      {error && <Alert message={error} />}

      <form onSubmit={submit} className="job-form">
        <div className="two-col">
          <div>
            <label className="field-label">Job title *</label>
            <input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="Senior React Developer"
              required
            />
          </div>
          <div>
            <label className="field-label">Company *</label>
            <input
              value={form.company}
              onChange={(e) => update("company", e.target.value)}
              placeholder="Acme Technologies"
              required
            />
          </div>
        </div>

        <div className="two-col">
          <div>
            <label className="field-label">Location *</label>
            <input
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="Bengaluru, India"
              required
            />
          </div>
          <div>
            <label className="field-label">Employment type *</label>
            <select
              value={form.employment_type}
              onChange={(e) => update("employment_type", e.target.value)}
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>
          </div>
        </div>

        <div className="two-col">
          <div>
            <label className="field-label">Salary</label>
            <input
              value={form.salary}
              onChange={(e) => update("salary", e.target.value)}
              placeholder="₹12–18 LPA"
            />
          </div>
          <div>
            <label className="field-label">Skills</label>
            <input
              value={form.skills}
              onChange={(e) => update("skills", e.target.value)}
              placeholder="React, Node.js, PostgreSQL"
            />
          </div>
        </div>

        <div>
          <label className="field-label">Description *</label>
          <textarea
            rows="7"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Describe the role and responsibilities..."
            required
          />
        </div>

        <div>
          <label className="field-label">Requirements</label>
          <textarea
            rows="5"
            value={form.requirements}
            onChange={(e) => update("requirements", e.target.value)}
            placeholder="Experience, education and other requirements..."
          />
        </div>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => update("featured", e.target.checked)}
          />
          Feature this job on the homepage
        </label>

        <div className="form-actions">
          <button className="button" disabled={busy}>
            {busy ? "Publishing..." : "Publish job"}
          </button>
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function CandidateDashboard() {
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/candidate/applications")
      .then(setApplications)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section className="section">
      <div className="container">
        <div className="page-heading">
          <div>
            <div className="eyebrow">CANDIDATE DASHBOARD</div>
            <h1>My applications</h1>
            <p>Track the jobs you've applied for.</p>
          </div>
          <a className="button" href="#/jobs">
            Find jobs
          </a>
        </div>

        {error && <Alert message={error} />}

        {applications.length === 0 ? (
          <EmptyState
            title="No applications yet"
            text="Find a job and submit your first application."
            action={
              <a className="button" href="#/jobs">
                Browse jobs
              </a>
            }
          />
        ) : (
          <div className="application-list">
            {applications.map((application) => (
              <div className="application-card" key={application.id}>
                <div>
                  <h3>{application.title}</h3>
                  <p>
                    {application.company} · {application.location}
                  </p>
                  <small>
                    Applied {new Date(application.created_at).toLocaleDateString()}
                  </small>
                </div>
                <span className={`status status-${application.status}`}>
                  {application.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function EmptyState({ title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">⌕</div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

function Alert({ message }) {
  return <div className="alert">{message}</div>;
}

function App() {
  const [user, setUser] = useState(savedUser());
  const [featuredJobs, setFeaturedJobs] = useState([]);

  useEffect(() => {
    api("/jobs?featured=true")
      .then(setFeaturedJobs)
      .catch(() => setFeaturedJobs([]));
  }, []);

  useEffect(() => {
    function onHashChange() {
      window.scrollTo(0, 0);
      setUser(savedUser());
    }

    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  }

  const route = currentRoute();

  let page;
  if (route.path === "/") {
    page = <Home jobs={featuredJobs} />;
  } else if (route.path === "/jobs") {
    page = <Jobs />;
  } else if (route.path.startsWith("/jobs/")) {
    page = <JobDetail user={user} />;
  } else if (route.path === "/login") {
    page = <Auth onLogin={setUser} />;
  } else if (route.path === "/employer") {
    page =
      user?.role === "employer" ? (
        <EmployerDashboard />
      ) : (
        <Auth onLogin={setUser} />
      );
  } else if (route.path === "/candidate") {
    page =
      user?.role === "candidate" ? (
        <CandidateDashboard />
      ) : (
        <Auth onLogin={setUser} />
      );
  } else {
    page = <Home jobs={featuredJobs} />;
  }

  return (
    <>
      <Header user={user} onLogout={logout} />
      <main>{page}</main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
