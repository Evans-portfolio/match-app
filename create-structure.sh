#!/bin/bash
set -e

echo "📁 Creating Match-Me folder structure in repo..."

# ────────────────────────────
# BACKEND STRUCTURE
# ────────────────────────────
mkdir -p backend/src/{config,controllers,services,middleware,models,routes,utils,types,sockets} \
         backend/{prisma,scripts,tests,public}

# Backend base files
touch backend/src/{app.ts,server.ts}
touch backend/src/config/{index.ts,db.ts,logger.ts}
touch backend/src/controllers/{auth.controller.ts,user.controller.ts,profile.controller.ts,recommendation.controller.ts,connection.controller.ts,chat.controller.ts}
touch backend/src/routes/{auth.routes.ts,user.routes.ts,profile.routes.ts,recommendation.routes.ts,connection.routes.ts,chat.routes.ts,index.ts}
touch backend/src/services/{auth.service.ts,user.service.ts,recommendation.service.ts,connection.service.ts,chat.service.ts,socket.service.ts}
touch backend/src/middleware/{auth.middleware.ts,error.middleware.ts,permission.middleware.ts}
touch backend/src/utils/{bcrypt.utils.ts,jwt.utils.ts,geo.utils.ts,scoring.utils.ts,file.utils.ts}
touch backend/src/types/{index.ts,user.ts,bio.ts,recommendation.ts,connection.ts,chat.ts}
touch backend/scripts/{seed.ts,testSetup.ts}
touch backend/tests/{auth.test.ts,recommendations.test.ts,connections.test.ts,chat.test.ts,profile.test.ts}
touch backend/prisma/schema.prisma
touch backend/.env backend/package.json backend/tsconfig.json

# ────────────────────────────
# FRONTEND STRUCTURE
# ────────────────────────────
mkdir -p frontend/src/{components/{Auth,Profile,Recommendations,Connections,Chat,Layout,UI},contexts,hooks,pages,routes,services,types,utils,styles}
mkdir -p frontend/public

# Frontend base files
touch frontend/src/{App.tsx,main.tsx}
touch frontend/src/routes/index.tsx
touch frontend/src/styles/{globals.css,tailwind.css}
touch frontend/src/contexts/{AuthContext.tsx,SocketContext.tsx}
touch frontend/src/hooks/{useAuth.ts,useRecommendations.ts,useConnections.ts,useChat.ts,useGeolocation.ts}
touch frontend/src/services/{api.ts,socket.ts,upload.ts}
touch frontend/src/types/index.ts
touch frontend/src/utils/formatters.ts
touch frontend/public/index.html
touch frontend/package.json frontend/tsconfig.json frontend/.env

# ────────────────────────────
# SHARED + ROOT FILES
# ────────────────────────────
mkdir -p shared/types
touch shared/types/{user.ts,connection.ts,chat.ts,index.ts}

touch docker-compose.yml README.md package.json

echo "✅ Match-Me project structure successfully created inside your repo!"



