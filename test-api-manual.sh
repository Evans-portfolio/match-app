#!/bin/bash

# ============================================
# Match-Me Manual API Testing Helper
# ============================================
#
# Interactive script for manual API testing
# Provides easy commands to test individual endpoints
#
# Usage:
#   ./test-api-manual.sh
#
# This script will:
#   1. Login and get JWT token
#   2. Show menu of available tests
#   3. Execute selected tests with pretty-printed JSON
#   4. Allow copying curl commands for external tools

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m'

BASE_URL="http://localhost:3000"
TOKEN=""
USER_ID=""

# ============================================
# Helper Functions
# ============================================

print_header() {
    echo ""
    echo -e "${CYAN}╔════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║  $1"
    echo -e "${CYAN}╚════════════════════════════════════════════╝${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

print_command() {
    echo -e "${MAGENTA}Command:${NC}"
    echo -e "${BLUE}$1${NC}"
    echo ""
}

# ============================================
# Login Function
# ============================================

do_login() {
    print_header "Login"
    
    read -p "Email [joseph2@example.com]: " EMAIL
    EMAIL=${EMAIL:-joseph2@example.com}
    
    read -sp "Password [Password123]: " PASSWORD
    PASSWORD=${PASSWORD:-Password123}
    echo ""
    
    RESPONSE=$(curl -s -X POST "${BASE_URL}/api/auth/login" \
      -H "Content-Type: application/json" \
      -d "{\"email\":\"${EMAIL}\",\"password\":\"${PASSWORD}\"}")
    
    TOKEN=$(echo "$RESPONSE" | jq -r '.token // empty')
    
    if [ -n "$TOKEN" ]; then
        print_success "Login successful!"
        print_info "Token: ${TOKEN:0:30}..."
        
        # Get user ID
        ME=$(curl -s -X GET "${BASE_URL}/api/users/me" \
          -H "Authorization: Bearer ${TOKEN}")
        USER_ID=$(echo "$ME" | jq -r '.id')
        print_info "User ID: ${USER_ID}"
    else
        print_error "Login failed"
        echo "$RESPONSE" | jq '.'
        exit 1
    fi
}

# ============================================
# Test Functions
# ============================================

test_me() {
    print_header "GET /api/users/me"
    
    CMD="curl -X GET \"${BASE_URL}/api/users/me\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/me" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
}

test_me_profile() {
    print_header "GET /api/users/me/profile"
    
    CMD="curl -X GET \"${BASE_URL}/api/users/me/profile\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/me/profile" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
}

test_me_bio() {
    print_header "GET /api/users/me/bio"
    
    CMD="curl -X GET \"${BASE_URL}/api/users/me/bio\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/me/bio" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
}

test_recommendations() {
    print_header "GET /api/recommendations (Requirement #33)"
    
    read -p "Limit [10]: " LIMIT
    LIMIT=${LIMIT:-10}
    
    CMD="curl -X GET \"${BASE_URL}/api/recommendations?limit=${LIMIT}\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    print_info "Expected format: [{\"id\": \"...\"}, {\"id\": \"...\"}, ...]"
    echo ""
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/recommendations?limit=${LIMIT}" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
    
    COUNT=$(echo "$RESPONSE" | jq 'length')
    print_info "Received ${COUNT} recommendations"
}

test_connections() {
    print_header "GET /api/connections (Requirement #34)"
    
    CMD="curl -X GET \"${BASE_URL}/api/connections\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    print_info "Expected format: [{\"id\": \"...\"}, {\"id\": \"...\"}, ...]"
    echo ""
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/connections" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
    
    COUNT=$(echo "$RESPONSE" | jq 'length')
    print_info "Received ${COUNT} connections"
}

test_user_by_id() {
    print_header "GET /api/users/{id} (Requirement #35, #38, #12)"
    
    read -p "User ID:" TEST_USER_ID
    
    if [ -z "$TEST_USER_ID" ]; then
        print_error "User ID required"
        return
    fi
    
    CMD="curl -X GET \"${BASE_URL}/api/users/${TEST_USER_ID}\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    print_info "Expected: id, firstName, lastName, username, profilePictureUrl"
    print_info "Should NOT contain: email"
    echo ""
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/${TEST_USER_ID}" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
}

test_user_profile() {
    print_header "GET /api/users/{id}/profile (Requirement #36, #38, #12)"
    
    read -p "User ID:" TEST_USER_ID
    
    if [ -z "$TEST_USER_ID" ]; then
        print_error "User ID required"
        return
    fi
    
    CMD="curl -X GET \"${BASE_URL}/api/users/${TEST_USER_ID}/profile\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    print_info "Expected: id, aboutMe, username, firstName, lastName, etc."
    print_info "Should NOT contain: email"
    echo ""
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/${TEST_USER_ID}/profile" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
}

test_user_bio() {
    print_header "GET /api/users/{id}/bio (Requirement #37, #38, #12)"
    
    read -p "User ID:" TEST_USER_ID
    
    if [ -z "$TEST_USER_ID" ]; then
        print_error "User ID required"
        return
    fi
    
    CMD="curl -X GET \"${BASE_URL}/api/users/${TEST_USER_ID}/bio\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    print_info "Expected: id + 5+ biographical fields (interests, hobbies, music, food, travel)"
    print_info "Should NOT contain: email"
    echo ""
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/users/${TEST_USER_ID}/bio" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
}

test_locations() {
    print_header "GET /api/locations"
    
    CMD="curl -X GET \"${BASE_URL}/api/locations\""
    print_command "$CMD"
    
    RESPONSE=$(curl -s -X GET "${BASE_URL}/api/locations")
    
    echo "$RESPONSE" | jq '.'
    
    COUNT=$(echo "$RESPONSE" | jq 'length')
    print_info "Received ${COUNT} locations"
}

test_send_connection_request() {
    print_header "POST /api/connections/request/{userId}"
    
    read -p "Target User ID: " TARGET_ID
    
    if [ -z "$TARGET_ID" ]; then
        print_error "User ID required"
        return
    fi
    
    CMD="curl -X POST \"${BASE_URL}/api/connections/request/${TARGET_ID}\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    RESPONSE=$(curl -s -X POST "${BASE_URL}/api/connections/request/${TARGET_ID}" \
      -H "Authorization: Bearer ${TOKEN}")
    
    echo "$RESPONSE" | jq '.'
}

test_http_404() {
    print_header "Test HTTP 404 (Requirement #40)"
    
    echo "1) Non-existent user (99999)"
    echo "2) Unauthorized user (random UUID)"
    read -p "Choice [1]: " CHOICE
    CHOICE=${CHOICE:-1}
    
    if [ "$CHOICE" == "1" ]; then
        TEST_ID="99999"
    else
        TEST_ID=$(uuidgen)
    fi
    
    CMD="curl -i -X GET \"${BASE_URL}/api/users/${TEST_ID}\" -H \"Authorization: Bearer \${TOKEN}\""
    print_command "$CMD"
    
    print_info "Expected: HTTP 404 (not 403!) to prevent user enumeration"
    echo ""
    
    curl -i -X GET "${BASE_URL}/api/users/${TEST_ID}" \
      -H "Authorization: Bearer ${TOKEN}" 2>&1 | head -20
}

# ============================================
# Main Menu
# ============================================

show_menu() {
    echo ""
    echo -e "${CYAN}╔════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║   Manual API Testing - Select Test         ║${NC}"
    echo -e "${CYAN}╚════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${YELLOW}Authentication:${NC}"
    echo "  0) Re-login (change user)"
    echo ""
    echo -e "${YELLOW}/me Endpoints (Requirement #39):${NC}"
    echo "  1) GET /api/users/me (Req #39, #38)"
    echo "  2) GET /api/users/me/profile (Req #39, #38)"
    echo "  3) GET /api/users/me/bio (Req #39, #38)"
    echo ""
    echo -e "${YELLOW}IDs Only (Requirements #33-34):${NC}"
    echo "  4) GET /api/recommendations (Req #33)"
    echo "  5) GET /api/connections (Req #34)"
    echo ""
    echo -e "${YELLOW}User Data (Requirements #35-38, #12):${NC}"
    echo "  6) GET /api/users/{id} (Req #35, #38, #12 - no email)"
    echo "  7) GET /api/users/{id}/profile (Req #36, #38, #12 - no email)"
    echo "  8) GET /api/users/{id}/bio (Req #37, #38, #12 - no email)"
    echo ""
    echo -e "${YELLOW}HTTP Errors:${NC}"
    echo " 11) Test HTTP 404 (Req #40 - not 403!)"
    echo ""
    echo -e "${YELLOW}Other Endpoints:${NC}"
    echo "  9) GET /api/locations"
    echo " 10) POST /api/connections/request/{userId}"
    echo ""
    echo -e "${YELLOW}Special:${NC}"
    echo " 12) Run all /me tests (1-3)"
    echo " 13) Run all requirements tests (4-8, 11)"
    echo ""
    echo "  q) Quit"
    echo ""
}

# ============================================
# Main Loop
# ============================================

main() {
    clear
    echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║  Match-Me Manual API Testing Helper        ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
    
    # Check if server is running
    if ! curl -s "${BASE_URL}/health" > /dev/null 2>&1; then
        print_error "Server is not running at ${BASE_URL}"
        echo "Start it with: ./manage.sh start"
        exit 1
    fi
    
    # Check if jq is installed
    if ! command -v jq &> /dev/null; then
        print_error "jq is required but not installed"
        echo "Install it with: sudo apt install jq"
        exit 1
    fi
    
    # Login
    do_login
    
    # Main loop
    while true; do
        show_menu
        read -p "Select test: " CHOICE
        
        case $CHOICE in
            0) do_login ;;
            1) test_me ;;
            2) test_me_profile ;;
            3) test_me_bio ;;
            4) test_recommendations ;;
            5) test_connections ;;
            6) test_user_by_id ;;
            7) test_user_profile ;;
            8) test_user_bio ;;
            9) test_locations ;;
            10) test_send_connection_request ;;
            11) test_http_404 ;;
            12) test_me; test_me_profile; test_me_bio ;;
            13) test_recommendations; test_connections; test_user_by_id; test_user_profile; test_user_bio ;;
            q|Q) 
                echo ""
                print_success "Goodbye!"
                echo ""
                exit 0
                ;;
            *)
                print_error "Invalid choice"
                ;;
        esac
        
        echo ""
        read -p "Press Enter to continue..."
    done
}

# Run main
main
