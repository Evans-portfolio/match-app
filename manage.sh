#!/bin/bash

# ============================================
# Match-Me Project Management Script
# ============================================
# Usage: ./manage.sh [command]
# Commands: install, start, stop, restart, status, logs, studio, studio-stop, reset-db

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Project paths
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_DIR/backend"
FRONTEND_DIR="$PROJECT_DIR/frontend"
TMP_DIR="$PROJECT_DIR/tmp"
BACKEND_LOG="$TMP_DIR/backend.log"
FRONTEND_LOG="$TMP_DIR/frontend.log"

# Create tmp directory if it doesn't exist
mkdir -p "$TMP_DIR"

# ============================================
# Helper Functions
# ============================================

print_header() {
    echo -e "${CYAN}╔════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║${NC}  $1"
    echo -e "${CYAN}╔════════════════════════════════════════════╗${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_step() {
    echo -e "${PURPLE}▶ $1${NC}"
}

# ============================================
# Environment Checks
# ============================================

check_environment() {
    print_step "Checking environment..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed!"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_warning "Node.js version is $NODE_VERSION. Recommended: 24.x"
    else
        print_success "Node.js $(node -v) detected"
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed!"
        exit 1
    fi
    print_success "npm $(npm -v) detected"
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed!"
        exit 1
    fi
    
    if ! docker ps &> /dev/null 2>&1; then
        print_error "Docker is installed but not running. Start Docker Desktop."
        exit 1
    fi
    print_success "Docker is running"
    
    # Check if .env exists
    if [ ! -f "$PROJECT_DIR/.env" ]; then
        print_warning ".env file not found!"
        print_info "Creating .env from .env.example..."
        if [ -f "$PROJECT_DIR/.env.example" ]; then
            cp "$PROJECT_DIR/.env.example" "$PROJECT_DIR/.env"
            print_success ".env created from template"
        else
            print_error ".env.example not found!"
            exit 1
        fi
    fi
}

# Setup environment files with proper configuration
setup_env_files() {
    print_step "Setting up environment files..."
    
    # Ensure root .env exists
    if [ ! -f "$PROJECT_DIR/.env" ]; then
        if [ -f "$PROJECT_DIR/.env.example" ]; then
            cp "$PROJECT_DIR/.env.example" "$PROJECT_DIR/.env"
            print_success "Created root .env from template"
        else
            print_error "Root .env.example not found!"
            exit 1
        fi
    else
        print_success "Root .env exists"
    fi
    
    # Setup backend/.env for Prisma CLI
    if [ ! -f "$BACKEND_DIR/.env" ]; then
        print_step "Creating backend/.env for Prisma CLI..."
        
        # Extract DATABASE_URL from root .env
        if [ -f "$PROJECT_DIR/.env" ]; then
            DATABASE_URL=$(grep "^DATABASE_URL=" "$PROJECT_DIR/.env" | cut -d'=' -f2- | tr -d '"')
            
            if [ -z "$DATABASE_URL" ]; then
                print_error "DATABASE_URL not found in root .env!"
                exit 1
            fi
            
            # Create backend/.env with DATABASE_URL
            cat > "$BACKEND_DIR/.env" << EOF
# ==============================================
# BACKEND .ENV FOR PRISMA CLI ONLY
# ==============================================
# This file is ONLY for Prisma CLI tools (migrate, generate, studio)
# The backend application loads configuration from ../env

# Application code reads from root .env via:
#   dotenv.config({ path: path.resolve(__dirname, '../../../.env') })

DATABASE_URL=$DATABASE_URL
EOF
            print_success "Created backend/.env with DATABASE_URL"
        else
            print_error "Root .env not found!"
            exit 1
        fi
    else
        # Verify DATABASE_URL exists in backend/.env
        if ! grep -q "^DATABASE_URL=" "$BACKEND_DIR/.env" 2>/dev/null; then
            print_warning "DATABASE_URL missing in backend/.env, updating..."
            DATABASE_URL=$(grep "^DATABASE_URL=" "$PROJECT_DIR/.env" | cut -d'=' -f2- | tr -d '"')
            echo "" >> "$BACKEND_DIR/.env"
            echo "DATABASE_URL=$DATABASE_URL" >> "$BACKEND_DIR/.env"
            print_success "Added DATABASE_URL to backend/.env"
        else
            print_success "Backend .env exists with DATABASE_URL"
        fi
    fi
}

