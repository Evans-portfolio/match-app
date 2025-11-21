# API Testing Guide for Match-Me

This guide provides comprehensive instructions for testing the Match-Me API endpoints, specifically covering requirements #33-40 from the project specification.

## 📝 Requirements Overview

| # | Requirement | Endpoint | Expected Behavior |
|---|-------------|----------|-------------------|
| **#33** | Recommendations return IDs only | `GET /api/recommendations` | Returns `Array<{id: string}>` - no user details |
| **#34** | Connections return IDs only | `GET /api/connections` | Returns `Array<{id: string}>` - no user details |
| **#35** | User endpoint returns name + picture | `GET /api/users/{id}` | Returns id, firstName, lastName, username, profilePictureUrl |
| **#36** | User profile endpoint | `GET /api/users/{id}/profile` | Returns profile info including "aboutMe" |
| **#37** | User bio endpoint | `GET /api/users/{id}/bio` | Returns 5+ biographical fields (interests, hobbies, music, food, travel) |
| **#38** | All user responses include ID | All `/api/users/*` endpoints | Every response must contain `id` field |
| **#39** | /me shortcuts work | `GET /api/users/me/*` | `/me` returns same data as `/users/{currentUserId}` |
| **#40** | HTTP 404 for not found | `GET /api/users/{id}` | Returns 404 (not 403) for unauthorized/non-existent users |
| **#12** | Email privacy | All `/api/users/{id}/*` | Email NEVER exposed in other users' data |

**Key Design Pattern:**
1. Get IDs from `/recommendations` or `/connections` → `[{id: "123"}, {id: "456"}]`
2. Fetch basic info from `/users/{id}` → name + picture
3. Fetch details from `/users/{id}/profile` and `/users/{id}/bio` → full profile

## 📋 Available Testing Methods

### 1. **Interactive Menu Script** (⭐ Recommended - Works Everywhere)
- File: `test-api-manual.sh`
- Requires: `curl`, `jq`
- **No IDE needed** - works in any terminal

**What are curl and jq?**
- **curl** - Command-line tool for sending HTTP requests (pre-installed on most systems)
  - Windows: Download from https://curl.se/windows/
- **jq** - JSON formatting and filtering tool (makes API responses readable)
  - Linux: `sudo apt install jq` or `sudo yum install jq`
  - macOS: `brew install jq`
  - Windows: Download from https://jqlang.github.io/jq/download/

### 2. **Automated Test Script** (Quick Validation)
- File: `test-api.sh`
- Requires: `curl`, `jq`
- **No IDE needed** - automated verification

