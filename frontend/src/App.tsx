import { createContext, useContext, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";

type Role = "student" | "admin";
type User = { name: string; email: string; role: Role; matricNumber?: string };
type Student = User & {
  matricNumber: string;
  department: string;
  level: string;
  status: string;
};
type Announcement = {
  id: number;
  title: string;
  content: string;
  author: string;
  date: string;
  tag: string;
};
type Result = {
  code: string;
  title: string;
  score: number;
  grade: string;
  unit: number;
};

const AuthContext = createContext<(() => void) | null>(null);

const demoStudents: Student[] = [
  {
    name: "Amara Okafor",
    email: "amara.okafor@securecampus.edu",
    role: "student",
    matricNumber: "SCU/21/1042",
    department: "Computer Engineering",
    level: "400 Level",
    status: "Active",
  },
  {
    name: "Daniel Adeyemi",
    email: "daniel.adeyemi@securecampus.edu",
    role: "student",
    matricNumber: "SCU/22/0187",
    department: "Software Engineering",
    level: "300 Level",
    status: "Active",
  },
  {
    name: "Fatima Bello",
    email: "fatima.bello@securecampus.edu",
    role: "student",
    matricNumber: "SCU/21/0764",
    department: "Cybersecurity",
    level: "400 Level",
    status: "On leave",
  },
  {
    name: "Ifeanyi Nwosu",
    email: "ifeanyi.nwosu@securecampus.edu",
    role: "student",
    matricNumber: "SCU/23/0319",
    department: "Electrical Engineering",
    level: "200 Level",
    status: "Active",
  },
];

const announcements: Announcement[] = [
  {
    id: 1,
    title: "CPE 510 project demonstrations",
    content:
      "Demonstration sessions begin Monday at 10:00 AM in the engineering auditorium. Please arrive fifteen minutes early.",
    author: "Dr. A. Ibrahim",
    date: "Aug 18, 2026",
    tag: "Academic",
  },
  {
    id: 2,
    title: "Campus network maintenance",
    content:
      "The student portal and campus Wi-Fi may be unavailable between 12:00 AM and 2:00 AM on Saturday.",
    author: "ICT Services",
    date: "Aug 16, 2026",
    tag: "Notice",
  },
  {
    id: 3,
    title: "Library hours extended",
    content:
      "The main library will remain open until midnight during the assessment period.",
    author: "Student Affairs",
    date: "Aug 12, 2026",
    tag: "Campus",
  },
];

const results: Result[] = [
  {
    code: "CPE 510",
    title: "Cybersecurity Engineering",
    score: 86,
    grade: "A",
    unit: 3,
  },
  {
    code: "CPE 506",
    title: "Embedded Systems Design",
    score: 78,
    grade: "B",
    unit: 3,
  },
  {
    code: "CPE 504",
    title: "Computer Networks",
    score: 91,
    grade: "A",
    unit: 3,
  },
  {
    code: "GST 412",
    title: "Research Methodology",
    score: 73,
    grade: "B",
    unit: 2,
  },
];

const Logo = () => (
  <Link to="/" className="brand">
    <span className="brand-mark">S</span>
    <span>
      Secure<span className="brand-accent">Campus</span>
    </span>
  </Link>
);

const Shell = ({ children, role }: { children: ReactNode; role: Role }) => {
  const navigate = useNavigate();
  const logout = useContext(AuthContext);

  const links =
    role === "student"
      ? [
          ["/student", "Overview"],
          ["/student/profile", "My profile"],
          ["/student/results", "Results"],
          ["/student/announcements", "Announcements"],
        ]
      : [
          ["/admin", "Overview"],
          ["/admin/students", "Students"],
          ["/admin/announcements", "Announcements"],
        ];

  const user =
    role === "student"
      ? demoStudents[0]
      : { name: "Admin Console", email: "admin@securecampus.edu" };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />

        <div className="demo-chip">
          <span className="status-dot" /> Secured demo{" "}
          <small>Frontend only</small>
        </div>

        <nav className="side-nav">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === `/${role === "student" ? "student" : "admin"}`}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={async () => {
          try {
            await fetch("http://127.0.0.1:5000/api/logout", {
              method: "POST",
              credentials: "include",
            });
          } finally {
            logout?.();
            navigate("/login");
          }
          }}
        >
          Log out
        </button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="mobile-logo">
            <Logo />
          </div>

          <div className="topbar-spacer" />

          <span className="role-label">
            {role === "student"
              ? "Student workspace"
              : "Administrator workspace"}
          </span>

          <div className="avatar">{user.name.slice(0, 1)}</div>
        </header>

        {children}
      </main>
    </div>
  );
};