check_ports() {
    print_step "Checking if ports are available..."
    
    # Read ports from .env
    POSTGRES_PORT=$(grep "^POSTGRES_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    POSTGRES_PORT=${POSTGRES_PORT:-5432}
    
    BACKEND_PORT=$(grep "^BACKEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    BACKEND_PORT=${BACKEND_PORT:-3000}
    
    VITE_PORT=$(grep "^FRONTEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    VITE_PORT=${VITE_PORT:-5173}
    
    # Check PostgreSQL port
    if lsof -Pi :$POSTGRES_PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
        if ! docker ps | grep -q matchme_postgres; then
            print_warning "Port $POSTGRES_PORT is in use (not by our PostgreSQL)"
        fi
    fi
    
    # Check Backend port
    if lsof -Pi :$BACKEND_PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
        print_warning "Port $BACKEND_PORT is already in use"
    fi
    
    # Check Frontend port
    if lsof -Pi :$VITE_PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
        print_warning "Port $VITE_PORT is already in use"
    fi
}

# ============================================
# Install Command
# ============================================

install_dependencies() {
    print_header "Installing Match-Me Dependencies"
    
    check_environment
    setup_env_files
    
    # Install backend dependencies
    print_step "Installing Backend dependencies..."
    cd "$BACKEND_DIR"
    
    npm install
    print_success "Backend dependencies installed"
    
    # Generate Prisma Client with explicit environment
    print_step "Generating Prisma Client..."
    
    # Export DATABASE_URL for Prisma
    export $(grep "^DATABASE_URL=" "$BACKEND_DIR/.env" | xargs)
    
    if npx prisma generate 2>&1 | tee /tmp/prisma-gen.log; then
        print_success "Prisma Client generated"
    else
        print_error "Prisma Client generation failed"
        print_info "Trying alternative method..."
        
        # Try with direct dotenv
        if command -v dotenv &> /dev/null; then
            dotenv -e "$BACKEND_DIR/.env" -- npx prisma generate
        else
            # Manual environment setup
            set -a
            source "$BACKEND_DIR/.env"
            set +a
            npx prisma generate
        fi
        
        if [ $? -eq 0 ]; then
            print_success "Prisma Client generated (alternative method)"
        else
            print_error "Failed to generate Prisma Client. Check logs above."
            cat /tmp/prisma-gen.log
            exit 1
        fi
    fi
    
    # Install frontend dependencies
    print_step "Installing Frontend dependencies..."
    cd "$FRONTEND_DIR"
    npm install
    print_success "Frontend dependencies installed"
    
    cd "$PROJECT_DIR"
    
    echo ""
    print_success "All dependencies installed successfully!"
    print_info "Next step: ./manage.sh start"
}

# ============================================
# Database Functions
# ============================================

wait_for_postgres() {
    for i in {1..30}; do
        if docker exec matchme_postgres pg_isready -U matchme > /dev/null 2>&1; then
            return 0
        fi
        sleep 1
    done
    return 1
}

start_database() {
    print_step "Starting PostgreSQL..."
    
    if docker ps | grep -q matchme_postgres; then
        print_info "PostgreSQL is already running"
        return
    fi
    
    cd "$PROJECT_DIR"
    docker-compose up -d
    
    # Wait for PostgreSQL to be ready
    print_step "Waiting for PostgreSQL to be ready..."
    sleep 3
    
    # Try to connect
    for i in {1..10}; do
        if docker exec matchme_postgres pg_isready -U matchme > /dev/null 2>&1; then
            print_success "PostgreSQL is ready"
            return
        fi
        sleep 1
    done
    
    print_warning "PostgreSQL may not be fully ready yet"
}

setup_database() {
    print_step "Setting up database..."
    
    cd "$BACKEND_DIR"
    
    # Export environment variables for Prisma
    export $(grep "^DATABASE_URL=" "$BACKEND_DIR/.env" | xargs)
    
    # Run migrations
    print_step "Running Prisma migrations..."
    if npx prisma migrate deploy 2>/dev/null; then
        print_success "Database migrations applied (deploy)"
    else
        print_info "Running development migrations..."
        npx prisma migrate dev --name init
        print_success "Database migrations applied (dev)"
    fi
    
    # Check if database has data
    print_step "Checking database data..."
    USER_COUNT=$(docker exec matchme_postgres psql -U matchme -d matchme_db -t -c "SELECT COUNT(*) FROM users;" 2>/dev/null | xargs || echo "0")
    
    # Ensure USER_COUNT is a number
    if [ -z "$USER_COUNT" ] || ! [[ "$USER_COUNT" =~ ^[0-9]+$ ]]; then
        USER_COUNT=0
    fi
    
    if [ "$USER_COUNT" -eq 0 ]; then
        print_info "Database is empty. Running seed..."
        npx ts-node prisma/seed.ts
        print_success "Database seeded with 121 test users"
    else
        print_info "Database already has $USER_COUNT users. Skipping seed."
    fi
    
    cd "$PROJECT_DIR"
}

setup_database_no_seed() {
    print_step "Setting up database (no seed)..."
    
    cd "$BACKEND_DIR"
    
    # Export environment variables for Prisma
    export $(grep "^DATABASE_URL=" "$BACKEND_DIR/.env" | xargs)
    
    # Run migrations
    print_step "Running Prisma migrations..."
    if npx prisma migrate deploy 2>/dev/null; then
        print_success "Database migrations applied (deploy)"
    else
        print_info "Running development migrations..."
        npx prisma migrate dev --name init
        print_success "Database migrations applied (dev)"
    fi
    
    print_info "Database ready (empty - no seed data)"
    print_warning "Use UI to register users manually for testing"
    
    cd "$PROJECT_DIR"
}

# ============================================
# Start Command
# ============================================

start_services() {
    # Parse flags
    local ENV_MODE="development"
    local SKIP_SEED=false
    
    # Check for flags
    for arg in "$@"; do
        case $arg in
            --prod|--production)
                ENV_MODE="production"
                export NODE_ENV="production"
                ;;
            --no-seed)
                SKIP_SEED=true
                ;;
        esac
    done
    
    # Print mode info
    if [ "$ENV_MODE" = "production" ]; then
        print_info "Starting in PRODUCTION mode (rate limiting enabled)"
    else
        export NODE_ENV="development"
        print_info "Starting in DEVELOPMENT mode (rate limiting disabled)"
    fi
    
    if [ "$SKIP_SEED" = true ]; then
        print_info "Skipping seed (empty database)"
    fi
    
    print_header "Starting Match-Me Application"
    
    check_environment
    check_ports
    
    # 1. Start PostgreSQL
    start_database
    
    # 2. Setup database (migrations + seed)
    if [ "$SKIP_SEED" = true ]; then
        setup_database_no_seed
    else
        setup_database
    fi
    
    # 3. Start Backend
    print_step "Starting Backend..."
    cd "$BACKEND_DIR"
    
    # Clear old log
    > "$BACKEND_LOG"
    
    nohup npm run dev >> "$BACKEND_LOG" 2>&1 &
    BACKEND_PID=$!
    echo "$BACKEND_PID" > "$TMP_DIR/backend.pid"
    
    # Wait for backend to be ready
    print_step "Waiting for Backend to start..."
    BACKEND_PORT=$(grep "^BACKEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    BACKEND_PORT=${BACKEND_PORT:-3000}
    for i in {1..30}; do
        if curl -s http://localhost:$BACKEND_PORT/health > /dev/null 2>&1; then
            print_success "Backend is running (PID: $BACKEND_PID)"
            break
        fi
        sleep 1
    done
    
    cd "$PROJECT_DIR"
    
    # 4. Start Frontend
    print_step "Starting Frontend..."
    cd "$FRONTEND_DIR"
    
    # Clear old log
    > "$FRONTEND_LOG"
    
    nohup npm run dev >> "$FRONTEND_LOG" 2>&1 &
    FRONTEND_PID=$!
    echo "$FRONTEND_PID" > "$TMP_DIR/frontend.pid"
    
    print_step "Waiting for Frontend to start..."
    sleep 5
    print_success "Frontend is running (PID: $FRONTEND_PID)"
    
    cd "$PROJECT_DIR"
    
    # Print status
    echo ""
    print_header "Match-Me is Running!"
    echo ""
    POSTGRES_PORT=$(grep "^POSTGRES_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    POSTGRES_PORT=${POSTGRES_PORT:-5432}
    BACKEND_PORT=$(grep "^BACKEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    BACKEND_PORT=${BACKEND_PORT:-3000}
    VITE_PORT=$(grep "^FRONTEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    VITE_PORT=${VITE_PORT:-5173}
    print_success "PostgreSQL:  http://localhost:$POSTGRES_PORT (matchme_db)"
    print_success "Backend API: http://localhost:$BACKEND_PORT"
    print_success "Frontend:    http://localhost:$VITE_PORT"
    echo ""
    if [ "$SKIP_SEED" = false ]; then
        print_info "Test users: joseph2@example.com / Password123"
    else
        print_info "Empty database - register users via UI"
    fi
    echo ""
    print_info "View logs: ./manage.sh logs"
    print_info "Stop all:  ./manage.sh stop"
}

# ============================================
# Stop Command
# ============================================

stop_services() {
    print_header "Stopping Match-Me Application"
    
    # Stop Frontend
    if [ -f "$TMP_DIR/frontend.pid" ]; then
        FRONTEND_PID=$(cat "$TMP_DIR/frontend.pid")
        if ps -p "$FRONTEND_PID" > /dev/null 2>&1; then
            print_step "Stopping Frontend (PID: $FRONTEND_PID)..."
            
            # Kill the entire process tree (cross-platform)
            # First, try to kill children gracefully
            if command -v pgrep &> /dev/null; then
                # Get all child PIDs
                CHILD_PIDS=$(pgrep -P "$FRONTEND_PID" 2>/dev/null)
                if [ ! -z "$CHILD_PIDS" ]; then
                    echo "$CHILD_PIDS" | xargs kill 2>/dev/null || true
                fi
            fi
            
            # Wait a moment
            sleep 0.5
            
            # Kill parent process
            kill "$FRONTEND_PID" 2>/dev/null || true
            
            # Wait and force kill if still running
            sleep 1
            if ps -p "$FRONTEND_PID" > /dev/null 2>&1; then
                kill -9 "$FRONTEND_PID" 2>/dev/null || true
                # Force kill children too
                if [ ! -z "$CHILD_PIDS" ]; then
                    echo "$CHILD_PIDS" | xargs kill -9 2>/dev/null || true
                fi
            fi
            
            print_success "Frontend stopped"
        fi
        rm -f "$TMP_DIR/frontend.pid"
    fi
    
    # Fallback: kill all vite processes
    pkill -9 -f 'vite' 2>/dev/null || true
    # Kill any remaining node processes on frontend port (if lsof is available)
    if command -v lsof &> /dev/null; then
        # Read FRONTEND_PORT from .env, default to 5173
        VITE_PORT=$(grep "^FRONTEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
        VITE_PORT=${VITE_PORT:-5173}
        lsof -ti:$VITE_PORT 2>/dev/null | xargs kill -9 2>/dev/null || true
    fi
    
    # Stop Backend
    if [ -f "$TMP_DIR/backend.pid" ]; then
        BACKEND_PID=$(cat "$TMP_DIR/backend.pid")
        if ps -p "$BACKEND_PID" > /dev/null 2>&1; then
            print_step "Stopping Backend (PID: $BACKEND_PID)..."
            
            # Kill the entire process tree (cross-platform)
            # First, try to kill children gracefully
            if command -v pgrep &> /dev/null; then
                # Get all child PIDs
                CHILD_PIDS=$(pgrep -P "$BACKEND_PID" 2>/dev/null)
                if [ ! -z "$CHILD_PIDS" ]; then
                    echo "$CHILD_PIDS" | xargs kill 2>/dev/null || true
                fi
            fi
            
            # Wait a moment
            sleep 0.5
            
            # Kill parent process
            kill "$BACKEND_PID" 2>/dev/null || true
            
            # Wait and force kill if still running
            sleep 1
            if ps -p "$BACKEND_PID" > /dev/null 2>&1; then
                kill -9 "$BACKEND_PID" 2>/dev/null || true
                # Force kill children too
                if [ ! -z "$CHILD_PIDS" ]; then
                    echo "$CHILD_PIDS" | xargs kill -9 2>/dev/null || true
                fi
            fi
            
            print_success "Backend stopped"
        fi
        rm -f "$TMP_DIR/backend.pid"
    fi
    
    # Fallback: kill all nodemon and ts-node processes related to backend
    # Kill nodemon processes
    pkill -9 -f 'nodemon.*backend' 2>/dev/null || true
    # Kill ts-node processes for backend server
    pkill -9 -f 'ts-node.*server.ts' 2>/dev/null || true
    # Kill any remaining node processes on backend port (if lsof is available)
    if command -v lsof &> /dev/null; then
        # Read BACKEND_PORT from .env, default to 3000
        BACKEND_PORT=$(grep "^BACKEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
        BACKEND_PORT=${BACKEND_PORT:-3000}
        lsof -ti:$BACKEND_PORT 2>/dev/null | xargs kill -9 2>/dev/null || true
    fi
    
    # Optionally stop PostgreSQL
    read -p "$(echo -e ${YELLOW}Stop PostgreSQL container? [y/N]:${NC} )" -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_step "Stopping PostgreSQL..."
        docker-compose down
        print_success "PostgreSQL stopped"
    fi
    
    print_success "All services stopped"
}

# ============================================
# Status Command
# ============================================

show_status() {
    print_header "Match-Me Status"
    
    # Read ports from .env
    BACKEND_PORT=$(grep "^BACKEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    BACKEND_PORT=${BACKEND_PORT:-3000}
    VITE_PORT=$(grep "^FRONTEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    VITE_PORT=${VITE_PORT:-5173}
    
    echo -e "${CYAN}PostgreSQL:${NC}"
    if docker ps | grep -q matchme_postgres; then
        UPTIME=$(docker ps --filter name=matchme_postgres --format "{{.Status}}")
        print_success "Running ($UPTIME)"
    else
        print_error "Not running"
    fi
    
    echo ""
    echo -e "${CYAN}Backend:${NC}"
    if curl -s http://localhost:$BACKEND_PORT/health > /dev/null 2>&1; then
        if [ -f "$TMP_DIR/backend.pid" ]; then
            PID=$(cat "$TMP_DIR/backend.pid")
            print_success "Running (PID: $PID, http://localhost:$BACKEND_PORT)"
        else
            print_success "Running (http://localhost:$BACKEND_PORT)"
        fi
    else
        print_error "Not running"
    fi
    
    echo ""
    echo -e "${CYAN}Frontend:${NC}"
    if lsof -Pi :$VITE_PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
        if [ -f "$TMP_DIR/frontend.pid" ]; then
            PID=$(cat "$TMP_DIR/frontend.pid")
            print_success "Running (PID: $PID, http://localhost:$VITE_PORT)"
        else
            print_success "Running (http://localhost:$VITE_PORT)"
        fi
    else
        print_error "Not running"
    fi
}

# ============================================
# Logs Command
# ============================================

show_logs() {
    print_header "Match-Me Logs"
    
    echo -e "${YELLOW}Select logs to view:${NC}"
    echo "1) Backend"
    echo "2) Frontend"
    echo "3) Both (follow)"
    read -p "Choice [1-3]: " choice
    
    case $choice in
        1)
            if [ -f "$BACKEND_LOG" ]; then
                tail -f "$BACKEND_LOG"
            else
                print_error "Backend log not found"
            fi
            ;;
        2)
            if [ -f "$FRONTEND_LOG" ]; then
                tail -f "$FRONTEND_LOG"
            else
                print_error "Frontend log not found"
            fi
            ;;
        3)
            if command -v multitail &> /dev/null; then
                multitail "$BACKEND_LOG" "$FRONTEND_LOG"
            else
                print_warning "multitail not installed. Showing backend log..."
                print_info "Install multitail: sudo apt install multitail"
                tail -f "$BACKEND_LOG"
            fi
            ;;
        *)
            print_error "Invalid choice"
            ;;
    esac
}

# ============================================
# Reset Database Command
# ============================================

reset_database() {
    print_header "Reset Database"
    
    print_warning "This will DELETE ALL DATA in the database!"
    read -p "$(echo -e ${RED}Are you sure? [y/N]:${NC} )" -n 1 -r
    echo
    
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Cancelled"
        return
    fi
    
    # Check if PostgreSQL is running, start if not
    if ! docker ps | grep -q matchme_postgres; then
        print_info "PostgreSQL is not running. Starting..."
        cd "$PROJECT_DIR"
        docker-compose up -d
        print_step "Waiting for PostgreSQL to be ready..."
        wait_for_postgres
        print_success "PostgreSQL is ready"
    fi
    
    cd "$BACKEND_DIR"
    
    # Export DATABASE_URL
    export $(grep "^DATABASE_URL=" "$BACKEND_DIR/.env" | xargs)
    
    print_step "Resetting database..."
    npx prisma migrate reset --force
    
    print_step "Running seed..."
    npx ts-node prisma/seed.ts
    
    print_success "Database reset complete with 121 test users"
    
    cd "$PROJECT_DIR"
}

reset_database_empty() {
    print_header "Reset Database (Empty)"
    
    print_warning "This will DELETE ALL DATA and create an empty database!"
    read -p "$(echo -e ${RED}Are you sure? [y/N]:${NC} )" -n 1 -r
    echo
    
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_info "Cancelled"
        return
    fi
    
    # Check if PostgreSQL is running, start if not
    if ! docker ps | grep -q matchme_postgres; then
        print_info "PostgreSQL is not running. Starting..."
        cd "$PROJECT_DIR"
        docker-compose up -d
        print_step "Waiting for PostgreSQL to be ready..."
        wait_for_postgres
        print_success "PostgreSQL is ready"
    fi
    
    cd "$BACKEND_DIR"
    
    # Export DATABASE_URL
    export $(grep "^DATABASE_URL=" "$BACKEND_DIR/.env" | xargs)
    
    print_step "Resetting database (without user seed)..."
    npx prisma migrate reset --force --skip-seed
    
    print_step "Seeding base data (locations)..."
    npx ts-node prisma/seed-base.ts
    
    print_success "Database reset complete with base data (no users)"
    print_info "You can now manually create test users through the UI"
    
    cd "$PROJECT_DIR"
}

# ============================================
# Prisma Studio Command
# ============================================

start_studio() {
    print_header "Starting Prisma Studio"
    
    # Check if PostgreSQL is running
    if ! docker ps | grep -q matchme_postgres; then
        print_error "PostgreSQL is not running!"
        print_info "Start it first: ./manage.sh start"
        exit 1
    fi
    
    # Check if already running (Prisma Studio uses fixed port 5555)
    if lsof -Pi :5555 -sTCP:LISTEN -t >/dev/null 2>&1; then
        print_warning "Prisma Studio is already running on port 5555"
        print_info "Open: http://localhost:5555"
        return
    fi
    
    cd "$BACKEND_DIR"
    
    # Export DATABASE_URL
    export $(grep "^DATABASE_URL=" "$BACKEND_DIR/.env" | xargs)
    
    print_step "Launching Prisma Studio..."
    print_info "Prisma Studio will open at http://localhost:5555"
    print_warning "Press Ctrl+C to stop Prisma Studio"
    echo ""
    
    # Run in foreground so user can stop with Ctrl+C
    npx prisma studio
}

stop_studio() {
    print_header "Stopping Prisma Studio"
    
    # Check if Prisma Studio is running on port 5555
    if ! lsof -Pi :5555 -sTCP:LISTEN -t >/dev/null 2>&1; then
        print_info "Prisma Studio is not running"
        return
    fi
    
    print_step "Stopping Prisma Studio..."
    
    # Kill process on port 5555
    if pkill -f "prisma studio" 2>/dev/null; then
        print_success "Prisma Studio stopped"
    else
        # Alternative: kill by port
        PID=$(lsof -Pi :5555 -sTCP:LISTEN -t)
        if [ ! -z "$PID" ]; then
            kill "$PID" 2>/dev/null
            print_success "Prisma Studio stopped (PID: $PID)"
        else
            print_warning "Could not stop Prisma Studio"
        fi
    fi
}

# ============================================
# Help / Usage
# ============================================

show_help() {
    echo -e "${CYAN}╔════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║     Match-Me Project Management Script     ║${NC}"
    echo -e "${CYAN}╚════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${YELLOW}Usage:${NC}"
    echo "  ./manage.sh [command] [options]"
    echo ""
    echo -e "${YELLOW}Commands:${NC}"
    echo -e "  ${GREEN}install${NC}         Install all dependencies (backend + frontend)"
    echo -e "  ${GREEN}start${NC}           Start all services (development mode, with 120 test users)"
    echo -e "  ${GREEN}start --prod${NC}    Start in production mode (rate limiting enabled)"
    echo -e "  ${GREEN}start --no-seed${NC} Start with empty database (no test users)"
    echo -e "  ${GREEN}stop${NC}            Stop all services"
    echo -e "  ${GREEN}restart${NC}         Restart all services (development mode)"
    echo -e "  ${GREEN}restart --prod${NC}  Restart in production mode"
    echo -e "  ${GREEN}status${NC}          Show status of all services"
    echo -e "  ${GREEN}logs${NC}            View application logs"
    echo -e "  ${GREEN}studio${NC}          Start Prisma Studio (database GUI)"
    echo -e "  ${GREEN}studio-stop${NC}     Stop Prisma Studio"
    echo -e "  ${GREEN}reset-db${NC}        Reset database with 120 test users (WARNING: deletes all data)"
    echo -e "  ${GREEN}reset-db-empty${NC}  Reset database with base data only (no test users)"
    echo -e "  ${GREEN}help${NC}            Show this help message"
    echo ""
    echo -e "${YELLOW}Examples:${NC}"
    echo "  ./manage.sh install              # First time setup"
    echo "  ./manage.sh start                # Start with 120 test users"
    echo "  ./manage.sh start --no-seed      # Start with empty database"
    echo "  ./manage.sh reset-db             # Reset database with test users"
    echo "  ./manage.sh reset-db-empty       # Reset database without test users"
    echo "  ./manage.sh start --prod    # Start in production mode (with rate limits)"
    echo "  ./manage.sh restart --prod  # Restart in production mode"
    echo "  ./manage.sh studio          # Open database GUI"
    echo "  ./manage.sh logs            # View logs"
    echo "  ./manage.sh stop            # Stop everything"
    echo ""
    echo -e "${YELLOW}Environment Modes:${NC}"
    echo "  ${CYAN}Development${NC} (default): Rate limiting disabled, debug logging"
    echo "  ${CYAN}Production${NC}  (--prod):  Rate limiting enabled, optimized settings"
    echo ""
    echo -e "${YELLOW}URLs (from .env):${NC}"
    BACKEND_PORT=$(grep "^BACKEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    BACKEND_PORT=${BACKEND_PORT:-3000}
    VITE_PORT=$(grep "^FRONTEND_PORT=" "$PROJECT_DIR/.env" 2>/dev/null | cut -d'=' -f2 | tr -d '"' | xargs)
    VITE_PORT=${VITE_PORT:-5173}
    echo "  Frontend:      http://localhost:$VITE_PORT"
    echo "  Backend API:   http://localhost:$BACKEND_PORT"
    echo "  Health:        http://localhost:$BACKEND_PORT/health"
    echo "  Prisma Studio: http://localhost:5555 (./manage.sh studio)"
    echo ""
    echo -e "${YELLOW}Test Users:${NC}"
    echo "  Email:    joseph2@example.com"
    echo "  Password: Password123"
    echo ""
}

# ============================================
# Main Script
# ============================================

# Auto-fix permissions if needed
if [ ! -x "$0" ]; then
    print_info "Making script executable..."
    chmod +x "$0"
    print_success "Script is now executable"
    echo ""
fi

# Parse command
COMMAND="${1:-help}"

case $COMMAND in
    install)
        install_dependencies
        ;;
    start)
        start_services "$@"
        ;;
    stop)
        stop_services
        ;;
    restart)
        stop_services
        start_services "$@"
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs
        ;;
    studio)
        start_studio
        ;;
    studio-stop)
        stop_studio
        ;;
    reset-db)
        reset_database
        ;;
    reset-db-empty)
        reset_database_empty
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_error "Unknown command: $COMMAND"
        echo ""
        show_help
        exit 1
        ;;
esac
