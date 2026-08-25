from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from werkzeug.security import generate_password_hash, check_password_hash
import re
import time

from models import db, User


# =================================================
# APPLICATION CONFIGURATION
# =================================================

app = Flask(__name__)

app.secret_key = "securecampus-development-key"

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///securecampus.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# Local development configuration.
# Keep False because we are currently using HTTP, not HTTPS.
app.config["SESSION_COOKIE_SECURE"] = False


# =================================================
# BRUTE-FORCE PROTECTION CONFIGURATION
# =================================================

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_DURATION = 60  # seconds

# Stores failed login information by IP address.
#
# Example:
# {
#     "127.0.0.1": {
#         "count": 3,
#         "locked_until": 0
#     }
# }
failed_login_attempts = {}


# =================================================
# CORS CONFIGURATION
# =================================================

CORS(
    app,
    supports_credentials=True,
    origins=["http://localhost:5173"]
)


# =================================================
# DATABASE INITIALIZATION
# =================================================

db.init_app(app)


# =================================================
# FLASK-LOGIN CONFIGURATION
# =================================================

login_manager = LoginManager()
login_manager.init_app(app)


@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))


# Return JSON instead of redirecting to a login page
# when an unauthenticated user accesses a protected API.
@login_manager.unauthorized_handler
def unauthorized():
    return jsonify({
        "message": "Authentication required."
    }), 401


# =================================================
# HOME ROUTE
# =================================================

@app.route("/")
def home():
    return "SecureCampus Backend is Running!"


# =================================================
# DEMO DATA
# =================================================

@app.route("/setup-demo-data")
def setup_demo_data():

    if User.query.count() == 0:

        users = [
            User(
                name="Alice Student",
                email="alice@securecampus.edu",
                password=generate_password_hash("password123"),
                role="student"
            ),
            User(
                name="Bob Student",
                email="bob@securecampus.edu",
                password=generate_password_hash("password123"),
                role="student"
            ),
            User(
                name="Admin User",
                email="admin@securecampus.edu",
                password=generate_password_hash("admin123"),
                role="admin"
            )
        ]

        db.session.add_all(users)
        db.session.commit()

        return "Demo users created successfully!"

    return "Demo users already exist."


