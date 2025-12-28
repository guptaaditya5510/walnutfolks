# WalnutFolks Backend - Transaction Webhook Handler

This is a Python Flask service that handles payment transaction webhooks. When payment processors like RazorPay send us transaction notifications, we acknowledge them super fast and then process everything in the background without blocking.

## 🌐 Live Deployment

**Deployed URL:** https://walnutfolks-1924.onrender.com

> ⚠️ **Note:** This is deployed on Render's free tier. The first request after inactivity can take up to a minute to respond (cold start). Subsequent requests will be much faster!

## What This Does

Think of it like a restaurant: when an order comes in, the waiter immediately says "got it!" (that's the 202 response), then the kitchen starts cooking (that's the background processing). The customer doesn't wait around - they get instant confirmation.

**Key Features:**
- ⚡ Lightning-fast responses - webhooks get acknowledged in under 500ms
- 🔄 Async processing - transactions are handled in background threads
- 🛡️ Idempotent - send the same webhook twice? No problem, we handle it
- 💾 MongoDB storage - all transactions are saved persistently
- 🏥 Health monitoring - simple endpoint to check if we're alive
- 📊 Status tracking - query any transaction to see where it's at

## Tech Used

- **Flask 3.0.0** - The web framework (kept it simple, no over-engineering)
- **MongoDB + pymongo** - Database for storing transaction records
- **Python threading** - For background job processing
- **python-dotenv** - Environment variable management

## How It's Organized

The code follows a clean separation pattern:

```
WalnutFolks-backend/
├── app.py                          # Entry point - starts the Flask server
├── requirements.txt                # All Python packages needed
├── database/
│   └── mongodb.py                  # Database connection logic
└── src/
    ├── api_models/
    │   └── transaction_model.py   # Validates incoming requests
    ├── controllers/
    │   └── transaction_controller.py  # Handles HTTP requests/responses
    ├── mongo_models/
    │   └── transaction_mongo_model.py  # Database CRUD operations
    ├── routes/
    │   └── transaction_routes.py  # URL routing definitions
    └── services/
        └── transaction_service.py  # Business logic & background processing
```

## Getting Started

### What You Need

- Python 3.8+ installed
- MongoDB running (local or cloud - I use MongoDB Atlas)

### Setup Steps

1. **Get into the project folder**
   ```bash
   cd WalnutFolks-backend
   ```

2. **Create a virtual environment** (keeps dependencies clean)
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # Windows: venv\Scripts\activate
   ```

3. **Install the packages**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure your environment**
   
   Create a `.env` file in the root directory:
   ```bash
   MONGODB_CONNECTION_URL=your_mongodb_connection_string_here
   PORT=5000
   ```
   
   For local MongoDB:
   ```
   MONGODB_CONNECTION_URL=mongodb://localhost:27017/walnutfolks
   ```
   
   For MongoDB Atlas (cloud):
   ```
   MONGODB_CONNECTION_URL=mongodb+srv://username:password@cluster.mongodb.net/walnutfolks
   ```

5. **Fire it up**
   ```bash
   python app.py
   ```
   
   You should see:
   ```
   Connecting to MongoDB...
   MongoDB connected successfully!
   * Running on http://0.0.0.0:5000
   ```

## API Reference

### Check if Service is Running
**GET** `/`

Quick health check to see if the service is up.

**Example (Local):**
```bash
curl http://127.0.0.1:5000/
```

**Example (Deployed):**
```bash
curl https://walnutfolks-1924.onrender.com/
```

**Response:**
```json
{
  "status": "HEALTHY",
  "current_time": "2024-01-15T10:30:00Z"
}
```

---

### Receive Transaction Webhook
**POST** `/v1/webhooks/transactions`

This is where payment processors send us transaction data. We respond immediately and process it later.

**Request:**
```json
{
  "transaction_id": "txn_abc123def456",
  "source_account": "acc_user_789",
  "destination_account": "acc_merchant_456",
  "amount": 1500,
  "currency": "INR"
}
```

**Response:**
- HTTP Status: `202 Accepted`
- Body: Empty (we just acknowledge receipt)

**Important:** This endpoint responds super fast (under 500ms). The actual processing happens in a background thread with a 30-second delay (simulating external API calls).

---

### Get Transaction Status
**GET** `/v1/transactions/{transaction_id}`

Check the status of any transaction by its ID.

**Example (Local):**
```bash
curl http://127.0.0.1:5000/v1/transactions/txn_abc123def456
```

**Example (Deployed):**
```bash
curl https://walnutfolks-1924.onrender.com/v1/transactions/txn_abc123def456
```

**Response:**
```json
[{
  "transaction_id": "txn_abc123def456",
  "source_account": "acc_user_789",
  "destination_account": "acc_merchant_456",
  "amount": 1500,
  "currency": "INR",
  "status": "PROCESSED",
  "created_at": "2024-01-15T10:30:00Z",
  "processed_at": "2024-01-15T10:30:30Z"
}]
```

**Status values:**
- `PROCESSING` - We're working on it (background thread is running)
- `PROCESSED` - All done! Transaction completed successfully

## Testing It Out

### Basic Flow Test

**Using Local Server:**
1. Send a webhook:
```bash
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_demo_001",
    "source_account": "acc_sender_123",
    "destination_account": "acc_receiver_456",
    "amount": 2500,
    "currency": "USD"
  }'
