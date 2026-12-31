# Deploy the Node API to AWS EC2 (free tier)

1. AWS Console → EC2 → Launch instance
   - Ubuntu 22.04, t2.micro (free tier), create a key pair (.pem)
   - Security group: allow SSH (22) from your IP, and TCP 4000 from anywhere
2. Connect: `ssh -i key.pem ubuntu@<EC2_PUBLIC_IP>`
3. Install Node and PostgreSQL:
   ```
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs postgresql git
   sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
   sudo -u postgres createdb tasktracker
   ```
4. Run the API:
   ```
   git clone https://github.com/Ashwin15042/task-tracker.git
   cd task-tracker/backend-node
   npm install && npm run build
   JWT_SECRET=<a-long-random-string> PORT=4000 npx pm2 start dist/index.js --name task-api
   ```
5. Test: open `http://<EC2_PUBLIC_IP>:4000/health`
6. In `mobile-app/src/api.ts`, set `API_URL = "http://<EC2_PUBLIC_IP>:4000"`

Stop the instance when you are not using it so it stays inside the free tier.
