#!/bin/bash

# Exit immediately if a command fails
set -e

echo "🚀 Starting PostgreSQL deployment..."

# Load environment variables (if stored in .env file)
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
fi

# Check required environment variables
: "${DB_USER:?Environment variable DB_USER not set}"
: "${DB_HOST:?Environment variable DB_HOST not set}"
: "${DB_DATABASE:?Environment variable DB_DATABASE not set}"
: "${PASSWORD_DB:?Environment variable PASSWORD_DB not set}"
: "${DB_PORT:?Environment variable DB_PORT not set}"

echo "🔧 Installing PostgreSQL..."
sudo apt update -y
sudo apt install -y postgresql postgresql-contrib

echo "⚙️  Configuring PostgreSQL user and database..."

# Enable and start PostgreSQL
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Set password for default user
sudo -u postgres psql -c "ALTER USER ${DB_USER} PASSWORD '${PASSWORD_DB}';"

# Create database if it doesn’t exist
DB_EXIST=$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_DATABASE}'")
if [ "$DB_EXIST" != "1" ]; then
    sudo -u postgres createdb ${DB_DATABASE}
    echo "✅ Database '${DB_DATABASE}' created."
else
    echo "ℹ️ Database '${DB_DATABASE}' already exists."
fi

# Allow external connections (optional)
sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = '*'/g" /etc/postgresql/*/main/postgresql.conf

# Add rule to pg_hba.conf
echo "host    all             all             0.0.0.0/0               md5" | sudo tee -a /etc/postgresql/*/main/pg_hba.conf

# Restart PostgreSQL to apply config changes
sudo systemctl restart postgresql

# Confirm status
sudo systemctl status postgresql --no-pager

echo "🎉 PostgreSQL deployment complete!"
echo "Connection details:"
echo "  Host: ${DB_HOST}"
echo "  Port: ${DB_PORT}"
echo "  Database: ${DB_DATABASE}"
echo "  User: ${DB_USER}"
