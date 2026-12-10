
FROM python:3.12-slim

WORKDIR /tests

# Install Chromium browser and its driver
RUN apt-get update && apt-get install -y \
    chromium \
    chromium-driver \
    && rm -rf /var/lib/apt/lists/*

# Install Python testing dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy Selenium test scripts
COPY tests ./tests

CMD ["pytest", "-v", "tests", "--junitxml=/reports/report.xml"]