```

2. Check status immediately (should be PROCESSING):
```bash
curl http://127.0.0.1:5000/v1/transactions/txn_demo_001
```

3. Wait 32 seconds, then check again (should be PROCESSED):
```bash
sleep 32
curl http://127.0.0.1:5000/v1/transactions/txn_demo_001
```

**Using Deployed Server:**
> ⚠️ **Note:** First request may take up to a minute due to free tier cold start.

1. Send a webhook:
```bash
curl -X POST https://walnutfolks-1924.onrender.com/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_demo_001",
    "source_account": "acc_sender_123",
    "destination_account": "acc_receiver_456",
    "amount": 2500,
    "currency": "USD"
  }'
```

2. Check status immediately (should be PROCESSING):
```bash
curl https://walnutfolks-1924.onrender.com/v1/transactions/txn_demo_001
```

3. Wait 32 seconds, then check again (should be PROCESSED):
```bash
sleep 32
curl https://walnutfolks-1924.onrender.com/v1/transactions/txn_demo_001
```

### Test Duplicate Handling

Send the exact same webhook multiple times - only one transaction should be created:

```bash
# Send it 3 times
for i in 1 2 3; do
  curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
    -H "Content-Type: application/json" \
    -d '{
      "transaction_id": "txn_duplicate_demo",
      "source_account": "acc_sender_123",
      "destination_account": "acc_receiver_456",
      "amount": 1000,
      "currency": "EUR"
    }'
done

# Verify only one exists
curl http://127.0.0.1:5000/v1/transactions/txn_duplicate_demo
```

### Load Test

See how fast we respond under pressure:

```bash
# Fire off 20 webhooks at once
for i in {1..20}; do
  curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
    -H "Content-Type: application/json" \
    -d "{
      \"transaction_id\": \"txn_load_$i\",
      \"source_account\": \"acc_sender_123\",
      \"destination_account\": \"acc_receiver_456\",
      \"amount\": 500,
      \"currency\": \"INR\"
    }" &
done
wait
```

All should return 202 immediately, and processing happens in the background.

## Design Decisions

### Why Flask?
I chose Flask because it's lightweight and doesn't come with a bunch of stuff I don't need. It's perfect for building simple REST APIs without the overhead of larger frameworks. Plus, it's easy to understand and maintain.

### Why MongoDB?
MongoDB gives me flexibility with the schema - I can store transaction data without rigid table structures. It's also great for querying by transaction_id, and the performance is solid for this use case. Works well with cloud providers like MongoDB Atlas too.

### Why Threading Instead of a Task Queue?
For this project, Python's built-in threading is sufficient. It's simple, has no external dependencies, and handles the background processing just fine. If this were going to production at massive scale, I'd probably switch to Celery or Redis Queue, but for now threading does the job.

### How Idempotency Works
Before processing any transaction, we check if a transaction with that ID already exists in the database. If it does, we skip creating a duplicate but still return 202 (so the webhook sender doesn't retry). This ensures that even if payment processors send the same webhook multiple times (which happens in real life), we only process it once.

## Running in Production

### Development Mode
```bash
python app.py
```

### Production Mode

For production, use a proper WSGI server like Gunicorn:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

This runs 4 worker processes and handles requests more efficiently.

### Environment Setup

Make sure your `.env` file has the production MongoDB connection string:
```
MONGODB_CONNECTION_URL=mongodb+srv://user:pass@cluster.mongodb.net/walnutfolks
PORT=5000
```

### Deployment Options

This can be deployed to:
- **Render** - Free tier available, easy MongoDB integration (✅ Currently deployed here: https://walnutfolks-1924.onrender.com)
- **Heroku** - Easy deployment with git push
- **Railway** - Simple setup, good free tier
- **AWS Elastic Beanstalk** - More control, scalable
- **Google Cloud Run** - Serverless, pay per request
- **DigitalOcean App Platform** - Simple and straightforward

## Error Handling

The service handles various error scenarios:

- **400 Bad Request** - When required fields are missing or data is invalid
- **404 Not Found** - When querying a transaction that doesn't exist
- **500 Internal Server Error** - For unexpected server issues
- **Background errors** - Logged but don't affect webhook acknowledgment (we always respond quickly)

## License

ISC License - feel free to use this however you want.