### 3. **HTTP Files for IDEs** (Visual Testing)
- File: `api-examples.http`
- Works with:
  - **VS Code** - [REST Client extension](https://marketplace.visualstudio.com/items?itemName=humao.rest-client)
  - **IntelliJ IDEA / WebStorm** - Built-in HTTP Client
  - **Postman** - Import as collection
  - **Any IDE** - Just copy-paste curl commands from the file

### 4. **Manual curl Commands** (Universal)
- Direct command-line testing
- Copy commands from scripts or documentation
- Works on any system with curl

---

## 🚀 Quick Start

### Option 1: Interactive Menu (⭐ Best for Manual Testing)

**Works on any system - No IDE required!**

1. **Start the application**
   ```bash
   ./manage.sh start
   ```

2. **Run interactive test menu**
   ```bash
   ./test-api-manual.sh
   ```

3. **Select tests from menu:**
   - Login with test user (or your own credentials)
   - Choose endpoint to test (1-13)
   - See curl command + JSON response
   - Copy commands for Postman/other tools

**Features:**
- ✅ Interactive menu - test one endpoint at a time
- ✅ Shows curl commands - copy to any tool
- ✅ Pretty JSON output with jq
- ✅ Test specific users by ID
- ✅ No IDE required

### Option 2: Automated Testing (Quick Validation)

1. **Start the application**
   ```bash
   ./manage.sh start
   ```

2. **Run automated tests**
   ```bash
   ./test-api.sh
   ```

   Or with custom credentials:
   ```bash
   ./test-api.sh email@example.com Password123
   ```

3. **Interactive mode (step-by-step with pauses):**
   ```bash
   ./test-api.sh email@example.com Password123 true
   ```

4. **View results:**
   - Green ✓ = Test passed
   - Red ✗ = Test failed
   - Summary at the end

### Option 3: HTTP Files in Your IDE

#### For VS Code:
1. **Install REST Client extension**
   ```
   ext install humao.rest-client
   ```

2. **Open `api-examples.http` in VS Code**
   - File is in the root of the project: `/home/user/Code/ts-sprint/Gitea/match-me/api-examples.http`
   - Just double-click the file in VS Code Explorer

3. **Login to get JWT token:**
   - Scroll to the top of the file
   - Find this request:
   ```http
   ### Login (get JWT token)
   POST http://localhost:3000/api/auth/login
   Content-Type: application/json

   {
     "email": "joseph2@example.com",
     "password": "Password123"
   }
   ```
   - Click **"Send Request"** link that appears above the request
   - Response will open in a new panel on the right
   - **Copy the token value** from the response (without quotes)

4. **Update the token variable:**
   - Go to the top of the file (line 2-3)
   - Replace `YOUR_JWT_TOKEN_HERE` with your actual token:
   ```http
   @baseUrl = http://localhost:3000
   @token = eyJhbGciOiJIUzI1NiIsInR5cCI6Ik...  # ← paste your token here
   ```

5. **Test any endpoint:**
   - Find any request in the file (e.g., "Get my profile")
   - Click **"Send Request"** above it
   - View the response in the right panel
   - Response is automatically formatted with syntax highlighting

**Example - Test Requirement #33 (Recommendations):**
   - Find this request in `api-examples.http`:
   ```http
   ### Get recommendations (Requirement #33)
   GET {{baseUrl}}/api/recommendations?limit=10
   Authorization: Bearer {{token}}
   ```
   - Click **"Send Request"**
   - Verify response format: `[{"id": "..."}, {"id": "..."}]`

**Tips:**
   - `###` separates different requests
   - Variables use `{{variableName}}` syntax
   - Responses stay open - you can compare multiple responses
   - Use `Ctrl+Alt+E` (or `Cmd+Alt+E` on Mac) to send request under cursor

#### For IntelliJ IDEA / WebStorm:
1. **Open `api-examples.http`** (built-in support, no extension needed)

2. **Update token variable:**
   - Execute login request (click ▶ next to the request)
   - Copy token from response
   - Update `@token` variable

3. **Execute requests:**
   - Click ▶ icon next to any request
   - View response in Run panel

#### For Postman:
1. **Import collection:**
   - Open Postman
   - Import → Raw text
   - Copy content from `api-examples.http`
   - Or manually create requests using curl commands from `test-api-manual.sh`

2. **Set environment variable:**
   - Create environment
   - Add `token` variable
   - Paste JWT token value

3. **Execute requests**

### Option 4: Manual curl Commands

All scripts show curl commands that you can copy and run manually:

```bash
# Example: Get recommendations
TOKEN="your-jwt-token-here"
curl -X GET "http://localhost:3000/api/recommendations?limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

---

## 🔍 API Requirements Testing

### Requirement #33: `/recommendations` returns IDs only

**Expected Response:**
```json
[
  { "id": 5 },
  { "id": 12 },
  { "id": 8 }
]
```

**Test with REST Client:**
```http
GET http://localhost:3000/api/recommendations?limit=10
Authorization: Bearer YOUR_TOKEN
```

**Test with curl:**
```bash
curl -X GET "http://localhost:3000/api/recommendations?limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Verification:**
- ✅ Response contains array of objects
- ✅ Each object has ONLY `id` field
- ✅ Maximum 10 recommendations returned
- ❌ Should NOT contain: name, email, interests, etc.

---

### Requirement #34: `/connections` returns IDs only

**Expected Response:**
```json
[
  { "id": 3 },
  { "id": 7 },
  { "id": 15 }
]
```

**Test with REST Client:**
```http
GET http://localhost:3000/api/connections
Authorization: Bearer YOUR_TOKEN
```

**Test with curl:**
```bash
curl -X GET "http://localhost:3000/api/connections" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Verification:**
- ✅ Response contains array of objects
- ✅ Each object has ONLY `id` field
- ❌ Should NOT contain: name, email, profile data, etc.

---

### Requirement #35: `/users/{id}` returns name and picture

**Expected Response:**
```json
{
  "id": 5,
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "profilePictureUrl": "/uploads/user-5-1234567890.jpg"
}
```

**Test with REST Client:**
```http
GET http://localhost:3000/api/users/5
Authorization: Bearer YOUR_TOKEN
```

**Verification:**
- ✅ Contains `id` field
- ✅ Contains name fields (firstName, lastName, username)
- ✅ Contains `profilePictureUrl` (or null if no picture)
- ❌ Should NOT contain: email, password, private data

---

### Requirement #36: `/users/{id}/profile` returns "about me" info

**Expected Response:**
```json
{
  "id": 5,
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "aboutMe": "Love hiking and photography!",
  "profilePictureUrl": "/uploads/user-5-1234567890.jpg"
}
```

**Test with REST Client:**
```http
GET http://localhost:3000/api/users/5/profile
Authorization: Bearer YOUR_TOKEN
```

**Verification:**
- ✅ Contains `id` field
- ✅ Contains profile information (username, name, aboutMe)
- ❌ Should NOT contain: email, password

---

### Requirement #37: `/users/{id}/bio` returns biographical data

**Expected Response:**
```json
{
  "id": 5,
  "gender": "male",
  "age": 28,
  "interests": ["hiking", "photography"],
  "hobbies": ["yoga", "cooking"],
  "musicGenres": ["rock", "jazz"],
  "foodPreferences": ["italian", "japanese"],
  "travelStyle": "adventure",
  "lookingForGender": "female",
  "lookingForAgeMin": 25,
  "lookingForAgeMax": 35
}
```

**Test with REST Client:**
```http
GET http://localhost:3000/api/users/5/bio
Authorization: Bearer YOUR_TOKEN
```

**Verification:**
- ✅ Contains `id` field
- ✅ Contains 5+ biographical data points:
  - interests
  - hobbies
  - musicGenres
  - foodPreferences
  - travelStyle
- ✅ Contains "looking for" preferences
- ❌ Should NOT contain: email, password

---

### Requirement #38: All `/users` responses include `id`

**Test:**
```http
GET http://localhost:3000/api/users/5
GET http://localhost:3000/api/users/5/profile
GET http://localhost:3000/api/users/5/bio
```

**Verification:**
- ✅ `/users/{id}` response contains `id` field
- ✅ `/users/{id}/profile` response contains `id` field
- ✅ `/users/{id}/bio` response contains `id` field

---

### Requirement #39: `/me` shortcuts work correctly

**Tests:**
```http
GET http://localhost:3000/api/users/me           # → /users/{currentUserId}
GET http://localhost:3000/api/users/me/profile   # → /users/{currentUserId}/profile
GET http://localhost:3000/api/users/me/bio       # → /users/{currentUserId}/bio
```

**Verification:**
- ✅ `/me` returns same data as `/users/{currentUserId}`
- ✅ `/me/profile` returns same data as `/users/{currentUserId}/profile`
- ✅ `/me/bio` returns same data as `/users/{currentUserId}/bio`

---

### Requirement #40: HTTP 404 for not found / unauthorized

**Test Case 1: Non-existent user**
```bash
curl -i -X GET "http://localhost:3000/api/users/99999" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected:**
```
HTTP/1.1 404 Not Found
{ "error": "User not found" }
```

**Test Case 2: Unauthorized access (not recommended/requested/connected)**
```bash
curl -i -X GET "http://localhost:3000/api/users/100" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected:**
```
HTTP/1.1 404 Not Found
{ "error": "User not found" }
```

**⚠️ Important:** Should return 404 (not 403) to prevent user enumeration. Bad actors cannot distinguish between "user doesn't exist" and "user blocked you".

**Verification:**
- ✅ Non-existent user → HTTP 404
- ✅ Unauthorized access → HTTP 404 (not 403!)
- ✅ Same error message for both cases (prevents enumeration)

---

### Requirement #12: Email Privacy

**Test:**
```http
GET http://localhost:3000/api/users/5
GET http://localhost:3000/api/users/5/profile
GET http://localhost:3000/api/users/5/bio
```

**Verification:**
- ❌ Email should NOT appear in any `/users/{id}` response
- ❌ Email should NOT appear in `/users/{id}/profile` response
- ❌ Email should NOT appear in `/users/{id}/bio` response
- ✅ Email ONLY appears in `/users/me` for the authenticated user

---

## 🎯 Example Testing Flow

This demonstrates the intended usage pattern (fetch IDs, then fetch details):

### Step 1: Get recommendation IDs
```http
GET http://localhost:3000/api/recommendations?limit=5
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
[
  { "id": 5 },
  { "id": 12 },
  { "id": 8 }
]
```

### Step 2: Get basic user info (name + picture)
```http
GET http://localhost:3000/api/users/5
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "id": 5,
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "profilePictureUrl": "/uploads/user-5.jpg"
}
```

### Step 3: Get profile details
```http
GET http://localhost:3000/api/users/5/profile
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "id": 5,
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "aboutMe": "Love hiking and photography!",
  "profilePictureUrl": "/uploads/user-5.jpg"
}
```

### Step 4: Get bio for matching details
```http
GET http://localhost:3000/api/users/5/bio
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "id": 5,
  "gender": "male",
  "age": 28,
  "interests": ["hiking", "photography"],
  "hobbies": ["yoga", "cooking"],
  "musicGenres": ["rock", "jazz"],
  "foodPreferences": ["italian"],
  "travelStyle": "adventure"
}
```

### Step 5: Combine all data in frontend
```typescript
const recommendation = {
  ...userBasic,      // from /users/5
  ...userProfile,    // from /users/5/profile
  ...userBio         // from /users/5/bio
};
```

---

## 🛠️ Troubleshooting

### "401 Unauthorized" error
- Your JWT token is missing or expired
- Login again to get a new token
- Update `@token` variable in `api-examples.http`

### "404 Not Found" for existing user
- You don't have permission to view this profile
- Users are only visible if:
  - They are recommended to you
  - There's an outstanding connection request
  - You are connected
- This is working as intended (Requirement #40)

### "Profile incomplete" message
- Complete your profile before viewing recommendations
- Go to `/users/me/profile` and add: username, firstName, lastName, aboutMe
- Go to `/users/me/bio` and add: gender, age, interests, hobbies, music, food, travel

### No recommendations returned
- Make sure your profile is complete
- Check that other users exist in the database
- Try `./manage.sh reset-db` to reload 120 test users
- Check your location settings (recommendations are location-based)

---

## 📚 Additional Resources

- **Interactive Menu:** `./test-api-manual.sh` - Best for exploring API
- **Automated Test:** `./test-api.sh` - Best for quick validation
- **HTTP Examples:** `api-examples.http` - Works in VS Code, IntelliJ, WebStorm
- **Postman Collection:** Can be created from HTTP file or curl commands
- **API Documentation:** See `README.md` section "API Endpoints" for full endpoint list
- **Database Viewer:** Use `./manage.sh studio` to view database content
- **Test Users:** See `README.md` for list of seeded test users (all password: `Password123`)

---

## ✅ Quick Verification Checklist

Use this checklist for code review:

- [ ] Requirement #33: `/recommendations` returns ONLY IDs
- [ ] Requirement #34: `/connections` returns ONLY IDs  
- [ ] Requirement #35: `/users/{id}` returns name and picture
- [ ] Requirement #36: `/users/{id}/profile` returns "about me" info
- [ ] Requirement #37: `/users/{id}/bio` returns 5+ biographical data points
- [ ] Requirement #38: All `/users` responses include `id` field
- [ ] Requirement #39: `/me` shortcuts work correctly
- [ ] Requirement #40: Returns HTTP 404 for not found/unauthorized (not 403)
- [ ] Requirement #12: Email is NEVER exposed in other users' data
- [ ] Security: JWT authentication required for all protected endpoints
- [ ] Security: Users can only view authorized profiles

---

**Happy Testing! 🚀**

For questions or issues, check the main `README.md` or run `./manage.sh help`.