const PageHeader = ({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) => (
  <div className="page-header">
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="muted">{description}</p>
    </div>
    {action}
  </div>
);

const Stat = ({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) => (
  <div className="stat-card">
    <span className="stat-label">{label}</span>
    <strong>{value}</strong>
    <span className="stat-detail">{detail}</span>
  </div>
);

const AnnouncementList = ({
  items = announcements,
}: {
  items?: Announcement[];
}) => (
  <div className="announcement-list">
    {items.map((item) => (
      <article className="announcement" key={item.id}>
        <div className="announcement-icon">{item.tag.slice(0, 1)}</div>

        <div>
          <div className="announcement-meta">
            <span className="tag">{item.tag}</span>
            <span>{item.date}</span>
          </div>

          <h3>{item.title}</h3>
          <p>{item.content}</p>
          <small>Published by {item.author}</small>
        </div>
      </article>
    ))}
  </div>
);

const Landing = () => (
  <div className="public-page landing">
    <div className="public-nav">
      <Logo />

      <Link className="button button-outline" to="/login">
        Sign in
      </Link>
    </div>

    <div className="landing-content">
      <div className="landing-copy">
        <p className="eyebrow">University student portal</p>

        <h1>
          Your campus, <em>securely</em> connected.
        </h1>

        <p className="hero-text">
          A clear, calm place to manage your academic journey, campus updates,
          and student records.
        </p>

        <div className="button-row">
          <Link className="button button-primary" to="/login">
            Enter portal <span>-&gt;</span>
          </Link>

          <Link className="text-link" to="/register">
            Create an account
          </Link>
        </div>
      </div>

      <div className="landing-panel">
        <div className="panel-top">
          <span className="live-indicator" /> Portal status{" "}
          <strong>Operational</strong>
        </div>

        <div className="portal-preview">
          <span className="eyebrow">Good morning, Amara</span>

          <h2>Academic overview</h2>

          <div className="preview-grid">
            <div>
              <strong>3.82</strong>
              <small>Current CGPA</small>
            </div>

            <div>
              <strong>12</strong>
              <small>Credit units</small>
            </div>
          </div>

          <div className="preview-line">
            <span /> <span /> <span /> <span />
          </div>
        </div>

        <p className="panel-note">
          A fictional CPE 510 security demonstration interface.
        </p>
      </div>
    </div>
  </div>
);

const Login = ({ setUser }: { setUser: (user: User) => void }) => {
  const navigate = useNavigate();

  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Enter your email and password to continue.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed.");
        return;
      }

      const loggedInUser: User = data.user;

      setUser(loggedInUser);

      if (loggedInUser.role === "student") {
        navigate("/student");
      } else if (loggedInUser.role === "admin") {
        navigate("/admin");
      }
    } catch {
      setError("Unable to connect to the SecureCampus server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Logo />

        <p className="eyebrow">CPE 510 security demonstration</p>

        <h1>Welcome back to your campus.</h1>

        <p className="muted">
          Sign in using your SecureCampus account.
        </p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Portal access</p>

        <h2>Sign in</h2>

        <p className="muted">
          Enter your SecureCampus email and password.
        </p>

        <label>
          Email or username

          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@securecampus.edu"
            type="email"
          />
        </label>

        <label>
          Password

          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            type="password"
          />
        </label>

        <fieldset>
          <legend>Demo role</legend>

          <div className="role-picker">
            {(["student", "admin"] as Role[]).map((item) => (
              <button
                type="button"
                key={item}
                className={role === item ? "selected" : ""}
                onClick={() => setRole(item)}
              >
                {item === "student" ? "Student" : "Administrator"}
              </button>
            ))}
          </div>
        </fieldset>

        {error && <p className="form-error">{error}</p>}

        <button
          className="button button-primary full-width"
          disabled={loading}
        >
          {loading ? "Connecting..." : "Sign in to portal"}
        </button>

        <p className="form-footer">
          New to SecureCampus?{" "}
          <Link to="/register">Create an account</Link>
        </p>

        <Link className="forgot-link" to="/">
          Forgot password?
        </Link>
      </form>
    </div>
  );
};

const Register = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [matricNumber, setMatricNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [level, setLevel] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Name, email and password are required.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/api/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      setMessage(data.message || "Account created successfully.");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch {
      setError("Unable to connect to the SecureCampus server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Logo />
        <p className="eyebrow">Join the campus community</p>
        <h1>Set up your student access.</h1>
        <p className="muted">
          Create a SecureCampus student account.
        </p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">New account</p>
        <h2>Registration</h2>

        <div className="form-grid">
          <label>
            Full name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Amara Okafor"
            />
          </label>

          <label>
            Matric number
            <input
              value={matricNumber}
              onChange={(event) => setMatricNumber(event.target.value)}
              placeholder="SCU/21/1042"
            />
          </label>

          <label>
            Department
            <input
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="Computer Engineering"
            />
          </label>

          <label>
            Level
            <input
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              placeholder="400 Level"
            />
          </label>
        </div>

        <label>
          Email address
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            type="email"
            placeholder="you@securecampus.edu"
          />
        </label>

        <label>
          Password
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            placeholder="Create a password"
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        {message && <p className="form-success">{message}</p>}

        <button
          className="button button-primary full-width"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="form-footer">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
};

const StudentDashboard = () => (
  <Shell role="student">
    <section className="content">
      <PageHeader
        eyebrow="Wednesday, August 19, 2026"
        title="Good morning, Amara."
        description="Here is what is happening across your academic workspace."
        action={
          <button className="button button-outline">
            Download report
          </button>
        }
      />

      <div className="stats-grid">
        <Stat
          label="Current CGPA"
          value="3.82"
          detail="+0.14 this semester"
        />

        <Stat
          label="Credit units"
          value="12"
          detail="In progress"
        />

        <Stat
          label="Attendance"
          value="94%"
          detail="Above department average"
        />

        <Stat
          label="Open updates"
          value="03"
          detail="Since your last visit"
        />
      </div>

      <div className="dashboard-grid">
        <div className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Latest from campus</p>
              <h2>Announcements</h2>
            </div>

            <Link
              to="/student/announcements"
              className="text-link"
            >
              View all
            </Link>
          </div>

          <AnnouncementList items={announcements.slice(0, 2)} />
        </div>

        <div className="section-block snapshot">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Current semester</p>
              <h2>Results snapshot</h2>
            </div>

            <Link
              to="/student/results"
              className="text-link"
            >
              View results
            </Link>
          </div>

          <div className="score-display">
            <strong>78.4%</strong>
            <span>Average score</span>
          </div>

          <div className="progress-track">
            <span />
          </div>

          <p className="muted">
            Keep going. You are on track for your academic target.
          </p>
        </div>
      </div>
    </section>
  </Shell>
);

const StudentProfile = () => (
  <Shell role="student">
    <section className="content">
      <PageHeader
        eyebrow="Student record"
        title="My profile"
        description="Your personal and academic information on file."
      />

      <div className="profile-layout">
        <div className="profile-card">
          <div className="profile-avatar">AO</div>

          <h2>Amara Okafor</h2>

          <p className="muted">SCU/21/1042</p>

          <span className="status-badge">Active student</span>
        </div>

        <div className="detail-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Personal information</p>
              <h2>Account details</h2>
            </div>

            <button className="button button-outline">
              Edit profile
            </button>
          </div>

          <dl className="detail-grid">
            <div>
              <dt>Full name</dt>
              <dd>Amara Okafor</dd>
            </div>

            <div>
              <dt>Matric number</dt>
              <dd>SCU/21/1042</dd>
            </div>

            <div>
              <dt>Department</dt>
              <dd>Computer Engineering</dd>
            </div>

            <div>
              <dt>Level</dt>
              <dd>400 Level</dd>
            </div>

            <div>
              <dt>Email address</dt>
              <dd>amara.okafor@securecampus.edu</dd>
            </div>

            <div>
              <dt>Enrollment status</dt>
              <dd>Active</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  </Shell>
);

const StudentResults = () => (
  <Shell role="student">
    <section className="content">
      <PageHeader
        eyebrow="Academic record"
        title="Results"
        description="Your grades for the current academic session."
      />

      <div className="stats-grid compact">
        <Stat
          label="Semester average"
          value="78.4%"
          detail="Very good"
        />

        <Stat
          label="Current CGPA"
          value="3.82"
          detail="Out of 5.00"
        />

        <Stat
          label="Credits earned"
          value="11 / 12"
          detail="This semester"
        />
      </div>

      <div className="table-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">2025 / 2026 session</p>
            <h2>Course results</h2>
          </div>

          <span className="status-badge">Verified record</span>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Course title</th>
                <th>Units</th>
                <th>Score</th>
                <th>Grade</th>
              </tr>
            </thead>

            <tbody>
              {results.map((result) => (
                <tr key={result.code}>
                  <td>
                    <strong>{result.code}</strong>
                  </td>

                  <td>{result.title}</td>
                  <td>{result.unit}</td>
                  <td>{result.score}%</td>

                  <td>
                    <span className="grade">{result.grade}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  </Shell>
);

const StudentAnnouncements = () => (
  <Shell role="student">
    <section className="content">
      <PageHeader
        eyebrow="Stay informed"
        title="Announcements"
        description="The latest news and updates from SecureCampus."
      />

      <AnnouncementList />
    </section>
  </Shell>
);

const AdminDashboard = () => (
  <Shell role="admin">
    <section className="content">
      <PageHeader
        eyebrow="Administration"
        title="Control centre"
        description="A current view of the SecureCampus community."
        action={
          <Link
            className="button button-primary"
            to="/admin/announcements/new"
          >
            Create announcement
          </Link>
        }
      />

      <div className="stats-grid">
        <Stat
          label="Total students"
          value="1,248"
          detail="+6 this month"
        />

        <Stat
          label="Active users"
          value="1,191"
          detail="95.4% of students"
        />

        <Stat
          label="Announcements"
          value="24"
          detail="3 published this week"
        />

        <Stat
          label="System status"
          value="99.9%"
          detail="All services operational"
        />
      </div>

      <div className="dashboard-grid">
        <div className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Directory</p>
              <h2>Recent students</h2>
            </div>

            <Link
              to="/admin/students"
              className="text-link"
            >
              View directory
            </Link>
          </div>

          <div className="mini-list">
            {demoStudents.slice(0, 3).map((student) => (
              <Link
                to={`/admin/students/${student.matricNumber}`}
                key={student.matricNumber}
              >
                <span className="avatar small">
                  {student.name.slice(0, 1)}
                </span>

                <span>
                  <strong>{student.name}</strong>
                  <small>{student.department}</small>
                </span>

                <span className="arrow">-&gt;</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Recent activity</p>
              <h2>Announcements</h2>
            </div>

            <Link
              to="/admin/announcements"
              className="text-link"
            >
              Manage
            </Link>
          </div>

          <AnnouncementList items={announcements.slice(0, 2)} />
        </div>
      </div>
    </section>
  </Shell>
);

const AdminStudents = () => {
  const [query, setQuery] = useState("");

  const filtered = demoStudents.filter((student) =>
    `${student.name} ${student.matricNumber} ${student.department}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

  return (
    <Shell role="admin">
      <section className="content">
        <PageHeader
          eyebrow="Student directory"
          title="Students"
          description="Search and inspect student records."
        />

        <div className="table-card">
          <div className="table-toolbar">
            <div>
              <p className="eyebrow">All records</p>
              <h2>{filtered.length} students</h2>
            </div>

            <input
              className="search-input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search students..."
            />
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Matric number</th>
                  <th>Department</th>
                  <th>Level</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {filtered.map((student) => (
                  <tr key={student.matricNumber}>
                    <td>
                      <strong>{student.name}</strong>
                      <small className="table-subtext">
                        {student.email}
                      </small>
                    </td>

                    <td>{student.matricNumber}</td>
                    <td>{student.department}</td>
                    <td>{student.level}</td>

                    <td>
                      <span
                        className={
                          student.status === "Active"
                            ? "status-badge"
                            : "status-badge muted-badge"
                        }
                      >
                        {student.status}
                      </span>
                    </td>

                    <td>
                      <Link
                        className="text-link"
                        to={`/admin/students/${student.matricNumber}`}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Shell>
  );
};

const AdminStudentDetail = () => {
  const { studentId } = useParams();

  const student =
    demoStudents.find(
      (item) => item.matricNumber === studentId,
    ) ?? demoStudents[0];

  return (
    <Shell role="admin">
      <section className="content">
        <Link className="back-link" to="/admin/students">
          &lt;- Back to students
        </Link>

        <PageHeader
          eyebrow="Student details"
          title={student.name}
          description={`${student.matricNumber} / ${student.department}`}
          action={
            <button className="button button-outline">
              Export record
            </button>
          }
        />

        <div className="detail-card">
          <div className="detail-top">
            <div className="profile-avatar">
              {student.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
            </div>

            <div>
              <h2>{student.name}</h2>
              <p className="muted">{student.email}</p>
            </div>

            <span className="status-badge">
              {student.status}
            </span>
          </div>

          <dl className="detail-grid">
            <div>
              <dt>Matric number</dt>
              <dd>{student.matricNumber}</dd>
            </div>

            <div>
              <dt>Department</dt>
              <dd>{student.department}</dd>
            </div>

            <div>
              <dt>Level</dt>
              <dd>{student.level}</dd>
            </div>

            <div>
              <dt>Current CGPA</dt>
              <dd>3.82</dd>
            </div>
          </dl>
        </div>

        <div className="table-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Academic record</p>
              <h2>Latest results</h2>
            </div>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Title</th>
                  <th>Score</th>
                  <th>Grade</th>
                </tr>
              </thead>

              <tbody>
                {results.slice(0, 3).map((result) => (
                  <tr key={result.code}>
                    <td>{result.code}</td>
                    <td>{result.title}</td>
                    <td>{result.score}%</td>

                    <td>
                      <span className="grade">
                        {result.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Shell>
  );
};

const AdminAnnouncements = ({
  create = false,
}: {
  create?: boolean;
}) => {
  const [submitted, setSubmitted] = useState(false);

  if (create)
    return (
      <Shell role="admin">
        <section className="content narrow-content">
          <Link
            className="back-link"
            to="/admin/announcements"
          >
            &lt;- Back to announcements
          </Link>

          <PageHeader
            eyebrow="Content management"
            title="Create announcement"
            description="Share a clear update with the campus community."
          />

          <form
            className="detail-card announcement-form"
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
            }}
          >
            <label>
              Announcement title
              <input required placeholder="Enter a title" />
            </label>

            <label>
              Category

              <select defaultValue="Academic">
                <option>Academic</option>
                <option>Notice</option>
                <option>Campus</option>
              </select>
            </label>

            <label>
              Content

              <textarea
                required
                rows={7}
                placeholder="Write your announcement..."
              />
            </label>

            {submitted && (
              <p className="form-success">
                Announcement queued for publication.
              </p>
            )}

            <div className="button-row">
              <Link
                className="button button-outline"
                to="/admin/announcements"
              >
                Cancel
              </Link>

              <button className="button button-primary">
                Publish announcement
              </button>
            </div>
          </form>
        </section>
      </Shell>
    );

  return (
    <Shell role="admin">
      <section className="content">
        <PageHeader
          eyebrow="Content management"
          title="Announcements"
          description="Publish and manage campus communication."
          action={
            <Link
              className="button button-primary"
              to="/admin/announcements/new"
            >
              Create announcement
            </Link>
          }
        />

        <AnnouncementList />
      </section>
    </Shell>
  );
};

const ProtectedRoute = ({
  user,
  role,
  children,
}: {
  user: User | null;
  role: Role;
  children: ReactNode;
}) =>
  user?.role === role ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" replace />
  );

export const App = () => {
  const [user, setUser] = useState<User | null>(null);

  return (
    <BrowserRouter>
      <AuthContext.Provider value={() => setUser(null)}>
        <Routes>
          <Route path="/" element={<Landing />} />

          <Route
            path="/login"
            element={<Login setUser={setUser} />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/student"
            element={
              <ProtectedRoute
                user={user}
                role="student"
              >
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/profile"
            element={
              <ProtectedRoute
                user={user}
                role="student"
              >
                <StudentProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/results"
            element={
              <ProtectedRoute
                user={user}
                role="student"
              >
                <StudentResults />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/announcements"
            element={
              <ProtectedRoute
                user={user}
                role="student"
              >
                <StudentAnnouncements />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute
                user={user}
                role="admin"
              >
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/students"
            element={
              <ProtectedRoute
                user={user}
                role="admin"
              >
                <AdminStudents />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/students/:studentId"
            element={
              <ProtectedRoute
                user={user}
                role="admin"
              >
                <AdminStudentDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute
                user={user}
                role="admin"
              >
                <AdminAnnouncements />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/announcements/new"
            element={
              <ProtectedRoute
                user={user}
                role="admin"
              >
                <AdminAnnouncements create />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </AuthContext.Provider>
    </BrowserRouter>
  );
};