#!/bin/sh

# 1. Wait for the DB to be up (Optional but recommended to avoid connection refused errors)
# You can use a tool like 'wait-for-it' or simple sleep loop here if needed.

# 2. Create the Database
# We use '|| true' so the script continues even if the DB already exists
echo "Checking/Creating Database..."
npx sequelize-cli db:create || true

# 3. Run Migrations
# This creates your tables (Users, Roles, etc.)
echo "Running Migrations..."
npx sequelize-cli db:migrate

# 4. Start the Application
echo "Starting Server..."
exec "$@"