# =================================================
# LOGIN
# =================================================

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json()

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    current_time = time.time()

    # Identify the client by IP address.
    client_ip = request.remote_addr or "unknown"

    print("DEBUG IP:", client_ip)
    print("Current login tracking:", failed_login_attempts)


    # -------------------------------------------------
    # STEP 1: Check whether this IP is already locked
    # -------------------------------------------------

    if client_ip in failed_login_attempts:

        attempt_data = failed_login_attempts[client_ip]

        # Check whether the lockout period is still active.
        if attempt_data["locked_until"] > current_time:

            remaining_time = int(
                attempt_data["locked_until"] - current_time
            ) + 1

            return jsonify({
                "message": (
                    f"Too many failed login attempts. "
                    f"Please try again in {remaining_time} seconds."
                )
            }), 429

        # Lockout has expired, so reset this IP.
        elif attempt_data["locked_until"] != 0:

            failed_login_attempts[client_ip] = {
                "count": 0,
                "locked_until": 0
            }


    # -------------------------------------------------
    # STEP 2: Check the user's credentials
    # -------------------------------------------------

    user = User.query.filter_by(email=email).first()

    # Generic authentication logic prevents
    # account enumeration.
    credentials_valid = (
        user is not None
        and check_password_hash(user.password, password)
    )


    # -------------------------------------------------
    # STEP 3: Handle failed login
    # -------------------------------------------------

    if not credentials_valid:

        # Create tracking information if this is
        # the first failed attempt from this IP.
        if client_ip not in failed_login_attempts:

            failed_login_attempts[client_ip] = {
                "count": 0,
                "locked_until": 0
            }

        # Increase the failed attempt count.
        failed_login_attempts[client_ip]["count"] += 1

        failed_count = failed_login_attempts[client_ip]["count"]

        print(
            f"Login attempts for {client_ip}: "
            f"{failed_count}/{MAX_FAILED_ATTEMPTS}"
        )

        # Lock the IP after the maximum number
        # of failed attempts has been reached.
        if failed_count >= MAX_FAILED_ATTEMPTS:

            failed_login_attempts[client_ip]["locked_until"] = (
                current_time + LOCKOUT_DURATION
            )

            return jsonify({
                "message": (
                    "Too many failed login attempts. "
                    "Please try again in 60 seconds."
                )
            }), 429


        return jsonify({
            "message": "Invalid email or password."
        }), 401


    # -------------------------------------------------
    # STEP 4: Successful login
    # -------------------------------------------------

    # Clear failed attempts after successful login.
    failed_login_attempts.pop(client_ip, None)

    # Create the Flask-Login authenticated session.
    login_user(user)

    return jsonify({
        "message": "Login successful",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 200

@app.route("/api/logout", methods=["POST"])
@login_required
def logout():
    logout_user()

    return jsonify({
        "message": "Logout successful."
    }), 200

@app.route("/api/me", methods=["GET"])
@login_required
def get_current_user():
    return jsonify({
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
            "role": current_user.role
        }
    }), 200


# =================================================
# CURRENT LOGGED-IN USER
# =================================================

@app.route("/api/whoami", methods=["GET"])
@login_required
def whoami():

    return jsonify({
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role
    }), 200

# =================================================
# VULNERABILITY #4: IDOR / BROKEN ACCESS CONTROL
# VULNERABLE VERSION
# =================================================

@app.route("/api/vulnerable/profile/<int:user_id>", methods=["GET"])
@login_required
def vulnerable_profile(user_id):

    # Fetch the user requested in the URL.
    requested_user = db.session.get(User, user_id)

    if not requested_user:
        return jsonify({
            "message": "User not found."
        }), 404

    # INTENTIONALLY VULNERABLE:
    #
    # We check that someone is logged in, but we do NOT
    # check whether the logged-in user is authorized to
    # access the requested user's profile.
    #
    # Example:
    # Alice (ID 1) can request /api/vulnerable/profile/2
    # and receive Bob's information.

    return jsonify({
        "message": "Profile retrieved successfully.",
        "profile": {
            "id": requested_user.id,
            "name": requested_user.name,
            "email": requested_user.email,
            "role": requested_user.role
        }
    }), 200

# =================================================
# PASSWORD VALIDATION
# =================================================

def validate_password(password):

    if len(password) < 8:
        return "Password must be at least 8 characters long."

    if not re.search(r"[A-Z]", password):
        return "Password must contain at least one uppercase letter."

    if not re.search(r"[a-z]", password):
        return "Password must contain at least one lowercase letter."

    if not re.search(r"\d", password):
        return "Password must contain at least one number."

    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        return "Password must contain at least one special character."

    return None


# =================================================
# USER REGISTRATION
# =================================================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "student")


    # -------------------------------------------------
    # Validate required fields
    # -------------------------------------------------

    if not name or not email or not password:

        return jsonify({
            "message": "Name, email and password are required."
        }), 400


    # -------------------------------------------------
    # Check whether email already exists
    # -------------------------------------------------

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:

        return jsonify({
            "message": "An account with this email already exists."
        }), 409


    # -------------------------------------------------
    # SECURITY MITIGATION:
    # Enforce strong password policy
    # -------------------------------------------------

    password_error = validate_password(password)

    if password_error:

        return jsonify({
            "message": password_error
        }), 400


    # -------------------------------------------------
    # Create the user
    # -------------------------------------------------

    new_user = User(
        name=name,
        email=email,
        password=generate_password_hash(password),
        role=role
    )

    db.session.add(new_user)
    db.session.commit()


    return jsonify({
        "message": "Account created successfully.",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "role": new_user.role
        }
    }), 201


# =================================================
# APPLICATION STARTUP
# =================================================

if __name__ == "__main__":

    with app.app_context():
        db.create_all()

    app.run(debug=True)