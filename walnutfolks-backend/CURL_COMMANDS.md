# Testing Guide - cURL Commands for WalnutFolks Backend

Quick reference for testing all endpoints using cURL. Copy and paste these commands to test the service.

**Note:** Make sure the server is running on `http://127.0.0.1:5000` before running these commands.

---

## 1. Health Check

First, let's make sure the service is up and running:

```bash
curl http://127.0.0.1:5000/
```

**What you should see:**
```json
{
  "status": "HEALTHY",
  "current_time": "2024-01-15T10:30:00Z"
}
```

---

## 2. Send Your First Transaction

Let's send a transaction webhook and see how fast it responds:

```bash
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_first_test",
    "source_account": "acc_sender_123",
    "destination_account": "acc_receiver_456",
    "amount": 1500,
    "currency": "INR"
  }'
```

**Expected:** HTTP 202 status (empty response body). This should come back almost instantly.

---

## 3. Check Transaction Status Right Away

Right after sending, check the status. It should say "PROCESSING":

```bash
curl http://127.0.0.1:5000/v1/transactions/txn_first_test
```

**Expected output:**
```json
[{
  "transaction_id": "txn_first_test",
  "source_account": "acc_sender_123",
  "destination_account": "acc_receiver_456",
  "amount": 1500,
  "currency": "INR",
  "status": "PROCESSING",
  "created_at": "2024-01-15T10:30:00Z",
  "processed_at": null
}]
```

Notice `processed_at` is `null` because it's still being processed.

---

## 4. Wait and Check Again

The processing takes 30 seconds. Wait a bit longer (32 seconds to be safe), then check again:

```bash
sleep 32
curl http://127.0.0.1:5000/v1/transactions/txn_first_test
```

**Expected output:**
```json
[{
  "transaction_id": "txn_first_test",
  "source_account": "acc_sender_123",
  "destination_account": "acc_receiver_456",
  "amount": 1500,
  "currency": "INR",
  "status": "PROCESSED",
  "created_at": "2024-01-15T10:30:00Z",
  "processed_at": "2024-01-15T10:30:30Z"
}]
```

Now `status` is `PROCESSED` and `processed_at` has a timestamp!

---

## 5. Test Idempotency (No Duplicates)

This is important - send the same transaction multiple times and verify only one gets created:

```bash
# Send the same webhook 3 times
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_idempotency_test",
    "source_account": "acc_sender_123",
    "destination_account": "acc_receiver_456",
    "amount": 2000,
    "currency": "USD"
  }'

curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_idempotency_test",
    "source_account": "acc_sender_123",
    "destination_account": "acc_receiver_456",
    "amount": 2000,
    "currency": "USD"
  }'

curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_idempotency_test",
    "source_account": "acc_sender_123",
    "destination_account": "acc_receiver_456",
    "amount": 2000,
    "currency": "USD"
  }'
```

Now check - there should still be only one transaction:

```bash
curl http://127.0.0.1:5000/v1/transactions/txn_idempotency_test
```

You should see only one transaction object, not three.

---

## 6. Send Multiple Different Transactions

Let's test concurrent processing with different transactions:

**Transaction A:**
```bash
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_multi_a",
    "source_account": "acc_alice",
    "destination_account": "acc_bob",
    "amount": 3000.50,
    "currency": "USD"
  }'
```

**Transaction B:**
```bash
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_multi_b",
    "source_account": "acc_charlie",
    "destination_account": "acc_diana",
    "amount": 4500,
    "currency": "EUR"
  }'
```

**Transaction C:**
```bash
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_multi_c",
    "source_account": "acc_eve",
    "destination_account": "acc_frank",
    "amount": 750.25,
    "currency": "GBP"
  }'
```

Check them all:
```bash
curl http://127.0.0.1:5000/v1/transactions/txn_multi_a
curl http://127.0.0.1:5000/v1/transactions/txn_multi_b
curl http://127.0.0.1:5000/v1/transactions/txn_multi_c
```

---

## 7. Test Error Cases

### Missing Required Field

Try sending without `destination_account`:

```bash
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_error_test",
    "source_account": "acc_sender_123",
    "amount": 1500,
    "currency": "INR"
  }'
```

**Expected:** HTTP 400 with an error message about missing field.

### Invalid Amount

Send a non-numeric amount:

```bash
curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "txn_error_test2",
    "source_account": "acc_sender_123",
    "destination_account": "acc_receiver_456",
    "amount": "not_a_number",
    "currency": "INR"
  }'
```

**Expected:** HTTP 400 with an error about invalid amount.

### Transaction Not Found

Query a transaction that doesn't exist:

```bash
curl http://127.0.0.1:5000/v1/transactions/txn_does_not_exist_xyz
```

**Expected:** HTTP 404 with "Transaction not found" message.

---

## 8. Performance Test - Rapid Fire

Let's see how fast the endpoint responds when hit with many requests:

```bash
# Send 15 webhooks in quick succession
for i in {1..15}; do
  curl -X POST http://127.0.0.1:5000/v1/webhooks/transactions \
    -H "Content-Type: application/json" \
    -d "{
      \"transaction_id\": \"txn_rapid_$i\",
      \"source_account\": \"acc_sender_123\",
      \"destination_account\": \"acc_receiver_456\",
      \"amount\": 1000,
      \"currency\": \"INR\"
    }" &
done
wait
echo "All requests sent!"
```

**What to observe:**
- All requests should return HTTP 202 almost immediately
- Each response should come back in under 500ms
- The server should handle all of them without breaking a sweat

---

## 9. Verify Background Processing

After the rapid fire test, wait 35 seconds, then check a few transactions to confirm they all got processed:

```bash
sleep 35

# Check a few random ones
curl http://127.0.0.1:5000/v1/transactions/txn_rapid_1
curl http://127.0.0.1:5000/v1/transactions/txn_rapid_7
curl http://127.0.0.1:5000/v1/transactions/txn_rapid_15
```

All should show `"status": "PROCESSED"` with a `processed_at` timestamp.

---

## Complete Test Script

Here's a full test script you can save and run:

```bash
#!/bin/bash

BASE="http://127.0.0.1:5000"

echo "=== Testing WalnutFolks Backend ==="
echo ""

echo "1. Health check..."
curl -s "$BASE/" | python3 -m json.tool
echo ""

echo "2. Sending test transaction..."
TXN_ID="txn_$(date +%s)"
curl -X POST "$BASE/v1/webhooks/transactions" \
  -H "Content-Type: application/json" \
  -d "{
    \"transaction_id\": \"$TXN_ID\",
    \"source_account\": \"acc_test_sender\",
    \"destination_account\": \"acc_test_receiver\",
    \"amount\": 5000,
    \"currency\": \"USD\"
  }"
echo ""
echo ""

echo "3. Checking status (should be PROCESSING)..."
sleep 1
curl -s "$BASE/v1/transactions/$TXN_ID" | python3 -m json.tool
echo ""

echo "4. Waiting 33 seconds for processing..."
sleep 33
echo "Checking status again (should be PROCESSED)..."
curl -s "$BASE/v1/transactions/$TXN_ID" | python3 -m json.tool
echo ""

echo "5. Testing idempotency (sending same transaction again)..."
curl -X POST "$BASE/v1/webhooks/transactions" \
  -H "Content-Type: application/json" \
  -d "{
    \"transaction_id\": \"$TXN_ID\",
    \"source_account\": \"acc_test_sender\",
    \"destination_account\": \"acc_test_receiver\",
    \"amount\": 5000,
    \"currency\": \"USD\"
  }"
echo ""
echo "Verifying no duplicate..."
curl -s "$BASE/v1/transactions/$TXN_ID" | python3 -m json.tool
echo ""

echo "=== All tests completed! ==="
```

Save this as `test.sh`, make it executable (`chmod +x test.sh`), and run it.

---

## Quick Reference

**Response Times:**
- Webhook endpoint: Should respond in < 500ms
- Status query: Usually < 100ms

**HTTP Status Codes:**
- `202 Accepted` - Webhook received (processing in background)
- `200 OK` - Transaction query successful
- `400 Bad Request` - Invalid request data
- `404 Not Found` - Transaction doesn't exist
- `500 Internal Server Error` - Something went wrong on the server

**Transaction Statuses:**
- `PROCESSING` - Currently being processed (background thread running)
- `PROCESSED` - Completed successfully

**Important Notes:**
- Background processing takes exactly 30 seconds
- Duplicate transactions (same ID) are ignored gracefully
- All webhooks get acknowledged immediately, processing happens async
