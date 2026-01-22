FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy project files
COPY . .

# Expose port 3001
EXPOSE 3001

# Start server
# NOTE:
# The in-memory data store is initialized automatically on module import.
# No database initialization is needed.
CMD uvicorn main:app --host 0.0.0.0 --port 3001
